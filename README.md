<div align="center">

<img src="icon.svg" alt="PixelVault logo" width="92">

# PixelVault

### More than meets the eye.

**A local-first workspace for encrypted image storage, optical data transfer and pixel analysis.**

[![Launch PixelVault](https://img.shields.io/badge/Launch-PixelVault-00E5FF?style=for-the-badge&labelColor=050505)](https://maneeshnandan.github.io/PixelVault/)
[![Protocol tests](https://github.com/ManeeshNandan/PixelVault/actions/workflows/test.yml/badge.svg)](https://github.com/ManeeshNandan/PixelVault/actions/workflows/test.yml)
[![Version](https://img.shields.io/badge/Version-1.0.0-3B0A6B?style=flat-square)](https://github.com/ManeeshNandan/PixelVault)

[Explore the workspace](#workspace) · [Quick start](#quick-start) · [How it works](#how-it-works) · [Developer tools](#developer-tools) · [Security](#security-and-limitations)

</div>

---

PixelVault turns ordinary images into encrypted data carriers. Hide messages and files in PNGs, transmit encrypted packets using light, inspect image channels and experiment with image security — directly in your browser, without an account or an application backend.

## Workspace

![PixelVault desktop dashboard — actual Chromium screenshot](docs/screenshots/dashboard-desktop.png)

<div align="center">
<table>
<tr>
<td align="center"><img src="docs/screenshots/dashboard-mobile.png" alt="Mobile overview" width="270"><br><b>Mobile overview</b></td>
<td align="center"><img src="docs/screenshots/encode-mobile.png" alt="Mobile encoding workspace" width="270"><br><b>Encoding workspace</b></td>
</tr>
</table>
</div>

*Real browser captures from [qualification run 48842558814](https://github.com/ManeeshNandan/PixelVault/actions/runs/48842558814). [Download the original capture archive](https://github.com/ManeeshNandan/PixelVault/actions/runs/48842558814/artifacts/16553438641).*

## What you can do

| Workspace | Capabilities |
| :--- | :--- |
| **Encode** | Hide text and up to 128 file entries in encrypted PNGs; adaptive gzip compression, capacity estimates, multipart storage and ZIP export. |
| **Decode** | Recover authenticated content using the original password and image set. |
| **QR transfer** | Send encrypted packets as repeating QR frames; receive through a camera or screenshots. |
| **PixelLink** | Experimental 48 × 48 four-colour frames, CRC32 and XOR parity recovery. |
| **Image lab** | RGB histograms, pixel inspection, channel and LSB views, MSE, PSNR, block SSIM, JPEG simulation and JSON reports. |
| **Security** | SHA-256 fingerprints, self-signed ECDSA records, experimental watermarks and threshold secret sharing. |
| **Settings** | Offline installation controls, connectivity status and password clearing. |

## Quick start

**[Open PixelVault in your browser](https://maneeshnandan.github.io/PixelVault/)**

### Hide data in an image

1. Open **Encode** and select one or more cover images.
2. Enter a message or attach files.
3. Choose a long, unique encryption passphrase.
4. Generate encrypted PNGs and save every generated part, individually or as a ZIP.

### Recover data

1. Open **Decode** and select all encoded PNGs belonging to the same set.
2. Enter the original passphrase.
3. Recover and download the authenticated contents.

> [!IMPORTANT]
> Preserve the original generated PNGs. JPEG conversion, resizing, screenshots and other pixel modifications can destroy hidden data. Keep separate backups.

### Install for offline use

Open the application online, visit **Settings**, and confirm that offline assets are ready. Use the browser's installation option where available; on iOS, use Safari's Add to Home Screen. Browser cache eviction can remove offline assets. Offline startup is verified under an actual local-server outage in Chromium and WebKit; simulated WebKit disconnection still reports an internal navigation error. Physical-device offline installation remains unqualified.

## How it works

```mermaid
flowchart LR
    A[Text and files] --> B[Bundle and optional gzip]
    B --> C[AES-256-GCM]
    P[Passphrase] --> K[PBKDF2-SHA256]
    K --> C
    C --> D{Output}
    D --> E[PNG or multipart PNG]
    D --> F[QR or colour frames]
    E --> G[Reassemble and authenticate]
    F --> G
    G --> H[Recover files]
```

The image vault embeds encrypted packet bits in successive RGB least-significant bits. AES-GCM authenticates the packet, with a 256-bit key derived using PBKDF2-HMAC-SHA256 (600,000 iterations). Multipart sets carry SHA-256 integrity metadata and support unordered reassembly. All required parts must be present.

QR and PixelLink transfer encrypted packets rather than original images. Web Workers handle vault encoding, recovery and ZIP generation on supported browsers; a main-thread fallback maintains compatibility.

### Technical limits

| Parameter | Limit |
|---|---|
| Uncompressed bundle | 64 MiB, up to 128 entries |
| Cover images | Up to 32, 24 MP each |
| Generated multipart PNGs | 256 MiB combined |
| Optical encrypted packet | 256 KiB |
| Image laboratory | 12 MP per image |
| Watermark text | 512 UTF-8 bytes |
| Threshold encrypted packet | 64 KiB, 2–10 shares |

Limits are not guaranteed achievable on memory-constrained devices. Actual storage depends on image capacity, file sizes and browser resources.

## Developer tools

### Run locally

```bash
git clone https://github.com/ManeeshNandan/PixelVault.git
cd PixelVault
python3 -m http.server 8000
```

Open **http://localhost:8000**. HTTPS or localhost is required for Web Crypto and camera access. No backend, database or npm installation is required for normal web usage.

### Python CLI

```bash
python -m pip install -r python/requirements.txt
python python/pixelvault.py capacity cover.png
python python/pixelvault.py encode cover.png document.pdf encoded.png
python python/pixelvault.py decode encoded.png recovered.pdf
```

The experimental CLI supports single-image PXV1 packets and prompts for passwords. Multi-file bundles are returned as raw bundle data; multipart and optical formats are not supported by the CLI.

[Python guide](python/README.md) · [Binary protocol specifications and third-party notices](docs/protocol.md)

## Project architecture

```text
PixelVault/
├── index.html             # Dashboard and tool workspaces
├── dashboard.css          # Responsive interface
├── shell.mjs              # Navigation and installation
├── ux.mjs                 # File uploads and interaction controls
├── codec.mjs              # Encryption and pixel embedding
├── bundle.mjs / parts.mjs  # Bundling and multipart storage
├── vault-engine.mjs       # Image processing engine
├── vault-worker.mjs       # Background worker
├── optical.mjs / grid.mjs # Optical transfer formats
├── lab.mjs / security.mjs # Analysis and security tools
├── sw.js                  # Offline asset cache
├── vendor/                # Locally bundled QR libraries
├── python/                # Python CLI
├── tests/                 # Protocol regression tests
└── browser-tests/         # Chromium and WebKit qualification
```

## Release scope

Version 1.0.0 is the initial stable feature release for the qualified core workflows, subject to the exact-commit release gate. WebKit simulated disconnection remains a separately reported compatibility diagnostic; its failure is not represented as a pass. Actual origin shutdown is a required gate in both browser engines. No claim of universal offline compatibility or independent security certification is made.

## Validation

The qualification baseline `c57728e` completed with **27/27 protocol tests** and **15/16 browser cases** passing. Both browser engines passed PNG recovery, ZIP download, mobile layout, offline in-session QR generation and fresh navigation after actual origin shutdown. One WebKit simulated-offline navigation case failed with an internal browser error. A user also reported that the app works on their mobile; detailed device and offline test scope were not supplied.

[Protocol evidence](https://github.com/ManeeshNandan/PixelVault/actions/runs/48842558870) · [Browser evidence](https://github.com/ManeeshNandan/PixelVault/actions/runs/48842558814) · [Release checklist](docs/release-checklist.md)

```bash
python -m pip install -r python/requirements.txt
node --test tests/*.test.mjs
npm install --no-save --no-package-lock @playwright/test@1.56.1
npx playwright install chromium webkit
npx playwright test
```

## Security and limitations

- Data is processed locally. The offline service worker intentionally caches application assets, not selected user files or passwords. QR libraries are bundled locally.
- Same-origin Content Security Policy restricts scripts, workers and network connections; inline styles and blob/data image previews are permitted.
- Steganography is not guaranteed undetectable. Use a unique, strong passphrase and retain backups.
- Ownership records are self-signed and do not establish trusted identity, legal ownership or trusted timestamps.
- Experimental watermarks can overwrite existing hidden data and are not JPEG-resistant.
- Experimental threshold sharing uses an unaudited implementation; recovery requires the threshold number of shares and the password.
- PixelLink requires tightly cropped upright grid images; live camera alignment is not implemented. QR camera operation requires permission and HTTPS.
- No independent security audit or representative performance benchmark has been completed.

## Contributing

Bug reports, reproducible test cases, accessibility improvements and protocol reviews are welcome. Please include your browser, device, steps to reproduce and non-sensitive sample data. Never attach passwords or confidential files.

[Report an issue](https://github.com/ManeeshNandan/PixelVault/issues) · [Source repository](https://github.com/ManeeshNandan/PixelVault)

---

<div align="center">

**PixelVault — Your images. Your data.**

Built for local-first exploration of image steganography and optical transfer.

</div>
