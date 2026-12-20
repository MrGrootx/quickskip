<div align="center">

<img src="public/icon/128.png" width="80" alt="QuickSkip logo" />

# QuickSkip

**Skip through videos your way.**

Keyboard shortcuts to skip, pause and change speed on any website with an HTML5 video.

[Download](https://github.com/MrGrootx/quickskip/releases/latest) · [Privacy](PRIVACY.md)

</div>

<p align="center">
  <img src="docs/screenshots/on-video.png" width="720" alt="QuickSkip showing a +10s indicator over a video" />
</p>

## Features

- **Skip with arrow keys:** `←` / `→` jump 5s, `Shift + ←` / `Shift + →` jump 10s. Any duration from 1 to 600s.
- **Change speed:** `Shift + ,` / `Shift + .` from 0.1× to 16×, or pick 0.5×–2× in the popup.
- **See what happened:** a small `+5s` / `−5s` pill on the video, also in fullscreen.
- **Stays out of the way:** ignored while you type in search boxes and text fields.
- **Works almost everywhere:** any site with a standard video player, including embedded players.
- **Private:** no data collected, no network requests, only the `storage` permission.

## Screenshots

<p align="center">
  <img src="docs/screenshots/popup-light.png" width="300" alt="QuickSkip popup in light mode" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/popup-dark.png" width="300" alt="QuickSkip popup in dark mode" />
</p>

<p align="center">
  <img src="docs/screenshots/settings.png" width="720" alt="QuickSkip settings page" />
</p>

## Default shortcuts

| Keys | Action |
|---|---|
| `←` / `→` | Skip back / forward 5s |
| `Shift + ←` / `Shift + →` | Skip back / forward 10s |
| `Shift + ,` / `Shift + .` | Slower / faster |
| `Space` | Play / pause (off by default) |
| `Alt + Shift + Q` | Turn QuickSkip on or off |

You can change all of them in **Settings**.

## Install

Download the zip for your browser from the [latest release](https://github.com/MrGrootx/quickskip/releases/latest).

| Browser | File |
|---|---|
| Chrome, Brave, Opera, Vivaldi | `quickskip-*-chrome.zip` |
| Edge | `quickskip-*-edge.zip` |
| Firefox | `quickskip-*-firefox.zip` |

**Chrome / Brave / Edge:** unzip, open `chrome://extensions` (or `brave://extensions`, `edge://extensions`), turn on **Developer mode**, click **Load unpacked** and pick the unzipped folder.

**Firefox:** open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and pick the zip.

## Development

Requires [Bun](https://bun.sh).

```bash
bun install
bun dev            # watch build in .output/chrome-mv3-dev
bun run build      # production build
bun run zip        # store zip (also zip:firefox, zip:edge)
bun test           # unit tests
```

Load `.output/chrome-mv3-dev` once as an unpacked extension. While `bun dev` runs, changes reload automatically; refresh the video page to pick up content-script changes.

## License

[MIT](LICENSE)
