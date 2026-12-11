export function optionValue(argv, name) {
  const index = argv.indexOf(name);
  return index === -1 ? null : argv[index + 1] ?? null;
}

export function withoutOption(argv, name) {
  const index = argv.indexOf(name);
  return index === -1 ? [...argv] : [...argv.slice(0, index), ...argv.slice(index + 2)];
}

export async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

export function parseHookInput(text) {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("the hook input is not valid JSON");
  }
}
