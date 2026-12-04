# Otome Hearth test version

Otome Hearth is a romance story game that an AI model writes as you play. This repository holds its page for testers, the test installers and the version that runs in a browser.

The page for testers is <https://spicymarinara.github.io/otome-hearth-test/>.

- The installers for Mac, Windows, Linux and Android are on the [latest release](https://github.com/SpicyMarinara/otome-hearth-test/releases/latest). The page has the steps for the first start on each device.
- The web version runs in the browser on any device, iPhone and iPad too: <https://spicymarinara.github.io/otome-hearth-test/play/>.
- Send feedback on the [Marinara Discord](https://discord.com/invite/KdAkTg94ME).

## Files in this repository

- `index.html`, `style.css`, `look.js`, `viewer.js`, `reveal.js`, `img/` and `fonts/` make up the page. The page has both of the game's looks, Pearl and Midnight, with the screenshots of each in `img/` and `img/midnight/`.
- `play/` is the web version of the app, built from the Otome Hearth source for the path `/otome-hearth-test/play/`.
- The installers are attached to this repository's releases.

A script in the Otome Hearth source repository publishes everything here, so the next test version replaces edits made only in this repository.

## Licenses

- The app's code (the web version in `play/` and the installers) is under the GNU Affero General Public License 3.0. See [LICENSE](LICENSE).
- The fonts (Cormorant Garamond, Nunito Sans and Caveat) are under the SIL Open Font License 1.1. See [fonts/OFL.txt](fonts/OFL.txt).
