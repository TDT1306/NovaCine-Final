// ─── Refund System & Ticket Validation ───
const mongoose = require('mongoose');

const refundSchema = new mongoose.Schema({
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
  reason: {
    type: String,
    enum: ['USER_REQUESTED', 'CANCELLED_SHOWTIME', 'SHOW_CANCELLED', 'SYSTEM_ERROR'],
    required: true,
  },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'PROCESSING', 'COMPLETED', 'REJECTED'],
    default: 'PENDING',
  },
  refundMethod: {
    type: String,
    enum: ['ORIGINAL_PAYMENT', 'WALLET_CREDIT'],
    default: 'ORIGINAL_PAYMENT',
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  approvalReason: String,
  transactionId: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  processedAt: Date,
});

// Index for efficient queries
refundSchema.index({ bookingId: 1 });
refundSchema.index({ userId: 1, status: 1 });
refundSchema.index({ status: 1 });

const Refund = mongoose.model('Refund', refundSchema);

/**
 * Request refund
 */
const requestRefund = async (bookingId, userId, reason) => {
  try {
    const Booking = require('../models/Booking');
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      throw new Error('Booking not found');
    }

    // Check if refund is allowed (within 24 hours of booking, before showtime)
    const now = new Date();
    const bookingTime = new Date(booking.createdAt);
    const hoursSinceBooking = (now - bookingTime) / (1000 * 60 * 60);

    const Showtime = require('../models/Showtime');
    const showtime = await Showtime.findById(booking.showtimeId);

    if (showtime && new Date(showtime.startTime) < now) {
      throw new Error('Cannot refund after showtime has started');
    }

    if (hoursSinceBooking > 24) {
      throw new Error('Refund can only be requested within 24 hours of booking');
    }

    const refund = new Refund({
      bookingId,
      userId,
      amount: booking.totalPrice,
      reason,
    });

    await refund.save();

    // Update booking status
    booking.status = 'REFUND_REQUESTED';
    await booking.save();

    return {
      success: true,
      refund,
      message: 'Refund request submitted',
    };
  } catch (error) {
    throw new Error(`Failed to request refund: ${error.message}`);
  }
};

/**
 * Approve refund (admin only)
 */
const approveRefund = async (refundId, adminId, approvalReason = '') => {
  try {
    const refund = await Refund.findByIdAndUpdate(
      refundId,
      {
        status: 'APPROVED',
        approvedBy: adminId,
        approvalReason,
      },
      { new: true }
    );

    return {
      success: true,
      refund,
      message: 'Refund approved',
    };
  } catch (error) {
    throw new Error(`Failed to approve refund: ${error.message}`);
  }
};

/**
 * Process refund (execute payment)
 */
const processRefund = async (refundId, transactionId) => {
  try {
    const refund = await Refund.findById(refundId);

    if (!refund) {
      throw new Error('Refund not found');
    }

    if (refund.status !== 'APPROVED') {
      throw new Error('Refund must be approved before processing');
    }

    const updated = await Refund.findByIdAndUpdate(
      refundId,
      {
        status: 'PROCESSING',
      },
      { new: true }
    );

    // TODO: Integrate with payment gateway to process actual refund

    // Mark as completed
    const completed = await Refund.findByIdAndUpdate(
      refundId,
      {
        status: 'COMPLETED',
        transactionId,
        processedAt: new Date(),
      },
      { new: true }
    );

    // Update booking status
    const Booking = require('../models/Booking');
    await Booking.findByIdAndUpdate(refund.bookingId, {
      status: 'REFUNDED',
    });

    return {
      success: true,
      refund: completed,
      message: 'Refund processed successfully',
    };
  } catch (error) {
    throw new Error(`Failed to process refund: ${error.message}`);
  }
};

/**
 * Validate ticket (for gate entry)
 */
const validateTicket = async (bookingId, ticketQRCode) => {
  try {
    const Booking = require('../models/Booking');
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return {
        valid: false,
        message: 'Booking not found',
      };
    }

    // Check if QR code matches
    if (booking.qrCode !== ticketQRCode) {
      return {
        valid: false,
        message: 'Invalid QR code',
      };
    }

    // Check if ticket is valid (not used yet)
    if (booking.status === 'USED') {
      return {
        valid: false,
        message: 'Ticket already used',
      };
    }

    // Check if showtime has started
    const Showtime = require('../models/Showtime');
    const showtime = await Showtime.findById(booking.showtimeId);

    if (new Date(showtime.startTime) > new Date()) {
      return {
        valid: false,
        message: 'Showtime has not started yet',
      };
    }

    // Allow entry if within 30 minutes after start time
    const startTime = new Date(showtime.startTime);
    const now = new Date();
    const minutesAfterStart = (now - startTime) / (1000 * 60);

    if (minutesAfterStart > 30) {
      return {
        valid: false,
        message: 'Entry period has closed (30 minutes after showtime start)',
      };
    }

    // Mark ticket as used
    await Booking.findByIdAndUpdate(bookingId, {
      status: 'USED',
      usedAt: new Date(),
    });

    return {
      valid: true,
      message: 'Ticket valid',
      booking: {
        id: booking._id,
        seats: booking.seatIds,
        showtime: showtime.name,
      },
    };
  } catch (error) {
    throw new Error(`Ticket validation failed: ${error.message}`);
  }
};

module.exports = {
  Refund,
  requestRefund,
  approveRefund,
  processRefund,
  validateTicket,
};