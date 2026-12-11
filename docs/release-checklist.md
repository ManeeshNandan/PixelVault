# Release qualification

## Automated gates

- Protocol tests: all tests must pass at the exact release commit.
- Browser qualification: Chromium and WebKit must pass at the exact release commit.
- Review failure traces and resolve regressions before tagging.

## Manual gates

- Verify GitHub Pages serves the intended version and offline update works.
- Test Android Chrome and iOS Safari on physical devices, including installation and downloads.
- Verify real camera QR transfer across two devices, including cancellation and wrong-password behavior.
- Test representative large images and multipart memory usage.
- Review dependency licenses, pinned versions and known vulnerabilities.
- Review cryptographic implementation and clearly label experimental watermarking, grid and sharing features.
- Capture actual desktop and mobile screenshots for README.

## Release policy

Do not publish v1.0.0 until release-blocking checks have passed. A passing protocol suite alone does not establish production readiness or an independent security audit.
