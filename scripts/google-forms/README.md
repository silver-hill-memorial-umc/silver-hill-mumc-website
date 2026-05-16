# Google Apps Script — Form Builders

This directory holds Google Apps Script (`.gs`) source files that build
forms used by the Silver Hill Memorial UMC website. Keeping the scripts
in version control makes the form definitions reviewable and reproducible.

## Available scripts

| File | Purpose |
|---|---|
| `facility-use-request.gs` | Builds the online Facility Use Request form (embedded at `/resources/facility-use-request/`). Includes the liability waiver and Safe Sanctuary policy acknowledgement, conditional sections for setup and minors, and a typed-signature field. |

## How to run a script

1. Open <https://script.google.com>. Sign in with the account that will own
   the form long-term, OR sign in with a personal/developer account if you
   want to iterate quickly and share editing access with the church
   (see [Sharing & ownership](#sharing--ownership) below).
2. Click **New project**.
3. Copy the contents of the desired `.gs` file from this directory and
   paste it into `Code.gs`, replacing the default contents.
4. Click **Save** (give the script a memorable name).
5. In the function dropdown at the top of the editor, select the script's
   builder function (e.g. `createFacilityUseRequestForm`).
6. Click **Run**. The first run prompts for OAuth permission — approve it.
7. Open the **Execution log** (View → Logs, or `Ctrl/Cmd+Enter`) to see
   the new form's Edit URL and Public URL.

## Sharing & ownership

The form belongs to whichever Google account ran the script. For Silver
Hill's forms, the long-term owner should be `silverhillmumc@gmail.com`
so the church office controls them.

**Recommended approach: share immediately, transfer later if needed.**

Right after running the builder script:

1. Open the form's Edit URL.
2. Click **Share** (or the people icon, top right).
3. Add `silverhillmumc@gmail.com` and set the role to **Editor**.
4. Click **Send**.

That gives the church office full edit access from day one. You can keep
working on the form (renaming questions, adjusting wording, etc.) and
the office can jump in whenever it's convenient.

### When to transfer ownership outright

Transferring is optional — Editor access is enough for almost everything.
Transfer only if you want the church account to fully own the file
(e.g. it stops being tied to a personal Google account, or someone is
leaving the team). The form's URL and embed iframe do not change after a
transfer, so embedded forms keep working.

To transfer: in the Share dialog, click the dropdown next to the church
account's name and choose **Transfer ownership**. The church account
receives an email and must accept.

A few things that do **not** automatically carry over to the new owner —
re-set them under the new account after transfer:

- The **"email me on new responses"** notification toggle (per-account)
- Ownership of the **linked Google Sheet** (separate Drive file; transfer it
  the same way)
- Any **installable Apps Script triggers** (remove and reinstall under the
  new owner so they run as the church account)

## Embedding the form on the website

1. Open the form's Edit URL.
2. (Optional) Customize the theme to use crimson (`#be1e2d`) and add the
   church logo via **Customize theme** in the form editor toolbar.
3. Click **Send** → the `<>` embed tab.
4. Copy the iframe snippet.
5. In the website repo, open `docs/resources/facility-use-request.md` and
   replace the placeholder block (look for the
   `GOOGLE FORMS EMBED` comment) with the iframe.
6. Commit and push — GitHub Actions deploys the updated site to S3.

## Wiring up notifications & records

After running the script:

- **Email notifications:** In the form, click ⋮ → **Get email
  notifications for new responses**. Sign in as
  `silverhillmumc@gmail.com` first so that account receives them.
- **Linked Google Sheet:** In the form's **Responses** tab, click the
  Sheets icon to create a new spreadsheet that auto-populates with each
  submission. Share it with whoever needs office access.
- **Confirmation emails to submitters** (optional, recommended): add an
  `onFormSubmit` trigger that emails the respondent. See the
  [Apps Script docs on installable triggers](https://developers.google.com/apps-script/guides/triggers/installable)
  for the pattern.

## Updating a form later

After a form is live and embedded, prefer making small edits in the
Google Forms UI so the existing form ID (and therefore the embed) stays
valid. Re-run a builder script only when you want a completely new form
— in that case, paste the new iframe into the MkDocs page after running.
