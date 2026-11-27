import { d1Query } from "./d1";

let migrationPromise = null;

const CREATE_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS feedbacks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    user_email TEXT,
    page_path TEXT,
    app_mode TEXT,
    age_group TEXT,
    category TEXT NOT NULL DEFAULT 'ideia',
    rating INTEGER,
    message TEXT NOT NULL,
    user_agent TEXT,
    status TEXT NOT NULL DEFAULT 'novo',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS aba_diary (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    patient_id INTEGER,
    occurred_at TEXT NOT NULL,
    antecedent TEXT,
    behavior TEXT NOT NULL,
    consequence TEXT,
    calming_strategy TEXT,
    intensity INTEGER NOT NULL DEFAULT 3,
    mood TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS emergency_profiles (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    conditions TEXT,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    calming_instructions TEXT,
    medical_notes TEXT,
    active INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS usage_quotas (
    user_id TEXT NOT NULL,
    feature TEXT NOT NULL,
    period_key TEXT NOT NULL,
    used_count INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, feature, period_key)
  )`,
  `CREATE TABLE IF NOT EXISTS tdah_tasks (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    period TEXT NOT NULL DEFAULT 'manha',
    scheduled_time TEXT,
    duration_min INTEGER NOT NULL DEFAULT 20,
    energy_level TEXT NOT NULL DEFAULT 'media',
    recurring TEXT NOT NULL DEFAULT 'none',
    steps_json TEXT NOT NULL DEFAULT '[]',
    done_dates_json TEXT NOT NULL DEFAULT '[]',
    category TEXT NOT NULL DEFAULT 'rotina',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS tdah_meds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    med_name TEXT NOT NULL,
    dose TEXT,
    taken_at TEXT NOT NULL,
    onset_min INTEGER NOT NULL DEFAULT 30,
    peak_min INTEGER NOT NULL DEFAULT 150,
    duration_min INTEGER NOT NULL DEFAULT 480,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS tdah_moods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    emotion TEXT NOT NULL,
    quadrant TEXT NOT NULL DEFAULT 'calmo',
    energy INTEGER NOT NULL DEFAULT 3,
    triggers TEXT,
    note TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS activity_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    patient_id INTEGER,
    game_mode TEXT NOT NULL,
    score INTEGER NOT NULL DEFAULT 0,
    total INTEGER NOT NULL DEFAULT 0,
    duration_sec INTEGER,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS dino_profiles (
    user_id TEXT PRIMARY KEY,
    state_json TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS idx_feedbacks_status ON feedbacks(status, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_aba_diary_user ON aba_diary(user_id, occurred_at)`,
  `CREATE INDEX IF NOT EXISTS idx_tdah_tasks_user ON tdah_tasks(user_id, period)`,
  `CREATE INDEX IF NOT EXISTS idx_activity_patient ON activity_results(patient_id, created_at)`,
];

const ALTER_STATEMENTS = [
  "ALTER TABLE user_prefs ADD COLUMN app_mode TEXT DEFAULT 'familia'",
  "ALTER TABLE user_prefs ADD COLUMN age_group TEXT DEFAULT 'crianca'",
  "ALTER TABLE user_prefs ADD COLUMN neuro_focus TEXT DEFAULT 'tea'",
  "ALTER TABLE user_prefs ADD COLUMN patient_pin TEXT DEFAULT '1234'",
  "ALTER TABLE user_prefs ADD COLUMN a11y_settings TEXT",
  "ALTER TABLE users ADD COLUMN stripe_customer_id TEXT",
];

async function runMigrations() {
  for (const sql of CREATE_STATEMENTS) {
    try {
      await d1Query(sql);
    } catch (e) {
      console.error("Migration create warning:", e.message);
    }
  }
  for (const sql of ALTER_STATEMENTS) {
    try {
      await d1Query(sql);
    } catch {
      // Column already exists
    }
  }
}

export async function ensureV2Schema() {
  if (!migrationPromise) {
    migrationPromise = runMigrations().catch((err) => {
      migrationPromise = null;
      throw err;
    });
  }
  return migrationPromise;
}
