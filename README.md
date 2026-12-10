# Project SLOC

Emergency map board for units, destinations, dispatch, and history. The live app lives in `Project SLOC/`.

## Source of truth (read this first)

**Work only from this GitHub repo:** [itscarlosfaria/ProjectSLOC](https://github.com/itscarlosfaria/ProjectSLOC).

- Do **not** use a New Project folder, Origin temp repo, local-only copy, or any other clone as the place to build features.
- Clone or open **this** repository, then work on the `feature` branch.
- Every feature change must be **committed and pushed to `feature`** on GitHub so another computer can pick it up.
- Every feature change must also be **logged on the Features page** in the app (`FEATURES` in `Project SLOC/app.js`), newest first, with name, summary, and `submitted` timestamp.

## Branches

| Branch | Role |
|--------|------|
| `feature` | Active development. All new work lands here. |
| `main` | Stable baseline. |

## Run locally

```bash
cd "Project SLOC"
python3 server.py
```

Then open http://127.0.0.1:8765

## Agent checklist for each feature

1. Confirm the working tree is **this** GitHub repo on branch `feature`.
2. Implement the change in `Project SLOC/`.
3. Add a top entry to the Features page list in `app.js`.
4. Commit with a clear message.
5. Push to `origin/feature`.
