# Secret Santa Generator

A single-page Secret Santa draw tool. No sign-up, no server: everything runs in the browser.

## Features

- Event name, exchange date, budget, organiser and a note for everyone
- Participants with name, email and an optional wish list
- Exclusions (e.g. couples can't draw each other)
- Random draw: nobody gets themselves, every exclusion respected
- Gift tags that stay hidden until tapped, so you can pass one phone around
- Share each tag on WhatsApp or copy it
- CSV import and export (`name,email,wishlist`, header optional)
- Email everyone their match through Gmail (only when the page runs on claude.ai with the Gmail connector)
- The list is remembered in the browser via `localStorage`

## Run it

Open `index.html` in a browser, or serve the folder with any static host (e.g. GitHub Pages).

## CSV format

```csv
name,email,wishlist
Aarav,aarav@example.com,"Books, filter coffee"
Priya,priya@example.com,Scented candles
```

## Notes

Email sending and the file-save dialog use claude.ai artifact capabilities (`claude.use("mcp")`, `claude.use("downloads")`). Outside claude.ai, the email buttons are hidden and Export CSV copies the CSV to the clipboard instead.
