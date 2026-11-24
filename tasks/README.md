# Task lists

| File | Reference device | Tasks |
|---|---|---|
| `iphone.json` | iPhone 17 Pro, iOS 27.0.1, English | 48 |
| `ipad.json` | iPad Air 13-inch (M4), iPadOS 26.6, English, portrait | 48: the same tasks, reworded and re-checked for iPadOS; differences are noted per task in `ipad_note` |

Each file has `name`, `version`, `reference_device` and a `tasks` array.

## Fields of a task

| Field | Meaning |
|---|---|
| `id` | Unique, `<app>-<number>`. The same id is the same task on both devices |
| `app` | The app involved; cross-app tasks join two with `+` |
| `level` | `L1` one screen or a step or two · `L2` multi-step navigation or input · `L3` cross-page, cross-app, or with constraints or arithmetic |
| `kind` | `answer` report something · `state` bring the device into a target state · `state+answer` both |
| `instruction` | The exact words given to the agent |
| `max_steps` | Step limit: 12 / 18 / 30 by level. Reaching it is a fail |
| `setup` | What the operator must confirm before the run; `null` means only the common start state |
| `success` | The conditions for a pass. **All** must hold; each is written so that it can be judged from screenshots |
| `truth` | The expected answer. `device:` marks an answer that depends on the device or the time and names where to read it |
| `reset` | How to put the device back after the run; `null` for read-only tasks |
| `risk` | `read-only` or `reversible` |
| `skills` | Extra abilities the task leans on, for failure analysis (below) |
| `personal_content` | `true` if the task opens a screen full of the owner's own content (notes, reminders, calendar, files, alarms). The model sees it and the run's screenshots record it |
| `validated` | `on-device`: the task's path has been walked on the reference device, by the operator when writing it or by a judged run in which every success condition held · `assumed`: written from the usual iOS layout, not completed on the device yet |

`skills`: `type` text input · `scroll` scrolling to find content · `picker` a wheel-style picker · `find_app` the app is not on the first Home Screen page · `wait` content loads asynchronously · `memory` a value has to be carried from one app to another.

## Running a task

1. **Start state.** Home Screen, first page. Apps are not force-quit, so they may reopen where they were left; that is how a real phone behaves and part of what is tested.
2. **Setup.** The operator checks `setup` and adjusts the device if needed.
3. **Run.** The agent gets `instruction` and at most `max_steps` steps. Every screenshot it saw and every reply it gave are recorded.
4. **Judge.** Each `success` condition is checked against the recorded screenshots. The run passes if all of them hold and the agent ended the run by itself. A run that hits the step limit or is stopped for repeating the same action three times fails, even if the device ended up in the right state.
5. **Reset.** The operator carries out `reset`.

A task is left unscored when it cannot be judged fairly on the device at hand (for example, the control it needs does not appear in the mirrored screen). Unscored tasks are excluded from the pass rate and listed with the reason in `results/results.csv`.

## Constraints the tasks obey

The lists were written for devices in daily use, and new tasks should keep to the same rules:

- **No private data.** No task opens Messages, Mail, Phone, Contacts, Photos, Health or Wallet.
- **Nothing leaves the device.** No sending, calling, purchasing, signing in or changing accounts.
- **The test link stays up.** No task changes Wi-Fi, Bluetooth, Airplane Mode, Screen Mirroring, AssistiveTouch or Auto-Lock, opens Control Center, or turns on Low Power Mode.
- **Writes are reversible.** `reversible` tasks only create items named `bench …` or flip switches, and `reset` says how to undo them.
- **ASCII only.** The HID bridge types printable ASCII, so nothing to be typed contains other characters.
