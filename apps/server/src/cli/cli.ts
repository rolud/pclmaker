export const USAGE = `Usage: pnpm cli <command> [options]

Commands (implemented from M1 on):
  login                      Sign in to Spotify via a loopback redirect on 127.0.0.1
  whoami                     Show the connected Spotify account
  search-shows <query>       Search podcast shows
  episodes <showId> --days N List recent episodes of a show
  playlists                  List your Spotify playlists
  help                       Show this message`;

export interface CliIo {
  out: (line: string) => void;
  err: (line: string) => void;
}

/** Runs the CLI and returns the exit code. */
export function runCli(argv: readonly string[], io: CliIo): number {
  const [command] = argv;
  if (command === "help" || command === "--help" || command === "-h") {
    io.out(USAGE);
    return 0;
  }
  io.err(USAGE);
  if (command !== undefined) io.err(`\nError: "${command}" is not implemented yet.`);
  return 1;
}
