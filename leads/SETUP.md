# HOMESIC lead sheet: setup

All leads from these three sites go into one Google Sheet:

| Source | Forms |
|---|---|
| Website | Book a call dialog (every page), Contact page enquiry |
| Kitchen estimator | Quote form |
| Wardrobe estimator | Quote form (feedback the customer adds later updates the same row) |

The sheet has one row per lead, with these columns: Received, Source, Form, Ref, Name, Phone, Email, City, Interested in,
Preferred date, Preferred time, Message, Quote total, Summary, Details, Page, Last updated.

## One-time setup (about 5 minutes)

Do this signed in to the Google account that should **own the leads**, ideally the company's.

1. Go to **sheets.google.com** and create a blank sheet. Name it **HOMESIC Leads**.
2. In the sheet, open **Extensions → Apps Script**.
3. Delete everything in the editor, then paste the whole of [`apps-script.gs`](apps-script.gs). Click **Save**.
4. In the function dropdown at the top choose **setup**, then click **Run**.
   Google asks for permission: **Review permissions → choose the account → Advanced →
   Go to project (unsafe) → Allow**. This is your own script, and the warning is normal.
   A **Leads** tab with the header row appears in the sheet.
5. Click **Deploy → New deployment**. Click the gear icon and choose **Web app**.
   - Description: `Homesic leads`
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
6. Open that URL in a browser. It should show `{"ok":true,"service":"Homesic leads"}`.
7. Send the URL to Claude, or paste it in yourself in these three places:
   - `homesic-website/app.js`: `LEADS.endpoint`
   - `homesic-kitchen-estimator/index.html`: `CONFIG.leadEndpoint`
   - `homesic-wardrobe-estimator/index.html`: `CONFIG.leadEndpoint`

   Then push all three repos.

## Good to know

- **Excel:** use **File → Download → Microsoft Excel (.xlsx)** at any time.
- **Team access:** use **Share** on the sheet to give viewers or editors access. Nobody needs access to the script.
- **Changing the script:** after any edit, go to **Deploy → Manage deployments → pencil icon → Version: New version →
  Deploy**. The URL stays the same. Saving alone does not update the live script.
- **Token:** `TOKEN` in the script must match the token in all three sites. It is visible in the page source,
  so it only filters out random junk posts. It is not a password.
- **Until the URL is pasted in:** the website forms behave as a preview and send nothing, and the estimators keep
  leads only on the visitor's own device.
- **Floor plans** uploaded in the estimators are not sent, only their file names. The customer can share
  the file on WhatsApp.
