
# ComicScan Recognition Prototype — Update 2

## Changes

- Multi-scale masthead search.
- Searches across the upper 42% of the cover.
- Contrast-normalised gradient matching.
- Secondary luminance correlation.
- Retains best candidate below confidence threshold.
- Separates candidate layout from confirmed layout.
- Displays candidate bounding box in recognition demo.

## Recognition engine

src/recognition/engine.js

Main image-processing and candidate-scoring implementation.

src/recognition/worker.js

Background processing.

src/recognition/client.js

Public interface.

src/recognition/beano-profile.js

Publication-specific reference templates.

## Main application integration

Use index-link.patch or insert the Recognition Lab card into
the #screen-home section of index.html.

Keep existing scanning and Google Drive functionality unchanged.

## Testing

npm test

python -m http.server 8000

Open:

http://localhost:8000/recognition-demo.html

## Limitations

This remains an experimental masthead detector.

Issue number OCR, date OCR, perspective correction and
independent validation are not complete.

The confidence threshold is provisional.

Human review remains required.
