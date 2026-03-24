const bookingService = require('../services/bookingService')

exports.bookTicket = async (req, res) => {
  const idempotencyKey = req.headers['idempotency-key']

  const result = await bookingService.book(
    req.user.id,
    req.body,
    idempotencyKey
  )

  res.json(result)
}