# cache-notice

A Claude Code plugin that tells you, right after each response, whether the prompt cache was reused or broke, and why.

<p align="center">
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/t3-code-dark.webp">
  <img src="docs/screenshots/t3-code-light.webp" alt="The same notices in a T3 Code thread, one notice per line">
</p>
<p align="center">
  <img width="946" height="334" alt="image" src="https://github.com/user-attachments/assets/18bb4a3f-51b6-4798-b0d2-bb00cd9f8cf2" />
</p>
<p align="center">
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/dashboard-report-dark.webp">
  <img src="docs/screenshots/dashboard-report-light.webp" alt="Dashboard report: tokens written per hour on a bar chart stacked by cause, and the breaks of the busiest hour">
</p>
<p align="center"><sub>Claude Code with <b>Chat line per response</b> set to every response and <b>Turn summary</b> at the end of the turn</sub></p>

```text
🟢 99.9% ｜ 📥 751,960 ｜ ✍️ 560 ｜ ⏳ 1h ｜ ⏱ 8s ｜ opus-5-5
🟡 22.3% ｜ 📥 22,634 ｜ ✍️ 78,515 ｜ ⏳ 5m ｜ ⏱ 12m 30s ｜ opus-5-5 ｜ low hit: expired 12m 30s > 5m
🔴 1.9% ｜ 📥 4,000 ｜ ✍️ 200,000 ｜ ⏳ 1h ｜ ⏱ 1m 35s ｜ opus-5-5 ｜ cache broke: effort xhigh→high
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

Start a new session. Notices appear from the first response, and the dashboard server starts in the background (macOS, Linux, and Windows). Requires Node.js 20 or later on `PATH`. Nothing is installed with npm: the plugin ships its built files.

## Reading a line

| Part | Meaning |
|---|---|
| 🟢 🟡 🔴 and `%` | Status and hit rate. The hit rate is the share of the whole prompt (`input + cache read + cache write`) read from the cache, rounded down to one decimal |
| 📥 / ✍️ | Tokens read from the cache / written to the cache |
| ⏳ | Lifetime of the cache this response wrote, in the first request when it called the advisor: 1 hour or 5 minutes, from `cache_creation`. Left out when the response wrote nothing to the cache, because the response then does not say which lifetime the cache has |
| ⏱ | Time since the previous main response. In a turn summary, the time from your prompt to the last response |
| Model | The model ID without a leading `anthropic/` and without `claude-` |
| 🔍 advisor | The response called the advisor tool, which Claude Code offers when `advisorModel` is set in its settings. Shown only on those responses |
| Cause | Only on 🟡 and 🔴 lines. See "Causes" |
| 📊 | Turn summary: responses, hit rate of the turn (sum read ÷ sum prompt), tokens read, tokens written, broken responses (when any), duration |
| 📈 | Turn summary so far, after a response that called tools |

- 🔴 means the cache broke. The judgement compares this response with the previous response of the same model: if that response left at least 50,000 tokens in the cache, the cache had not expired, and this response read back less than half of it, the cache broke. A response that adds a large tool result has a low hit rate but still reads the whole previous cache, so it is not a break.
- 🟢 means not broken, and the response reread at least the threshold share of the previous cache or of its whole prompt. 🟡 is every other response: a new conversation, an expired cache, a prompt too small to judge, or a break whose cause you excluded (see "Causes").
- The cache lifetime is 1 hour when the previous response reported a 1-hour cache write, and 5 minutes otherwise.
- A response that calls the advisor is several requests in one message: the request before the advisor, the advisor, and the request after it. The transcript adds up the two requests of the main model, and keeps the advisor's tokens apart. The line and the judgement use the first request, which is the one that reuses the previous response's cache, so a break in it is not hidden by the second request rereading what the first one wrote. The next response is compared with the cache that the last request left.
- Responses that call tools are reported after the tools finish (`PostToolBatch` hook). The last response of a turn is reported right after it (`Stop` hook). Only the main conversation is judged, not subagents. Responses that Claude Code writes itself (model `<synthetic>`, such as API errors) are skipped.
- A compaction is reported right after it (`SessionStart` hook with the `compact` source): after `/compact`, after an automatic compaction, and when T3 Code compacts an idle thread. The line shows the request that wrote the summary, compared with the last main response before it. Claude Code keeps that request out of the transcript and records it next to it (`<session>/subagents/model-calls/calls.jsonl.record`); a Claude Code version that does not write this record gets no compaction line. The line follows **Chat line per response** and **Show notices** only, and a compaction is not counted, kept in the history, or pushed.

### Causes

A 🟡 or 🔴 line names a cause only when the transcript shows it. The first match wins:

1. **expired**: more time passed since the previous main response than its cache lifetime (`expired 12m 30s > 5m`).
2. **conversation compacted**: the conversation was compacted between the two responses.
3. **system prompt changed**: the system prompt of this request differs from the previous request's.
4. **tools**: the request has tools that the previous request did not have, or lacks some it had (`tools +SendMessage`). Added tools get `+`, removed tools get `−`. The line lists 3 names and then the count of the rest (`+2`); history and push `{cause}` keep the same text, and history keeps every name.
5. **model**: the previous main response used another model (`model haiku-5-5→opus-5-5`).
6. **effort**: the two responses used different effort levels (`effort xhigh→high`).
7. **no earlier cache**: there is no previous main response, or it cached nothing.
8. **request unchanged**: Claude Code sent the same tools, system prompt, request settings, and earlier messages as in the previous request, so the cache was lost outside Claude Code, for example when a gateway switched accounts.
9. **cause unknown**: none of the above.

Causes 3, 4, and 8 compare the request records that Claude Code writes into the transcript for each API request (`api-request` and `api-request-shape`). A transcript without them, from an older Claude Code, gets none of these three.

You can stop counting a cause as a break, for example a compacted conversation, which always rewrites the cache. Check it under **Settings › Break rule › Causes that are not breaks** on the dashboard. A break with a checked cause gets 🟡 and `low hit` instead of 🔴, sends no push, adds no history entry, and does not count as a break in the counters or in the turn summary. Only the causes above can be checked, because the gateway's causes are found later, in the dashboard.

When you route Claude Code through a ZGAP gateway and connect it, the dashboard's break history can explain some 🔴 breaks that the transcript cannot. See "Causes from the gateway".

## Privacy

What the hook reads from the local transcript: token usage, model, effort level, git branch (`gitBranch`), timestamps, prompt IDs, message IDs, tool call IDs, the types of content blocks (text, thinking, tool call), the name of a server tool call (to see an advisor call), the token usage of each request inside a response, stop reasons, compaction markers, and, from the records of each API request, the tool names, the request settings, and hashes of the system prompt and the messages. After a compaction, it reads from Claude Code's record of side requests next to the transcript only the compaction request: its model, effort level, times, prompt ID, and token usage, not the summary instruction stored with it. It compares the system prompt only as a hash and keeps the hash in memory while the hook runs. It never reads or stores prompt text, response text, thinking, or tool input and output.

What it stores, all in the plugin's data directory (`~/.claude/plugins/data/cache-notice-cc-plugin-cache-notice/`): your settings, per-session metadata and overrides under `sessions/` (session ID, project folder name, git branch, model, first/last seen times, and any per-session chat-line overrides — kept for 7 days, or 30 days when a session has overrides, up to 200 sessions), the ntfy access token if you set one, the device ID and dashboard URL key, a history of breaks, hourly counters, and the paired devices (`peers.json`: ID, name, addresses, and the token shared with each). A history entry holds the time, device ID, session ID, message ID, model, token counts, hit rate, whether the response called the advisor, cause (with tool names for a tools cause), the project folder name, the push result, and the cache-notice version that recorded it. Entries older than 90 days are dropped. The counters (`counts.json`) hold, per UTC hour, how many main responses were judged and how many of them broke, so a break rate can be shown for any time window. They count every judged response whether or not history is kept, and drop hours older than 90 days. After a ZGAP connection, `zgap.json` holds the gateway address and the sign-in tokens, and `device.json` also holds the random device ID that the gateway knows this device by. Both files are readable only by you (mode 0600). On Windows the data directory is `%USERPROFILE%\.claude\plugins\data\cache-notice-cc-plugin-cache-notice\`, and its files inherit the permissions of the folders above them instead: in a default user profile, SYSTEM and administrators can read them too.

What goes over the network: nothing, unless you turn on or use one of these.

- **Push**: one HTTPS request per break to the ntfy server you configure, with the title and message from your push format. A topic on the public `ntfy.sh` can be read by anyone who knows its name.
- **Dashboard**: the server listens on `127.0.0.1` only, unless you turn on Tailnet or LAN (see "Devices").
- **Device discovery**, when the dashboard's Devices screen looks for devices: one `hello` request to port 47830 of each online device in your tailnet, and one mDNS query on the local network. These requests carry nothing about you.
- **Paired devices**: a device you paired can read this device's settings, install status (the plugin version and folder, the settings file path, and each Claude instance in T3 Code with the program it runs), recent session metadata and per-session overrides (session ID, project folder name, git branch, model, first/last seen times, and override values), history entries with the time of the oldest kept entry, and hourly counters, and change its settings and per-session overrides. The ntfy access token, the pairing tokens, and the ZGAP tokens are never sent to it.
- **ZGAP gateway**, only after you click Connect ZGAP on the dashboard and approve the sign-in in your browser. Only the dashboard server calls the gateway, never the hook inside your conversation:
  - To sign in: this device's host name, OS name, OS version, and CPU architecture, the random device ID, and a one-time PKCE challenge. The gateway shows them on its connected-devices page.
  - While the break history is open: the message IDs of the breaks in the shown time window, and one time: the start of that window minus one hour, because the gateway records when a request started and the transcript records when its response arrived. Never prompt text, response text, or anything else from the transcript. One request covers at most 200 IDs, and answers are kept in memory for 10 minutes, so reopening the history does not ask again.
  - To stay signed in: the refresh token, when the access token is about to expire or is refused.

  Click **Disconnect** under **Settings › ZGAP gateway** on the dashboard to stop all of it. Disconnecting deletes the tokens on this device. The gateway has no sign-out call for this client, so the device session stays on the gateway's connected-devices page until it expires or you remove it there.

## Settings

Open the dashboard with `/cache-notice:dashboard`. A change is saved as soon as you make it and applies from the next response (see "Dashboard").

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/dashboard-settings-dark.webp">
  <img src="docs/screenshots/dashboard-settings-light.webp" alt="Settings screen of the dashboard: a chat preview above the chat notice settings">
</picture>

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
| Causes that are not breaks | none | A break with a checked cause gets 🟡 instead of 🔴, with no push and no history entry (see "Causes") |
| Keep history | on | Record breaks for the dashboard (kept for 90 days) |
| Start the dashboard automatically | on | Register the dashboard server at each session start. When off, the next session removes it |
| Let other devices find this one: Tailnet / LAN | off / off | See "Devices" |
| Theme | System | System, Light, or Dark. Kept in the browser, not in the settings file |
| Gateway address | `https://ai-proxy.zz.gg` | ZGAP gateway that "Causes from the gateway" asks. Must be https (http only on this machine). Changing it disconnects ZGAP on that device |

### Per-session settings

You can override **Chat line per response** (`lines`), **Responses that call tools** (`tools`), and **Final response of a turn** (`final`) for an individual session, without changing other sessions. Unset options follow that device's global settings. Like the global versions of these three settings, per-session overrides affect chat lines only — break history, hourly counters, and push notifications are not affected. Turning **Show notices** off globally still hides lines in every session on that device.

From inside a Claude Code session:

```text
/cache-notice:session                                        # show this session's effective settings
/cache-notice:session lines off|breaks|all|default           # override chat line per response
/cache-notice:session tools on|off|default                   # override responses that call tools
/cache-notice:session final on|off|default                   # override final response of a turn
/cache-notice:session lines breaks tools off                 # set several in one call
/cache-notice:session reset                                  # clear all overrides for this session
```

You can also view recent sessions across this device and every paired device on the dashboard's **Sessions** screen (filtered with the device picker at the top) and edit or reset their overrides with Undo.

### Push format

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/dashboard-push-dark.webp">
  <img src="docs/screenshots/dashboard-push-light.webp" alt="Push notifications screen: ntfy delivery settings, the parts of the message, and a notification preview">
</picture>

The push title, body, ntfy tags, and priority (1 to 5) are configurable. The body has two modes:

- **chips**: pick and order the parts of the chat line: `status`, `hit`, `read`, `write`, `ttl`, `since`, `model`, `advisor`, `cause`, `project`, `host`. The default is the detailed chat line.
- **template**: write the body yourself with placeholders.

Placeholders, in the title and in a template body: `{status}` (emoji), `{statusText}` (word in your language), `{hit}`, `{read}`, `{write}`, `{ttl}` (`—` when the response wrote no cache), `{since}`, `{model}`, `{advisor}` (the word for advisor when the response called it, otherwise `—`), `{cause}`, `{project}`, `{host}`, `{line}` (the whole chat line). A title or body with an unknown placeholder is not saved, and the field says why. An empty title uses `Prompt cache broke · {project}` in your language. Pushes use ntfy's JSON publishing, so titles can use any language.

## Dashboard

Each Claude Code session start makes sure the dashboard server is registered with launchd (macOS LaunchAgent `as.kargn.cache-notice`), systemd (`cache-notice.service` user unit), or Task Scheduler (Windows task `as.kargn.cache-notice`, which starts at sign-in and runs without a window and without elevation). The service manager owns it, so it keeps running after the session ends. Task Scheduler does not restart a server that stopped, so on Windows the next session start does.

| Command | Does |
|---|---|
| `/cache-notice:dashboard` | Starts the server if needed, prints its address, and opens it in the browser |
| `/cache-notice:dashboard stop` | Stops it until the next session (or for good when automatic start is off) |
| `/cache-notice:dashboard status` | Shows automatic start, service, server, and address |
| `/cache-notice:dashboard url` | Prints the address |

The server listens on `127.0.0.1:47830`. Every page sits under a random key in the address (`http://127.0.0.1:47830/<key>/`), requests with another `Host` are refused, and changes must come from the dashboard's own page. If another program uses port 47830, the server logs the reason and the service manager retries (on Windows, the next session start). The log is `server.log` in the plugin's data directory.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/dashboard-report-dark.webp">
  <img src="docs/screenshots/dashboard-report-light.webp" alt="Report screen: tokens written in each hour of the last 24 hours, stacked by cause, with the break count under each bar and the breaks of the busiest hour below">
</picture>

| Screen | Shows |
|---|---|
| Settings | The settings above for the devices chosen at the top: all devices (the default), this device, or one paired device. Search finds a setting by name or by a word people use for it, and a preview shows the chat lines with your changes. **Dashboard and history** also shows the install status of each chosen device: the plugin version and folder, the settings file, and which Claude instances in T3 Code run the wrapper |
| Sessions | Recent Claude Code sessions for the devices chosen at the top (all devices by default, this device, or one paired device), showing each session's project folder, git branch, device name (when viewing all devices), model, last activity, and session ID, with per-session overrides for **Chat line per response**, **Responses that call tools**, and **Final response of a turn**, plus one-click reset with Undo |
| Push notifications | When to push, the ntfy server, topic, and token, and the push format, with a notification preview and a test push. The token and the test push work on this device only |
| Report | Breaks of the last 6 hours to 7 days from this device and every reachable paired device: the break count from the history, and the response count and break rate when every device has counted responses for the whole window (otherwise the report says which device started counting later); a bar chart of the tokens written in each time slot, stacked by cause, with the amount on top of each bar and the break count under it (a slot is 5 minutes to 1 day, the shortest that fits the window on the screen; drag across the chart to zoom; time before every device kept its history is striped; a dashed line marks a version change, the first break a device records with a newer cache-notice version, or with ZGAP connected a newer client version); under it, the breaks of one bar with one shape and color per cause, the bar that wrote the most until you click another, and **Copy**, which copies that bar's time, break count, tokens, and causes as text with a link to this repository; a table of causes; a table of devices, when the breaks came from more than one device; and each break with what changed, such as `+SendMessage`, and an Advisor badge on breaks of responses that called the advisor. Under the device name, each break shows the cache-notice version that recorded it and, with ZGAP connected, the client and version that sent the request (`magpie 0.12.0`). Click a cause in the legend to hide it from the chart until you reopen the report, click a row of the cause table or the device table to show only that cause or device (the cause table then counts only the chosen device, and the device table only the chosen cause), point at a break in the list to mark it in the chart, and click the totals or **Show all** to go back to every break of the window |
| Devices | Found and paired devices, Discover, Pair and Unpair, this device's pairing code, and the Tailnet and LAN switches |

On Settings and Push notifications, a change is saved as soon as you make it, and a text field saves when you leave it or press Enter. The ntfy access token is the exception: it has its own buttons to save or clear it. The picker at the top chooses where changes go. It starts on all devices, which means this device and every paired device. You can choose this device or one paired device instead. When the chosen devices disagree on a setting, the setting shows Mixed and lists each device's value, and a value you choose goes to every device. Click Mixed and choose a device to give its value to every other device, with Undo for a few seconds. Only the setting you change is sent, also inside a group such as the push format, so every other setting keeps each device's own value. A checkbox under **Causes that are not breaks** adds or removes only its own cause on each device. When a device refuses a change or cannot be reached, the setting names that device and the reason, and offers to try again when a device could not be reached. Resetting a setting to its default offers Undo for a few seconds.

## Devices

One dashboard can change the settings of your other devices that run cache-notice, one device or all of them at once, and the break history can include every paired device.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/dashboard-devices-dark.webp">
  <img src="docs/screenshots/dashboard-devices-light.webp" alt="Devices screen: this device, a paired device, and a device found in the tailnet">
</picture>

### Let other devices find this one

Both switches are off after install, and other devices can connect to this one only after you turn one on. They are on the dashboard's Devices screen, and the server applies them at once and again at every start.

| Switch | What it does |
|---|---|
| Tailnet | Runs `tailscale serve --bg --https=47830 http://127.0.0.1:47830`, so devices in your tailnet reach this one at `https://<device>.example.ts.net:47830` over HTTPS. Tailnet only, never Funnel. Turning it off removes that entry |
| LAN | Opens a second port, `47831` on every network interface, that serves only the device API (no dashboard), and announces the device with mDNS as `_cache-notice._tcp` with its ID and name |

> **LAN traffic is plain HTTP.** Anyone who can watch your local network can read the pairing token and the settings that devices exchange, and a machine on the network can announce itself as one of your devices. Prefer Tailnet, and turn on LAN only on a network you trust.

### Pair

1. On the device you want to manage, show its pairing code: run `/cache-notice:pair` there, or open its Devices screen.
2. On the device you are using, open the Devices screen, find the other device, and type the code.

The code has 6 digits, works once, expires after 5 minutes, and stops working after 5 wrong tries. It never travels over the network except when you type it. Pairing gives both devices the same random token, so either one can then manage the other. Unpair from either device: the other device forgets the pairing too when it can be reached, and this device forgets it in any case.

Discovery asks `tailscale status` for the online devices of your own tailnet (devices shared in from other tailnets are skipped) and calls `https://<device>.example.ts.net:47830/peer/v1/hello` on each, at most 8 at a time and 1.5 seconds each. At the same time it listens for `_cache-notice._tcp` on the local network for 2 seconds. Results are kept for 30 seconds. When Tailscale is not installed or not running, the Devices screen says so, and LAN discovery still works. A device found both ways is reached over the tailnet.

### What a paired device can do

- Read this device's settings and change them. Changes go through the same checks as the dashboard, and an unknown setting is refused by name, which is how an older device tells you that it does not have that setting yet.
- Read the history of breaks and the hourly counters, so the dashboard can show breaks from every device together. A device that cannot be reached is listed as such instead of failing the whole view.
- Read recent session metadata (session ID, project folder name, git branch, model, first/last seen times, and per-session overrides) and change or reset per-session overrides. A device with an older cache-notice cannot answer, and the dashboard lists it as missing sessions and asks you to update it.
- Read the install status: the plugin version and folder, the settings file path, and each Claude instance in T3 Code with the program it runs. A device with an older cache-notice cannot answer, and the dashboard asks you to update it.
- Nothing else. It cannot read or set the ntfy access token, and no answer contains a pairing token. Without a token, a device answers only `hello`: app name, version, protocol, device ID, and name.

When a change goes to all devices, each device answers on its own: applied, refused with the reason, or not reachable.

## Causes from the gateway

Some breaks leave no trace in the transcript. The most common one: a gateway that spreads requests over several upstream accounts moved your session to another account, which has none of your cache. If your Claude Code requests go through a ZGAP gateway, the gateway knows such facts, and the break history can show them.

1. Open the dashboard, go to **Settings › ZGAP gateway**, and click **Connect ZGAP**.
2. Click **Open sign-in page** and approve the sign-in there, with the account that your Claude Code requests use. The panel shows the code that the page should also show, and how long the code stays valid (5 minutes). The panel turns to Connected by itself once you approve.

The panel shows one of four states: not connected, waiting for approval, connected (with **Disconnect**), or expired (with **Connect again**). When a sign-in fails, it shows the reason. Each device connects on its own dashboard, so the panel appears only when this device is among the devices chosen at the top. Changing the gateway address disconnects ZGAP on that device.

The report shows the gateway mode in one line under the totals: connected, off, unreachable, or error with the reason. When ZGAP is off or in error, the line links to the panel.

The connection is read-only: it can read your own request records on the gateway and cannot send model requests. It stays signed in until about 30 days after you last opened the break history. After that, the dashboard asks you to connect again.

The gateway can add these causes, and only to breaks whose cause in the transcript is "no earlier cache", "request unchanged", or "cause unknown". A cause that the transcript shows always wins. Each one is marked as coming from the gateway.

| Cause | Gateway fact |
|---|---|
| account changed | The gateway sent this request to another upstream account than the previous one. Gateway admins also see the two account labels |
| tools changed | The tool list differs from the previous request |
| system prompt changed | A system prompt block differs. The first block is skipped, because Claude Code changes it on every request |
| conversation edited | An earlier part of the conversation differs from the previous request, for example after a rewind |
| effort changed | The request's effort level differs from the previous request's |

A break's details also show the gateway's model, the cache lifetime it saw, the client that sent the request with its version (the ZGAP plugin of magpie, or the zgap wrapper), and the upstream account that served the request, when the gateway gives them. The gateway gives an account label, not an organization.

The history covers paired devices too, so the dashboard asks about their breaks with this device's connection. When ZGAP is not connected, has expired, or cannot be reached, the history shows the causes from the transcript only and says why.

## T3 Code

T3 Code hides the notices of the `Stop` hook and shows a multi-line notice as one row. A small wrapper fixes both.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/t3-code-dark.webp">
  <img src="docs/screenshots/t3-code-light.webp" alt="Cache notices in a T3 Code thread with the wrapper, one notice per line">
</picture>

```text
/cache-notice:t3 install
```

This points every enabled Claude instance in T3 Code that runs the default `claude` to the wrapper. On Windows the binary path is `%USERPROFILE%\.local\bin\cache-notice-t3\cache-notice-t3.cmd`. T3 runs the launcher for the version check and reads its `cli.js` target for the account check and Claude sessions.

On macOS and Linux the wrapper is `~/.local/bin/cache-notice-t3`. An instance that runs another program by its full path or by a name on `PATH`, such as a gateway wrapper that starts Claude for you, gets its own wrapper instead: `~/.local/bin/cache-notice-t3-<instance>`, which runs that program, so its requests still go through the gateway. On Windows, and for a relative path, such an instance is left alone. `/cache-notice:t3 status` shows which instances use a wrapper, and `/cache-notice:t3 uninstall` restores each instance's previous binary path and removes the wrappers. Changing the binary path makes T3 restart the Claude sessions of that instance, and a turn that is running at that moment fails. With the wrapper, T3 does not notice Claude updates, so open a new thread after you update Claude.

The wrappers keep working when the plugin is gone: each then runs `claude`, or the instance's own program, unchanged. On Windows it runs `claude.exe` from `PATH`; T3 adds `%USERPROFILE%\.local\bin`, where the Claude Code installer puts it.

If the Claude account check or new threads fail on Windows, update cache-notice and start a new standalone Claude Code session. SessionStart repairs the launcher automatically. You can also run `/cache-notice:t3 install` again. Once active turns finish, fully quit and reopen T3 Code so it reads the repaired launcher. T3 can keep the previous executable path even after the health check passes.

On Windows, update Claude Code with its own installer. If a T3 provider update put Claude Code inside the wrapper folder, run `/cache-notice:t3 install` from an updated plugin in a standalone Claude Code session. The installer keeps the npm installation in a sibling `cache-notice-t3-npm-<id>` folder and rebuilds the wrapper. Reopen T3 Code as described above.

## Uninstall

1. If you installed the T3 Code wrapper, run `/cache-notice:t3 uninstall` first.
2. Run `/plugin uninstall cache-notice@cc-plugin-cache-notice`.

Claude Code deletes the plugin's data directory. Within a minute, the dashboard server notices, removes its `tailscale serve` entry and its launchd job, systemd unit, or scheduled task, and exits. If the server was not running at that moment, the job removes both the next time the service manager starts it, at the latest when you next log in.

## Development

```bash
npm ci
npm run check   # tests, type check of web/, dist/ freshness, public-repository scan
npm run build   # rebuild dist/ after changing src/, web/, or locales/
claude plugin validate .
```

`dist/` is committed because a plugin install runs no build step. See `AGENTS.md` for the rules and `docs/facts/` for the platform behavior the code relies on.

## License

GPL-3.0-only. See `LICENSE`.
