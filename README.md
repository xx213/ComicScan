# ComicScan

**Mobile-first British comic cover scanner and archive.**

ComicScan is designed to photograph a *Beano* or *Dandy* cover, attempt deterministic (non-AI) identification of the comic title, issue number and publication date, let the collector correct the result, and archive the original photograph and metadata to Google Drive.

> **Project status:** Specification and Google configuration recorded. The production `index.html` has **not yet been built or deployed**. The expected site URL is not proof that the application is live.

## Project links

- **Repository:** https://github.com/xx213/ComicScan
- **Expected website:** https://xx213.github.io/ComicScan/
- **Full developer specification:** [ComicScan v1.3](ComicScan_v1_3_Full_Developer_Spec.md)
- **Google Cloud project:** `Comic Archive`
- **OAuth web client name:** `ComicScanWeb`

## Planned features

- One still photograph from an Android or iPhone camera, or select an existing photo.
- One self-contained application HTML file with embedded CSS and JavaScript.
- Strictly non-AI, non-ML, local deterministic image analysis and reference lookup.
- Extract title, issue number, comic type, publication day, month, year and full date.
- Editable review with clear warnings for uncertain results.
- Google Drive upload of the **original image**.
- TXT index and audit log in Google Drive.
- Same-issue detection, exact-image hash comparison, additional physical copies and rescans.
- Recovery for interrupted uploads and partial index/audit writes.

## How the archive is intended to work

1. Open ComicScan on your phone.
2. Tap **Scan Comic** and take one photograph.
3. Review recognised title, issue and publication day/month/year.
4. Correct any uncertain values.
5. If the issue already exists, classify the photograph as a new physical copy, a rescan or unknown.
6. Save to Google Drive and receive a filename and confirmation after the image, index and audit have been verified.

Recognition will use deterministic image processing and hand-verified templates, **not AI**. Old cover designs may require manual entry. Accuracy targets in the specification are goals, not tested claims.

## Deployment configuration

The following values were supplied during setup and are **public configuration identifiers, not passwords**:

| Setting | Value |
|---|---|
| Google OAuth Client ID | `768272712622-1egm1q88kfremi8grh259lvri5qdo561.apps.googleusercontent.com` |
| Google Drive root folder ID | `1eVoKJf9E-lJv_MLqjG-FvPTrTaNHxGAw` |
| OAuth authorised JavaScript origin | `https://xx213.github.io` |
| Expected application URL | `https://xx213.github.io/ComicScan/` |
| GitHub repository | `https://github.com/xx213/ComicScan` |

**Never commit:** OAuth client secrets, access tokens, original comic photographs, private audit/index exports or user credentials.

## GitHub Pages deployment (when `index.html` exists)

1. Put the production `index.html` in the repository root.
2. Open the repository's **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose `main` and `/(root)`, then save.
5. Open `https://xx213.github.io/ComicScan/` over HTTPS.
6. In **Google Cloud → Google Auth Platform → Clients → ComicScanWeb**, confirm the authorised JavaScript origin is `https://xx213.github.io` (without `/ComicScan/`).
7. Verify sign-in, Drive folder access and a test upload before scanning a real collection.

The user has confirmed GitHub Pages and Google Auth setup, but live deployment and integration have not been verified. The Google Drive API has been reported enabled.

## Planned Google Drive structure

```text
ComicScan Archive/
  Beano/
  Dandy/
  Other Comics/
  System/
    comic_index.txt
    audit_log.txt
  Reference Data/
    issue_reference.txt
```

Only the root folder ID is known. The child folders/files are proposed and must be discovered or created with user authorisation.

## Google authentication notes

The production app is one authored HTML file, but Google authentication and storage are external services. A Google-hosted identity script may be required for the supported OAuth flow; no external AI/OCR services are permitted. Access to a manually created Drive folder must be tested against the selected OAuth scope. Do not silently request broader permissions.

## Development order

1. Camera picker, preview and manual metadata.
2. Date validation, original-image hashing and duplicate/copy model.
3. Deterministic recognition plus verified issue reference lookup.
4. Google OAuth, Drive upload, index and audit verification.
5. Recovery, reconciliation, accessibility and real-device tests.

See the [full specification](ComicScan_v1_3_Full_Developer_Spec.md) for field definitions, state transitions, tests and acceptance criteria.

## Testing

The specification defines camera, OCR, date, duplicate, Google Drive, security, recovery and deployment tests. No implementation tests have yet been run. A labelled corpus of Beano and Dandy cover images and verified issue/date reference records is still required to measure recognition accuracy.

## Troubleshooting checklist

- **Page not found:** check `index.html` exists at repository root and Pages is publishing the selected branch.
- **OAuth origin error:** check the authorised origin is `https://xx213.github.io`, not the full app path.
- **Google sign-in blocked:** review OAuth audience/test users and client configuration.
- **Drive folder inaccessible:** verify the folder ID, account and OAuth scope; do not assume `drive.file` grants access to pre-existing files.
- **Comic not recognised:** use manual correction; do not invent missing issue/date information.
- **Image uploaded but index missing:** use the planned recovery/reconciliation flow; do not re-upload blindly.

## Privacy and repository hygiene

Keep user scans and audit files in the authorised Google Drive archive, not in the public GitHub repository. The app should process images locally until the user explicitly saves them. Recommended `.gitignore` exclusions include local credentials, test-photo folders, exported TXT logs and temporary files.

## Project documentation

- [Developer specification v1.3](ComicScan_v1_3_Full_Developer_Spec.md)
- Official [GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- Official [Google Drive JavaScript quickstart](https://developers.google.com/workspace/drive/api/quickstart/js)

**Current milestone:** finalise the specification and README **before writing the application code**.
 
