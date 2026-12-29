<p align="center"><img src="app/icons/icon-192.png" width="96" alt="Alforja logo: a small Chilean sparrow standing on two forks"></p>

# Alforja

A food diary and weekly meal planner for one or two people. It runs on Android and iPhone from one codebase, with no account. The interface is in Spanish.

<p align="center">
  <img src="docs/img/today.png" width="24%" alt="Today: calories left, macros and the meals of the day">
  <img src="docs/img/week.png" width="24%" alt="Week: the menu for two people, with calories and protein for each one">
  <img src="docs/img/dish.png" width="24%" alt="A dish split into two portions, with the raw amounts to cook">
  <img src="docs/img/shopping.png" width="24%" alt="Shopping list built from the menu">
</p>

The screenshots use sample data.

## What you can do

- Plan the week and log each meal against your calories
- Split one dish into two portions, each sized to that person's calorie and protein goal
- Scan a barcode, search Open Food Facts, or keep your own foods and recipes
- Track what you have at home and get a shopping list for the menu
- Load a supermarket receipt from a PDF or a photo
- Connect two phones that share the menu, recipes, stock and shopping list
- Log weight, exercise, water and progress photos, with charts by day or week

## Privacy

Meals, weight and photos stay in the phone's storage. Alforja has no ads or tracking.

| Feature | What leaves the phone |
|---|---|
| Product search and barcode | The name or code goes to Open Food Facts |
| Receipt as PDF | Nothing |
| Receipt as photo | The photo goes to Cloudflare Workers AI. Your copy of the service does not store it |
| Connected phones | Menu, recipes, stock, shopping list, and daily calories and protein, encrypted on the phone. Anyone holding the invitation can read them |

## Folders

| Folder | Contents |
|---|---|
| `app/` | The whole app in plain JavaScript, with no dependencies or build step |
| `web/` | The sync and receipt service, security headers and the script that packs the site for Cloudflare Pages |
| `docs/` | The Cloudflare guide and the screenshots |
| `android/` | A small Java WebView shell and the script that builds the APK without Gradle |

## Run it on your computer

You need Node.js 22 or later and Python 3.

```sh
node web/servidor_sync.mjs
```

Open `http://127.0.0.1:8780/index.html?dev`, or `http://127.0.0.1:8780/dos` to see two phones side by side. Run the tests with `node app/test.mjs` and `node web/test_sync.mjs`.

To build the APK, install a JDK, Android build-tools 35 and platform 35, then run `python android/armar_apk.py https://your-project.pages.dev`. Use the address of your own copy from the next section. Without it, the APK cannot connect phones or read receipt photos. The first run creates a signing key in `~/.android/alforja`. Back it up, because Android rejects updates signed with a different key.

## Set up your own copy

This project does not run a shared server. Connected phones and receipt photos need a copy in your own Cloudflare account, and the free plan is enough. You upload one zip, create a database and add two bindings in the dashboard.

[Step-by-step guide, in Spanish](docs/conectar-cloudflare.md)

## Known limits

- Open Food Facts depends on volunteers, so check the label when a number looks wrong.
- The receipt reader targets Chilean supermarkets.

## License

[MIT](LICENSE). The Public Sans font uses the [SIL Open Font License](app/fonts/OFL.txt). Product data comes from [Open Food Facts](https://world.openfoodfacts.org) under the Open Database License.
