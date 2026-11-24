<h1 align="center">GUI-FieldBench</h1>

<h3 align="center">Field-testing local GUI agents on <em>real</em> iPhones<sup>*</sup></h3>

<p align="center"><code>No simulator</code> · <code>No jailbreak</code> · <code>No cloud API</code></p>

<p align="center">
  <a href="https://eric2i.com/GUI-FieldBench/"><img src="assets/btn-project-page.svg" height="38" alt="Project page"></a>
  <a href="https://eric2i.com/GUI-FieldBench/#replays"><img src="assets/btn-replays.svg" height="38" alt="Replays"></a>
  <a href="tasks/"><img src="assets/btn-tasks.svg" height="38" alt="Tasks"></a>
  <a href="results/results.csv"><img src="assets/btn-results.svg" height="38" alt="Results"></a>
</p>

<p align="center"><a href="https://eric2i.com/GUI-FieldBench/"><img src="assets/rig.gif" width="100%" alt="The rig: a local computer that runs the vision model, connected by a USB-C cable (serial) to an ESP32-S3 board acting as a mouse and keyboard emulator, which is connected by a second USB-C cable (USB HID) to a real iPhone running a native iOS app. The phone's screen replays a recorded run"></a></p>

<p align="center">An open-weight VLM controls your iPhone locally.</p>

<p align="center">
  <img src="assets/replays-iphone.gif" height="460" alt="Two runs of MAI-Gym-9B on an iPhone, side by side. Left: it changes the target language in Translate, types a phrase and reports the translation. Right: it adds two cities to World Clock and reports the time difference">
  <img src="assets/replays-ipad.gif" height="460" alt="MAI-Gym-9B creates a reminder due tomorrow at 9 AM on an iPad">
</p>
<p align="center"><sub>Each screen is what the model saw at that step; the ring is where the ESP32 clicked. Personal widgets and badges are pixelated, nothing else on screen is touched up. Device frames are rendered, each panel at its own scale.<br>* Supports all iOS and iPadOS devices. Tested on iPhone 17 Pro and iPad Air (M4).</sub></p>

## Not another simulator benchmark

<p align="center"><img src="assets/different.svg" width="100%" alt="Real devices instead of a simulator with rebuilt apps. Pixels in, HID out instead of a UI tree or debug bridge. Local small models instead of hosted frontier models."></p>

## Results

<p align="center"><img src="assets/results.svg" width="100%" alt="Share of tasks passed. MAI-Gym-9B on iPhone 17 Pro: 85% (L1 100%, L2 85%, L3 75%). MAI-Gym-9B on iPad Air 13-inch (M4): 76% (L1 78%, L2 79%, L3 67%). GUI-Owl-1.5-8B on iPad Air 13-inch (M4): 13% (L1 11%, L2 21%, L3 0%)."></p>

<p align="center"><sub><code>L1</code> one screen · <code>L2</code> multi-step · <code>L3</code> cross-app or constrained</sub></p>

One trial per task. A pass needs every success condition to hold and the model to stop by itself. When they fail, MAI-Gym-9B stalls and GUI-Owl-1.5-8B arrives but does not finish.

<details>
<summary>All numbers</summary>

| Model | Device | Passed | L1 | L2 | L3 | Stopped by itself | Median pass |
|---|---|---|---|---|---|---|---|
| MAI-Gym-9B | iPhone 17 Pro | 41 / 48 | 10 / 10 | 22 / 26 | 9 / 12 | 42 / 48 | 7 steps · 69 s |
| MAI-Gym-9B | iPad Air 13-inch (M4) | 34 / 45 | 7 / 9 | 19 / 24 | 8 / 12 | 36 / 48 | 5 steps · 35 s |
| GUI-Owl-1.5-8B | iPad Air 13-inch (M4) | 6 / 45 | 1 / 9 | 5 / 24 | 0 / 12 | 8 / 48 | 4 steps · 24 s |

Failed tasks by primary reason:

| Reason | MAI-Gym-9B · iPhone | MAI-Gym-9B · iPad | GUI-Owl-1.5-8B · iPad |
|---|---|---|---|
| Reasoned until the reply limit | 4 | 4 | |
| Emitted an action outside its action set | 1 | 6 | |
| Keyboard rewrote the typed text | 1 | 1 | |
| Wrong page, target not found | 1 | | 12 |
| Reached the target but never answered | | | 12 |
| Finished but did not stop | | | 8 |
| Wrote a wrong value or name | | | 5 |
| Edited existing content instead of creating new | | | 2 |

Per-task outcomes, steps and times: [`results/results.csv`](results/results.csv).

The two iPad runs share one device and one task list. On the iPhone, the three cross-app tasks ran against unquantized weights on a rented RTX 4090; everything else used Q8 GGUF locally (llama.cpp on an M3 Max for the iPhone, on an RTX 5080 for the iPad). Three iPad Clock tasks are unscored. Judged from the screenshots by an operator model (Claude).

</details>

## Real devices fail in real ways

<img src="assets/ipad-files.gif" align="right" width="250" alt="MAI-Gym-9B types bench as a folder name on an iPad and autocorrect saves it as Bench">

What got in the way on devices in daily use:

- **Autocorrect** &nbsp; `bench → Bench`
- **Pinyin keyboard** &nbsp; `esp32 datasheet → esp32datasheet`
- **AssistiveTouch** &nbsp; `covers the − key`
- **Wheel picker** &nbsp; `same drag: 1 notch or 6`
- **Permission prompt** &nbsp; `not in the mirror`

<br clear="right">

## 48 tasks in 12 native iOS apps

<p><img src="assets/apps.png" width="660" alt="Settings, Clock, Calculator, Weather, Calendar, Notes, Reminders, Safari, Maps, Files, Stocks, Translate"></p>

Written for a phone in daily use: no task opens Messages, Mail, Photos or Wallet, nothing is sent or bought, and every write is undone by the task's reset.

[`tasks/iphone.json`](tasks/iphone.json) · [`tasks/ipad.json`](tasks/ipad.json) · [field reference](tasks/README.md)

<details>
<summary>One task, as written</summary>

```json
{
  "id": "settings-10",
  "app": "Settings",
  "level": "L2",
  "kind": "state",
  "instruction": "In the display settings, turn off both True Tone and Raise to Wake. Leave Always On Display as it is.",
  "max_steps": 18,
  "setup": "True Tone and Raise to Wake are both on.",
  "success": [
    "True Tone is off.",
    "Raise to Wake is off.",
    "Always On Display is unchanged.",
    "Auto-Lock is unchanged."
  ],
  "reset": "Turn True Tone and Raise to Wake back on.",
  "risk": "reversible"
}
```

</details>

---

<p align="center">Updated continuously, with more third-party apps coming soon.</p>

<sub>Related work: <a href="https://arxiv.org/abs/2602.00492">HIDAgent</a> introduced HID emulation as a way for UI agents to operate devices; <a href="https://iosworld.io/">iOSWorld</a> evaluates long-horizon tasks in an iOS simulator. Screens in this README come from the benchmark's own runs.</sub>
