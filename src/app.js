require('dotenv').config()
const express = require('express')
const cors = require('cors')

const authRoutes = require('./routes/authRoutes')
const movieRoutes = require('./routes/movieRoutes')
const showRoutes = require('./routes/showRoutes')
const bookingRoutes = require('./routes/bookingRoutes')

const expireBookings = require('./jobs/expireBookings')

const app = express()

app.use(cors())
app.use(express.json())

app.use('/auth', authRoutes)
app.use('/movies', movieRoutes)
app.use('/shows', showRoutes)
app.use('/bookings', bookingRoutes)

// background job
setInterval(expireBookings, 60000)

module.exports = app