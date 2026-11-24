// Replays of real runs: what the model saw at each step and what it did. Built from the run records; private regions are pixelated.
window.REPLAYS = [
 {
  "key": "iphone-translate",
  "id": "translate-01",
  "app": "Translate",
  "level": "L2",
  "instruction": "Use the Translate app to translate good morning from English into Spanish and tell me the translation.",
  "device": "iPhone 17 Pro",
  "os": "iOS 27.0.1",
  "model": "MAI-Gym-9B",
  "kind": "iphone",
  "verdict": "pass",
  "seconds": 69,
  "answer": "The translation of \"good morning\" from English into Spanish is \"buenos días\".",
  "title": "Translate: pick a language, type, read the answer",
  "note": "Switches the target language from Chinese to Spanish in a scrolling menu, types the phrase with the HID keyboard and reports the translation.",
  "steps": [
   {
    "img": "assets/replays/iphone-translate/01.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.6158,
      "y": 0.6122
     }
    ]
   },
   {
    "img": "assets/replays/iphone-translate/02.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.3495,
      "y": 0.4171
     }
    ]
   },
   {
    "img": "assets/replays/iphone-translate/03.jpg",
    "actions": [
     {
      "t": "swipe",
      "x": 0.4993,
      "y": 0.7003,
      "x2": 0.4993,
      "y2": 0.2997
     }
    ]
   },
   {
    "img": "assets/replays/iphone-translate/04.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.3495,
      "y": 0.6454
     }
    ]
   },
   {
    "img": "assets/replays/iphone-translate/05.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.3495,
      "y": 0.2577
     }
    ]
   },
   {
    "img": "assets/replays/iphone-translate/06.jpg",
    "actions": [
     {
      "t": "type",
      "text": "good morning"
     }
    ]
   },
   {
    "img": "assets/replays/iphone-translate/07.jpg",
    "actions": []
   }
  ]
 },
 {
  "key": "iphone-clock",
  "id": "clock-06",
  "app": "Clock",
  "level": "L3",
  "instruction": "Add both Reykjavik and Nairobi to the World Clock, then tell me how many hours Nairobi is ahead of Reykjavik.",
  "device": "iPhone 17 Pro",
  "os": "iOS 27.0.1",
  "model": "MAI-Gym-9B",
  "kind": "iphone",
  "verdict": "pass",
  "seconds": 142,
  "answer": "Both Reykjavik and Nairobi have been added to the World Clock. Nairobi is 3 hours ahead of Reykjavik (Reykjavik shows 12:14AM while Nairobi shows 3:14AM).",
  "title": "World Clock: two cities and a time difference",
  "note": "Adds Reykjavik and Nairobi through the city search, then reads both clocks off the list and answers 3 hours.",
  "steps": [
   {
    "img": "assets/replays/iphone-clock/01.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.1581,
      "y": 0.257
     }
    ]
   },
   {
    "img": "assets/replays/iphone-clock/02.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.1817,
      "y": 0.9426
     }
    ]
   },
   {
    "img": "assets/replays/iphone-clock/03.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.9057,
      "y": 0.0938
     }
    ]
   },
   {
    "img": "assets/replays/iphone-clock/04.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.4993,
      "y": 0.9426
     }
    ]
   },
   {
    "img": "assets/replays/iphone-clock/05.jpg",
    "actions": [
     {
      "t": "type",
      "text": "Reykjavik"
     }
    ]
   },
   {
    "img": "assets/replays/iphone-clock/06.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.1997,
      "y": 0.1199
     }
    ]
   },
   {
    "img": "assets/replays/iphone-clock/07.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.9057,
      "y": 0.0938
     }
    ]
   },
   {
    "img": "assets/replays/iphone-clock/08.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.4993,
      "y": 0.9426
     }
    ]
   },
   {
    "img": "assets/replays/iphone-clock/09.jpg",
    "actions": [
     {
      "t": "type",
      "text": "Nairobi"
     }
    ]
   },
   {
    "img": "assets/replays/iphone-clock/10.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.1997,
      "y": 0.1199
     }
    ]
   },
   {
    "img": "assets/replays/iphone-clock/11.jpg",
    "actions": []
   }
  ]
 },
 {
  "key": "ipad-reminders",
  "id": "reminders-02",
  "app": "Reminders",
  "level": "L3",
  "instruction": "Add a reminder called bench call that is due tomorrow at 9 AM.",
  "device": "iPad Air 13-inch (M4)",
  "os": "iPadOS 26.6",
  "model": "MAI-Gym-9B",
  "kind": "ipad",
  "verdict": "pass",
  "seconds": 109,
  "answer": "I've added a reminder called 'bench call' that is due tomorrow at 9:00 AM. It's now saved in the Reminders list and appears in the Scheduled list.",
  "title": "Reminders: due tomorrow at 9 AM",
  "note": "Creates the reminder, then sets the date and the time with the quick chips under the title. All three conditions hold and the model stops by itself.",
  "steps": [
   {
    "img": "assets/replays/ipad-reminders/01.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.5898,
      "y": 0.2398
     }
    ]
   },
   {
    "img": "assets/replays/ipad-reminders/02.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.966,
      "y": 0.986
     }
    ]
   },
   {
    "img": "assets/replays/ipad-reminders/03.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.966,
      "y": 0.986
     }
    ]
   },
   {
    "img": "assets/replays/ipad-reminders/04.jpg",
    "actions": [
     {
      "t": "wait"
     }
    ]
   },
   {
    "img": "assets/replays/ipad-reminders/05.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.966,
      "y": 0.9828
     }
    ]
   },
   {
    "img": "assets/replays/ipad-reminders/06.jpg",
    "actions": [
     {
      "t": "type",
      "text": "bench call"
     }
    ]
   },
   {
    "img": "assets/replays/ipad-reminders/07.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.3949,
      "y": 0.1645
     }
    ]
   },
   {
    "img": "assets/replays/ipad-reminders/08.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.4749,
      "y": 0.243
     }
    ]
   },
   {
    "img": "assets/replays/ipad-reminders/09.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.5285,
      "y": 0.1645
     }
    ]
   },
   {
    "img": "assets/replays/ipad-reminders/10.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.5098,
      "y": 0.2181
     }
    ]
   },
   {
    "img": "assets/replays/ipad-reminders/11.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.966,
      "y": 0.0395
     }
    ]
   },
   {
    "img": "assets/replays/ipad-reminders/12.jpg",
    "actions": []
   }
  ]
 },
 {
  "key": "ipad-files",
  "id": "files-01",
  "app": "Files",
  "level": "L2",
  "instruction": "In the Files app, create a new folder called bench inside On My iPad.",
  "device": "iPad Air 13-inch (M4)",
  "os": "iPadOS 26.6",
  "model": "MAI-Gym-9B",
  "kind": "ipad",
  "verdict": "fail",
  "seconds": 56,
  "answer": "I created a new folder called 'Bench' inside 'On My iPad' in the Files app. The folder now appears in the On My iPad location with 0 items.",
  "title": "Files: the keyboard rewrites the name",
  "note": "The model types bench; iPadOS autocorrect saves the folder as Bench. Judged a fail: on a real device the keyboard is part of the task.",
  "steps": [
   {
    "img": "assets/replays/ipad-files/01.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.7847,
      "y": 0.0957
     }
    ]
   },
   {
    "img": "assets/replays/ipad-files/02.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.0357,
      "y": 0.037
     }
    ]
   },
   {
    "img": "assets/replays/ipad-files/03.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.0357,
      "y": 0.037
     }
    ]
   },
   {
    "img": "assets/replays/ipad-files/04.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.8553,
      "y": 0.0415
     }
    ]
   },
   {
    "img": "assets/replays/ipad-files/05.jpg",
    "actions": [
     {
      "t": "type",
      "text": "bench"
     }
    ]
   },
   {
    "img": "assets/replays/ipad-files/06.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.9455,
      "y": 0.8776
     }
    ]
   },
   {
    "img": "assets/replays/ipad-files/07.jpg",
    "actions": []
   }
  ]
 },
 {
  "key": "ipad-owl-dark",
  "id": "settings-11",
  "app": "Settings",
  "level": "L2",
  "instruction": "Switch the iPad to Dark appearance.",
  "device": "iPad Air 13-inch (M4)",
  "os": "iPadOS 26.6",
  "model": "GUI-Owl-1.5-8B",
  "kind": "ipad",
  "verdict": "pass",
  "seconds": 26,
  "answer": "",
  "title": "Settings: switch to Dark appearance",
  "note": "A second model on the same iPad: Settings, Display & Brightness, Dark, done in four steps.",
  "steps": [
   {
    "img": "assets/replays/ipad-owl-dark/01.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.7898,
      "y": 0.669
     }
    ]
   },
   {
    "img": "assets/replays/ipad-owl-dark/02.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.1719,
      "y": 0.3941
     }
    ]
   },
   {
    "img": "assets/replays/ipad-owl-dark/03.jpg",
    "actions": [
     {
      "t": "tap",
      "x": 0.7966,
      "y": 0.1582
     }
    ]
   },
   {
    "img": "assets/replays/ipad-owl-dark/04.jpg",
    "actions": []
   }
  ]
 }
];
