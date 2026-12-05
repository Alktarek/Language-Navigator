# Word Saver extension prototype

A small, no-build JavaScript browser extension for the Language-Navigator project. It saves English, Spanish, or Arabic text either from a right-click selection or by typing it into the popup. Each entry keeps its source page when saved from a selection. Data stays in `storage.local` in that browser profile; nothing is sent to a server.

This first prototype targets Chromium browsers (Chrome, Edge, Brave, and similar) using Manifest V3. It does not translate text, sync to the website, or include game activities yet.

## Try it in Chrome or Edge

1. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
2. Turn on **Developer mode**.
3. Choose **Load unpacked** and select this `extension` directory from your local clone.
4. Open any web page, select text, right-click, and choose **Save to Language-Navigator → Save as English, Spanish, or Arabic**.
5. Open the extension popup to add words manually, see saved words, or remove entries.

After changing extension files, reload it from the extensions page. Some browser internal pages do not allow extensions to run.

## What's next

The popup and right-click action currently share a simple local data format (`savedWords`). A later version can import/export that data or sync it to the Language-Navigator website after adding sign-in and a server API. For Firefox and Safari distribution, add browser-specific packaging/manifest support and test the extension in those browsers; their WebExtension APIs are similar, but packaging and background execution differ.
