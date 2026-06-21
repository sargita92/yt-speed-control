# YouTube Speed Control

An Edge/Chrome extension to control YouTube video playback speed.

## What it solves

- **Persistence:** the chosen speed is **global and permanent** — it applies to
  every video, always. It is not lost when switching tabs, switching videos, or
  reopening the browser.
- **Beyond 2x:** breaks past YouTube's 2x UI cap by applying the speed directly
  to the player. Goes up to 4x via the slider, or any exact value (up to 16x)
  via the numeric field.

> Above ~4x YouTube usually mutes the audio, but the video keeps speeding up.

## Installation (developer mode)

Works the same on Edge and Chrome (both Chromium).

1. Open the extensions page:
   - **Chrome:** `chrome://extensions`
   - **Edge:** `edge://extensions`
2. Enable **Developer mode** (corner of the screen).
3. Click **Load unpacked**.
4. Select this folder (`yt_speed_plugin`).
5. Pin the extension to the toolbar for quick access (optional).

## Usage

1. Open a video on YouTube.
2. Click the extension icon.
3. Adjust via the **slider** (0.25x–4x), the **presets** (1x / 1.5x / 2x), or
   type an **exact value** in the field.

The speed is applied instantly and kept automatically across all videos.

## Structure

| File            | Purpose                                                |
| --------------- | ------------------------------------------------------ |
| `manifest.json` | Extension configuration (Manifest V3).                 |
| `content.js`    | Applies and reapplies the speed in the YouTube player. |
| `popup.html`    | Popup UI.                                              |
| `popup.js`      | Reads/saves the speed and notifies the active tab.     |

No dependencies, no build step. Plain JavaScript.
