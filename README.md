# QuickSkip

**Skip through videos your way.**

QuickSkip adds keyboard skip, play/pause and speed controls to any website that plays video through a standard HTML5 `<video>` element. You don't need a separate integration for each site.

## Features

- **Keyboard seeking:** `←` / `→` skip 5s, and `Shift + ←` / `Shift + →` skip 10s. Every duration can be changed (presets of 5, 10, 15, 30 and 60s, or any value from 1 to 600s).
- **Playback speed:** `Shift + .` and `Shift + ,` step the speed by 0.25× (the step can be changed). You can pick 0.5×–2× in the popup or set a custom speed in Settings. QuickSkip can also remember your speed and apply it to every video.
- **Play / pause:** `Space`, opt-in.
- **On-screen feedback:** a small `+5s` / `−5s` pill near the top of the video. Repeated presses add up, and the pill also shows in fullscreen.
- **Popup:** on/off switch, video detection status for the current tab, skip durations, speed and a shortcut summary.
- **Settings page:** general toggles, skip controls, speed, a shortcut recorder with conflict warnings, and a light/dark/system theme.

## How it decides which video to control

Videos are looked up when you press a key, not tracked in the background, so videos added later and single-page-app navigation are handled automatically and idle pages cost nothing. QuickSkip picks the first match in this order:

1. The picture-in-picture video
2. The video in fullscreen
3. The video you last played, paused, seeked or clicked (if it's still on screen)
4. The largest playing video on screen
5. The largest visible video

Videos smaller than 120×68, hidden, or scrolled out of view are ignored. Background loops and thumbnails therefore don't take over your arrow keys, and when no video qualifies, keys reach the page unchanged.

## Keyboard behaviour

- Shortcuts are ignored while you type in inputs, textareas, selects, contenteditable areas and ARIA widgets (sliders, menus, tabs, comboboxes…). With Space bound, focused buttons and links also keep it.
- When a shortcut does act, QuickSkip consumes the key so the site's own handler doesn't run as well. Otherwise YouTube, for example, would apply its own 5s skip on top of yours. Keys that don't match a shortcut are never touched.
- You can turn shortcuts off temporarily from the popup or settings, or turn QuickSkip off entirely with `Alt + Shift + Q`.

### Page shortcuts vs browser shortcuts

| | Page shortcuts | Browser shortcuts (`commands`) |
|---|---|---|
| Configured in | QuickSkip Settings | `chrome://extensions/shortcuts`, `edge://extensions/shortcuts`, Firefox Add-ons → ⚙ → Manage Extension Shortcuts |
| Keys allowed | Anything, including plain arrows | Must include Ctrl/Alt (Cmd on macOS). Browsers allow at most 4 suggested defaults |
| Works when the page captures keys | No | Yes |
| Provided | All actions | On/off (`Alt + Shift + Q`), skip forward, skip backward, play/pause (unbound by default) |

## Seeking edge cases

- Seeking is clamped to the video's `seekable` ranges and never goes past the end (it stops 0.1s short so the video doesn't end abruptly).
- Live streams with a DVR window can be seeked, but QuickSkip stays 2s behind the live edge. Live streams without one show "Live stream".
- Videos without metadata yet show "Video not loaded yet", and non-seekable sources show "Can't seek this video".
- QuickSkip does not bypass DRM, access restrictions or site security boundaries. Pages that don't expose an HTML5 video are reported as "No controllable video" in the popup.

## Browser support

| Browser | Build | Notes |
|---|---|---|
| Chrome, Brave | `bun run build` → `.output/chrome-mv3` | Manifest V3 |
| Edge | `bun run build:edge` → `.output/edge-mv3` | Manifest V3 |
| Firefox | `bun run build:firefox` → `.output/firefox-mv2` | WXT's default Firefox target. Needs Firefox 115+. Set your own add-on ID in `wxt.config.ts` before publishing |
| Safari | `bun run build:safari`, then `xcrun safari-web-extension-converter .output/safari-mv2` | Requires macOS + Xcode. Fullscreen feedback needs Safari 17+ (popover API) |

Limitations:

- Content scripts can't run on browser pages (`chrome://`, the Chrome Web Store, `about:` pages, Firefox's reader view, and so on). The popup says "Not available here".
- Cross-origin iframes get their own copy of QuickSkip, so embedded players work, but keys only reach the frame that has focus. Click the embedded player once first.
- Videos inside closed shadow roots, `<canvas>`-rendered players and plugin-based players can't be controlled.
- Some sites reset `playbackRate` themselves. QuickSkip re-applies a remembered speed when a video loads or starts playing.

## Development

Requires [Bun](https://bun.sh).

```bash
bun install
bun dev              # Chrome with hot reload
bun run dev:firefox
```

Load the development build from `.output/chrome-mv3-dev` (Chrome: `chrome://extensions` → Developer mode → Load unpacked).

```bash
bun run compile      # type check
bun test             # unit tests (seek math, settings migration, shortcuts)
bun run icons        # regenerate public/icon/*.png
```

Add shadcn components with `bunx --bun shadcn@latest add <component>`.

### Project structure

```
src/
  entrypoints/
    background.ts          browser commands, OFF badge
    content.ts             wires detection, shortcuts, feedback and messages (no React)
    popup/  options/       React UIs
  features/
    video-detection/       find videos, pick the active one, track interaction
    video-control/         seek math (pure), controller, action runner
    keyboard-shortcuts/    capture listener, typing protection
    playback-speed/        presets and clamping
    feedback/              shadow-DOM overlay
  services/
    storage/               defaults, migration-safe normalisation, storage.sync item
    browser/               message types, tab messaging
  components/ ui/ popup/ settings/ controls/
  hooks/ types/ utils/
tests/                     bun test suites
scripts/generate-icons.ts  dependency-free PNG icon renderer
```

## Release

```bash
bun run zip            # Chrome Web Store
bun run zip:edge       # Edge Add-ons
bun run zip:firefox    # AMO (also produces the sources zip AMO asks for)
```

See [PRIVACY.md](PRIVACY.md) for the permission justification and privacy statement used in store listings.
