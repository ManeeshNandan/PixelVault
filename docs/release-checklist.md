# Release qualification

## Automated gates

- Protocol tests: all tests must pass at the exact release commit.
- Required browser qualification: Chromium all cases and WebKit all cases except the separately reported simulated-disconnection diagnostic must pass at the exact release commit. The actual origin-shutdown case is mandatory for both engines.
- Release scope decision: WebKit simulated offline navigation is a documented known limitation, not a passing test. The physical mobile user confirmed general app functionality; offline installed-app startup and camera transfer remain unqualified. Stable refers to supported core functionality, not universal browser compatibility or security certification.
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

Publish v1.0.0 only after the required protocol and browser gates pass. Known limitations must be listed in release notes; manual exploratory checks outside the qualified scope remain open. A passing protocol suite alone does not establish production readiness or an independent security audit.
