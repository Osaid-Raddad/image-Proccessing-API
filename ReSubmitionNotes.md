## Submission Notes For Reviewer

The following changes were made to address review feedback and make behavior consistent on a fresh machine:

1. Error handling coverage completed
- Added explicit API error handling for missing `filename`, missing `width`/`height`, invalid numeric values, non-existent files, and invalid image type.
- API now returns correct status codes:
  - `400` for invalid input
  - `404` for missing image file

2. Image cache reliability fixed
- Added automatic creation of `assets/thumb` at runtime before writing resized files.
- This prevents failures when the cache folder is missing in a clean clone.
- Verified with runtime test by deleting `assets/thumb` and requesting an image; folder and cached file are recreated successfully.

3. Query validation hardened
- Replaced permissive numeric parsing with strict integer validation to reject malformed inputs like `500f`, `1.5`, and `abc`.
- Enforced JPG-only filenames and blocked path traversal patterns.

4. Build/start pipeline corrected
- Updated build script to clean `dist` before compile to prevent stale JS from being served.
- Updated start target to `dist/src/index.js` so production always runs freshly compiled source.

5. Test suite expanded and verified
- Added endpoint tests for malformed numeric inputs and non-JPG filename.
- Added utility tests for JPG validation and path traversal.
- Current result: `33 specs, 0 failures`.