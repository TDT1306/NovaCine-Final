// ─── Retry Mechanism with Exponential Backoff ───

/**
 * Retry helper with exponential backoff
 */
const retryWithBackoff = async (
  operation,
  maxRetries = 3,
  initialDelay = 1000,
  backoffMultiplier = 2
) => {
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      if (attempt < maxRetries) {
        const delay = initialDelay * Math.pow(backoffMultiplier, attempt);
        // Add jitter to prevent thundering herd
        const jitter = Math.random() * delay * 0.1;
        await new Promise(resolve => setTimeout(resolve, delay + jitter));
      }
    }
  }

  throw new Error(
    `Operation failed after ${maxRetries + 1} attempts. Last error: ${lastError.message}`
  );
};

/**
 * Retry with custom strategy
 */
const retryWithStrategy = async (operation, strategy = {}) => {
  const {
    maxRetries = 3,
    delay = 1000,
    backoff = 2,
    shouldRetry = () => true,
    onRetry = () => {},
  } = strategy;

  let lastError;
  let currentDelay = delay;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      if (attempt < maxRetries && shouldRetry(error, attempt)) {
        onRetry(error, attempt, currentDelay);
        await new Promise(resolve => setTimeout(resolve, currentDelay));
        currentDelay = Math.min(currentDelay * backoff, 30000); // Max 30 seconds
      } else if (attempt === maxRetries) {
        throw error;
      }
    }
  }

  throw lastError;
};

/**
 * Database operation with retries
 */
const dbOperationWithRetry = (operation) => {
  return retryWithBackoff(operation, 3, 500, 2);
};

/**
 * API call with retries
 */
const apiCallWithRetry = (operation) => {
  return retryWithStrategy(operation, {
    maxRetries: 3,
    delay: 1000,
    backoff: 2,
    shouldRetry: (error) => {
      // Retry on network errors or 5xx status codes
      return (
        error.code === 'ECONNREFUSED' ||
        error.code === 'ENOTFOUND' ||
        error.response?.status >= 500
      );
    },
  });
};

module.exports = {
  retryWithBackoff,
  retryWithStrategy,
  dbOperationWithRetry,
  apiCallWithRetry,
};