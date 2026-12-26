# AB Cosmetics

Demo site for a cosmetics shop. It is not a real business: the name, products, prices and contacts are samples.

| Light | Night | Plum |
|---|---|---|
| ![Light](screenshots/light.png) | ![Night](screenshots/night.png) | ![Plum](screenshots/plum.png) |

| Products | Cart in Arabic |
|---|---|
| ![Products](screenshots/products.png) | ![Cart](screenshots/cart-arabic.png) |

![Desktop](screenshots/desktop.png)

## What it does for the shop

- **More orders:** customers fill a cart and send it on WhatsApp as a clear, ready-written message.
- **Bigger orders:** a 3-step routine adds three products in one tap, and the cart shows how much is left for free delivery.
- French, English and Arabic (right to left). Light, night and plum colours; it follows the phone's setting at first.
- No server to pay for or maintain.

## Order rules

- Delivery costs 30 DH, free from 300 DH. Pickup is free. Payment is on receipt.
- A first name is required, and an address for delivery.
- Nothing about the customer is sent anywhere except in the WhatsApp message they choose to send. The cart, language and colours are remembered on their own phone.

## Adapt it for a client

Edit `site.config.json`: name, logo, WhatsApp number, phone, address, hours, delivery fee, colours, products and shades.

- `whatsappNumber`: international format, for example `+212 6...`. Empty (the demo) lets you pick who receives the message.
- Logo: replace `public/logo.svg`.
- Product pictures are sample photos from Unsplash in `public/photos`. Replace them with the client's own.
- Interface texts are in `src/i18n.js`. The page description is in `index.html`.

## Run it

You need Node 22 or newer.

```powershell
npm install
```

```powershell
npm run dev
```

To open it on a phone on the same Wi-Fi: `npm run dev -- --host`, then open the "Network" address.

Tests (totals, delivery fee, message, translations, colour contrast):

```powershell
npm test
```

## Put it online for free

Cloudflare Pages: connect the repository, build command `npm run build`, output directory `dist`.

## Credits

Fonts: DM Sans and Tajawal (SIL Open Font License). Logo made for this project. Photos from Unsplash (Unsplash License).
