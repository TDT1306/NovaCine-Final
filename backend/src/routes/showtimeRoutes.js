const express = require('express');
const router = express.Router();
const { getShowtimesByMovie, getShowtimesByCinema, getShowtime, getSeatsByShowtime } = require('../controllers/showtimeController');

router.get('/movie/:movieId', getShowtimesByMovie);
router.get('/cinema/:cinemaId', getShowtimesByCinema);
router.get('/:id/seats', getSeatsByShowtime);
router.get('/:id', getShowtime);

module.exports = router;
