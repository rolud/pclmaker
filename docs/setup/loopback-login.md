# Loopback login

> Placeholder. Written in full in M5.

The documented baseline (ADR-005): sign in once on `http://127.0.0.1:<PORT>` with `pnpm cli login` (from M1), or through an SSH tunnel on a headless box (`ssh -L 3000:127.0.0.1:3000 <host>`). The refresh token is stored in `DATA_DIR`, and the UI can then run over plain HTTP on the LAN.
