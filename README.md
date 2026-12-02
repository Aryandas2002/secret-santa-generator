# Secret Santa

Sign in with Google, see your match. The organiser uploads the responses CSV and draws; each person signs in and sees **only their own match** plus the giftee's answers. No name to pick, no links to send.

## How it works

- **Organiser** (emails in `ADMIN_EMAILS`) gets an **Organise** tab: event details, upload the responses CSV, exclusions, **Draw**, and a **Show pairings** list.
- **Everyone else** signs in with Google. Their account email is matched to their CSV row. After the draw their page shows who they are buying for and everything that person wrote in the form (address, phone, likes, "definitely do not want", sizes, notes).
- The CSV columns are matched by wording, so the form export can be uploaded as it is: Name, Email, Address, Phone number, Do you like surprises?, top hobby, favourite food and drink, favourite entertainment, "definitely do not want", additional notes, T-shirt/shoe/bottom size.
- The draw is random. Nobody draws themselves, exclusions are respected, and no two people draw each other.
- The server (`/api/me`) returns only the signed-in person's own match. Every other endpoint is organiser-only and checked on the server from the verified Google token.
- The organiser can see all pairings and all form answers. Participants never can.

## Set it up on Vercel (one time)

1. **Database.** In the Vercel project: *Storage* > *Create* > **Upstash Redis** (free) and connect it to the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you.
2. **Google sign-in.** In [Google Cloud Console](https://console.cloud.google.com/apis/credentials): *Create credentials* > *OAuth client ID* > *Web application*. Under *Authorized JavaScript origins* add your site address (for example `https://secret-santa-generatorr.vercel.app`). Copy the client ID.
3. **Settings.** In Vercel *Settings* > *Environment Variables* add:
   - `GOOGLE_CLIENT_ID`: the client ID from step 2
   - `ADMIN_EMAILS`: the organiser's Google email (comma-separate for more than one)
4. **Redeploy**, open the site and sign in with the organiser account.

Until `GOOGLE_CLIENT_ID` is set, the page shows "This site is not set up yet".

## Files

- `index.html`: the page (sign-in, My match, Organise)
- `api/me.js`, `api/admin.js`, `api/config.js`: the serverless API; `api/_lib.js`: shared helpers
- `classic.html`: the earlier no-account version (secret codes and a results link, runs entirely in the browser)
- `secret-santa-claude.html`: the same flow as a claude.ai artifact (uses Claude sign-in and database instead)

## Limits

Everyone who can open the site can sign in, but only people whose email is in the CSV get a match. The organiser role is by email, so keep `ADMIN_EMAILS` to people who may see every pairing and address. Google sign-in tokens last about an hour; the page asks to sign in again when one expires.

## Credits

3D illustrations from the [Christmas UI Pack](https://www.figma.com/community/file/1182693674846380423/christmas-ui-pack) by Lina, CC BY 4.0.
