// ─── Dynamic Pricing Service ───
const { getAsync, setAsync } = require('../config/redis');

const PEAK_HOURS = [18, 19, 20, 21]; // 6 PM - 9 PM
const WEEKEND_DAYS = [5, 6]; // Friday and Saturday
const PEAK_MULTIPLIER = 1.2;
const OFF_PEAK_DISCOUNT = 0.85;

/**
 * Calculate dynamic price based on demand and time
 */
const calculateDynamicPrice = async (showtimeId, basePrice) => {
  try {
    const startTime = new Date();
    const hour = startTime.getHours();
    const dayOfWeek = startTime.getDay();

    // Get current occupancy
    const Seat = require('../models/Seat');
    const totalSeats = await Seat.countDocuments({ showtimeId });
    const bookedSeats = await Seat.countDocuments({
      showtimeId,
      status: 'BOOKED',
    });

    const occupancyRate = totalSeats > 0 ? bookedSeats / totalSeats : 0;

    let multiplier = 1;

    // Peak hour multiplier
    if (PEAK_HOURS.includes(hour)) {
      multiplier *= PEAK_MULTIPLIER;
    }

    // Weekend multiplier
    if (WEEKEND_DAYS.includes(dayOfWeek)) {
      multiplier *= 1.15;
    }

    // Demand-based multiplier (occupancy rate)
    if (occupancyRate >= 0.8) {
      multiplier *= 1.2; // 80%+ booked: +20%
    } else if (occupancyRate >= 0.6) {
      multiplier *= 1.1; // 60-80% booked: +10%
    } else if (occupancyRate < 0.3) {
      multiplier *= OFF_PEAK_DISCOUNT; // Less than 30% booked: -15%
    }

    const dynamicPrice = Math.round(basePrice * multiplier);

    return {
      basePrice,
      dynamicPrice,
      multiplier: multiplier.toFixed(2),
      factors: {
        peakHour: PEAK_HOURS.includes(hour),
        weekend: WEEKEND_DAYS.includes(dayOfWeek),
        occupancyRate: (occupancyRate * 100).toFixed(2) + '%',
      },
    };
  } catch (error) {
    throw new Error(`Failed to calculate dynamic price: ${error.message}`);
  }
};

/**
 * Get price surge info
 */
const getPriceSurgeInfo = async (showtimeId) => {
  try {
    const cacheKey = `price_surge:${showtimeId}`;
    const cached = await getAsync(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const Seat = require('../models/Seat');
    const totalSeats = await Seat.countDocuments({ showtimeId });
    const bookedSeats = await Seat.countDocuments({
      showtimeId,
      status: 'BOOKED',
    });

    const occupancyRate = totalSeats > 0 ? bookedSeats / totalSeats : 0;
    const availableSeats = totalSeats - bookedSeats;

    let surgeLevel = 'NORMAL';
    let surgePercentage = 0;

    if (occupancyRate >= 0.9) {
      surgeLevel = 'CRITICAL';
      surgePercentage = 30;
    } else if (occupancyRate >= 0.75) {
      surgeLevel = 'HIGH';
      surgePercentage = 20;
    } else if (occupancyRate >= 0.5) {
      surgeLevel = 'MODERATE';
      surgePercentage = 10;
    }

    const surgeInfo = {
      surgeLevel,
      surgePercentage,
      occupancyRate: (occupancyRate * 100).toFixed(2),
      availableSeats,
      bookingSoon: availableSeats < totalSeats * 0.2,
    };

    // Cache for 5 minutes
    await setAsync(cacheKey, JSON.stringify(surgeInfo));

    return surgeInfo;
  } catch (error) {
    throw new Error(`Failed to get price surge info: ${error.message}`);
  }
};

/**
 * Apply group discount
 */
const applyGroupDiscount = (totalPrice, seatCount) => {
  if (seatCount >= 10) {
    return {
      originalPrice: totalPrice,
      discount: totalPrice * 0.15,
      finalPrice: totalPrice * 0.85,
      discountPercentage: 15,
    };
  } else if (seatCount >= 5) {
    return {
      originalPrice: totalPrice,
      discount: totalPrice * 0.1,
      finalPrice: totalPrice * 0.9,
      discountPercentage: 10,
    };
  }

  return {
    originalPrice: totalPrice,
    discount: 0,
    finalPrice: totalPrice,
    discountPercentage: 0,
  };
};

/**
 * Apply early bird discount
 */
const applyEarlyBirdDiscount = (basePrice, showtimeDate) => {
  const daysUntilShowtime = Math.floor(
    (new Date(showtimeDate) - new Date()) / (1000 * 60 * 60 * 24)
  );

  if (daysUntilShowtime >= 7) {
    return {
      originalPrice: basePrice,
      discount: basePrice * 0.1,
      finalPrice: basePrice * 0.9,
      discountPercentage: 10,
      message: '10% early bird discount',
    };
  } else if (daysUntilShowtime >= 3) {
    return {
      originalPrice: basePrice,
      discount: basePrice * 0.05,
      finalPrice: basePrice * 0.95,
      discountPercentage: 5,
      message: '5% early bird discount',
    };
  }

  return {
    originalPrice: basePrice,
    discount: 0,
    finalPrice: basePrice,
    discountPercentage: 0,
  };
};

/**
 * Member loyalty discount
 */
const applyMemberDiscount = (totalPrice, membershipTier) => {
  const discounts = {
    MEMBER: 0.05,
    SILVER: 0.1,
    GOLD: 0.15,
    DIAMOND: 0.2,
  };

  const discountPercentage = discounts[membershipTier] || 0;
  const discount = totalPrice * discountPercentage;

  return {
    originalPrice: totalPrice,
    discount,
    finalPrice: totalPrice - discount,
    discountPercentage: discountPercentage * 100,
    tier: membershipTier,
  };
};

module.exports = {
  calculateDynamicPrice,
  getPriceSurgeInfo,
  applyGroupDiscount,
  applyEarlyBirdDiscount,
  applyMemberDiscount,
  PEAK_HOURS,
  WEEKEND_DAYS,
};