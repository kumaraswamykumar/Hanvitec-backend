const db = require('./src/config/db')
const { v4: uuid } = require('uuid')

db.serialize(() => {
  const movie1 = uuid()
  const movie2 = uuid()
  const movie3 = uuid()
  const movie4 = uuid()

  db.run(`INSERT INTO movies (id, title) VALUES (?, ?)`, [movie1, 'Inception'])
  db.run(`INSERT INTO movies (id, title) VALUES (?, ?)`, [movie2, 'The Dark Knight'])
  db.run(`INSERT INTO movies (id, title) VALUES (?, ?)`, [movie3, 'Interstellar'])
  db.run(`INSERT INTO movies (id, title) VALUES (?, ?)`, [movie4, 'Tenet'])

  function addShows(movieId) {
    db.run(`INSERT INTO shows (id, movie_id, start_time, price) VALUES (?, ?, ?, ?)`, [uuid(), movieId, '10:00 AM', 150])
    db.run(`INSERT INTO shows (id, movie_id, start_time, price) VALUES (?, ?, ?, ?)`, [uuid(), movieId, '01:00 PM', 200])
    db.run(`INSERT INTO shows (id, movie_id, start_time, price) VALUES (?, ?, ?, ?)`, [uuid(), movieId, '06:00 PM', 250])
  }

  addShows(movie1)
  addShows(movie2)
  addShows(movie3)
  addShows(movie4)

  console.log('Seeding complete!')
})
