# TekAdvisr browser extension (Chrome / Edge)

Opens TekAdvisr in the browser's side panel, so techs and advisors can write the 3 Cs right next to Dealertrack without switching tabs.

The panel shows the live tekadvisr.com app, so every update pushed to the site shows up in the extension with no reinstall.

## Install on a shop PC (unpacked, for the pilot)

1. Download `tekadvisr-extension.zip` and unzip it somewhere it will stay (for example `Documents\TekAdvisr`).
2. Chrome: go to `chrome://extensions`. Edge: go to `edge://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and pick the unzipped `extension` folder (the one with `manifest.json`).
5. Click the puzzle-piece icon in the toolbar and pin **TekAdvisr**.

## Using it

- **Open:** click the TekAdvisr icon, or press **Alt+T**.
- **Grab VIN from page:** with the RO open in Dealertrack, press the button at the top of the panel. TekAdvisr finds the VIN on the page, decodes it and checks recalls. The first time, Chrome asks for your OK to read the page.
- **Right-click:** highlight a VIN anywhere, right-click, pick **Send VIN to TekAdvisr**.
- **Copy:** each C has its own Copy button, plus **Copy All 3 Cs**. Paste into the RO lines in Dealertrack.
- **Drafts:** closing the panel keeps the RO you were working on. **+ New RO** clears it.
- **Voice input:** the first time, open the ⋯ menu, pick **Set up voice input**, and allow the microphone.

## Files

- `manifest.json`: extension settings (Manifest V3, Chrome/Edge 116+).
- `sidepanel.html/.js/.css`: the panel, the Grab VIN button and the menu.
- `background.js`: toolbar icon behavior and the right-click menu.
- `vin.js`: finds VINs in text and checks the check digit.
- `mic-setup.html/.js`: one-time microphone permission page.
