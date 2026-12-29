# Halal Label Check

Photograph an ingredient list and see what each school of thought says. Works without internet once the label readers are downloaded.

## Put it on your iPhone (about 15 minutes, free)

### On the laptop

1. Right-click `halal-label-check-6-parts.zip`, choose **Extract All**, and open the new folder. You should see six folders, `Part 1` to `Part 6`.
2. On github.com make a **Public** repository named `halal-label-check`.
3. Open `Part 1`, press **Ctrl+A**, and drag everything onto the repository's upload page. Wait until the files are listed, then press **Commit changes**.
4. Press **Add file**, then **Upload files**, and do the same with `Part 2`, then `Part 3`, up to `Part 6`. One part per upload: GitHub refuses the whole app in one go.
5. Press **Settings**, then **Pages**. Under **Build and deployment** keep **Deploy from a branch**, set the branch to **main**, keep **/(root)**, press **Save**.
6. Wait up to 10 minutes and refresh that page until **Visit site** appears. The address is `https://YOUR-NAME.github.io/halal-label-check/`.

### On the iPhone

7. Open that address in **Safari**. Press the three dots next to the address bar, then **Share**. On an older layout the Share button is in the bottom bar.
8. Scroll down, press **Add to Home Screen**, keep **Open as Web App** on, press **Add**.
9. Open **Label Check** from the Home Screen, on Wi-Fi, and press **Download all languages** (79 MB). Do this from the icon, not in Safari: the two keep separate storage.

## Update it later

Upload the new files over the old ones in the same repository. Open the app once with internet, close it, and open it again.

The page is public but holds no personal data. Photos, past checks and your AI key stay on the phone. Never put a key in these files.

## Changing things yourself

- `rules.js`: the ruling of each school, with its source link
- `data/lexicon.json`: ingredient names in all languages
- After any change, edit the version text at the top of `sw.js` so phones fetch the new files.

## Credits

Ingredient names from the Open Food Facts taxonomies (Open Database License), extended by hand. Text reading by PaddleOCR PP-OCRv5 models (Apache 2.0) through ONNX Runtime Web (MIT). Lettering: Barlow Condensed (SIL Open Font License).
