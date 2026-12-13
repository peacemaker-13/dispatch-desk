# Dispatch Desk

A small, runnable logistics portfolio project. It follows one real operations pattern: keeping expected and actual arrivals in one register and notifying dispatch when an open delivery misses its ETA.

## Run locally

Open `index.html` in a normal desktop browser (e.g. Safari or Chrome on Mac). No install, account, API key, or network access is required. If a browser blocks local-file storage, the page still runs but changes may not survive a reload. As an alternative, run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder, then open `http://127.0.0.1:8000`.

### 45-second demo

1. Reset demo. The Athens simulation starts at 09:40 with three synthetic deliveries.
2. Click **Advance 30 min**. DL-101 becomes overdue. One entry appears in the dispatch inbox.
3. Click **Try a duplicate**. The repeated reference is rejected; the register still has three deliveries.
4. Click **Mark arrived** on DL-101. The register keeps the actual time and marks the arrival as late. The alert remains as an audit trail.
5. Export the register to CSV, or create a delivery of your own.

## How it works

The same normalized reference identifies a delivery. An open delivery is overdue only after its ETA. Every overdue delivery gets at most one alert; marking arrival stops new alerts for that delivery. The simulated clock, register and alert history are kept in browser storage when available. CSV export neutralizes formula-like input.

## Scope

All data is synthetic. The clock is simulated; the inbox is in the app, not email or Slack. This is a local, single-browser prototype, not a server running in the background. CSV export works offline; there is no live Google Sheets connection.

A production version would accept an authenticated webhook, store registers and alerts in a database with uniqueness constraints, run a scheduled ETA check, and send notifications through an outbox with delivery retries. A live Sheets export would require owner-approved credentials. No claim is made about measured hours saved or real company use.

## Repeat the automated logic checks

With Node.js installed, run `node test.cjs`. The test exercises the same JavaScript used in the page with a minimal simulated DOM, storage and download harness. It covers the ETA boundary, duplicate references and alerts, late arrival, storage replay, CSV and reset.
