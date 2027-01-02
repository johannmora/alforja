<p align="center"><img src="app/icons/icon-192.png" width="96" alt="Alforja logo: a small Chilean sparrow standing on two forks"></p>

<p align="center"><b>English</b> | <a href="README.es.md">Español</a></p>

# Alforja

A food diary and meal planner for one or two people. It runs on Android and iPhone from one codebase, with no account, in English or Spanish.

https://github.com/user-attachments/assets/85db9836-f791-4091-82f6-6696b64aea1a

The video runs 84 seconds. There is also a [Spanish version on YouTube](https://youtu.be/ggj_v1iHKcQ).

<p align="center">
  <img src="docs/img/en/today.png" width="24%" alt="Today: calories left, macros and the meals of the day">
  <img src="docs/img/en/week.png" width="24%" alt="Plan: the menu for two people, with calories and protein for each one">
  <img src="docs/img/en/dish.png" width="24%" alt="A dish split into two portions, with the raw amounts to cook">
  <img src="docs/img/en/shopping.png" width="24%" alt="Shopping list built from the menu">
</p>

The screenshots use sample data.

## What you can do

- Plan a week, repeat it for up to four more, and log each meal against your calories
- Split one dish into two portions, each sized to that person's calorie and protein goal
- Scan a barcode, search Open Food Facts, or keep your own foods and recipes
- Track what you have at home and get a shopping list for the menu
- Load a supermarket receipt from a PDF or a photo
- Log takeout sushi, burgers, fried chicken and pizza by picking what you ate
- Log Chilean street food, such as completos, churrascos, empanadas and chorrillana, by size and ingredients
- Ask an AI model for dishes you can cook with what you have at home, if you want to use AI
- Connect two phones that share the menu, recipes, stock and shopping list
- Use the app in English or Spanish, each person on their own phone
- Log weight, exercise, water and progress photos, with charts by day or week

## Set up your own copy

This project does not run a shared server or offer a public address to install the app from. Each household creates its own free copy in its own Cloudflare account. No coding needed. The guides are in Spanish.

1. **One person creates the copy.** It takes a computer and about 20 minutes. [Connect Alforja to your Cloudflare](docs/conectar-cloudflare.md)
2. **Each person installs it on their phone**, from the address of that copy. The second person needs no account and no computer. [Steps for iPhone](docs/instalar.md#iphone) and [steps for Android](docs/instalar.md#android)
3. **Connect the two phones** with an invitation. [How to invite and accept](docs/instalar.md#conecta-los-dos-teléfonos)
4. **Limit who uses your copy.** Your address is public, and this setting keeps other people from using your quota. [How to limit it](docs/conectar-cloudflare.md#9-limita-quién-usa-tu-copia)

After that, the [tutorial with screenshots](docs/tutorial.md) shows how to use the app. If you will use it on your own, skip step 3.

## AI is optional

Alforja respects your right to a 100% AI-free experience. Two features use AI, dishes from your stock and receipt photos. They run only when you ask for them, and one switch in **Profile** turns both off.

With AI off, Alforja sends nothing to an AI model and hides both features. Receipts still load from a PDF, and planning, logging, scanning, shopping lists and connected phones work the same.

## Scan a supermarket receipt

<p align="center">
  <img src="docs/img/receipt-photo.png" width="24%" alt="A blurry, tilted photo of a made-up receipt">
  <img src="docs/img/en/receipt-reading.png" width="24%" alt="Alforja reading the receipt">
  <img src="docs/img/en/receipt-result.png" width="24%" alt="Seven products found, with package sizes and quantities">
  <img src="docs/img/en/home.png" width="24%" alt="The products stored at home">
</p>

Take a photo or pick a PDF. Alforja finds the food, matches each item with a product, and works out package sizes and quantities. Detergent and other non-food items stay out. You check the list before saving it to your stock. PDFs are read on the phone; photos need [your own copy](#set-up-your-own-copy) of the service.

The menu then takes ingredients from that stock, and the shopping list shows only what you are missing.

## More features

<p align="center">
  <img src="docs/img/en/ideas.png" width="24%" alt="Dinner ideas for the calories and protein left">
  <img src="docs/img/en/scanner.png" width="24%" alt="Barcode scanner adding a bag of rice">
  <img src="docs/img/en/month.png" width="24%" alt="Four weeks at a glance, with a dot for each planned meal">
  <img src="docs/img/en/exercise.png" width="24%" alt="Calories burned in the last seven days">
</p>

- **What to eat?** suggests meals for the calories and protein you have left, starting with what you eat often. It works for today or any planned day
- **Create from what's at home** proposes up to three dishes from your stock, with steps. It takes into account the calories and macros you have left for that meal. Alforja works out the calories, adjusts the amounts and drops any dish that uses something you do not have. It uses AI, which is [optional](#ai-is-optional), and needs [your own copy](#set-up-your-own-copy) of the service
- **We ordered in** logs sushi roll by roll, burgers and fried chicken from five chains in Chile, and pizza by the slice. It works without AI or internet, and a past order can be added again with one tap
- **Chilean diner** covers completos, steak, pork and chicken sandwiches, empanadas with 16 fillings, chorrillana and hot dog fries to share, and drinks. Pick the size or type the length in cm, and change any ingredient
- If you ate something else, **I ate something else** swaps the planned dish for what you had
- The scanner adds one product after another without closing the camera
- The plan can be viewed by day, by meal or by month
- Charts show each day's total next to your goal, and the calories you burned

[Tutorial with screenshots, in Spanish](docs/tutorial.md)

## Privacy

Meals, weight and photos stay in the phone's storage. Alforja has no ads or tracking.

| Feature | What leaves the phone |
|---|---|
| Product search and barcode | The name or code goes to Open Food Facts |
| Receipt as PDF | Nothing |
| Receipt as photo | The photo goes to Cloudflare Workers AI. Your copy of the service does not store it. The app asks for permission the first time and leaves an encrypted copy of your menu, recipes, stock, shopping list and daily totals there, which you can delete |
| Dishes from your stock | The foods you have, their amounts, which meal it is and the calories and macros left for it go to Cloudflare Workers AI. Your copy of the service does not store them. The app asks for permission the first time and leaves the same encrypted copy as receipt photos |
| Connected phones | Menu, recipes, stock, shopping list, and daily calories and protein, encrypted on the phone. Anyone holding the invitation can read them. The service sees how many records there are, their size and when they sync |

## Folders

| Folder | Contents |
|---|---|
| `app/` | The whole app in plain JavaScript, with no dependencies or build step |
| `web/` | The sync, receipt and dish ideas service, security headers and the script that packs the site for Cloudflare Pages |
| `docs/` | The tutorial, the Cloudflare and install guides, and the screenshots |
| `android/` | A small Java WebView shell and the script that builds the APK without Gradle |

## Run it on your computer

You need Node.js 22 or later and Python 3.

```sh
node web/servidor_sync.mjs
```

Open `http://127.0.0.1:8780/index.html?dev`, or `http://127.0.0.1:8780/dos` to see two phones side by side. Run the tests with `node app/test.mjs`, `node app/test_en.mjs`, `node web/test_sync.mjs`, `node web/test_pantallas.mjs` and `node web/test_casos.mjs`. The last two open the app in Chrome or Edge. `node web/capturas.mjs` rebuilds the screenshots, and `node web/capturas.mjs docs/img/en/en en` the ones in this page.

To build the APK, install a JDK, Android build-tools 35 and platform 35, then run `python android/armar_apk.py https://your-project.pages.dev`. Use the address of [your own copy](#set-up-your-own-copy). Without it, the APK cannot connect phones, read receipt photos or propose dishes. The first run creates a signing key in `~/.android/alforja`. Back it up, because Android rejects updates signed with a different key.

## Known limits

- Open Food Facts depends on volunteers, so check the label when a number looks wrong.
- The receipt reader targets Chilean supermarkets.
- Chilean diner calories are estimates from size and ingredients, shown with the range they can fall in.
- Takeout calories are reference values from chain nutrition tables, USDA data and ingredient estimates. Some tables are from the United States, so portions in Chile can differ. Alforja is not affiliated with any chain.
- The AI model can make mistakes, so check the steps and amounts before cooking.

## Support Alforja

Alforja is free. If it helps you, you can [sponsor it on GitHub](https://github.com/sponsors/johannmora). Sponsors and non-sponsors get the same app.

## License

[MIT](LICENSE). Product data comes from [Open Food Facts](https://world.openfoodfacts.org) under the Open Database License.
