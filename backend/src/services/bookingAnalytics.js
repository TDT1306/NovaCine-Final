// ─── Booking Analytics Service ───
const Booking = require('../models/Booking');

/**
 * Get booking analytics for date range
 */
const getBookingAnalytics = async (startDate, endDate) => {
  try {
    const bookings = await Booking.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
          },
        },
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            status: '$status',
          },
          count: { $sum: 1 },
          totalRevenue: { $sum: '$totalPrice' },
        },
      },
      {
        $sort: { '_id.date': 1 },
      },
    ]);

    return {
      success: true,
      data: bookings,
    };
  } catch (error) {
    throw new Error(`Failed to get booking analytics: ${error.message}`);
  }
};

/**
 * Get popular movies (by booking count)
 */
const getPopularMovies = async (limit = 10) => {
  try {
    const movies = await Booking.aggregate([
      {
        $lookup: {
          from: 'showtimes',
          localField: 'showtimeId',
          foreignField: '_id',
          as: 'showtime',
        },
      },
      {
        $unwind: '$showtime',
      },
      {
        $group: {
          _id: '$showtime.movieId',
          bookingCount: { $sum: 1 },
          totalRevenue: { $sum: '$totalPrice' },
        },
      },
      {
        $sort: { bookingCount: -1 },
      },
      {
        $limit: limit,
      },
    ]);

    return {
      success: true,
      data: movies,
    };
  } catch (error) {
    throw new Error(`Failed to get popular movies: ${error.message}`);
  }
};

/**
 * Get cinema performance analytics
 */
const getCinemaAnalytics = async (cinemaId, startDate, endDate) => {
  try {
    const analytics = await Booking.aggregate([
      {
        $lookup: {
          from: 'showtimes',
          localField: 'showtimeId',
          foreignField: '_id',
          as: 'showtime',
        },
      },
      {
        $unwind: '$showtime',
      },
      {
        $match: {
          'showtime.cinemaId': cinemaId,
          createdAt: {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
          },
        },
      },
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          totalRevenue: { $sum: '$totalPrice' },
          avgBookingValue: { $avg: '$totalPrice' },
          completedBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, 1, 0] },
          },
          cancelledBookings: {
            $sum: { $cond: [{ $eq: ['$status', 'CANCELLED'] }, 1, 0] },
          },
        },
      },
    ]);

    return {
      success: true,
      data: analytics[0] || {},
    };
  } catch (error) {
    throw new Error(`Failed to get cinema analytics: ${error.message}`);
  }
};

/**
 * Get user booking behavior
 */
const getUserBookingBehavior = async (userId) => {
  try {
    const behavior = await Booking.aggregate([
      {
        $match: {
          userId,
        },
      },
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          totalSpent: { $sum: '$totalPrice' },
          avgSpent: { $avg: '$totalPrice' },
          maxSpent: { $max: '$totalPrice' },
          lastBookingDate: { $max: '$createdAt' },
        },
      },
    ]);

    return {
      success: true,
      data: behavior[0] || {},
    };
  } catch (error) {
    throw new Error(`Failed to get user booking behavior: ${error.message}`);
  }
};

/**
 * Get seat occupancy rate
 */
const getSeatOccupancyRate = async (showtimeId) => {
  try {
    const Seat = require('../models/Seat');
    const totalSeats = await Seat.countDocuments({ showtimeId });
    const bookedSeats = await Seat.countDocuments({
      showtimeId,
      status: 'BOOKED',
    });

    const occupancyRate = totalSeats > 0 ? (bookedSeats / totalSeats) * 100 : 0;

    return {
      success: true,
      data: {
        totalSeats,
        bookedSeats,
        availableSeats: totalSeats - bookedSeats,
        occupancyRate: occupancyRate.toFixed(2),
      },
    };
  } catch (error) {
    throw new Error(`Failed to get occupancy rate: ${error.message}`);
  }
};

/**
 * Get revenue report
 */
const getRevenueReport = async (startDate, endDate, groupBy = 'day') => {
  try {
    let dateFormat = '%Y-%m-%d';
    if (groupBy === 'month') {
      dateFormat = '%Y-%m';
    } else if (groupBy === 'week') {
      dateFormat = '%Y-W%V';
    }

    const report = await Booking.aggregate([
      {
        $match: {
          status: 'COMPLETED',
          createdAt: {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: dateFormat, date: '$createdAt' },
          },
          revenue: { $sum: '$totalPrice' },
          bookingCount: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    return {
      success: true,
      data: report,
    };
  } catch (error) {
    throw new Error(`Failed to generate revenue report: ${error.message}`);
  }
};

module.exports = {
  getBookingAnalytics,
  getPopularMovies,
  getCinemaAnalytics,
  getUserBookingBehavior,
  getSeatOccupancyRate,
  getRevenueReport,
};