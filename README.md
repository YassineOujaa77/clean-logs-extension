# Clear Logs Chrome Extension

![Extension Icon](icon128.png)

A Chrome Extension (Manifest V3) that cleans and formats raw logs by removing bundle filenames, line numbers, URLs, and React Native bundle paths.

## Features

- Clean and format raw logs with a simple click
- Removes:
  - Bundle filenames (e.g., `bundle.js`, `main.bundle.js`)
  - Line numbers (e.g., `:123`, `(123:45)`, `[123:45]`)
  - URLs (http://, https://, file://, www.)
  - React Native bundle paths
- Copy cleaned logs to clipboard
- Clean, modern UI

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in the top right)
4. Click "Load unpacked"
5. Select the `clear-logs-extension` folder
6. The extension icon should now appear in your Chrome toolbar

## Usage

1. Click the extension icon in your Chrome toolbar
2. Paste your raw logs into the text area
3. Click "Clean Logs"
4. View the cleaned logs in the result area
5. Click "Copy to Clipboard" to copy the cleaned logs

## Keyboard Shortcuts

- `Ctrl+Enter` (or `Cmd+Enter` on Mac) in the input textarea to trigger "Clean Logs"

## Development

The extension consists of:

- `manifest.json` - Extension configuration (Manifest V3)
- `popup.html` - Extension popup UI
- `popup.js` - Log cleaning logic
- `popup.css` - Styling
- `icon16.png` - 16x16 icon for the extension
- `icon64.png` - 64x64 icon for the extension (used as 48px in manifest)
- `icon128.png` - 128x128 icon for the extension

## Icons

The extension includes three icon sizes:

- **icon16.png** (16x16) - Used in the browser toolbar
- **icon64.png** (64x64) - Used as the 48px icon in the extension management page
- **icon128.png** (128x128) - Used in the Chrome Web Store and extension details

All icons are referenced in `manifest.json` and are included in the repository.
