# StandIn: hire a human for anything

A fun "people for hire" app: rent a (strictly platonic) plus-one, get someone to stand in line,
send a stand-in parent to a PTM, hire a hype squad, a pro haggler, a gym buddy and more.

This is a **prototype**. All StandIns and reviews are made-up sample data, and no money is charged.

## Run it

- **VS Code:** open this folder and press **F5** (pick "Run StandIn"). It opens http://localhost:5070
- **Terminal:** `node server.js`
- **On your phone (same Wi-Fi):** in VS Code pick "Run StandIn (open on phone, same Wi-Fi)",
  then open the address it prints on your phone.

No installs needed, only Node.js.

## What's inside

| File | What it does |
| --- | --- |
| `index.html` | The page shell: top bar, bottom tabs |
| `css/style.css` | All the styling (light + dark mode) |
| `js/data.js` | Services and sample StandIns. **Edit this to add people or services** |
| `js/app.js` | All the screens: Explore, profiles, booking, bookings, chat, Earn, Profile |
| `server.js` | Tiny local web server |
| `sw.js`, `manifest.webmanifest`, `icons/` | Makes it installable as a phone app (PWA) |

Your bookings, chats, reviews and listing are saved in the browser (localStorage).
Profile → **Reset demo data** clears them.

## Not built yet (needs a real backend)

- Real accounts and sign-in
- Real StandIns signing up, with ID verification
- Payments (UPI), payouts to StandIns
- Real chat and notifications
- Live location sharing and SOS
