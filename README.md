# Happy 25th Birthday, Ikee ♥

A little animated birthday experience, built with React + Vite, made for phones.

**What's inside (in order):**
1. A wobbling gift box — tap it and it bursts open with confetti, and a music-box "Happy Birthday" starts playing
2. "Happy Birthday Ikee 25" with confetti rain, fireworks and balloons she can pop (pop 25 for a surprise)
3. A cake with "25" candles — she blows into the phone's mic to blow them out (or taps them)
4. A wish jar with 25 glowing notes — one wish for every year
5. A gold scratch card hiding a gift
6. A sealed love letter that types itself out, with floating hearts and fireworks

## Personalise it
Open `src/content.js` — every word (the wishes, the scratch-card gift, the letter, how it's signed) lives there.

## Run it
You need Node.js (18 or newer).

```bash
cd ikee-25th-birthday
npm install
npm run dev
```

Open the link it prints. `npm run dev` also prints a **Network** link (like `http://192.168.x.x:5173`) — open that on a phone on the same Wi-Fi to try it on her screen size.

> The microphone only works on `localhost` or an `https://` link. On the Wi-Fi link she can still tap the candles.

## Share it with her
```bash
npm run build
```
This makes a `dist` folder. Drag that folder onto https://app.netlify.com/drop (free, no account needed for a quick link) and send her the https link — the mic works there too.

## No-install version
`ikee-birthday-standalone.html` is the same app in a single file. Double-click it to open in a browser on your computer. (It's rebuilt from the source here, so if you edit `content.js`, use `npm run build` instead.)
