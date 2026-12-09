# Emergency Tracker

A local-first incident board for logging, prioritizing, and resolving emergencies. Data stays in your browser (`localStorage`) — nothing is uploaded.

## Open the app

Double-click `index.html`, or from this folder:

```powershell
start index.html
```

## Verify

1. The page loads with **Emergency Tracker** in the header and a sample incident on the board.
2. Add an incident (title required). It appears at the top of the board and the Open count increases.
3. Use **Monitoring** / **Resolved** on an item — the status badge and summary chips update.
4. Filter with the chips and search box; the empty state appears when nothing matches.
5. Refresh the page — your incidents are still there.
6. **Delete** removes an item after confirmation.
