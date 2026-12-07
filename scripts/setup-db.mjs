// Creates Neon tables (app_state + app_events) and seeds sandbox state if empty.
import 'dotenv/config';
import { neon } from '@neondatabase/serverless';
import { seedState } from '../server/store.js';

const url = process.env.DATABASE_URL;
if (!url) { console.error('DATABASE_URL missing — copy .env.example to .env.local and set the Neon connection string.'); process.exit(1); }
const sql = neon(url);
await sql`CREATE TABLE IF NOT EXISTS app_state (id int PRIMARY KEY, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())`;
await sql`CREATE TABLE IF NOT EXISTS app_events (id text PRIMARY KEY, role text, kind text, title text, body text, link text, at timestamptz NOT NULL DEFAULT now())`;
const rows = await sql`SELECT id FROM app_state WHERE id = 1`;
if (!rows.length) {
  await sql`INSERT INTO app_state (id, data) VALUES (1, ${JSON.stringify(seedState())}::jsonb)`;
  console.log('Seeded Neon app_state.');
} else console.log('Neon app_state already exists — left untouched.');
const check = await sql`SELECT count(*)::int AS n FROM app_state`;
console.log('app_state rows:', check[0].n);
