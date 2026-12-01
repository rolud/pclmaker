import { useEffect, useState } from "react";
import { api } from "./api.js";
import { type HealthState, healthLabel } from "./health.js";

export function App() {
  const [health, setHealth] = useState<HealthState>({ status: "loading" });

  useEffect(() => {
    api.api.health
      .$get()
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = await res.json();
        setHealth(body.ok ? { status: "ok" } : { status: "error", message: "not ok" });
      })
      .catch((err: unknown) => setHealth({ status: "error", message: String(err) }));
  }, []);

  return (
    <main>
      <h1>pclmaker</h1>
      <p>{healthLabel(health)}</p>
    </main>
  );
}
