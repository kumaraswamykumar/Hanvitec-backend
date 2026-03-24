const db = require('../config/db')
const { v4: uuid } = require('uuid')

exports.addMovie = (req, res) => {
  const { title } = req.body

  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' })
  }

  db.run(`INSERT INTO movies VALUES (?, ?)`, [uuid(), title.trim()], (err) => {
    if (err) return res.status(500).json({ error: 'Could not add movie' })
    res.json({ message: 'Movie added' })
  })
}

exports.getMovies = (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50)
  const after = req.query.after || ''

  const query = after
    ? `SELECT * FROM movies WHERE id > ? ORDER BY id ASC LIMIT ?`
    : `SELECT * FROM movies ORDER BY id ASC LIMIT ?`

  const params = after ? [after, limit] : [limit]
  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Could not fetch movies' })

    const nextCursor = rows.length === limit ? rows[rows.length - 1].id : null
    res.json({ data: rows, nextCursor })
  })
}