# cache-notice

A Claude Code plugin that tells you, right after each response, whether the prompt cache was reused or broke, and why.

```text
🟢 99.9% ｜ 📥 751,960 ｜ ✍️ 560 ｜ ⏱ 8s ｜ opus-5-5
🟡 22.3% ｜ 📥 22,634 ｜ ✍️ 78,515 ｜ ⏱ 12m 30s ｜ opus-5-5 ｜ low hit: expired 12m 30s > 5m
🔴 1.9% ｜ 📥 4,000 ｜ ✍️ 200,000 ｜ ⏱ 1m 35s ｜ opus-5-5 ｜ cache broke: effort xhigh→high
📈 3 responses ｜ 🟢 91.2% ｜ 📥 2,200,000 ｜ ✍️ 210,000 ｜ 🔴 1 ｜ ⏱ 1m 35s
📊 7 responses ｜ 🟢 96.3% ｜ 📥 6,300,000 ｜ ✍️ 245,000 ｜ 🔴 1 ｜ ⏱ 4m 12s
```

By default only responses that broke the cache get a line. You can also show every response, a summary per turn, keep a history of breaks, and get a push notification on your phone through [ntfy](https://ntfy.sh). A local dashboard edits all of it.

## Install

In Claude Code:

```text
/plugin marketplace add kargnas/cc-plugin-cache-notice
/plugin install cache-notice@cc-plugin-cache-notice
```

Start a new session. Notices appear from the first response, and the dashboard server starts in the background (macOS and Linux). Requires Node.js 20 or later on `PATH`. Nothing is installed with npm: the plugin ships its built files.

## Reading a line

| Part | Meaning |
|---|---|
| 🟢 🟡 🔴 and `%` | Status and hit rate. The hit rate is the share of the whole prompt (`input + cache read + cache write`) read from the cache, rounded down to one decimal |
| 📥 / ✍️ | Tokens read from the cache / written to the cache |
| ⏱ | Time since the previous main response. In a turn summary, the time from your prompt to the last response |
| Model | The model ID without a leading `anthropic/` and without `claude-` |
| Cause | Only on 🟡 and 🔴 lines. See "Causes" |
| 📊 | Turn summary: responses, hit rate of the turn (sum read ÷ sum prompt), tokens read, tokens written, broken responses (when any), duration |
| 📈 | Turn summary so far, after a response that called tools |

- 🔴 means the cache broke. The judgement compares this response with the previous response of the same model: if that response left at least 50,000 tokens in the cache, the cache had not expired, and this response read back less than half of it, the cache broke. A response that adds a large tool result has a low hit rate but still reads the whole previous cache, so it is not a break.
- 🟢 means not broken, and the response reread at least the threshold share of the previous cache or of its whole prompt. 🟡 is every other response: a new conversation, an expired cache, or a prompt too small to judge.
- The cache lifetime is 1 hour when the previous response reported a 1-hour cache write, and 5 minutes otherwise.
- Responses that call tools are reported after the tools finish (`PostToolBatch` hook). The last response of a turn is reported right after it (`Stop` hook). Only the main conversation is judged, not subagents. Responses that Claude Code writes itself (model `<synthetic>`, such as API errors) are skipped.

### Causes

A 🟡 or 🔴 line names a cause only when the transcript shows it. The first match wins:

1. **expired**: more time passed since the previous main response than its cache lifetime (`expired 12m 30s > 5m`).
2. **conversation compacted**: the conversation was compacted between the two responses.
3. **tools**: Claude Code loaded or removed tools between the two responses, which rewrites the cached prompt (`tools +SendMessage`). Added tools get `+`, removed tools get `−`. The line lists 3 names and then the count of the rest (`+2`); history and push `{cause}` keep the same text, and history keeps every name.
4. **model**: the previous main response used another model (`model haiku-5-5→opus-5-5`).
5. **effort**: the two responses used different effort levels (`effort xhigh→high`).
6. **no earlier cache**: there is no previous main response, or it cached nothing.
7. **cause unknown**: none of the above.

## Privacy

What the hook reads from the local transcript: token usage, model, effort level, timestamps, prompt IDs, message IDs, tool call IDs, the types of content blocks (text, thinking, tool call), stop reasons, compaction markers, and the names of tools that Claude Code loaded or removed. It never reads or stores prompt text, response text, thinking, or tool input and output.

What it stores, all in the plugin's data directory (`~/.claude/plugins/data/cache-notice-cc-plugin-cache-notice/`): your settings, the ntfy access token if you set one, the device ID and dashboard URL key, a history of breaks, and hourly counters. A history entry holds the time, device ID, session ID, message ID, model, token counts, hit rate, cause (with tool names for a tools cause), the project folder name, and the push result. The counters (`counts.json`) hold, per UTC hour, how many main responses were judged and how many of them broke, so a break rate can be shown for any time window. They count every judged response whether or not history is kept, and drop hours older than 90 days.

What goes over the network: nothing, unless you turn on one of these.

- **Push**: one HTTPS request per break to the ntfy server you configure, with the title and message from your push format. A topic on the public `ntfy.sh` can be read by anyone who knows its name.
- **Dashboard**: the server listens on `127.0.0.1` only.

## Settings

Open the dashboard with `/cache-notice:dashboard`. Changes are saved immediately and apply from the next response.

| Setting | Default | Meaning |
|---|---|---|
| Show notices | on | Turns every notice on or off |
| Chat line per response | Only when the cache broke | Breaks only, every response, or off |
| Responses that call tools / Final response | on / on | Show the per-response line after each hook. History and push are not affected |
| Turn summary | Off | `end`: 📊 after the last response; `every`: also 📈 after each response that called tools. Independent of the two switches above |
| Push notification (ntfy) | Off | Send 🔴 breaks to ntfy: final response only, or every response. Needs a topic |
| ntfy server / topic | `https://ntfy.sh` / empty | Where pushes go. Push stays off until a topic is set |
| ntfy access token | none | A `tk_…` token for servers that require sign-in. Stored only in a 0600 file. The dashboard shows only whether it is set |
| Push format | chips | See "Push format" |
| Format | Detailed | Detailed shows every part. Compact shows status, hit rate, tokens written, and cause, with short numbers (`200K`) |
| Language | English | Language of the dashboard, chat lines, and pushes: English, 한국어, 简体中文, 日本語, Español, Deutsch, Français |
| Reuse threshold (%) | 50 | A response that rereads less than this share of the reusable cache is a break |
| Minimum reusable tokens | 50,000 | A smaller reusable cache is not judged |
| Minimum rewritten tokens | 0 | No notice when the response wrote less than this to the cache |
| Ignore models | none | No notice when the model ID contains one of these texts (case-insensitive) |
| Keep history | on | Record breaks for the dashboard (latest 200) |
| Start the dashboard automatically | on | Register the dashboard server at each session start. When off, the next session removes it |
| Tailnet / LAN exposure | off | Reserved for device discovery. No effect in this version |

### Push format

The push title, body, ntfy tags, and priority (1 to 5) are configurable. The body has two modes:

- **chips**: pick and order the parts of the chat line: `status`, `hit`, `read`, `write`, `since`, `model`, `cause`, `project`, `host`. The default is the detailed chat line.
- **template**: write the body yourself with placeholders.

Placeholders, in the title and in a template body: `{status}` (emoji), `{statusText}` (word in your language), `{hit}`, `{read}`, `{write}`, `{since}`, `{model}`, `{cause}`, `{project}`, `{host}`, `{line}` (the whole chat line). An unknown placeholder is rejected when you save. An empty title uses `Prompt cache broke · {project}` in your language. Pushes use ntfy's JSON publishing, so titles can use any language.

## Dashboard

Each Claude Code session start makes sure the dashboard server is registered with launchd (macOS LaunchAgent `as.kargn.cache-notice`) or systemd (`cache-notice.service` user unit). The service manager owns it, so it keeps running after the session ends.

| Command | Does |
|---|---|
| `/cache-notice:dashboard` | Starts the server if needed, prints its address, and opens it in the browser |
| `/cache-notice:dashboard stop` | Stops it until the next session (or for good when automatic start is off) |
| `/cache-notice:dashboard status` | Shows automatic start, service, server, and address |
| `/cache-notice:dashboard url` | Prints the address |

The server listens on `127.0.0.1:47830`. Every page sits under a random key in the address (`http://127.0.0.1:47830/<key>/`), requests with another `Host` are refused, and changes must come from the dashboard's own page. If another program uses port 47830, the server logs the reason and the service manager retries. The log is `server.log` in the plugin's data directory.

## T3 Code

T3 Code hides the notices of the `Stop` hook and shows a multi-line notice as one row. A small wrapper fixes both.

```text
/cache-notice:t3 install
```

This writes `~/.local/bin/cache-notice-t3` and points every enabled Claude instance in T3 Code that runs the default `claude` to it. Instances that run another program are left alone. `/cache-notice:t3 status` shows which instances use it, and `/cache-notice:t3 uninstall` restores each instance's previous binary path. With the wrapper, T3 does not notice Claude updates, so open a new thread after you update Claude.

The wrapper keeps working when the plugin is gone: it then runs `claude` unchanged.

## Uninstall

1. If you installed the T3 Code wrapper, run `/cache-notice:t3 uninstall` first.
2. Run `/plugin uninstall cache-notice@cc-plugin-cache-notice`.

Claude Code deletes the plugin's data directory. Within a minute, the dashboard server notices, removes its launchd job or systemd unit, and exits. If the server was not running at that moment, remove the job yourself: `launchctl bootout gui/$(id -u)/as.kargn.cache-notice; rm ~/Library/LaunchAgents/as.kargn.cache-notice.plist` on macOS, or `systemctl --user disable --now cache-notice.service; rm ~/.config/systemd/user/cache-notice.service` on Linux.

## Development

```bash
npm ci
npm run check   # tests, dist/ freshness, public-repository scan
npm run build   # rebuild dist/ after changing src/, web/, or locales/
claude plugin validate .
```

`dist/` is committed because a plugin install runs no build step. See `AGENTS.md` for the rules and `docs/facts/` for the platform behavior the code relies on.

## License

GPL-3.0-only. See `LICENSE`.
