import messages from '../../data/i18n.json' with { type: 'json' };

export function translate(language, key, values = {}) {
  const message = messages[language]?.[key] ?? messages.vi[key] ?? key;

  return String(message).replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
}