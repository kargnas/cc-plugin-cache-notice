# Windows facts

How Windows, Task Scheduler, and Claude Code on Windows behave where the scheduled task, the T3 wrapper, and the deploy script depend on them. Measured on 2026-12-11 on Windows 11 (build 26300, Korean display language) with Node.js 20.11, Claude Code 2.1.345, and Windows OpenSSH, unless a fact says otherwise. No user names, host names, or security identifiers were kept.

## Claude Code

- **Claude Code runs the exec-form hooks (`command: "node"` plus `args`) unchanged.** With `claude -p --plugin-dir`, SessionStart exited 0 and the Stop hook's `systemMessage` arrived as `Stop says: 🟢 …`, the same as on macOS.
- **The Claude Code installer puts `claude.exe` in `%USERPROFILE%\.local\bin`, which was on neither the user nor the machine `PATH`**, so an SSH session finds no `claude`. The deploy script uses that path when it exists.

## Task Scheduler

- **`schtasks /Create /XML` accepts only a UTF-16 task file.** A UTF-8 file with `encoding="UTF-8"` failed with "The task XML is malformed" and "(1,40): cannot switch the encoding". UTF-16 LE with a byte order mark worked.
- **In an OpenSSH session `USERDOMAIN` is `WORKGROUP`, and the task's `UserId` `WORKGROUP\<user>` failed with "No mapping between account names and security IDs was done".** `whoami /user /fo csv /nh` printed the user's security identifier, which worked as the principal and as the logon trigger's user. Task Scheduler stores the trigger's user as `<computer>\<user>`.
- **A process without elevation (medium integrity) registered and ran a task with a `LogonTrigger` for its own security identifier and `LogonType` `InteractiveToken`.**
- **A process without elevation could not delete a task that an elevated process registered** (`schtasks /Delete` exit 1). With `<SecurityDescriptor>D:(A;;FA;;;BA)(A;;FA;;;SY)(A;;FA;;;<user SID>)</SecurityDescriptor>` in `RegistrationInfo`, it could. On the test machine a logon task with `RunLevel` `HighestAvailable` starts T3 Code, so its Claude sessions register the task elevated, and the server, which runs without elevation, deletes it after an uninstall.
- **`conhost.exe --headless <program> <arguments>` runs a console program without a window,** and passed quoted arguments with spaces to node unchanged. The command line `cmd.exe /d /s /c ""<node>" … >>"<log>" 2>&1"` ran when started directly but did nothing through conhost, so the task runs `node -e` with code that holds no double quote. Running `cmd` directly from the task would open a console window.
- **`schtasks /End` stopped conhost.exe and left its child node.exe running.** Stopping the server therefore stops its process, after checking that the process's command line names the data directory, because Windows reuses process IDs.
- **conhost.exe exits with 0 when its child exits with another code.** A child that exited with 3 left `LastTaskResult` 0, and `RestartOnFailure` did not start the task again within 2 minutes. Nothing restarts a server that stopped until the next SessionStart.
- **`schtasks` prints in the console code page, and its messages are in the display language,** also `schtasks /Query /XML`, whose first line still says `encoding="UTF-16"`. The code reads only exit codes and the ASCII markers in the task's description.
- **The node that Task Scheduler starts gets the signed-in user's environment,** including `C:\Program Files\Tailscale` on `PATH`, so `tailscale` needs no fallback path.

## Files

- **A server that appends each log line, opening and closing `server.log`, does not keep the data directory from being deleted.** Node's `fs.rmSync(…, { recursive: true, force: true })`, which is what an uninstall does, removed the data directory while the server ran, and the server then removed its `tailscale serve` entry and its task within a minute and exited.
- **Files that Node creates with mode 0600 get the permissions inherited from the folders above them.** In the profile folder these were full control for SYSTEM, Administrators, and the user.
- **Node reports mode 0666 for the writable wrapper files.** On Windows with Node 20.11.0 on 2026-12-16, `fs.statSync(file).mode & 0o777` returned `0666` after `chmodSync(file, 0o755)` for the `.cmd`, `cli.js` and module marker. Comparing with `0666` kept all three modification times unchanged across two installs.

## OpenSSH

- **The default shell can be PowerShell or cmd, and neither is a login shell.** `echo $HOME` printed `C:\Users\<user>` in PowerShell, and a POSIX shell prints a path that starts with `/`. A script piped into `ssh <host> node --input-type=module - …` reached node's stdin through PowerShell.
- **An SSH session has no desktop,** so `explorer.exe <url>` started there did not return within 15 seconds. Programs that open windows can be checked only through a task with `InteractiveToken`.

## Opening the dashboard

- **`explorer.exe about:blank`, started by a task in the signed-in session, exited with 1 after 0.6 seconds.** The CLI therefore counts a started `explorer.exe` as opened. It uses Explorer rather than `rundll32` or `start` because Explorer hands the address to the shell that is already running, so an elevated Claude Code session should not start an elevated browser. That last point is expected from how Explorer works and was not measured.
