// ─── Payment Retry System ───
const mongoose = require('mongoose');

const paymentRetrySchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: 'VND',
  },
  paymentMethod: String,
  status: {
    type: String,
    enum: ['PENDING', 'PROCESSING', 'FAILED', 'SUCCESS'],
    default: 'PENDING',
  },
  retryCount: {
    type: Number,
    default: 0,
  },
  maxRetries: {
    type: Number,
    default: 3,
  },
  lastError: String,
  lastRetryAt: Date,
  nextRetryAt: Date,
  transactionId: String,
  metadata: mongoose.Schema.Types.Mixed,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: Date,
});

// Index for efficient queries
paymentRetrySchema.index({ userId: 1, status: 1 });
paymentRetrySchema.index({ bookingId: 1 });
paymentRetrySchema.index({ nextRetryAt: 1 });
paymentRetrySchema.index({ status: 1, nextRetryAt: 1 });

const PaymentRetry = mongoose.model('PaymentRetry', paymentRetrySchema);

/**
 * Create payment retry record
 */
const createPaymentRetry = async (bookingId, userId, amount, paymentMethod) => {
  try {
    const retry = new PaymentRetry({
      bookingId,
      userId,
      amount,
      paymentMethod,
      nextRetryAt: new Date(Date.now() + 5 * 60 * 1000), // Retry in 5 minutes
    });

    await retry.save();
    return retry;
  } catch (error) {
    throw new Error(`Failed to create payment retry: ${error.message}`);
  }
};

/**
 * Get pending payment retries
 */
const getPendingRetries = async (limit = 50) => {
  try {
    const retries = await PaymentRetry.find({
      status: { $in: ['PENDING', 'FAILED'] },
      nextRetryAt: { $lte: new Date() },
      retryCount: { $lt: 3 },
    }).limit(limit);

    return retries;
  } catch (error) {
    throw new Error(`Failed to fetch pending retries: ${error.message}`);
  }
};

/**
 * Update retry status
 */
const updateRetryStatus = async (retryId, status, error = null) => {
  try {
    const update = {
      status,
      updatedAt: new Date(),
      lastRetryAt: new Date(),
    };

    if (error) {
      update.lastError = error;
    }

    if (status === 'FAILED' || status === 'PENDING') {
      const retry = await PaymentRetry.findById(retryId);
      const nextDelay = Math.pow(2, retry.retryCount) * 5 * 60 * 1000; // Exponential backoff
      update.nextRetryAt = new Date(Date.now() + nextDelay);
      update.retryCount = retry.retryCount + 1;
    }

    const updated = await PaymentRetry.findByIdAndUpdate(retryId, update, {
      new: true,
    });

    return updated;
  } catch (error) {
    throw new Error(`Failed to update retry status: ${error.message}`);
  }
};

/**
 * Mark payment as successful
 */
const markPaymentSuccess = async (retryId, transactionId) => {
  try {
    const updated = await PaymentRetry.findByIdAndUpdate(
      retryId,
      {
        status: 'SUCCESS',
        transactionId,
        updatedAt: new Date(),
      },
      { new: true }
    );

    return updated;
  } catch (error) {
    throw new Error(`Failed to mark payment success: ${error.message}`);
  }
};

/**
 * Check if payment should be retried
 */
const shouldRetryPayment = async (retryId) => {
  try {
    const retry = await PaymentRetry.findById(retryId);

    if (!retry) {
      return false;
    }

    return (
      retry.status !== 'SUCCESS' &&
      retry.retryCount < retry.maxRetries &&
      retry.nextRetryAt <= new Date()
    );
  } catch (error) {
    return false;
  }
};

/**
 * Get retry statistics
 */
const getRetryStatistics = async () => {
  try {
    const stats = await PaymentRetry.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
        },
      },
    ]);

    return {
      success: true,
      data: stats,
    };
  } catch (error) {
    throw new Error(`Failed to get statistics: ${error.message}`);
  }
};

module.exports = {
  PaymentRetry,
  createPaymentRetry,
  getPendingRetries,
  updateRetryStatus,
  markPaymentSuccess,
  shouldRetryPayment,
  getRetryStatistics,
};