# QuickSkip privacy and permissions

## Privacy policy

QuickSkip does not collect, transmit, sell or share any data.

- **Stored:** only your QuickSkip settings (on/off, skip durations, shortcuts, speed and theme preferences), saved with the browser's `storage.sync` API. If you're signed in to your browser, it syncs them between your devices. No browsing history, URLs, video titles or page content are stored.
- **Network:** QuickSkip makes no network requests. There is no analytics, tracking or remote code.
- **Page access:** the content script only reads `<video>` elements (position, time, speed) and keyboard events that match your shortcuts. It does not read or change any other page content.

## Permissions

| Permission | Why |
|---|---|
| `storage` | Save your settings. |
| Content script on all sites (`<all_urls>`, all frames) | Shortcuts have to work on any site with an HTML5 video, including players embedded in iframes, without needing a click first. Browsers show this as "Read and change all your data on all websites". QuickSkip only touches `<video>` elements and matching key presses. |
| `commands` (manifest key, no warning) | Optional browser-level shortcuts, such as `Alt + Shift + Q` to turn QuickSkip on or off. |

## Store listing summary

> QuickSkip lets you skip forward and backward, play/pause and change playback speed on any HTML5 video using keyboard shortcuts you choose. All processing happens locally; settings are stored with browser sync storage and nothing is sent anywhere.

Single purpose (Chrome Web Store): *Control HTML5 video playback (seek, play/pause, speed) with keyboard shortcuts.*
