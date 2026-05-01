// ─── Sentry Error Tracking Integration ───
const Sentry = require('@sentry/node');
const Tracing = require('@sentry/tracing');

/**
 * Initialize Sentry for error tracking
 */
const initSentry = (app) => {
  Sentry.init({
    dsn: process.env.SENTRY_DSN || '',
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    integrations: [
      new Sentry.Integrations.Http({ tracing: true }),
      new Tracing.Integrations.Express({ app }),
    ],
    denyUrls: [
      // React DevTools
      /extensions\//i,
      /^chrome:\/\//i,
    ],
  });

  // RequestHandler creates a new transaction for every incoming request
  app.use(Sentry.Handlers.requestHandler());

  // TracingHandler creates a trace for every incoming request
  app.use(Sentry.Handlers.tracingHandler());

  return Sentry;
};

/**
 * Capture exception with context
 */
const captureException = (error, context = {}) => {
  Sentry.withScope((scope) => {
    // Add custom context
    Object.entries(context).forEach(([key, value]) => {
      scope.setContext(key, value);
    });
    Sentry.captureException(error);
  });
};

/**
 * Capture message
 */
const captureMessage = (message, level = 'info') => {
  Sentry.captureMessage(message, level);
};

/**
 * Set user context
 */
const setUserContext = (userId, email) => {
  Sentry.setUser({
    id: userId,
    email: email,
  });
};

/**
 * Clear user context
 */
const clearUserContext = () => {
  Sentry.setUser(null);
};

/**
 * Error handler middleware for Express
 */
const errorHandler = (app) => {
  app.use(Sentry.Handlers.errorHandler());
};

module.exports = {
  initSentry,
  captureException,
  captureMessage,
  setUserContext,
  clearUserContext,
  errorHandler,
  Sentry,
};