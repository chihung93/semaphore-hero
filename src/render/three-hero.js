import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { characterModels } from './model-catalog.js';
import { getFlagWaveOffset } from './flag-wave.js';
import {
  interpolatePosition,
  mapSemaphorePositionsToViewerSides,
  positionVector,
  transitionProgress,
} from './tween.js';

const modelNames = Object.fromEntries(characterModels.map(({ id, assetName }) => [id, assetName]));
const equippedPropNames = new Set([
  'Spellbook', 'Spellbook_open', '1H_Wand', '2H_Staff',
  '1H_Sword_Offhand', '1H_Sword', '2H_Sword',
  'Badge_Shield', 'Rectangle_Shield', 'Round_Shield', 'Spike_Shield',
  '1H_Axe_Offhand', 'Barbarian_Round_Shield', '1H_Axe', '2H_Axe',
  'Knife_Offhand', 'Knife', '1H_Crossbow', '2H_Crossbow', 'Throwable',
]);
let sharedModels;

function parseModels() {
  if (!sharedModels) {
    sharedModels = Promise.all(Object.entries(globalThis.__SEMAPHORE_3D_MODELS__ ?? {}).map(([name, base64]) => {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      return new Promise((resolve, reject) => {
        new GLTFLoader().parse(bytes.buffer, '', resolve, reject);
      }).then((model) => [name, model]);
    })).then((models) => Object.fromEntries(models));
  }
  return sharedModels;
}

function addFlagTriangle(positions, colors, normalizedXs, vertices, red, white) {
  const centerX = vertices.reduce((total, [x]) => total + x, 0) / vertices.length;
  const centerY = vertices.reduce((total, [, y]) => total + y, 0) / vertices.length;
  const color = centerY < centerX / 0.34 * 0.24 ? red : white;

  for (const [x, y] of vertices) {
    positions.push(x, y, 0);
    colors.push(color.r, color.g, color.b);
    normalizedXs.push(x / 0.34);
  }
}

function makeFlag() {
  const flag = new THREE.Group();
  const width = 0.34;
  const height = 0.24;
  const columns = 12;
  const rows = 8;
  const positions = [];
  const colors = [];
  const normalizedXs = [];
  const red = new THREE.Color('#e63d54');
  const white = new THREE.Color('#ffffff');

  for (let row = 0; row < rows; row += 1) {
    const y0 = row / rows * height;
    const y1 = (row + 1) / rows * height;
    for (let column = 0; column < columns; column += 1) {
      const x0 = column / columns * width;
      const x1 = (column + 1) / columns * width;
      addFlagTriangle(positions, colors, normalizedXs, [[x0, y0], [x1, y0], [x1, y1]], red, white);
      addFlagTriangle(positions, colors, normalizedXs, [[x0, y0], [x1, y1], [x0, y1]], red, white);
    }
  }

  const fabricGeometry = new THREE.BufferGeometry();
  fabricGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  fabricGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const fabric = new THREE.Mesh(fabricGeometry, new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    toneMapped: false,
  }));
  flag.add(fabric);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.32, 8),
    new THREE.MeshStandardMaterial({ color: '#80512c', roughness: 0.75, toneMapped: false }),
  );
  pole.position.set(0, 0.1, -0.012);
  flag.add(pole);
  flag.traverse((node) => {
    if (node.isMesh) node.renderOrder = 6;
  });
  flag.userData.fabricGeometry = fabricGeometry;
  flag.userData.basePositions = new Float32Array(positions);
  flag.userData.normalizedXs = normalizedXs;
  return flag;
}

function animateFlag(flag, phase) {
  const positions = flag.userData.fabricGeometry.getAttribute('position');
  const basePositions = flag.userData.basePositions;
  const normalizedXs = flag.userData.normalizedXs;

  for (let index = 0; index < positions.count; index += 1) {
    positions.setZ(index, basePositions[index * 3 + 2] + getFlagWaveOffset(normalizedXs[index], phase));
  }
  positions.needsUpdate = true;
  flag.userData.fabricGeometry.computeVertexNormals();
}

function findBone(actor, part, suffix) {
  return actor.bones.get(`${part}${suffix}`) ?? actor.bones.get(`${part}.${suffix}`);
}

function createArmHighlight(group, color) {
  const material = new THREE.MeshBasicMaterial({
    color,
    toneMapped: false,
    depthTest: false,
    depthWrite: false,
  });
  const segmentGeometry = new THREE.CylinderGeometry(0.062, 0.062, 1, 12, 1);
  const jointGeometry = new THREE.SphereGeometry(0.064, 12, 10);
  const segments = Array.from({ length: 2 }, () => new THREE.Mesh(segmentGeometry, material));
  const joints = Array.from({ length: 3 }, () => new THREE.Mesh(jointGeometry, material));
  [...segments, ...joints].forEach((mesh) => { mesh.renderOrder = 5; });
  group.add(...segments, ...joints);
  return { material, segments, joints };
}

function updateArmHighlight(actor, side) {
  const highlight = actor.armHighlights[side];
  const suffix = side === 'viewerLeft' ? 'r' : 'l';
  const bones = [findBone(actor, 'upperarm', suffix), findBone(actor, 'lowerarm', suffix), findBone(actor, 'hand', suffix)];
  if (bones.some((bone) => !bone)) {
    [...highlight.segments, ...highlight.joints].forEach((mesh) => { mesh.visible = false; });
    return;
  }

  const points = bones.map((bone) => bone.getWorldPosition(new THREE.Vector3()));
  highlight.segments.forEach((mesh, index) => {
    const direction = points[index + 1].clone().sub(points[index]);
    const length = direction.length();
    mesh.visible = length > 0.001;
    mesh.position.copy(points[index]).add(points[index + 1]).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    mesh.scale.set(1, length, 1);
  });
  highlight.joints.forEach((mesh, index) => {
    mesh.visible = true;
    mesh.position.copy(points[index]);
  });
}

function setArmHighlightColor(highlight, color) {
  highlight.material.color.set(color);
}

function createScene(renderer) {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#a9d8ff', '#11151e', 1.8));

  const keyLight = new THREE.DirectionalLight('#ffc984', 2.5);
  keyLight.position.set(-2.5, 4, 4);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight('#68dbe9', 1.7);
  fillLight.position.set(3, 2, -2);
  scene.add(fillLight);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.16, 2.7),
    new THREE.MeshStandardMaterial({ color: '#263440', roughness: 0.92, metalness: 0.04 }),
  );
  roof.position.y = -0.08;
  roof.receiveShadow = true;
  scene.add(roof);

  const parapetMaterial = new THREE.MeshStandardMaterial({ color: '#344956', roughness: 0.82 });
  const backParapet = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.34, 0.12), parapetMaterial);
  backParapet.position.set(0, 0.17, -1.22);
  backParapet.castShadow = true;
  scene.add(backParapet);

  [-1.64, 1.64].forEach((x) => {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 2.45), parapetMaterial);
    parapet.position.set(x, 0.15, -0.04);
    parapet.castShadow = true;
    scene.add(parapet);
  });

  const rooftopMarking = new THREE.MeshBasicMaterial({ color: '#f3a75c', transparent: true, opacity: 0.72 });
  const helipadRing = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.48, 40), rooftopMarking);
  helipadRing.rotation.x = -Math.PI / 2;
  helipadRing.position.set(0, 0.006, 0.28);
  scene.add(helipadRing);

  for (const x of [-0.82, 0.82]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.008, 0.28), rooftopMarking);
    stripe.position.set(x, 0.006, 0.28);
    scene.add(stripe);
  }

  const vent = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.3, 0.36),
    new THREE.MeshStandardMaterial({ color: '#495965', roughness: 0.72, metalness: 0.18 }),
  );
  vent.position.set(-1.04, 0.15, -0.66);
  vent.castShadow = true;
  vent.receiveShadow = true;
  scene.add(vent);

  const ventTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.045, 0.4),
    new THREE.MeshStandardMaterial({ color: '#71818a', roughness: 0.62, metalness: 0.24 }),
  );
  ventTop.position.set(-1.04, 0.32, -0.66);
  scene.add(ventTop);

  for (const x of [-1.38, 1.38]) {
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 8, 6),
      new THREE.MeshBasicMaterial({ color: '#ffbd62' }),
    );
    beacon.position.set(x, 0.22, -1.13);
    scene.add(beacon);
  }

  renderer.setClearColor(0x000000, 0);
  return scene;
}

function createActor(gltf, scene, { x, z, height, armColors }) {
  const root = new THREE.Group();
  const model = cloneSkeleton(gltf.scene);
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = height / Math.max(size.y, 0.001);
  model.scale.setScalar(scale);
  model.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
  model.traverse((node) => {
    if (equippedPropNames.has(node.name)) node.visible = false;
  });
  root.position.set(x, 0, z);
  root.add(model);
  scene.add(root);

  const bones = new Map();
  model.traverse((node) => {
    if (node.isBone) bones.set(node.name, node);
  });
  const idle = gltf.animations.find((animation) => animation.name.toLowerCase().includes('idle'));
  const mixer = new THREE.AnimationMixer(model);
  if (idle) mixer.clipAction(idle).play();
  const highlightGroup = new THREE.Group();
  const armHighlights = {
    viewerLeft: createArmHighlight(highlightGroup, armColors.viewerLeft),
    viewerRight: createArmHighlight(highlightGroup, armColors.viewerRight),
  };
  scene.add(highlightGroup);
  return { root, model, bones, mixer, highlightGroup, armHighlights };
}

function orientArm(actor, side, position, flag) {
  const suffix = side === 'viewerLeft' ? 'r' : 'l';
  const upper = actor.bones.get(`upperarm${suffix}`) ?? actor.bones.get(`upperarm.${suffix}`);
  const hand = actor.bones.get(`hand${suffix}`) ?? actor.bones.get(`hand.${suffix}`);
  if (!upper || !hand) return;

  actor.model.updateMatrixWorld(true);
  const shoulderPosition = upper.getWorldPosition(new THREE.Vector3());
  const handPosition = hand.getWorldPosition(new THREE.Vector3());
  const currentAngle = Math.atan2(handPosition.y - shoulderPosition.y, handPosition.x - shoulderPosition.x);
  const clockVector = positionVector(position);
  const desiredAngle = Math.atan2(-clockVector.y, clockVector.x);
  const delta = desiredAngle - currentAngle;
  const worldDelta = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), delta);
  const currentWorldRotation = upper.getWorldQuaternion(new THREE.Quaternion());
  const desiredWorldRotation = worldDelta.multiply(currentWorldRotation);
  const parentWorldRotation = upper.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
  upper.quaternion.copy(parentWorldRotation.multiply(desiredWorldRotation));

  actor.model.updateMatrixWorld(true);
  hand.getWorldPosition(handPosition);
  flag.position.set(handPosition.x, handPosition.y, handPosition.z + 0.13);
  flag.rotation.z = desiredAngle - Math.PI / 2;
}

function disposeArmHighlights(actor) {
  actor.highlightGroup.traverse((node) => {
    if (!node.isMesh) return;
    node.geometry.dispose();
    node.material.dispose();
  });
}

export function createThreeHeroView(canvas, { onReady = () => {}, onUnavailable = () => {} } = {}) {
  let renderer;
  let scene;
  let camera;
  let loadedModels = {};
  let hero;
  let active = false;
  let ready = false;
  let animationId = 0;
  let lastFrameTime = 0;
  let selectedModel = 'Mage';
  let pose = { leftPosition: 0, rightPosition: 0 };
  let armColors = { viewerLeft: '#ff5a5f', viewerRight: '#35d9ff' };
  let unavailable = false;
  const leftFlag = makeFlag();
  const rightFlag = makeFlag();
  let observer;

  function fail() {
    if (unavailable) return;
    unavailable = true;
    active = false;
    if (animationId) cancelAnimationFrame(animationId);
    animationId = 0;
    onUnavailable();
  }

  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    scene = createScene(renderer);
    scene.add(leftFlag, rightFlag);
    camera = new THREE.PerspectiveCamera(29, 1, 0.1, 50);
    camera.position.set(0, 1.35, 4.1);
    camera.lookAt(0, 0.82, 0);
  } catch {
    queueMicrotask(fail);
    return { setModel() {}, setArmColors() {}, setPose() {}, setActive() {}, dispose() {} };
  }

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height || unavailable) return;
    renderer.setSize(Math.round(width), Math.round(height), false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (!active && ready) renderer.render(scene, camera);
  }

  function setupActors() {
    if (hero) {
      scene.remove(hero.root);
      scene.remove(hero.highlightGroup);
      disposeArmHighlights(hero);
    }
    hero = createActor(loadedModels[selectedModel], scene, {
      x: 0,
      z: 0,
      height: 1.63,
      armColors,
    });
    resize();
    renderPose();
  }

  function renderPose() {
    if (!ready || unavailable) return;
    const { viewerLeftPosition, viewerRightPosition } = mapSemaphorePositionsToViewerSides(pose);
    orientArm(hero, 'viewerLeft', viewerLeftPosition, leftFlag);
    orientArm(hero, 'viewerRight', viewerRightPosition, rightFlag);
    updateArmHighlight(hero, 'viewerLeft');
    updateArmHighlight(hero, 'viewerRight');
    const phase = performance.now() * 0.006;
    animateFlag(leftFlag, phase);
    animateFlag(rightFlag, phase + 1.2);
    renderer.render(scene, camera);
  }

  function tick(now) {
    animationId = requestAnimationFrame(tick);
    const delta = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.05) : 0;
    lastFrameTime = now;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!reducedMotion) hero?.mixer.update(delta);
    renderPose();
  }

  function setActive(nextActive) {
    active = Boolean(nextActive) && !unavailable;
    if (active && !animationId) {
      resize();
      lastFrameTime = 0;
      animationId = requestAnimationFrame(tick);
    } else if (!active && animationId) {
      cancelAnimationFrame(animationId);
      animationId = 0;
      lastFrameTime = 0;
    }
    if (!active) renderPose();
  }

  if (typeof ResizeObserver === 'function') {
    observer = new ResizeObserver(resize);
    observer.observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    fail();
  });

  parseModels().then((models) => {
    loadedModels = models;
    if (characterModels.some(({ assetName }) => !loadedModels[assetName])) {
      throw new Error('3D character assets are incomplete');
    }
    ready = true;
    setupActors();
    onReady();
    if (active) setActive(true);
  }).catch(fail);

  return {
    setModel(characterId) {
      const nextModel = modelNames[characterId];
      if (!nextModel || nextModel === selectedModel) return;
      selectedModel = nextModel;
      if (ready) setupActors();
    },
    setArmColors(leftColor, rightColor) {
      armColors = { viewerLeft: leftColor, viewerRight: rightColor };
      if (!hero) return;
      setArmHighlightColor(hero.armHighlights.viewerLeft, leftColor);
      setArmHighlightColor(hero.armHighlights.viewerRight, rightColor);
      renderPose();
    },
    setPose(fromPose, toPose = fromPose, progress = 1, reducedMotion = false) {
      const fraction = reducedMotion ? 1 : transitionProgress(progress);
      pose = {
        leftPosition: interpolatePosition(fromPose.leftPosition, toPose.leftPosition, fraction, 'LH'),
        rightPosition: interpolatePosition(fromPose.rightPosition, toPose.rightPosition, fraction, 'RH'),
      };
      renderPose();
    },
    setActive,
    dispose() {
      setActive(false);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}