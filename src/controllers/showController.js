const db = require('../config/db')
const { v4: uuid } = require('uuid')

exports.addShow = (req, res) => {
  const { movie_id, start_time, price } = req.body

  if (!movie_id || !start_time || !price) {
    return res.status(400).json({ error: 'movie_id, start_time, and price are required' })
  }

  const priceValue = parseFloat(price)
  if (isNaN(priceValue) || priceValue < 0) {
    return res.status(400).json({ error: 'price must be a valid non-negative number' })
  }

  db.run(
    `INSERT INTO shows VALUES (?, ?, ?, ?)`,
    [uuid(), movie_id, start_time, priceValue],
    (err) => {
      if (err) return res.status(500).json({ error: 'Could not add show' })
      res.json({ message: 'Show added' })
    }
  )
}

exports.getShows = (req, res) => {
  const { movieId } = req.params
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50)
  const after = req.query.after || ''

  const query = after
    ? `SELECT * FROM shows WHERE movie_id=? AND id > ? ORDER BY id ASC LIMIT ?`
    : `SELECT * FROM shows WHERE movie_id=? ORDER BY id ASC LIMIT ?`

  const params = after ? [movieId, after, limit] : [movieId, limit]
  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Could not fetch shows' })

    const nextCursor = rows.length === limit ? rows[rows.length - 1].id : null
    res.json({ data: rows, nextCursor })
  })
}