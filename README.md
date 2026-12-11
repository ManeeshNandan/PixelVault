# PixelVault

Local-first encrypted image steganography. Prototype v0.1.0.

[Open the web application](https://maneeshnandan.github.io/PixelVault/)

## Features

- Text and file embedding in RGB least-significant bits.
- AES-256-GCM authenticated encryption and PBKDF2-SHA256 (600,000 iterations).
- PNG export, capacity estimation and authenticated extraction.
- No external dependencies or server-side uploads.

## Run locally

Serve the directory with `python3 -m http.server 8000` and open http://localhost:8000. Web Crypto requires HTTPS or localhost.

## Deployment

In Settings > Pages select Deploy from a branch, main, / (root).

## Limitations

Keep encoded PNGs unchanged. Compression, resizing and screenshots may destroy data. Camera transfer and multi-image storage are not implemented. No independent security audit; use strong passwords and retain original backups.
