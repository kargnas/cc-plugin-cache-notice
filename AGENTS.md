# AGENTS.md

Rules for coding agents working in this repository. `README.md` owns the user contract: install, what the plugin reads, what it sends, and the settings. This file owns how to change the code without breaking that contract.

## What this repository is

`cache-notice` is a Claude Code plugin. After each main-conversation response, a hook reads the local transcript, decides whether the prompt cache was reused or broke, and shows one line in the chat. A local dashboard server edits settings on this device and on paired devices.

| Path | Holds |
|---|---|
| `.claude-plugin/` | Plugin and marketplace manifests |
| `hooks/hooks.json` | `PostToolBatch`, `Stop`, and `SessionStart` hooks |
| `commands/` | Slash commands (`/cache-notice:…`) |
| `src/` | Hook, judge, settings, push, server, and CLI source |
| `web/` | Dashboard source (React, Tailwind CSS 4, react-i18next) |
| `locales/` | One JSON file per language. Hook, server, and dashboard share them |
| `dist/` | Built output. Committed, because a plugin install runs no build step |
| `test/` | `node --test` suites |

## Commands

- `npm test` runs the test suites.
- `npm run build` regenerates `dist/`.
- `npm run check` is the gate. Run it before every commit. It rebuilds and fails when `dist/` differs from the fresh build, type-checks `web/`, runs the tests, and fails on the public-repository scan below.
- `npm run deploy -- <ssh-host>...` updates the installed plugin on each device and restarts its dashboard server. See Releases.
- `claude plugin validate .` checks the manifests. Run it after you change `.claude-plugin/`, `hooks/`, or `commands/`.

## Rules

Each rule names the check that enforces it. A rule without a check needs judgment, so it shows the failure it prevents.

### The hook never hurts the conversation

A hook runs inside every Claude Code turn. A slow hook delays every user, and a broken hook prints an error after every response.

- Every hook in `hooks/hooks.json` has a timeout, and each one exits 0 on internal errors.
- `PostToolBatch`, `Stop`, and the compaction notice (`SessionStart` with matcher `compact`, which runs `dist/hook.mjs`) write nothing to stdout except one JSON object with `systemMessage`. The lifecycle `SessionStart` hook (`dist/session-start.mjs`) writes nothing to stdout, because Claude Code adds plain `SessionStart` stdout to the context.
- The compaction notice runs on `SessionStart`, never on `PostCompact`: Claude Code puts `PostCompact` output into the next request (`docs/facts/claude-code.md`).
- Errors go to `${CLAUDE_PLUGIN_DATA}/server.log`, never to the chat.
- Failure this prevents: a settings file with a stale key makes the hook throw, and the user sees a hook error after every response until they find the file.

### Judge only from facts in the transcript

- The cache-reuse rule lives in one module, and every caller imports it. Never copy its threshold values.
- A cause (expired, compaction, model change, effort change, no previous cache) is reported only when a transcript fact shows it. If no fact matches, the line says the cause is unknown. Do not add a cause that the transcript cannot prove.
- Causes are entries in one table. Add a cause by adding an entry and its fact test, not by adding a branch at the place where the line is rendered.

### Read the minimum, send nothing by default

- The hook reads `usage`, `model`, `effort`, `gitBranch`, response IDs, stop reasons, content block types, the name of a server tool call, tool call IDs, timestamps, prompt IDs, compaction markers, and from `api-request` and `api-request-shape` records the shape hash, a hash of the request settings, the message-block hashes, the tool names, and a hash of the system prompt. From Claude Code's model call record next to the transcript (`<session>/subagents/model-calls/calls.jsonl.record`) it reads only compaction calls: the model, effort, timestamps, line IDs, prompt ID, and usage, never the summary instruction in `sent.turns` and the meta line. It never reads or stores prompt text, response text, or tool output. Tests feed a transcript and a model call record with secret marker text and assert that the marker appears in no output and no file.
- Nothing leaves the machine unless the user turns it on: ntfy push, network exposure of the dashboard server, or a ZGAP login. A ZGAP lookup sends response IDs and a time, never content.
- The hook never calls the network except the ntfy push. Gateway lookups run in the dashboard server.
- The ntfy token, the ZGAP tokens, and peer tokens are returned by no API and are sent to no peer.
- If you change what is read or sent, update the README section about privacy in the same commit.

### Plugin paths change on every update

- `${CLAUDE_PLUGIN_ROOT}` is a new directory after each update. Never write state there, and never let anything outside Claude Code point into it.
- State lives in `${CLAUDE_PLUGIN_DATA}`. The launchd job, the systemd unit, the Windows scheduled task, and the T3 Code wrapper start through stable launchers that read `${CLAUDE_PLUGIN_DATA}/current-root`. On Windows the task's launcher is the code in its own command line, because the data directory, and any file in it, is gone after an uninstall.
- The T3 wrappers live in `~/.local/bin`, so they survive an uninstall. When the plugin is gone, each runs the program its instance ran before, the real `claude` or the instance's own program, unchanged. A wrapper of an instance with its own program never falls back to bare `claude`, because that program may route Claude through a gateway.
- The shared wrapper calls `bin/t3-claude`, and an instance's own wrapper calls `bin/t3-relay` with its program. Never add an argument to a launcher that a deployed wrapper already calls: a session that started before an update rewrites the launchers with the old text on resume, clear, or compact.
- In slash commands, write `${CLAUDE_PLUGIN_ROOT}` and `${CLAUDE_PLUGIN_DATA}` in the Markdown body and pass them as arguments. The Bash tool does not receive them as environment variables.

### Every lifecycle step converges

`SessionStart`, service registration, `tailscale serve`, the T3 install, and server self-cleanup each read the current state and apply only the difference. Running one twice changes nothing. A run that stopped halfway is repaired by the next run. Tests run each step twice and from a half-finished state, with a temporary `HOME` and an injected command runner.

### Network exposure is a trust boundary

- The dashboard binds `127.0.0.1`. Every page and API path sits under the device's URL key. Every request checks `Host`, and every mutating request checks `Origin`.
- A fresh install never opens a non-loopback port and never changes Tailscale configuration. Tailnet and LAN exposure are settings that the user turns on, and both default to off.
- The unauthenticated peer endpoint `hello` returns identity only: app, version, protocol, device ID, and name.
- A pairing code is shown only on the device that owns it. It is single use, it expires, and wrong attempts lock it. It never travels over the network except when a user types it on another device.
- The browser talks only to its own local server, which calls peers. Do not add CORS headers.

### One validator for every way settings arrive

The local dashboard, the peer `PATCH`, and the settings file all go through the same validator table. Unknown keys are rejected with their names, because that is how an older peer reports a version mismatch. When a stored setting changes shape, ship a migration that rewrites the stored file once, with a test. Code that reads both the old and the new shape is not allowed.

### Every dashboard feature spans all paired devices

The maintainer often opens one device's dashboard to manage every paired device. Every new dashboard screen, setting, list, or action must work across this device and all paired devices by default, never as a local-only view:

- Expose matching authenticated `/peer/v1/…` endpoints and aggregate or dispatch through `src/server/fleet.mjs`, respecting `ScopePicker` (defaulting to all devices) or merging across every paired device as `Report` does.
- Validate remote peer responses, degrade cleanly when a paired device is unreachable or runs an older version without the endpoint, and cover multi-device reads and writes in `test/fleet.test.mjs`.
- The only local-only exceptions are secrets that must never leave a device (ntfy access token, ZGAP sign-in tokens, pairing tokens) and browser-only UI preferences (theme).

### Strings and line prefixes

- Every user-facing string is a key in `locales/*.json`. English is the source. A test fails when a key is missing from any language.
- Every chat line starts with an emoji from the prefix list that the T3 wrapper uses to find cache lines. A test renders every line kind and checks the first character against that list.

### The dashboard previews with the hook's own code

The chat-line preview, the push preview, and the report import `src/lines.mjs`, `src/push-content.mjs`, `src/template.mjs`, `src/i18n.mjs`, and `src/server/samples.mjs` into the browser bundle, so a preview shows exactly what the hook sends. Keep those modules and their imports free of Node built-ins: network and `os` code for pushes lives in `src/push.mjs`. Failure this prevents: Vite only warns about a Node import, the build passes, and the dashboard fails in the browser.

### The dashboard acts like a native Mac app

The dashboard follows these interaction rules of the `design-native-mac-magpie` skill: R1, R2, R3, R4, R7, R10, and R17. The touch target sizes and the phone layout stay, because the same page opens in a phone browser.

- Controls and navigation show the arrow cursor. Only links that open a URL keep the pointing hand. `test/web-rules.test.mjs` fails on `cursor-pointer`.
- A choice of one value is a `PopUpButton`, never a `<select>`. The same test fails on `<select>`.
- Content (values, messages, errors, help, paths, codes) can be selected and copied, and chrome cannot. The base layer in `web/src/styles.css` sets this. Add `select-text` to content that sits in a `div` or `span`.
- A row that reacts to a click ignores a click that ends a text selection (`endsTextSelection`).
- A click never moves what is under the pointer. Opening a row adds content only below it, the chat preview keeps the height of five lines, a reset button never pushes its control aside, and programmatic focus uses `preventScroll`.
- A list that is reordered by dragging also moves with Option+↑ and Option+↓.
- Failure this prevents: a design skill for websites adds `cursor-pointer` and a native `<select>`, and the dashboard stops feeling like the rest of the Mac.

### Dependencies are bundled

Runtime dependencies are bundled into `dist/` without minification, so a reviewer can read them, and `package.json` lists every package under `devDependencies`. At install, Claude Code tries to install a plugin's `dependencies` into its cached copy, and it prints a warning on every install when the lockfile holds a package it refuses (`docs/facts/claude-code.md`). `test/dist.test.mjs` fails when `package.json` has `dependencies`. Before you add a dependency, check that its GitHub repository has at least 50 stars and recent releases, and say why a few lines of code could not replace it.

### Public repository hygiene

`npm run check` scans tracked files for tailnet host names, MagicDNS suffixes, private server URLs, email addresses, and absolute home paths. Use `example.ts.net`, `ntfy.example.com`, and `~/` in examples. Test fixtures are built in the test, never copied from a real transcript.

### Platform facts

Claude Code and T3 Code behave in ways their docs do not state. Notes live in `docs/facts/`, with the version and how each fact was confirmed. Read them before you change hook output or the T3 wrapper. Add a fact in the same commit that relies on it.

## Done means proven on the real thing

A green `npm run check` is necessary, not sufficient. Also run the checks that match your change:

| You changed | Also run |
|---|---|
| Hook output or judging | Claude Code with `--plugin-dir .` on a real session, and read the line in the chat |
| Server lifecycle or launchers | Install, update by changing `version`, and uninstall on a scratch `HOME`. Confirm that nothing stays running |
| The Windows task or the T3 wrapper on Windows | On a Windows machine: SessionStart, a version change, `dashboard stop`, and deleting the data directory both while the server runs and while it is stopped (then run the task). Run the wrapper with `--output-format stream-json` and read the notices. Start a T3 server with the wrapper as the binary path and confirm that no `checkClaudeProviderStatus` span in `userdata/logs/server.trace.ndjson` says `health check failed` |
| Fleet or pairing | Two server instances with different data directories and ports. Discover, pair, apply, reject an unknown key, unpair |
| Push format | One real publish to a throwaway ntfy topic, read back with `?poll=1` |
| Dashboard | A browser at 375, 800, and 1280 px wide, in light and dark themes, in English and one other language |

Report each command with its exit code. If you could not run a check, say which check and why.

## Code

- Node 20 or later, ES modules only.
- Write no comments, except for a constraint that the code cannot express, such as an external API limit. Rename or restructure instead.
- Tests assert what a user of the module can observe, such as return values, errors, files written, and requests sent. A test that breaks when only the internals change is rewritten.
- Remove code that a change makes unused in the same commit. Leave no compatibility shims and no notes about removed code.

## Releases

`version` in `.claude-plugin/plugin.json` pins every install to that version. A change to `dist/`, `hooks/`, or `commands/` that ships without a version bump never reaches users. Bump `version` in the same pull request.

A change that the maintainer asks for is already approved for merge and deploy. When its pull request passes `npm run check`, squash-merge it and deploy it in the same task, without asking again. Say in the pull request and in your reply which checks from "Done means proven on the real thing" you could not run, and why.

After every merge into `main`, deploy to the maintainer's devices with `npm run deploy -- <ssh-host>...`. The maintainer names the hosts. Ask when you do not know them.

- The script reads how each device installed the plugin. A local-path marketplace checkout fast-forwards `main`. A GitHub marketplace runs `claude plugin marketplace update` and `claude plugin update`. Then it runs SessionStart and waits for the dashboard server to report the new version.
- It exits non-zero when a device is unreachable, when its checkout is not on `main` or has uncommitted changes, or when its server still runs the old version. Report every device's line. Never reset, stash, or switch the branch of a device's checkout to make it deploy.
- Claude Code sessions that are already open keep the old hooks until they restart.
- Deploy only what is merged. A pull request branch never goes to a device.

## Git

- Work on a branch and open a pull request. Do not push to `main`.
- Commit titles follow Conventional Commits in Korean, such as `feat: 푸시 템플릿 미리보기 추가`. Bodies explain why. Non-trivial commits carry Lore trailers (`Decision:`, `Tested:`, `Rejected:`).
- Stage files by name. Never run `git add .` or `git commit -a`.
- `.agents/ai-tasks/` holds local plans and specs. It is ignored and never committed.
