# Budget calendar

A personal budget tracker built around a monthly calendar. Log expenses, income and transfers by category, set up recurring payments, plan events and attach payments to them, split costs and track who owes you, and follow budgets, savings goals, cash flow and account balances.

**Live app:** https://jchen-labs.github.io/budget-calendar/

On Android, open it in Chrome and choose **Install app** (or **Add to Home screen**). It then opens like a regular app and works offline.

## Where the data lives

- **On the device first.** Every change is saved in the browser's storage right away, so the app works with no connection.
- **Synced through a private repo.** With Sync set up, changes are merged into a JSON file in a *private* GitHub repo, which keeps each device in step. **No data is stored in this repo.**
- **Merged per record.** The newest edit wins. If two devices changed the same record, the replaced version is kept in a conflicts file in the private repo, and the app shows a notice.

Sync is handled by [app-sync](https://github.com/jchen-labs/app-sync), copied into `vendor/app-sync/`.

## Setting up Sync

1. Create a private repo for the data, and a [fine-grained personal access token](https://github.com/settings/personal-access-tokens/new) limited to that repo, with **Contents: Read and write**.
2. In the app, open **Settings → Sync**. Paste the token, enter the repo as `owner/repo`, give this device a name, and choose **Save**. **Test connection** checks the token and repo.

The token is stored only in this device's browser storage.

## Development

- **Run locally:** `python -m http.server 8080` in this folder, then open http://localhost:8080.
- **Tests:** `npm test` (Node 20 or newer).
- **Icons:** `python tools/make_icons.py` redraws `icons/` (needs Pillow).

| File | What it does |
|---|---|
| `index.html` | The whole app: screens, storage and Sync settings |
| `budget-adapter.js` | Converts between the app's data and the sync document format |
| `sw.js`, `manifest.webmanifest`, `icons/` | Installable app and offline support |
| `vendor/app-sync/` | The sync library |
