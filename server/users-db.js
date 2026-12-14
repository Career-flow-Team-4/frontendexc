import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const databasePath = resolve(process.env.CAREERFLOW_DB_PATH || 'data/careerflow.sqlite');
mkdirSync(dirname(databasePath), { recursive: true });

const db = new DatabaseSync(databasePath);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 100),
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT,
    google_sub TEXT UNIQUE,
    picture TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    last_login_at TEXT
  ) STRICT;
`);

export const users = {
  insertEmailUser: db.prepare('INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)'),
  insertGoogleUser: db.prepare('INSERT INTO users (name, email, google_sub, picture, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?)'),
  findById: db.prepare('SELECT id, name, email, password_hash, google_sub, picture, created_at, last_login_at FROM users WHERE id = ?'),
  findByEmail: db.prepare('SELECT id, name, email, password_hash, google_sub, picture, created_at, last_login_at FROM users WHERE email = ? COLLATE NOCASE'),
  findByGoogleSub: db.prepare('SELECT id, name, email, password_hash, google_sub, picture, created_at, last_login_at FROM users WHERE google_sub = ?'),
  updateLastLogin: db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?'),
  linkGoogleAccount: db.prepare('UPDATE users SET google_sub = ?, picture = ?, last_login_at = ? WHERE id = ?'),
};
