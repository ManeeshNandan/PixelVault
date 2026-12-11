# Python CLI / experimental

Install: `python -m pip install -r python/requirements.txt`.

Run `python python/pixelvault.py capacity cover.png`, `python python/pixelvault.py encode cover.png document.pdf encoded.png`, or `python python/pixelvault.py decode encoded.png recovered.pdf`. Passwords are prompted, never command-line arguments. Single-image PXV1 only; web multi-file bundles decode to raw PXB2 data, not individual files. Multipart, QR, grid and share formats are not supported by this CLI. Preserve unmodified PNGs.
