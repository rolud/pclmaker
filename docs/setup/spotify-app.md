# Create your Spotify app

> Placeholder. Written in full in M5.

pclmaker uses your own Spotify app (ADR-001). Outline:

1. Create an app at https://developer.spotify.com/dashboard (Development Mode; the owner needs Premium).
2. Add **both** redirect URIs (ADR-005):
   - `http://127.0.0.1:3000/api/auth/callback` (CLI loopback login; use your `PORT`)
   - `${BASE_URL}/api/auth/callback` (server login, e.g. behind HTTPS)
   Never use `localhost`; Spotify rejects it.
3. Copy the client ID and secret into `.env`.
