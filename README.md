# Halabel, by Hayub Studios

Photograph an ingredient list and see what each school of thought says. Works without internet once the label readers are downloaded.

## Put it on your iPhone (about 15 minutes, free)

### On the laptop

1. On github.com make a **Public** repository named `halal-label-check`.
2. Upload all the files of the app into it. There are no folders, so any upload method works. Send no more than about 17 MB at a time and press **Commit changes** after each batch, because GitHub refuses the whole app in one go.
3. Press **Settings**, then **Pages**. Under **Build and deployment** keep **Deploy from a branch**, set the branch to **main**, keep **/(root)**, press **Save**.
4. Wait up to 10 minutes and refresh that page until **Visit site** appears. The address is `https://YOUR-NAME.github.io/halal-label-check/`.

### On the iPhone

5. Open that address in **Safari**. Press the three dots next to the address bar, then **Share**. On an older layout the Share button is in the bottom bar.
6. Scroll down, press **Add to Home Screen**, keep **Open as Web App** on, press **Add**.
7. Open **Halabel** from the Home Screen, on Wi-Fi, and press **Download all languages** (79 MB). Do this from the icon, not in Safari: the two keep separate storage.

## Update it later

Upload the new files over the old ones in the same repository. Open the app once with internet, close it, and open it again.

The page is public but holds no personal data. Photos, past checks and your AI key stay on the phone. Never put a key in these files.

## Changing things yourself

- `rules.js`: the ruling of each school, with its source link
- `lexicon.json`: ingredient names in all languages
- After any change, edit the version text at the top of `sw.js` so phones fetch the new files.

## Credits

Ingredient names from the [Open Food Facts](https://world.openfoodfacts.org) taxonomies, extended by hand. The extended list, `lexicon.json`, is available under the same [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Text reading by PaddleOCR PP-OCRv5 models (Apache 2.0) through ONNX Runtime Web (MIT). Lettering: Barlow Condensed (SIL Open Font License).
