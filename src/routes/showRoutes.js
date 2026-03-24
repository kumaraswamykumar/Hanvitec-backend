const router = require('express').Router()
const auth = require('../middleware/authMiddleware')
const role = require('../middleware/roleMiddleware')
const { addShow, getShows } = require('../controllers/showController')

router.post('/', auth, role(['ADMIN']), addShow)
router.get('/:movieId', auth, getShows)

module.exports = router