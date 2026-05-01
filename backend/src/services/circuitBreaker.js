// ─── Circuit Breaker Pattern for Resilience ───

class CircuitBreaker {
  constructor(operation, options = {}) {
    this.operation = operation;
    this.state = 'CLOSED'; // CLOSED, OPEN, HALF_OPEN
    this.failureCount = 0;
    this.successCount = 0;
    this.nextAttempt = Date.now();

    // Configuration
    this.failureThreshold = options.failureThreshold || 5;
    this.successThreshold = options.successThreshold || 2;
    this.timeout = options.timeout || 60000; // 1 minute
    this.resetTimeout = options.resetTimeout || 30000; // 30 seconds
  }

  async execute(args) {
    // Check if circuit should be reset
    if (this.state === 'OPEN' && Date.now() >= this.nextAttempt) {
      this.state = 'HALF_OPEN';
      this.successCount = 0;
    }

    if (this.state === 'OPEN') {
      throw new Error(`Circuit breaker is OPEN. Service unavailable.`);
    }

    try {
      const response = await Promise.race([
        this.operation(...args),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Operation timeout')), this.timeout)
        ),
      ]);

      this.onSuccess();
      return response;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  onSuccess() {
    this.failureCount = 0;

    if (this.state === 'HALF_OPEN') {
      this.successCount++;
      if (this.successCount >= this.successThreshold) {
        this.state = 'CLOSED';
        this.successCount = 0;
      }
    }
  }

  onFailure() {
    this.failureCount++;

    if (this.state === 'HALF_OPEN') {
      this.state = 'OPEN';
      this.nextAttempt = Date.now() + this.resetTimeout;
    } else if (this.failureCount >= this.failureThreshold) {
      this.state = 'OPEN';
      this.nextAttempt = Date.now() + this.resetTimeout;
    }
  }

  getState() {
    return {
      state: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      nextAttempt: this.nextAttempt,
    };
  }
}

/**
 * Create circuit breaker for external API calls
 */
const createAPICircuitBreaker = (apiName, operation) => {
  return new CircuitBreaker(operation, {
    failureThreshold: 5,
    successThreshold: 2,
    timeout: 30000, // 30 seconds
    resetTimeout: 60000, // 1 minute
  });
};

/**
 * Create circuit breaker for database operations
 */
const createDBCircuitBreaker = (operation) => {
  return new CircuitBreaker(operation, {
    failureThreshold: 10,
    successThreshold: 3,
    timeout: 20000, // 20 seconds
    resetTimeout: 30000, // 30 seconds
  });
};

module.exports = {
  CircuitBreaker,
  createAPICircuitBreaker,
  createDBCircuitBreaker,
};