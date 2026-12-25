# GBF Steam Layout

A Chrome extension that gives the browser version of Granblue Fantasy a
Steam-style 16:9 layout, for existing Mobage/GREE/DMM/Yahoo accounts that
cannot be linked to the Steam version.

The game stays in its center column, with Steam-style side panels around it:

- **Left: Stats** — crew, name, rank, class level, location, Rupies,
  Crystals, JP, and spark pulls, read from the page itself; plus menu
  shortcuts and display-size controls.
- **Right: Events / Campaigns** — JST clock, daily-reset countdown, event
  banners mirrored from Home, gameplay shortcuts, and a notes box stored
  only in your browser.
- **Compact mode** — crate as a reward grid, grayed-out equipped items and
  already-owned spark characters, tighter lists and support-summon rows.
- **Battle focus** — in raids the panels hide, the stage goes dark, and the
  game scales up; panels return when you leave the raid.

Display only: no gameplay automation, no network requests, no data
collection. Notes and cached stats stay in your browser's local storage.
Alt+S toggles the layout.

This is an unofficial fan project, not affiliated with Cygames. Use at your
own risk.

## Install (Chrome)

1. Download this repository as a ZIP (Code → Download ZIP) and unzip it
   somewhere permanent, or clone it.
2. Open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the unzipped folder.
5. Open https://game.granbluefantasy.jp/ and refresh. Open Home once so
   Stats and banners populate.

Use the **Steam layout: ON/OFF** button or press **Alt+S** to toggle.
Use **− Smaller / + Bigger** in the left panel to fit your screen, and
**Compact: ON/OFF** to toggle compact mode.

## Update

Replace the folder with the new version, then click the reload icon for the
extension in `chrome://extensions` and refresh the game.

## Remove

Open `chrome://extensions` and click **Remove** on "GBF Steam Layout".

## Assets

`assets/cloud.png` is an original cloud layer generated for this project
(soft blurred ellipses, no third-party imagery), released under the same
CC BY-SA 4.0 terms as the rest of the project.

## Credits

Compact-mode selectors adapted from
[Granblue Fantasy Enhancements](https://github.com/jesuscc1993/user-css)
by MetalTxus / jesuscc1993, licensed CC BY-SA 4.0. This project is
licensed under the same terms; see [LICENSE](LICENSE).
