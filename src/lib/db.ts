import { Pool } from "pg";

let pool: Pool | null = null;

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  return pool;
}

async function ensureTable(): Promise<void> {
  await getPool().query(`
    CREATE TABLE IF NOT EXISTS waitlist_signups (
      id serial PRIMARY KEY,
      email text UNIQUE NOT NULL,
      created_at timestamp NOT NULL DEFAULT now()
    )
  `);
}

export type SignupResult = {
  status: "new" | "duplicate";
  count: number;
};

export async function addSignup(email: string): Promise<SignupResult> {
  await ensureTable();

  const inserted = await getPool().query(
    `INSERT INTO waitlist_signups (email) VALUES ($1)
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    [email]
  );

  const countResult = await getPool().query(
    "SELECT COUNT(*)::int AS count FROM waitlist_signups"
  );
  const count: number = countResult.rows[0].count;

  return { status: inserted.rowCount ? "new" : "duplicate", count };
}
