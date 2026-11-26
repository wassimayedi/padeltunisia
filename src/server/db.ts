import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "../db/schema";

// One pool per server process; created on first query so builds and SSR of
// DB-free pages don't need DATABASE_URL.
let instance: ReturnType<typeof create> | undefined;

function create() {
  const connectionString = process.env["DATABASE_URL"];
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  const pool = new Pool({ connectionString, max: 10 });
  // An idle connection dies when Postgres restarts ("terminating connection due to administrator
  // command"). Without a listener that error crashes the process; pg already drops the dead client
  // and opens a new one on the next query, so logging is enough.
  pool.on("error", (err) => console.error("[db] idle connection lost:", err.message));
  return drizzle(pool, { schema });
}

export function db() {
  return (instance ??= create());
}
