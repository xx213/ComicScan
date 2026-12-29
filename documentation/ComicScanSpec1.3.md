# ComicScan: Full Agent-Ready Developer Specification

**Version:** 1.3  
**Status:** Pre-code baseline; user-approved design decisions and recorded configuration  
**Target:** A single shareable `index.html` hosted on GitHub Pages  
**Owner:** Rob  
**Locale:** English (UK), date display DD/MM/YYYY, time zone Europe/London  
**Scope:** British comic front-cover cataloguing, initially *The Beano* and *The Dandy*  
**Important:** This document specifies the build. It does **not** claim the app has been built, deployed, connected to Google Drive, or tested.

## 1. Executive objective

As a collector, I want to take **one photograph** of a British comic cover using my phone, extract comic title, issue number and publication date without AI, review/correct the result, and save the original image plus structured metadata and audit history in my Google Drive archive. Scanning the same issue again must be supported, with explicit classification of exact image duplicates versus different photographs, and an option to catalogue another physical copy.

## 2. Binding requirements and decisions

| ID | Requirement | Priority |
|---|---|---|
| R01 | Exactly one production HTML file, with embedded CSS and JavaScript; no external runtime libraries | MUST |
| R02 | Use phone camera's single-photo capture picker, not live/dynamic scanning | MUST |
| R03 | Also allow choosing an existing image for accessibility/testing | MUST |
| R04 | Strictly deterministic, programmatic analysis; no AI, ML, neural OCR or cloud OCR | MUST |
| R05 | Identify comic title, issue number, full publication date, **publication day, month and year separately**, and comic type | MUST |
| R06 | Reference lookup using verified issue records; never invent dates or issues | MUST |
| R07 | Editable recognition results and explicit uncertainty/conflict messages | MUST |
| R08 | Save original image to configured Google Drive comic folder | MUST |
| R09 | Maintain `comic_index.txt`, `audit_log.txt`, and verified `issue_reference.txt` | MUST |
| R10 | Detect same issue and distinguish byte-identical images from different photographs | MUST |
| R11 | Permit another copy/rescan without overwriting prior image or record | MUST |
| R12 | Track copy number, source record links, audit events and SHA-256 | MUST |
| R13 | Recover partial saves without silently duplicating uploads | MUST |
| R14 | Run from GitHub Pages HTTPS with Google OAuth browser login | MUST |
| R15 | Mobile-first, accessible, clear errors, and usable when recognition fails | MUST |
| R16 | No secrets or user images committed to public GitHub repository | MUST |

## 3. Deployment and implementation boundaries

- Production application is `index.html` at the repository root, with all CSS, JavaScript, recognition glyph templates, layout profiles and any bundled non-sensitive reference data embedded. No external application frameworks or OCR libraries. **Identity exception:** the Google Identity Services browser script may be loaded from Google if required by the supported OAuth flow. This does not create a second application HTML file; Google authentication and Drive APIs remain external services. If strict zero-external-script operation is later demanded, stop and redesign authentication rather than silently implementing an unsupported flow.
- The app communicates with Google only for authentication and Drive storage/reference retrieval, **not for image recognition**. It may use browser-native Web APIs (Canvas, File, Blob, Web Crypto, IndexedDB, fetch).
- Native still-photo input: `<input type="file" accept="image/*" capture="environment">`. Device/browser may present a chooser instead of immediately opening the camera. No continuous `getUserMedia` stream is required.
- GitHub Pages hosts public HTML. Add a `.nojekyll` file to the repository if needed for static publishing; it is a deployment configuration file, not an additional application page. OAuth and Drive still require internet and consent. `file://` opening is not the supported production route.
- Browser-only updates to several Drive TXT files are not atomic; v1 assumes one active writer. Provide reconciliation and explicit partial-save states. Do not promise concurrency safety for simultaneous scanners.
- Strictly non-ML OCR is difficult for vintage stylised covers. Provide deterministic matching plus manual fallback and honest confidence labels; no fabricated recognition success.

## 4. Confirmed configuration and setup record

See **Appendix A** for exact IDs, URLs, chronological setup jobs, and verification status. Values from Appendix A are the canonical deployment configuration; do not replace with placeholders when producing the first app. Never include OAuth client secrets or access tokens in HTML or documentation.

## 5. User journeys and screen states

**States:** HOME → CAPTURED → ANALYSING → REVIEW → DUPLICATE_REVIEW → SAVING → SAVED; side states ERROR and RECOVERY.

1. **Home:** show ComicScan name, Google connection status, Scan Comic, Choose Existing Photo, Recent Scans, Settings, and pending-save recovery.
2. **Capture:** launch still-photo camera picker; accept one image; show preview, file size, resolution, Retake, Continue. Do not upload at capture time.
3. **Analyse:** process locally; show cancellable progress and bounded processing steps.
4. **Review:** display editable comic name, type, issue, publication **day**, **month**, **year**, derived full date, source/evidence, and recognition status. Fields can be unknown. Confirm or retake.
5. **Duplicate review:** show same-issue records, image equality classification, filenames, copy numbers and links. Ask whether another physical copy, a rescan of the same copy, or unknown. Offer **Save another copy** and Cancel; never overwrite by default.
6. **Save:** verify auth/folder, upload original image, write/verify index, write/verify audit; display exact stage and failures.
7. **Saved:** show filename, Drive file ID/link, issue and copy number, plus Scan Next Comic.
8. **Recovery:** show locally preserved pending scans and completed stages; retry only missing steps, with idempotent scan ID.

Responsive down to 320 CSS pixels; large touch targets, visible labels and keyboard focus, accessible announcements, no horizontal scrolling. All user-controlled text must be safely rendered.

## 6. Canonical data model

### 6.1 Comic fields

- `comic_code`: `BEANO`, `DANDY`, `OTHER`, `UNKNOWN`.
- `comic_name`: display title, e.g. `The Beano`.
- `comic_type`: `weekly`, `annual`, `special`, `unknown`; not guessed from title alone.
- `issue_number`: string, digits when available; retain cover raw candidate separately. Preserve meaningful leading zeros until verified normalisation.
- `publication_day`: integer 1–31 or null.
- `publication_month`: integer 1–12 or null.
- `publication_year`: four-digit integer or null; proposed supported validation range 1800–2100, configurable.
- `publication_date`: ISO `YYYY-MM-DD` only if all three components are present and form a valid calendar date; otherwise null.
- `date_source`: `cover`, `reference`, `manual`, `unknown`.
- `recognition_status`: `VERIFIED`, `REVIEW_REQUIRED`, `UNIDENTIFIED`, `MANUALLY_CONFIRMED`.
- `recognition_method`: deterministic template/layout/regex/reference combination; record algorithm and profile version.

**Publication day means day-of-month, not weekday.** If a weekday is added later, it must have its own field and be derived only from a valid complete date. Date parsing is UK day-first. Reject invalid dates, including 31 April and non-leap 29 February. Never guess the century of an ambiguous two-digit year.

### 6.2 Per-image index fields

`schema_version`, `record_id`, `scan_id`, `issue_key`, `physical_copy_id`, `copy_number`, `copy_relationship`, `comic_code`, `comic_name`, `comic_type`, `issue_number`, `publication_day`, `publication_month`, `publication_year`, `publication_date`, `date_source`, `filename`, `mime_type`, `file_size_bytes`, `width_px`, `height_px`, `sha256`, `captured_at_utc`, `saved_at_utc`, `recognition_method`, `recognition_status`, `reference_record_id`, `drive_file_id`, `drive_folder_id`, `duplicate_kind`, `duplicate_of_record_id`, `record_status`, `notes`.

Use UUIDs for `record_id` and `scan_id`; `issue_key` is `comic_code:canonical_issue_number` when known. `physical_copy_id` groups images of one physical object when the user confirms a rescan; `copy_number` is assigned per distinct confirmed physical copy within an issue, while an additional image of that copy uses a separate scan sequence or unique suffix. Provisional unknown-issue records use a scan-specific identifier. Distinguish image records from physical copies: multiple rescans may link to the same physical copy.

### 6.3 TXT file formats

- `System/comic_index.txt`: UTF-8 TSV, first line `# ComicScan index schema=1.3`, second line field names, then one record per image. Encode tabs, CR, LF and backslashes with a defined reversible escape sequence. Null fields are empty, zero is `0`. Test exact round-trip.
- `System/audit_log.txt`: UTF-8 JSON Lines (one JSON object per line), each with `event_id`, `scan_id`, nullable `record_id`, `timestamp_utc`, `event_type`, `status`, `details`, `previous_value`, `new_value`, `error_code`, `app_version`. Never store credentials, tokens or raw image bytes.
- `Reference Data/issue_reference.txt`: UTF-8 TSV columns `record_id`, `comic_code`, `issue_number`, `publication_date`, `comic_type`, `source_note`, `verified`. Verified historical data must have a traceable source. No fictional issue/date rows in production.
- Use UTC ISO timestamps for audit; display UK local time in UI. Preserve record and file IDs across renames.

## 7. Recognition engine: deterministic only

### 7.1 Image preparation

- Accept JPEG and PNG; accept HEIC/HEIF only when the current browser can decode them. Validate MIME, decoding and configurable size limit (initial recommendation 25 MB).
- Keep the original bytes untouched for upload and hashing. Make a separate scaled Canvas working copy for analysis; respect orientation where supported and provide manual rotation.
- Apply deterministic grayscale, contrast, threshold variants, bounded deskew, connected-component segmentation and candidate region cropping.

### 7.2 Layout profiles and glyph matching

- Embed profile records keyed by comic and, where evidence exists, cover-era. Each profile includes normalised regions of interest for masthead, issue and date; expected typography/glyph templates; regex patterns; score thresholds; version and test fixture IDs.
- Use hand-authored/verified character templates or deterministic geometric matching, **not trained models**. Match extracted glyphs against templates, rank candidates, expose raw candidate strings and evidence. Profile fallback is REVIEW_REQUIRED, not a guessed match.
- Candidate mastheads: `THE BEANO`, `BEANO`, `THE DANDY`, `DANDY`.
- Issue patterns may include `No. 1234`, `No 1234`, `Issue 1234`. Reject price and unrelated numbers unless contextual evidence supports issue classification.
- Date patterns: `15 JUNE 1974`, `15 JUN 1974`, `15/06/1974`, `15.6.1974`; two-digit years require independent verified context or review.
- Never use Google Drive OCR, Google Vision, generative models, neural OCR libraries or external image recognition endpoints.

### 7.3 Reference validation and status

1. Determine title candidate and issue candidate independently.
2. Determine date candidate and day/month/year separately.
3. Look up title+issue in verified reference data.
4. Compare cover date and reference date; preserve both values and provenance.
5. `VERIFIED` only if title, issue and date match a trusted verified reference; conflicting/missing data → REVIEW_REQUIRED or UNIDENTIFIED.
6. Manual edits → MANUALLY_CONFIRMED unless subsequently independently verified.
7. Show evidence level high/medium/low; do not describe uncalibrated matching scores as statistical probabilities.

## 8. Duplicate recognition and copy policy

- First compare `issue_key` against existing records.
- For same issue, compare SHA-256 of exact uploaded bytes. Equal hashes → `EXACT_IMAGE`; different hashes → `SAME_ISSUE_DIFFERENT_IMAGE`. Unknown issue/hash → `POSSIBLE_DUPLICATE` where appropriate.
- Different images do **not** prove different physical copies: lighting/crop/angle changes produce different bytes. Ask the user to classify `another_physical_copy`, `rescan`, or `unknown`.
- Preserve every saved image and record; never silently replace. Link rescans using `duplicate_of_record_id` and `physical_copy_id` if the user chooses rescan. For a rescan, keep the existing physical `copy_number` but add a unique `_SCAN{NN}` filename suffix; for a new physical copy, allocate the next `COPY{NN}`. If relationship is unknown, record it as unknown and allocate a provisional unique image filename without asserting a new physical copy.
- Filenames: `{COMIC}_{ISSUE}_{YYYYMMDD}_COPY{NN}.{ext}` with `COPY01`, `COPY02`, etc. If unknown date, `UNKNOWNDATE`; if unknown issue, `UNKNOWNISSUE_{shortScanId}`. Preserve actual format extension. Sanitise filenames. On collision, add unique scan suffix.
- Copy number is allocated by reading current index immediately before save; if a conflict is detected, re-evaluate rather than overwrite. An exact SHA-256 match is identical bytes only, not proof of an identical physical copy. Optionally display a perceptual comparison hint, but never automatically infer physical identity.

## 9. Google Drive and OAuth workflow

- Google browser OAuth client ID and root folder ID come from Appendix A. OAuth uses a user-initiated token flow; tokens remain in memory and are not committed to GitHub or written to the TXT files. Register the **origin** `https://xx213.github.io`, not the `/ComicScan/` path.
- Request the least-privileged practical Drive scope and show the exact scope and reason in the user-facing connection screen. Decide this scope before implementing the OAuth consent flow. **Important:** `drive.file` may not permit access to files/folders created manually outside the app. Test access to the supplied root folder and pre-created TXT files; if inaccessible, require user-mediated file selection or explicit additional permission, rather than claiming success.
- Discover configured root and children by Drive IDs/parent relationships. Create missing folders/files when authorised. If duplicate names exist, do not choose arbitrarily.
- Upload the original image to `Beano`, `Dandy` or `Other Comics`. Use multipart for suitable small images and resumable upload for larger/interrupted transfers. Record returned Drive file ID and verify metadata.
- Download, validate and parse current index; check duplicates and copy number; upload; write index; read back and verify record; update audit; read back and verify audit completion. Use a unique `scan_id` for idempotent recovery.
- Persist a local recovery journal (prefer IndexedDB) with original Blob, scan ID, known Drive file ID and stage. Retry missing stages only. If storage unavailable, warn that closing the page could lose pending scans.
- Status sequence: `LOCAL_READY` → `IMAGE_UPLOADING` → `IMAGE_UPLOADED` → `INDEX_WRITING` → `INDEX_CONFIRMED` → `AUDIT_WRITING` → `COMPLETE`. Failed partial states must be visible.
- Handle 401/403 (reauthorise), 404 (missing resource), 429/5xx (bounded backoff), offline, ambiguous upload timeouts and write conflicts. Never repeat a possibly successful upload without reconciliation.
- v1 supports one active writer. Concurrent updates to Drive TXT files are **not transactional**. Best-effort revision checks and a repair routine must detect orphan images, missing index records, duplicate record IDs and missing audit completions.

## 10. Audit events

`SCAN_STARTED`, `IMAGE_CAPTURED`, `ANALYSIS_STARTED`, `ANALYSIS_COMPLETED`, `REFERENCE_CHECKED`, `FIELD_CORRECTED`, `DUPLICATE_DETECTED`, `COPY_CONFIRMED`, `UPLOAD_STARTED`, `UPLOAD_SUCCEEDED`, `INDEX_UPDATE_STARTED`, `INDEX_UPDATE_SUCCEEDED`, `AUDIT_UPDATED`, `SAVE_COMPLETED`, `SAVE_PARTIAL`, `RETRY_STARTED`, `ERROR`, `CANCELLED`.

Each event must have an event UUID, timestamp, scan ID, event type, result, and safe detail fields. Corrections log before and after values. No passwords, client secrets, bearer tokens, image contents or unnecessary personal details.

## 11. Security, privacy and reliability

- Do not store client secrets or access tokens in HTML, repository or Drive TXT. OAuth Client ID is public configuration.
- Keep raw photographs local until explicit Save; only send to authorised Google Drive endpoints for storage. No image recognition network requests.
- Validate all fields, lengths and file types. Avoid unsafe `innerHTML` with OCR/user data. Sanitize filenames and encode TSV/JSONL safely.
- Require HTTPS production deployment and least-privilege Google access. GitHub Pages is public; never commit comic images, logs or private Drive data to the repository.
- Provide clear offline and partial-save feedback. Do not claim success until image, index and audit have been verified.

## 12. Acceptance tests

| ID | Scenario | Expected result |
|---|---|---|
| CAM01 | Android single-photo capture | One image previewed |
| CAM02 | iPhone single-photo capture | One image previewed |
| CAM03 | Cancel/deny capture | Recoverable state, helpful message |
| CAM04 | Retake or choose existing image | Correct replacement and preview |
| CAM05 | Oversized/unsupported image | Rejected without upload |
| OCR01 | Known Beano cover | Correct title candidate with evidence |
| OCR02 | Known Dandy cover | Correct title candidate with evidence |
| OCR03 | Issue number near cover price | Issue not confused with price |
| OCR04 | Full UK publication date | Day, month, year and ISO date correct |
| OCR05 | Two-digit year ambiguity | Review, no invented century |
| OCR06 | Blurred/damaged cover | Review/manual fallback, no fabrication |
| OCR07 | Unknown layout/comic | Unidentified or review, not false verified |
| OCR08 | Network inspection during analysis | No AI/OCR image upload |
| REF01 | Verified reference agrees | VERIFIED |
| REF02 | Reference contradicts cover | Conflict shown, both values preserved |
| REF03 | Reference missing | Not VERIFIED |
| DAT01 | 29 February leap/non-leap | Correct validation |
| DAT02 | Missing publication month | Null full date, other fields retained |
| DAT03 | Manual correction | New value and before/after audit |
| DAT04 | TXT encode/decode | Exact TSV round-trip incl. tabs/newlines |
| DUP01 | Same issue, same bytes | EXACT_IMAGE; Save another copy possible |
| DUP02 | Same issue, different photo | Different image flagged; physical copy/rescan prompt |
| DUP03 | Another copy | Next COPY number; prior file untouched |
| DUP04 | Same physical copy rephotographed | Rescan link recorded by user choice |
| DUP05 | Different issue | New issue group |
| DRV01 | OAuth sign-in/expiry | Connect/reconnect, no stored secret |
| DRV02 | Correct root and subfolder | Image uploaded to correct folder |
| DRV03 | Missing/forbidden folder | Actionable error, no silent fallback |
| DRV04 | Index write and reread | Exact row, separate day/month/year |
| DRV05 | Audit write and reread | Valid JSONL, completion event |
| DRV06 | Offline before upload | Recoverable pending scan |
| DRV07 | Upload success, index failure | Partial state; retry without duplicate image |
| DRV08 | Ambiguous upload timeout | Reconcile before retry |
| DRV09 | Two simultaneous clients | Conflict warning; no false safety claim |
| REC01 | Reload after interrupted save | Journal restores scan and stage |
| REC02 | Orphan image | Repair detects without destructive overwrite |
| SEC01 | Public repo inspection | No secrets or personal scan data |
| SEC02 | Runtime network inspection | Only Google auth/storage, no remote OCR |
| UX01 | 320px width and keyboard | Usable, no horizontal overflow |
| UX02 | Error in any save stage | No false complete-success message |
| DEP01 | Pages HTTPS origin | OAuth origin matches registered value |
| DEP02 | OAuth can access supplied root folder | Verified live or actionable permission failure |

## 13. Recognition test corpus and targets

- Assemble at least 20 labelled Beano and 20 labelled Dandy covers across eras, styles and photo conditions, plus negative/duplicate fixtures. Record rights/source and ground-truth title, issue and full date. Do not invent historical dates.
- Measure title accuracy, issue accuracy, separate day/month/year accuracy, complete-record accuracy, false-verified rate, manual correction rate and save integrity.
- Proposed goals on clear, supported-layout fixtures: title ≥95%, issue ≥90%, date ≥90%, complete record ≥85%, false VERIFIED count 0 in acceptance fixtures. These are **aspirational**, not demonstrated. Record PASS/FAIL/NOT TESTED with evidence and sample sizes.

## 14. Implementation plan for a coding agent

1. Read this entire specification and Appendix A. Do not request values already recorded.
2. Produce one `index.html` with embedded styling and script; configure exact non-secret IDs and origin.
3. Build mobile UI, camera picker, preview, local state, manual entry, date validation, SHA-256 and filename rules.
4. Implement deterministic layout/template recognition and reference lookup. Document unsupported eras; never simulate successful OCR.
5. Implement Google OAuth and Drive folder/file operations with safe errors and recovery journal.
6. Implement duplicate/copy flow, index/audit verification and reconciliation.
7. Execute unit, mocked failure and real-device tests; provide a test report with evidence and known limitations.
8. Provide GitHub Pages deployment instructions and keep all images, credentials and TXT records out of the repository.

**Definition of done:** one working HTML file, correct single-photo capture, separate publication day/month/year, deterministic recognition with honest manual fallback, multiple-copy preservation, verified Drive image/index/audit save, recovery and documented tests. Configuration alone is not proof of integration.

## 15. Outstanding prerequisites and decisions

- **Still to verify:** GitHub Pages actually serves `index.html` (not yet built), OAuth flow works from the live origin, Google Drive scope permits access to supplied folder, subfolder structure and TXT files exist, and scan/save works on real devices.
- **Still needed:** labelled cover fixtures and verified issue/date reference records; optionally exact subfolder IDs if user created them manually.
- **Chosen default:** one active writer, original-image preservation, unknown fields allowed, explicit physical-copy versus rescan prompt.
- **Future extension:** other comic titles, richer cover-layout profiles, multi-writer backend if needed; none may violate one-HTML runtime requirement without user approval.

## 16. Specification review: resolved ambiguities and implementation gates

The following issues were found in v1.2 and are now explicit acceptance gates:

| Gap | Resolution / developer requirement |
|---|---|
| One HTML versus OAuth dependencies | One authored application HTML file; Google-hosted identity script is the only permitted third-party runtime script if the chosen supported OAuth method requires it. No external OCR, CSS or app frameworks. |
| OAuth scopes for an existing folder | First implement a read-only connection test against the supplied folder ID. If `drive.file` cannot access it, do not request broad access silently. Show a permission explanation and obtain user consent for an appropriate scope or file-selection route. |
| Same issue versus same physical copy | Distinguish `issue_key`, `physical_copy_id`, and `scan_id`. User explicitly classifies new physical copy, rescan, or unknown. |
| Filename for rescans | New physical copy increments `COPY`; rescan retains physical copy number and gets unique `_SCAN{NN}`. Never overwrite. |
| Audit log failure after index save | Show PARTIAL, keep local journal, retry missing audit only; use unique event IDs to prevent duplicated events. |
| Offline recovery | IndexedDB is best effort and may be evicted; warn user and provide an exportable pending-record JSON backup when supported. |
| Multi-tab editing | v1 must detect a second local tab where possible (BroadcastChannel/local coordination) and prevent simultaneous writes; cross-device concurrency is explicitly unsupported. |
| Recognition profile coverage | Ship a manifest listing supported comic eras/layouts and test fixture IDs. Unsupported covers must enter manual review. |
| Reference data trust | Every verified row needs a source note; duplicates and contradictory rows are rejected or flagged, not arbitrarily selected. |
| Image format fidelity | Upload original bytes with their actual extension and MIME; do not silently rename HEIC or PNG as JPG. |
| Unidentified records | Permit explicit manual `Save unidentified` with unique provisional filename and null issue/date; do not require invented values. |
| Data migrations | Read `schema_version`; back up existing index before changing schema, validate migration, and never overwrite an unrecognised future version. |
| Browser compatibility | Test Android Chrome and iOS Safari (or available browser); document native capture-picker differences. |
| Public repository hygiene | Commit README/spec/HTML only. Add `.gitignore` for fixture photos, local secrets, exports and audit/index files. |
| Privacy/retention | Do not collect personal device identifiers; retain scan images and audit until user deletes them in Drive. Deletion UI is out of v1 scope. |
| Security testing | Include malicious OCR text, TSV formula-like strings, very large files, corrupted images, OAuth denial and Drive permission loss. |

### 16.1 Detailed save consistency rules

- Index row is authoritative for a successfully catalogued image, but the Drive image may exist before the row during a partial save.
- The recovery journal must record `scan_id`, upload session/file ID, index status, audit status and image hash.
- Before retrying an ambiguous upload, search for an existing image carrying the scan ID in app-managed metadata or compare candidate Drive IDs; do not rely on filename alone.
- Re-read index after writing; verify record ID, scan ID, file ID, SHA-256 and publication components.
- Keep an idempotent `event_id` for each audit event; retries must not duplicate it.
- Reconciliation must be non-destructive and log repairs.

### 16.2 Additional acceptance tests

| ID | Test | Expected result |
|---|---|---|
| AUTH03 | Existing root folder inaccessible under selected scope | Clear permission explanation, no false success |
| AUTH04 | User denies OAuth | Local capture remains usable; save blocked safely |
| DUP06 | Same physical copy rescanned | Same physical copy ID and copy number; new scan filename |
| DUP07 | New physical copy of same issue | New physical copy ID and incremented copy number |
| DUP08 | Relationship unknown | No asserted physical-copy identity |
| MIG01 | Older index schema | Safe backup/migration or explicit refusal |
| MIG02 | Future index schema | No destructive write |
| SAVE11 | Audit write fails after index succeeds | Partial state; retry audit without reupload |
| SAVE12 | Duplicate retry event | Single audit event ID in final log |
| SEC03 | Malicious text in recognised fields | No script execution or index corruption |
| SEC04 | Public repository scan | No credentials, tokens, original images or private logs |
| UX03 | Unsupported cover era | Honest manual review and evidence message |
| DEP03 | Hosted OAuth script blocked | Actionable authentication error; no insecure workaround |

### 16.3 Pre-coding readiness gate

**Ready:** User-provided Drive folder ID, OAuth client ID, GitHub repository and expected origin are recorded. **Not yet verified:** actual hosted page, selected Drive scope, access to existing folder, subfolder presence, verified historical reference data and real-device OCR accuracy. The coding agent may build with transparent test stubs/mocks, but must not mark those integrations as passed before live testing.

---

# Appendix A: Actual setup values and future-reference checklist

## A1. Values supplied or confirmed by Rob

| Key | Value | Provenance/status |
|---|---|---|
| Project name | `Comic Archive` | Visible in Google Cloud IAM screenshot |
| OAuth web client name | `ComicScanWeb` | Visible in Google Auth Platform screenshot |
| OAuth client type | `Web application` | Visible in screenshot |
| OAuth Client ID | `768272712622-1egm1q88kfremi8grh259lvri5qdo561.apps.googleusercontent.com` | Supplied directly by Rob |
| Google Drive root folder URL | `https://drive.google.com/drive/folders/1eVoKJf9E-lJv_MLqjG-FvPTrTaNHxGAw` | Supplied directly by Rob |
| Google Drive root folder ID | `1eVoKJf9E-lJv_MLqjG-FvPTrTaNHxGAw` | Extracted from supplied URL |
| GitHub repository | `https://github.com/xx213/ComicScan.git` | Supplied directly by Rob |
| GitHub owner | `xx213` | Extracted from repository URL |
| GitHub repository name | `ComicScan` | Extracted from repository URL |
| Expected Pages URL | `https://xx213.github.io/ComicScan/` | Derived expected GitHub Pages address; live content not verified |
| OAuth authorised JavaScript origin | `https://xx213.github.io` | User confirmed Pages and Auth steps done; exact saved field not independently inspected |
| Google Drive API | Enabled | User explicitly confirmed API step done |
| GitHub Pages | Configured | User explicitly confirmed Pages step done; publication not verified |
| Google Auth setup | Configured | User explicitly confirmed Auth step done; login not verified |
| OAuth client secret | **NOT REQUIRED / DO NOT SHARE** | Must not be embedded in public HTML |

## A2. Exact app configuration for implementation

```javascript
const COMICSCAN_CONFIG = Object.freeze({
  appName: 'ComicScan',
  oauthClientId: '768272712622-1egm1q88kfremi8grh259lvri5qdo561.apps.googleusercontent.com',
  driveRootFolderId: '1eVoKJf9E-lJv_MLqjG-FvPTrTaNHxGAw',
  githubRepo: 'https://github.com/xx213/ComicScan',
  expectedAppUrl: 'https://xx213.github.io/ComicScan/',
  oauthAuthorisedOrigin: 'https://xx213.github.io',
  locale: 'en-GB',
  timezone: 'Europe/London'
});
```

**Do not put `/ComicScan/` in the OAuth JavaScript origin field.** The origin is scheme + host only. The expected app page URL includes the repository path. Do not use the `.git` clone URL as the website URL.

## A3. Setup jobs: completed versus outstanding

| Job | Instruction | Status |
|---|---|---|
| G01 | Create Google Drive root folder | **Done:** URL/ID supplied; access not independently tested |
| G02 | Create `Beano` subfolder | Not confirmed; verify/create |
| G03 | Create `Dandy` subfolder | Not confirmed; verify/create |
| G04 | Create `Other Comics` subfolder | Not confirmed; verify/create |
| G05 | Create `System` subfolder | Not confirmed; verify/create |
| G06 | Create `Reference Data` subfolder | Not confirmed; verify/create |
| G07 | Create `System/comic_index.txt` | Not confirmed; app may initialise |
| G08 | Create `System/audit_log.txt` | Not confirmed; app may initialise |
| G09 | Create `Reference Data/issue_reference.txt` | Not confirmed; app may initialise empty file; verified data still needed |
| G10 | Capture Drive root folder ID | **Done** |
| G11 | Create Google Cloud project `Comic Archive` | **Done**, screenshot |
| G12 | Enable Google Drive API | **Done**, user confirmation |
| G13 | Configure Google Auth Platform | **Done**, user confirmation/screenshot; scopes and audience to verify |
| G14 | Create OAuth Web client `ComicScanWeb` | **Done**, client ID supplied |
| G15 | Create GitHub repository `xx213/ComicScan` | **Done**, repository URL supplied; contents not inspected |
| G16 | Enable GitHub Pages | **Done**, user confirmation; live deployment not yet tested |
| G17 | Add OAuth JavaScript origin `https://xx213.github.io` | **Done**, user confirmation; verify saved value during login test |
| G18 | Publish actual `index.html` to Pages | **Not done:** coding intentionally deferred |
| G19 | Test Google sign-in from published page | **Not done** |
| G20 | Test root-folder permissions and Drive uploads | **Not done** |
| G21 | Gather cover test corpus and verified reference rows | **Not done** |

## A4. Recommended folder tree

```text
ComicScan Archive/                         [root ID above]
  Beano/
  Dandy/
  Other Comics/
  System/
    comic_index.txt
    audit_log.txt
  Reference Data/
    issue_reference.txt
```

These child folders and files are **proposed**, not confirmed to exist. Agent must discover by ID/name, then create missing items only with authorisation.

## A5. Reproduction and troubleshooting notes

1. Open Google Cloud project `Comic Archive`.
2. Navigate to **APIs & Services → Library** and confirm **Google Drive API** is enabled.
3. Navigate to **Google Auth Platform → Clients → ComicScanWeb** and confirm web client ID above and JavaScript origin `https://xx213.github.io`.
4. Review Google Auth audience/test users and requested Drive scope; if app is in testing mode, confirm the signing-in account is authorised.
5. Open GitHub repository `xx213/ComicScan` → **Settings → Pages**; use **Deploy from a branch**, branch `main`, folder `/(root)` when that branch is used.
6. Publish `index.html` at repository root; open `https://xx213.github.io/ComicScan/` on a phone over HTTPS.
7. Sign in through Google and verify the browser origin matches the configured OAuth origin.
8. Verify app can list or otherwise access root Drive folder ID; resolve any scope/permission mismatch before writing files.
9. Verify image upload and TXT index/audit updates end-to-end; inspect Drive folder and file IDs.
10. Do not expose access tokens, client secrets, private images or index contents in GitHub commits or screenshots.

## A6. Official technical references

- Google Drive JavaScript quickstart: https://developers.google.com/workspace/drive/api/quickstart/js
- Google Drive upload methods: https://developers.google.com/workspace/drive/api/guides/manage-uploads
- Google Drive file update: https://developers.google.com/workspace/drive/api/reference/rest/v3/files/update
- GitHub Pages publishing source: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- Browser camera permission/secure contexts: https://developer.mozilla.org/docs/Web/API/MediaDevices/getUserMedia

**Agent guardrail:** Do not begin coding until this document has been read. Do not ask Rob for the already-supplied OAuth Client ID, Drive folder ID, repository or expected hosting origin. Do not treat unverified integration as working.
