# Security

## Reporting a vulnerability

Please report security issues privately to the repository owner rather than posting exploit details in a public issue. Do not include real credentials or personal data in reports.

## Review record — 2026-12-22

This is a focused source/configuration review, not a penetration test or a guarantee that every vulnerability is absent.

- `npm audit --audit-level=moderate`: 0 known vulnerabilities in the dependency tree.
- `npm audit --omit=dev --audit-level=moderate`: 0 known vulnerabilities among production dependencies.
- The application is static and client-side: it has no backend, account system, API keys, or network service required for core gameplay. Settings and local quiz scores are stored in browser `localStorage`; they are not secrets and remain on the player's device.
- The optional OpenGame view runs in an iframe with `sandbox="allow-scripts"` and without same-origin privileges. The language bridge checks that incoming messages originate from the parent window. It sends messages to `*` because a sandboxed iframe has an opaque origin; bridge-provided HUD strings are rendered as text nodes, not HTML.
- The Pages workflow has minimal job permissions and pins each third-party action to a full commit SHA. It deploys only from the repository's default branch.
- `.gitignore` excludes dependencies, generated build output, IDE metadata and logs. In particular, do not publish local browser profiles or caches; the generated `dist/` directory is intentionally rebuilt by CI.

## Remaining limitations

- The audit did not include a formal SAST/DAST scan, browser penetration test, or verification of GitHub repository/Pages settings. GitHub Actions and the live deployment still need to be observed after the workflow is pushed.
- Run `npm audit` periodically and review/pin updated GitHub Actions by trusted release commit SHA when upgrading them.
- User-provided text and saved scores are handled in the browser. Do not add analytics, remote persistence, or third-party runtime requests without reviewing privacy and security implications.