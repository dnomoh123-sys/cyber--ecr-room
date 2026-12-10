# CYBER ESCAPE ROOM (DNS multiplayer game)

Static front-end (GitHub Pages) + Firebase Realtime Database. No QR code, no student accounts (students use invisible Firebase anonymous sign-in).

**Status:** written but NOT tested against a live Firebase project or real phones. Follow the checklist at the bottom before class.

## Files
`index.html`+`app.js` student phone page · `host.html`+`host.js` host dashboard · `style.css` · `firebase-config.js` (your config) · `database.rules.json` (security rules) · `questions.json` (the 6 questions with answers: import into Firebase, do NOT upload to GitHub; `.gitignore` already excludes it).

## 1. Firebase setup
1. https://console.firebase.google.com → Add project (Analytics not needed).
2. Build → **Authentication** → Get started → Sign-in method: enable **Anonymous** and **Email/Password**.
3. Authentication → Users → **Add user**: your host email + a strong password. This is the only host account.
4. Build → **Realtime Database** → Create database (any region; start in locked mode).
5. Realtime Database → **Rules**: paste `database.rules.json`, replace **both/all** `HOST_EMAIL` with your host email exactly, click **Publish**.
6. Realtime Database → **Data**: add a child node named `bank` (any placeholder value), then hover `bank`, click ⋮ → **Import JSON** and choose `questions.json`. Result: `bank/q1 … bank/q6`, each with `text`, `options`, `answer`.
7. Project settings (gear) → General → Your apps → **Web (</>)** → register → copy the config. Paste the values into `firebase-config.js` (`databaseURL` is under Realtime Database → Data, at the top).
8. Authentication → Settings → **Authorized domains**: add `YOUR-USERNAME.github.io`.

## 2. GitHub
1. Create a public repository (e.g. `cyber-escape-room`).
2. Upload all files **except `questions.json`** (Add file → Upload files). Include `firebase-config.js`, `host.html`, `index.html`, `app.js`, `host.js`, `style.css`, `database.rules.json`, `README.md`.
3. Settings → **Pages** → Source: *Deploy from a branch* → `main` / `(root)` → Save. Wait ~1 minute.

## 3. URLs
- Students: `https://YOUR-USERNAME.github.io/cyber-escape-room/`
- Host: `https://YOUR-USERNAME.github.io/cyber-escape-room/host.html`

## 4. Running the game
1. Open the host URL on the projector computer, sign in. Share the student URL with the class.
2. Students enter a name → JOIN ROOM. Names appear under CONNECTED PLAYERS with the live count (green dot = online). Duplicate/empty names are refused. Refreshing the phone keeps the same player.
3. **START GAME** sends Question 1 to every phone with a shared 25-second timer. When it ends, answers lock and scores are calculated automatically.
4. Then **NEXT QUESTION** or **SHOW LEADERBOARD**. After Question 6 press **END GAME**: final leaderboard and the vault-opening "ESCAPE SUCCESSFUL!" animation on all screens.
5. **RESTART GAME** clears answers and scores; players stay joined. Keep the host page open during questions (it closes them and calculates scores).

## Security notes
- Students can only write their own player record and one answer per question (0–3), only while the question is open on the server clock. They cannot write scores, game state or the question bank.
- Correct answers live in `/bank`, readable only by the host account; only the host computes scores.
- The Firebase web config is public by design; never put a service-account key in this repo.
- Limits: names are unique only as checked at join time (two people joining at the exact same instant could collide); the host browser must stay open to close questions.

## Test checklist (do before class)
Join from 2+ phones → names show on host instantly → Start → all four options on every phone → timers match → second tap on an answer does nothing → one correct/one wrong answer gives scores 1/0 → leaderboard sorted → End Game shows vault animation → Restart works.
