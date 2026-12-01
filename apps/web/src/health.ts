export type HealthState = { status: "loading" } | { status: "ok" } | { status: "error"; message: string };

export function healthLabel(state: HealthState): string {
  switch (state.status) {
    case "loading":
      return "Checking server…";
    case "ok":
      return "Server OK";
    case "error":
      return `Server unreachable: ${state.message}`;
  }
}
