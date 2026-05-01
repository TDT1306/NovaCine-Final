// ─── Input Validation Middleware (Joi) ───
const Joi = require('joi');

// Define reusable schemas
const authSchemas = {
  register: Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).max(100).required(),
  }),

  login: Joi.object({
    username: Joi.string().alphanum().min(3).required(),
    password: Joi.string().min(6).required(),
  }),

  refreshToken: Joi.object({
    refreshToken: Joi.string().required(),
  }),

  updateProfile: Joi.object({
    name: Joi.string().max(100).optional(),
    avatar: Joi.string().uri().optional(),
    bio: Joi.string().max(500).optional(),
    favoriteGenres: Joi.array().items(Joi.string()).optional(),
  }),
};

const bookingSchemas = {
  createBooking: Joi.object({
    showtimeId: Joi.string().required(),
    seatIds: Joi.array().items(Joi.string().required()).min(1).required(),
    totalPrice: Joi.number().positive().required(),
    paymentMethod: Joi.string().valid('credit_card', 'debit_card', 'wallet').required(),
  }),

  processPayment: Joi.object({
    bookingId: Joi.string().required(),
    cardToken: Joi.string().optional(),
    amount: Joi.number().positive().required(),
  }),
};

const movieSchemas = {
  createMovie: Joi.object({
    name: Joi.string().required(),
    slug: Joi.string().required(),
    genre: Joi.array().items(Joi.string()).required(),
    year: Joi.number().min(1900).max(2100),
    description: Joi.string().max(2000),
    duration: Joi.number().positive(),
    rating: Joi.number().min(0).max(10),
    thumb_url: Joi.string().uri(),
    poster_url: Joi.string().uri(),
    trailer_url: Joi.string().uri(),
  }),
};

const adminSchemas = {
  createShowtime: Joi.object({
    cinemaId: Joi.string().required(),
    roomId: Joi.string().required(),
    movieId: Joi.string().required(),
    startTime: Joi.date().required(),
    price: Joi.number().positive().required(),
    format: Joi.string().valid('2D', '3D', 'IMAX', '4DX').required(),
  }),
};

// Validation middleware factory
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const messages = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: messages,
      });
    }

    req.validatedData = value;
    next();
  };
};

// Validation for query params
const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const messages = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      return res.status(400).json({
        success: false,
        message: 'Query validation failed',
        errors: messages,
      });
    }

    req.validatedQuery = value;
    next();
  };
};

module.exports = {
  authSchemas,
  bookingSchemas,
  movieSchemas,
  adminSchemas,
  validate,
  validateQuery,
};