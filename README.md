# LinkedIn Auto Posting

A local Node.js tool for preparing and publishing LinkedIn posts through a controlled Playwright browser session.

The project uses a saved Chrome profile in `linkedin-session/` so you can log in manually once, then reuse that session for future posting runs.

## What It Does

- Opens LinkedIn in a real Chrome browser using Playwright.
- Saves a local LinkedIn login session after manual sign-in.
- Reads post content from `data/post.json`.
- Supports dry runs so you can review the composed post before publishing.
- Exposes a local Express endpoint for triggering posts through HTTP.

## Project Files

- `login.js` - opens LinkedIn and saves the browser session after manual login.
- `post.js` - reads `data/post.json`, opens the LinkedIn composer, inserts the post text, and optionally publishes it.
- `server.js` - starts a local API server with `/health` and `/publish-linkedin`.
- `data/post.json` - input file used by `post.js`.
- `data/test-post.txt` - simple test content.
- `test-session.js` - opens LinkedIn with the saved session for inspection.
- `linkedin-session/` - local browser session data. This is ignored by Git.

## Requirements

- Node.js
- Google Chrome
- A LinkedIn account

Install dependencies:

```bash
npm install
```

## First-Time Login

Run:

```bash
node login.js
```

A Chrome window will open. Log in to LinkedIn manually. Once you reach your LinkedIn feed, return to the terminal and press `ENTER`.

This saves the browser session in `linkedin-session/` so future runs can use the same login.

## Create a Post

Edit `data/post.json`:

```json
{
  "text": "Your LinkedIn post text here.",
  "dryRun": true
}
```

Keep `dryRun` set to `true` while testing. In dry-run mode, the post is inserted into the LinkedIn composer but is not published.

## Run the Publisher

```bash
node post.js
```

If `dryRun` is `true`, the browser stays open so you can review the post.

To publish for real, set:

```json
{
  "dryRun": false
}
```

Then run:

```bash
node post.js
```

## Run the Local API Server

Start the server:

```bash
node server.js
```

Health check:

```bash
curl http://localhost:3001/health
```

Trigger a dry-run post:

```bash
curl -X POST http://localhost:3001/publish-linkedin \
  -H "Content-Type: application/json" \
  -d '{"text":"Testing LinkedIn automation from the local API.","dryRun":true}'
```

Trigger a real post:

```bash
curl -X POST http://localhost:3001/publish-linkedin \
  -H "Content-Type: application/json" \
  -d '{"text":"Your final LinkedIn post text.","dryRun":false}'
```

## Safety Notes

- `linkedin-session/` contains local login/session data and should not be committed.
- `node_modules/`, `.env`, `.env.*`, and `.DS_Store` are also ignored by Git.
- Review posts in dry-run mode before publishing.
- LinkedIn UI changes can break selectors in `post.js`; if posting fails, run in visible browser mode and inspect where the flow stops.

## Git Workflow

After making changes:

```bash
git add .
git commit -m "Update project"
git push
```
