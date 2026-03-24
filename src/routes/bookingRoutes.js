const router = require('express').Router()
const auth = require('../middleware/authMiddleware')
const { bookTicket } = require('../controllers/bookingController')

router.post('/', auth, bookTicket)

module.exports = router