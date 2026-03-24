const db = require('../config/db')

module.exports = () => {
  db.run(`
    UPDATE bookings
    SET status='FAILED'
    WHERE status='PENDING'
    AND created_at < datetime('now', '-5 minutes')
  `)
}