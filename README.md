# pclmaker

Self-hosted tool that keeps Spotify podcast playlists filled with the latest episodes of chosen shows. Sign in with Spotify, create a playlist or pick an existing one, select shows, and a scheduled sync rebuilds the playlist.

**Status: pre-alpha.** Only the repository foundation (M0) exists. Nothing talks to Spotify yet.

> [!WARNING]
> `DATA_DIR` (default `./data`) will hold your Spotify refresh token **in plaintext** in `pclmaker.sqlite` (ADR-007). Anyone who can read that folder can control your Spotify playlists. The database file is created with `0600` permissions; keep the folder private and out of shared backups.

## Quickstart

Requires Node 26 LTS (`nvm use`) and pnpm 12 (pinned in `package.json`). Node 26 no longer bundles corepack, so install pnpm yourself, e.g. `npm i -g pnpm@12`.

```bash
pnpm install
cp .env.example .env    # fill in the required values
pnpm db:migrate         # creates data/pclmaker.sqlite
pnpm dev                # API on :3000, UI on http://127.0.0.1:5173
```

Production, from the repo:

```bash
pnpm build && pnpm start   # one process serves the API and the built UI on PORT
```

## Setup guides

- [Create your Spotify app](docs/setup/spotify-app.md)
- [Loopback login (headless boxes, SSH tunnel)](docs/setup/loopback-login.md)
- [HTTPS with Caddy](docs/setup/https-caddy.md)

Spotify only allows a few allow-listed users per Development Mode app, and the app owner needs Premium. Each self-hoster brings their own Spotify app (ADR-001).

## Docs

- Architecture decisions: [`docs/adr/`](docs/adr/README.md)
- Milestone specs: [`specs/`](specs/00-README.md)

## License

[MIT](LICENSE)
