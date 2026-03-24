const router = require('express').Router()
const auth = require('../middleware/authMiddleware')
const role = require('../middleware/roleMiddleware')
const { addMovie, getMovies } = require('../controllers/movieController')

router.post('/', auth, role(['ADMIN']), addMovie)
router.get('/', auth, getMovies)

module.exports = router