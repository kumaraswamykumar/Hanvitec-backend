const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const dbPath = path.resolve(__dirname, '..', '..', 'database.sqlite.db')
const db = new sqlite3.Database(dbPath)

// create tables
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS movies (
      id TEXT PRIMARY KEY,
      title TEXT
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS shows (
      id TEXT PRIMARY KEY,
      movie_id TEXT,
      start_time TEXT,
      price REAL
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      show_id TEXT,
      seat_number TEXT,
      status TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // prevent duplicate booking
  db.run(`
    CREATE UNIQUE INDEX IF NOT EXISTS unique_booking
    ON bookings(user_id, show_id, seat_number)
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS idempotency_keys (
      key TEXT PRIMARY KEY,
      response TEXT
    )
  `)

  // create admin user if not exists
  const bcrypt = require('bcrypt')
  const adminPassword = bcrypt.hashSync('admin123', 10)
  db.run(
    `INSERT OR IGNORE INTO users VALUES (?, ?, ?, ?)`,
    ['admin-id', 'admin@admin.com', adminPassword, 'ADMIN']
  )
})

module.exports = db