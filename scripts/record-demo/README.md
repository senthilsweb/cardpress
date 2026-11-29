# Recording the demo and the guide's screenshots

Drives a throwaway CardPress in Chrome and writes pictures of it: a new database, one test account, example brands (TemplrPress and others) and a **scripted stand-in** for the assistant. Nobody's real work is read, no AI is used and nothing costs anything.

```bash
make build VERSION=vX.Y.Z        # from the repository root: the web app and bin/cardpress, named as the release the pictures show
cd scripts/record-demo && npm install

./run.sh                         # out/demo.mp4 (1920 px, the original) and out/demo.gif made from it (1000 px, about 4 MB)
cp out/demo.gif ../../docs/media/cardpress-demo.gif
cp out/demo.gif ../../web/public/demo/cardpress-demo.gif
cp out/demo.mp4 ../../docs/media/cardpress-demo.mp4

./run.sh shots                   # writes every picture of the user guide into web/guide/img
```

It uses ports 18300 and 18301 on this machine. Needs Chrome, Node 22+ and ffmpeg. Nothing here is part of the app build.

## What the film shows
A greeting asked for in the chat with a picture attached, the reply and the card, the scorecard, another headline kept as a version, the score in the library and on the dashboard, then the assistant's settings: the tiers, a brand's checks and budget, and a writing guide in Split view. The story is in `record.mjs`; what the stand-in writes is in `stand-in.mjs`; the example data is in `setup.mjs`.

## The guide's screenshots
All of them come from the throwaway CardPress, so none shows real work: the chat, the scorecard, Details, the full preview, the library, the dashboard, the calendar, the settings pages and the background picker. The list is in `shots.mjs`.

## Browser checks
Each `check-*.mjs` drives the same throwaway CardPress through one feature and writes pictures to the folder named as its argument (default: the current one): the brand assistant settings, the budget, greetings, writing guides, roles in the chat, scores and files, and every settings page. After `make build`, run one with `node check-settings.mjs out`.

## Repeatable
The script is fixed, `Math.random` is seeded, transitions, spinners and the caret are frozen, fonts and paint are awaited before each frame, and frame delays are explicit. Dates shown in the library, the dashboard and the calendar are the day of recording, so two recordings differ there.

## Quality and review
Frames are captured at 2x. The film is built from them with ffmpeg, and the GIF from the film with one palette for the whole of it. `DUMP=1 ./run.sh` also writes each frame to `out/frames/`.
