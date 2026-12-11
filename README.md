# PixelVault

Local-first encrypted image steganography. Release candidate v0.9.7 — experimental security tools, not independently audited.

[Open the web application](https://maneeshnandan.github.io/PixelVault/)

## Features

- Text and file embedding in RGB least-significant bits.
- AES-256-GCM authenticated encryption and PBKDF2-SHA256 (600,000 iterations).
- Multi-file bundles (up to 128 entries and 64 MiB before compression, subject to image capacity).
- Optional adaptive gzip compression and bounded decompression.
- Individual recovery links and plain-text preview.
- Reads original v0.1 single-file packets; new bundles require v0.2.
- Multipart encrypted storage across up to 32 cover images (24 megapixels each).
- SHA-256 verification, unordered reassembly, missing-part and duplicate detection.
- All generated parts are required; no redundancy or damaged-image recovery yet.
- PNG export, capacity estimation and authenticated extraction.
- No server-side uploads; QR dependencies are bundled locally.
- Experimental PVG5 four-colour 48×48 grids, 480-byte data frames, CRC32 and one XOR parity frame per four data frames.
- Grid export and tightly cropped upright grid image decoding; no grid camera alignment yet.

## Image laboratory

Local RGB histograms, channel and LSB views, pixel inspection, capacity estimates, RGB MSE/PSNR, mean 8×8 luminance-block SSIM, JPEG simulation and JSON report export. Images are composited on white and limited to 12 MP each. Comparisons require equal dimensions. Recognized packet headers are not authenticated and do not establish general steganography detection.

## Advanced security

SHA-256 file fingerprints and self-signed ECDSA P-256 ownership claims (not proof of identity, trusted timestamps or legal ownership). Each record creates a fresh key. Repeated-bit blue-channel LSB watermarking supports 512 UTF-8 bytes on a separate PNG cover; it is not JPEG/resize resistant and can overwrite existing steganography. Experimental Shamir threshold sharing splits an AES-GCM encrypted packet of up to 64 KiB into 2–10 binary .pvs files; the threshold and password are required. The custom sharing implementation has not received independent review.

## Workspace dashboard

Choose tools from the overview, desktop sidebar or mobile dock. Each tool opens its own hash-routed workspace, preserving form state during navigation. QR camera and active optical loops are stopped when leaving their workspace. Existing protocol formats are unchanged. Drag-and-drop zones supplement native file pickers, passwords can be revealed, and length guidance is heuristic rather than an entropy estimate. Separate transmit/receive tabs stop active optical sessions when switching. Generated PNGs have thumbnails and can be downloaded together as an uncompressed ZIP archive.

## Offline application

Bundled QR engines are loaded during application startup so an already-open session does not require deferred script loading after disconnection. WebKit offline navigation remains under qualification; do not assume Safari offline startup is supported until verified.

Open the HTTPS application online and confirm offline assets are ready in Settings. The versioned service worker precaches application assets, including QR libraries; no user data is intentionally cached. Browser storage can be evicted. Installation support varies; iOS Safari uses Add to Home Screen. Reload after an update to ensure the entire application uses the latest assets.

## Developer tools

The experimental [Python CLI](python/README.md) supports capacity, encode and decode for single-image PXV1 packets. Multi-file bundles are exported raw. See [protocol documentation](docs/protocol.md).

## Performance and cancellation

Vault encoding, decoding and ZIP generation use a dedicated module worker where supported. Browsers lacking worker canvas support use the existing synchronous-main-thread fallback; cancellation is available for worker jobs only. Image dimensions are checked before allocating canvas pixels, and worker canvases are released after processing. No benchmark or independent security audit is claimed.

## Security hardening

A same-origin Content Security Policy restricts script, worker and connection sources. Blob/data image previews are permitted; inline styles remain permitted for the existing interface. Clearing password inputs also restores their masked state. These measures are not a substitute for independent security review.

## Release qualification

Browser CI runs Chromium and WebKit against the actual local application, testing routes, password visibility, PNG recovery, ZIP download, offline QR generation and narrow viewport layout. See [release checklist](docs/release-checklist.md). Physical camera and mobile installation still require manual checks.

## Tests

Install Python dependencies with `python -m pip install -r python/requirements.txt`, then run `node --test tests/*.test.mjs` with Node.js 22 and Python 3.12. CI includes bidirectional PXV1 packet interoperability, tampering, bundle, multipart, ZIP, grid and image metric tests.

## Run locally

Serve the directory with `python3 -m http.server 8000` and open http://localhost:8000. Web Crypto requires HTTPS or localhost.

## Deployment

In Settings > Pages select Deploy from a branch, main, / (root).

## Limitations

Keep encoded PNGs unchanged. Compression, resizing and screenshots may destroy data. Experimental optical transfer uses animated QR frames, camera or screenshot input, a 256 KiB encrypted packet limit, SHA-256 reassembly and AES-GCM authentication. QR libraries are served from the repository and precached by the service worker; internet is required for initial installation or updates. Camera requires HTTPS and permission. All frames are required; repeated transmission allows missed frames to be collected. Device compatibility and throughput have not been qualified. PVG5 also has a 256 KiB encrypted packet limit; one missing data frame per parity group can be reconstructed. Grid receiver requires the exact grid area, not an uncropped screen photograph. Multipart images require v0.3 or newer. Generated multipart PNGs are capped at 256 MiB combined. No independent security audit; use strong passwords and retain original backups.
