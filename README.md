# Student Learning Hub

## Run locally

Use Node.js 20.12 or later. Create and trust a local HTTPS certificate, then start the server:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup-https.ps1
npm.cmd start
```

Open `https://127.0.0.1:8443` or the secure URL printed by the server. The setup script creates a local certificate authority, trusts it for the current Windows user, and creates a server certificate for the `HOST` in `.env`. The CA private key stays in the Windows certificate store; the generated server certificate and its password are kept in ignored local files.

For access from another device on a trusted Wi-Fi network, set `HOST` in `.env` to this computer's Wi-Fi IPv4 address (not `0.0.0.0`). On that device, install `certs\student-learning-hub-root.cer` into its trusted root certificate store, then open `https://<address>:8443`. Import only this certificate if you created it yourself and obtained it securely from this computer. The old HTTP address on port 8080 redirects to HTTPS. If Windows Firewall prompts, allow access on Private networks only. Do not expose this development server to the public internet.

Add or switch the active player in the Stars Leaderboard; quiz results award up to 100 stars per quiz, and only each player's best attempt per quiz counts. Quiz chapters, tasks, preferences, and leaderboard scores are saved in your browser. Leaderboard entries are local to each browser and are not shared across devices.

## Customize the landing page

Edit the headline and feature copy in `index.html`. The interactive showcase tab content is grouped in the `showcaseContent` object in `script.js`. Adjust the default palette and accent choices in `style.css` and the design settings in `index.html`.

Run the server tests with:

```powershell
npm.cmd test
```

## Deploy on Render

The root `render.yaml` configures a Node web service. Render terminates public HTTPS at its proxy; the app trusts the forwarded HTTPS scheme only in this explicitly configured deployment mode.

1. Connect the GitHub repository to Render and deploy the Blueprint.
2. Set `QUIZ_ANSWER_KEY` in Render to the 100 option indexes from your private answer key, formatted as a JSON array (for example, `[0,1,2,...]`). Keep it in Render's environment settings; do not commit or publish it.
3. Use the Render service URL for the hosted app.

## Deploy on Cloudflare Pages

Cloudflare Pages hosts the app independently of your computer, so it remains reachable while your computer is asleep. Connect this GitHub repository to Cloudflare Pages and set:

- Build command: `npm run build:pages`
- Build output directory: `dist`

The build publishes only the static app files and security headers; it does not include local configuration, certificates, or the development server. Tasks, quiz chapters, preferences, and scores are still saved in each visitor's browser and are not shared across devices.
