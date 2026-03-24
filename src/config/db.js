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

  // Auto-seed for Render ephemeral disk
  db.get(`SELECT COUNT(*) as count FROM movies`, (err, row) => {
    if (row && row.count === 0) {
      const { v4: uuid } = require('uuid')
      const movie1 = uuid()
      const movie2 = uuid()
      const movie3 = uuid()
      const movie4 = uuid()

      db.run(`INSERT INTO movies VALUES (?, ?)`, [movie1, 'Inception'])
      db.run(`INSERT INTO movies VALUES (?, ?)`, [movie2, 'The Dark Knight'])
      db.run(`INSERT INTO movies VALUES (?, ?)`, [movie3, 'Interstellar'])
      db.run(`INSERT INTO movies VALUES (?, ?)`, [movie4, 'Tenet'])

      function addShows(movieId) {
        db.run(`INSERT INTO shows VALUES (?, ?, ?, ?)`, [uuid(), movieId, '10:00 AM', 150])
        db.run(`INSERT INTO shows VALUES (?, ?, ?, ?)`, [uuid(), movieId, '01:00 PM', 200])
        db.run(`INSERT INTO shows VALUES (?, ?, ?, ?)`, [uuid(), movieId, '06:00 PM', 250])
      }

      addShows(movie1)
      addShows(movie2)
      addShows(movie3)
      addShows(movie4)
    }
  })
})

module.exports = db