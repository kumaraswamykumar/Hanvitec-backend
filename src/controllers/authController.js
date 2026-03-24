const db = require('../config/db')
const bcrypt = require('bcrypt')
const { v4: uuid } = require('uuid')
const generateToken = require('../utils/generateToken')

exports.register = async (req, res) => {
  console.log('register req.body', req.body)
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' })
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' })
  }

  const hash = await bcrypt.hash(password, 10)
  const id = uuid()

  db.run(
    `INSERT INTO users VALUES (?, ?, ?, ?)`,
    [id, email, hash, 'USER'],
    function (err) {
      if (err) return res.status(400).json({ error: 'User exists' })
      res.json({ message: 'Registered' })
    }
  )
}

exports.login = (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' })
  }

  db.get(`SELECT * FROM users WHERE email=?`, [email], async (err, user) => {
    if (err) return res.status(500).json({ error: 'Server error' })
    if (!user) return res.status(400).json({ error: 'Invalid credentials' })

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return res.status(400).json({ error: 'Invalid credentials' })

    const token = generateToken(user)
    res.json({ token })
  })
}