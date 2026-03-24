const db = require('../config/db')
const { v4: uuid } = require('uuid')

exports.book = (userId, data, key) => {
  return new Promise((resolve, reject) => {
    const { show_id, seat_number } = data

    if (!key) return resolve({ error: 'Idempotency key is required' })
    if (!show_id || !seat_number) return resolve({ error: 'show_id and seat_number are required' })

    // idempotency check
    db.get(
      `SELECT * FROM idempotency_keys WHERE key=?`,
      [key],
      (err, row) => {
        if (err) return resolve({ error: 'Server error' })
        if (row) return resolve(JSON.parse(row.response))

        db.run('BEGIN TRANSACTION')

        db.get(`SELECT * FROM shows WHERE id=?`, [show_id], (err, show) => {
          if (err || !show) {
            db.run('ROLLBACK')
            return resolve({ error: 'Invalid show' })
          }

          // dynamic pricing slabs based on existing booking count for this show
          db.get(
            `SELECT COUNT(*) as count FROM bookings WHERE show_id=? AND status='CONFIRMED'`,
            [show_id],
            (err, result) => {
              const bookedCount = (result && result.count) || 0
              let discount = 0

              if (bookedCount < 20) discount = 0.15
              else if (bookedCount < 50) discount = 0.1
              else if (bookedCount < 100) discount = 0.05

              const finalPrice = Number((show.price * (1 - discount)).toFixed(2))
              const bookingUuid = uuid()

              db.run(
                `INSERT INTO bookings VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
                [bookingUuid, userId, show_id, seat_number, 'PENDING'],
                function (err) {
                  if (err) {
                    db.run('ROLLBACK')
                    return resolve({ error: 'Seat already booked' })
                  }

                  // simulate payment outcome
                  const success = true
                  const status = success ? 'CONFIRMED' : 'FAILED'

                  db.run(
                    `UPDATE bookings SET status=? WHERE id=?`,
                    [status, bookingUuid],
                    () => {
                      db.run('COMMIT')

                      const response = {
                        status,
                        price: finalPrice,
                        discount: discount * 100
                      }

                      db.run(
                        `INSERT INTO idempotency_keys VALUES (?, ?)`,
                        [key, JSON.stringify(response)]
                      )

                      resolve(response)
                    }
                  )
                }
              )
            }
          )
        })
      }
    )
  })
}