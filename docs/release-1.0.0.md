# PixelVault v1.0.0

Initial stable feature release of the local-first encrypted image vault.

## Highlights
- Responsive desktop and mobile workspaces.
- AES-256-GCM image storage, multipart PNGs, compression and ZIP export.
- Animated QR transfer and experimental PixelLink colour frames.
- Image laboratory, fingerprints, self-signed records, experimental watermarks and threshold sharing.
- Offline asset cache, worker acceleration and Python single-image CLI.

## Validation and scope
The v0.9.7 qualification baseline passed 27 protocol tests and 15 of 16 browser cases. Both engines passed actual origin shutdown and offline in-session QR generation. WebKit's simulated-offline navigation returned an internal browser error and remains a separately reported diagnostic. The v1.0.0 publication gate requires all protocol tests, all Chromium cases and all WebKit cases other than that diagnostic. General mobile use was user-confirmed; installed-app offline startup, camera interoperability and representative large-file performance have not been comprehensively qualified.

No independent security audit has been completed. Experimental features are not certified security products. Preserve encoded PNGs and backups.

Launch: https://maneeshnandan.github.io/PixelVault/
