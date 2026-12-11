export const PLACEHOLDERS = Object.freeze(["status", "statusText", "hit", "read", "write", "ttl", "since", "model", "advisor", "cause", "project", "host", "line"]);

const PLACEHOLDER = /\{([A-Za-z]+)\}/g;

export const placeholderNames = (template) => [...template.matchAll(PLACEHOLDER)].map((match) => match[1]);

export const unknownPlaceholders = (template) => [...new Set(placeholderNames(template).filter((name) => !PLACEHOLDERS.includes(name)))];

export const renderTemplate = (template, values) => template.replace(PLACEHOLDER, (match, name) => (Object.hasOwn(values, name) ? values[name] : match));
