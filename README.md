# AB Cosmetics

Demo site for a cosmetics shop. It is not a real business: the name, products, prices and contacts are samples.

| Light | Night | Plum |
|---|---|---|
| ![Light](screenshots/light.png) | ![Night](screenshots/night.png) | ![Plum](screenshots/plum.png) |

| Search | Menu | AI helper (sample answer) |
|---|---|---|
| ![Search](screenshots/search.png) | ![Menu](screenshots/menu.png) | ![AI helper](screenshots/helper.png) |

| Products | Cart in Arabic |
|---|---|
| ![Products](screenshots/products.png) | ![Cart](screenshots/cart-arabic.png) |

![Desktop](screenshots/desktop.png)

## What it does for the shop

- **More orders:** customers fill a cart and send it on WhatsApp as a clear, ready-written message.
- **Bigger orders:** a 3-step routine adds three products in one tap, and the cart shows how much is left for free delivery.
- French, English and Arabic (right to left). Light, night and plum colours; it follows the phone's setting at first.
- **Search bar:** results while typing, in any of the three languages, with or without accents.
- **Sidebar:** categories, routine, advice and contact. Beside the page on a computer, behind the menu button on a phone.
- **Beauty helper:** a chat that suggests products or a routine, only from this shop's catalog. It runs on Cloudflare's AI.
- No server to maintain: one free Cloudflare Worker serves the site and the helper.

## Order rules

- Delivery costs 30 DH, free from 300 DH. Pickup is free. Payment is on receipt.
- A first name is required, and an address for delivery.
- Nothing about the customer is sent anywhere except in the WhatsApp message they choose to send, and the questions they type to the beauty helper, which go to Cloudflare's AI to be answered. This site does not store them. The cart, language and colours are remembered on their own phone.

## Adapt it for a client

Edit `site.config.json`: name, logo, WhatsApp number, phone, address, hours, delivery fee, colours, products and shades.

- `whatsappNumber`: international format, for example `+212 6...`. Empty (the demo) lets you pick who receives the message.
- Logo: replace `public/logo.svg`.
- Product pictures are sample photos from Unsplash in `public/photos`. Replace them with the client's own.
- Interface texts are in `src/i18n.js`. The page description is in `index.html`.

## The beauty helper

- The rules are in `worker/advice.js`: what it may say, the AI model, and the health words (skin conditions, allergies, reactions, treatments, pregnancy) that get a fixed "ask a doctor or pharmacist" answer without using the AI.
- Products that are not in `site.config.json` are removed from its answers. Like any AI it can still word something wrongly, and the chat says so.
- Limits: 8 questions a minute for one visitor, 40 for everybody together (about that, per Cloudflare location). Change them in `wrangler.jsonc`.
- Cost: no key is needed. Cloudflare's free plan includes a daily AI allowance. When it is used up, the chat says it is unavailable and offers WhatsApp until the next day. On a paid Cloudflare plan, use above the allowance is billed.

## Run it

You need Node 22 or newer.

```powershell
npm install
```

```powershell
npm run dev
```

`npm run dev` shows the site only: the beauty helper answers that it is unavailable. To run both, sign in once with `npx wrangler login`, then:

```powershell
npm start
```

The AI always runs on Cloudflare, so local questions use the same daily allowance.

On Windows, if it stops with "unable to open database file", the folder path is too long. Move the project to a shorter path, or run `npx wrangler dev --persist-to C:/Temp/ab`.

To open it on a phone on the same Wi-Fi: `npm run dev -- --host`, then open the "Network" address.

Tests (totals, delivery fee, message, translations, colour contrast, search, beauty helper):

```powershell
npm test
```

## Put it online for free

Cloudflare Workers: sign in with `npx wrangler login`, then:

```powershell
npm run deploy
```

## Credits

Fonts: DM Sans and Tajawal (SIL Open Font License). Logo made for this project. Photos from Unsplash (Unsplash License).
