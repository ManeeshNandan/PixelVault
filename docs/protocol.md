# PixelVault formats

All integers are big-endian. PXV1 is embedded MSB first in the least significant bits of successive RGB channels (alpha skipped). Header: ASCII PXV1 (4), ciphertext length including tag (4), salt (16), IV (12). PBKDF2-HMAC-SHA256, 600000 iterations, 32-byte key. AES-256-GCM with entire 36-byte header as AAD and 16-byte tag. Plaintext: filename UTF-8 length (4), filename, file bytes. PXB2 bundles use filename PixelVault.bundle.v2; inner header: magic (4), gzip flag (1), uncompressed length (4), raw or gzip body. Uncompressed body: JSON manifest length (4), UTF-8 manifest, concatenated file bytes. PXS3 multipart envelope: magic (4), set ID (16), zero-based index (2), count (2), total encrypted length (4), part length (4), SHA-256 of encrypted packet (32), part bytes. See parts.mjs for validation. PV4 QR frames use colon-separated magic, set ID, index, count, SHA-256 hex, base64 data. PVG5 grid and PVS7 sharing are experimental; see grid.mjs and security.mjs for canonical implementations.

## Third-party notices

Vendored upstream files: qrcode-generator js/dist/qrcode.js blob df13f829bf41f36b82f0ed85751ed3b4c39cfeb8 (MIT); jsQR dist/jsQR.js blob 99ea9df26907009e5553233ffe03c529c1521739 (Apache-2.0). Licenses in vendor/. These are source snapshots, not claimed release tags.
