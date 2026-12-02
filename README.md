# Secret Santa Generator

A single-page Secret Santa draw tool where **nobody can see who is buying for whom, not even the organiser**. No sign-up, no server: everything runs in the browser.

## How the secrecy works

- Each person chooses a secret code (8+ characters). In the browser it becomes a P-256 key pair; the private key is locked with the code (PBKDF2-SHA256, 600k iterations, AES-GCM).
- The draw runs in memory. Every match is encrypted to the giver's public key, then the plain pairings are discarded. They are never displayed, stored or sent anywhere.
- The results link holds only ciphertext. Each person picks their name, enters their code and sees only their own giftee.
- Nobody draws themselves, exclusions are respected, and no two people draw each other, so nobody can work out who their Santa is.
- Codes are never stored. A forgotten code can't be recovered: set a new one and draw again.

## Features

- Event name, exchange date, budget, organiser and a note for everyone
- Participants with name and optional wish list; exclusions (e.g. couples)
- **In the room:** each person taps "Set secret code" on the shared phone
- **Remote:** send the join link; friends make their own code and send back a join code to paste in
- Share one results link (WhatsApp or copy), or pass the phone round and tap "Open my tag"
- Likes and dislikes (or allergies) per person, shown only to their Santa
- CSV import and export (`name,likes,dislikes`, header optional)
- Names and settings are remembered in the browser via `localStorage`

## Run it

Serve the folder with any static host (e.g. GitHub Pages). Encryption needs a secure context, so use https or `localhost` (`python3 -m http.server`). Opening the file directly also works on this computer, but the share link will not work for others.

## Limits

Anyone with the results link could try to guess a short code offline, so use long codes (the "Suggest one" button makes one). A technically skilled organiser could modify the page itself; for a stronger guarantee, host an unmodified copy.

## Credits

3D illustrations from the [Christmas UI Pack](https://www.figma.com/community/file/1182693674846380423/christmas-ui-pack) by Lina, CC BY 4.0.

## Claude version (`secret-santa-claude.html`)

A second page for groups that all use Claude. It runs as a claude.ai artifact (it needs the `db` and `user` capabilities, so it shows a sign-in message anywhere else) and needs no codes or links:

- The organiser (Editor or Owner on the artifact) uploads the responses CSV in the **Organise** tab and draws straight from it. Columns are matched by their wording (Name, Email, Address, Phone number, surprises, hobby, food and drink, entertainment, "definitely do not want", notes, sizes).
- Each person (Contributor) just opens the page. They are matched to their row by their account email and see their giftee and all of that person's answers. The database rules stop them reading anyone else's match, the CSV or the pairings.
- The organiser can see every pairing. If someone has not opened the page yet, their match is delivered when they do (the organiser's page finishes the hand-over).
- Publish with `user: {scopes: ["profile","email"]}` and these `db` rules: `joined` (read admin, write self; `joined/{self}` read and write interact), `people`, `admin` (admin only), `event` (read view, write admin), `matches` (admin only; `matches/{self}` read and write interact).
