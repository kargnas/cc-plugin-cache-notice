import assert from "node:assert/strict";
import test from "node:test";
import { scanText } from "../scripts/hygiene.mjs";

const join = (...parts) => parts.join("");

test("the public-repository scan flags private hosts, emails, and home paths, and allows the documented examples", () => {
  const flagged = [
    join("https://my-laptop.", "tail1234", ".ts", ".net:47830"),
    join("100.", "101.2.3"),
    join("https://", "ntfy", ".private.dev/topic"),
    join("someone", "@", "company.io"),
    join("cat /", "Users", "/someone/file"),
    join("ls /", "home", "/someone"),
    join("C:\\", "Users", "\\someone\\.claude"),
    join('"C:\\\\', "Users", '\\\\someone"'),
    join("https://other.", "zz", ".gg"),
    join("http://ai-proxy.", "zz", ".gg"),
    join("ai-proxy.", "zz", ".gg"),
  ];
  for (const text of flagged) assert.equal(scanText(text).length, 1, text);
  const allowed = [join("https://example", ".ts.net"), "Host must be *.ts.net", "https://ntfy.sh/topic", "https://ntfy.example.com", join("dev", "@example.com"), "~/projects/x", "%USERPROFILE%\\.local\\bin", "C:\\Program Files\\nodejs\\node.exe", "cache-notice@cc-plugin-cache-notice", "https://ai-proxy.zz.gg", "https://ai-proxy.zz.gg/v1"];
  for (const text of allowed) assert.deepEqual(scanText(text), [], text);
});
