// ─── 2FA/OTP Service (Email & SMS) ───
const crypto = require('crypto');
const { setAsync, getAsync, delAsync, expiresAsync } = require('../config/redis');
const nodemailer = require('nodemailer');

// Email transporter setup
const emailTransporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

/**
 * Generate OTP
 */
const generateOTP = (length = 6) => {
  return Math.floor(Math.random() * Math.pow(10, length))
    .toString()
    .padStart(length, '0');
};

/**
 * Send OTP via Email
 */
const sendOTPviaEmail = async (userId, email) => {
  try {
    const otp = generateOTP();
    const expiryTime = 10 * 60; // 10 minutes

    // Store in Redis
    const key = `otp:${userId}`;
    await setAsync(key, otp);
    await expiresAsync(key, expiryTime);

    // Send email
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'NovaCine - Your 2FA Code',
      html: `
        <h2>2-Factor Authentication</h2>
        <p>Your OTP code is: <strong>${otp}</strong></p>
        <p>This code expires in 10 minutes.</p>
        <p>Do not share this code with anyone.</p>
      `,
    };

    await emailTransporter.sendMail(mailOptions);

    return {
      success: true,
      message: 'OTP sent to email',
      expiresIn: expiryTime,
    };
  } catch (error) {
    throw new Error(`Failed to send OTP: ${error.message}`);
  }
};

/**
 * Send OTP via SMS (placeholder for Twilio or similar)
 */
const sendOTPviaSMS = async (userId, phoneNumber) => {
  try {
    const otp = generateOTP();
    const expiryTime = 10 * 60; // 10 minutes

    // Store in Redis
    const key = `otp:${userId}`;
    await setAsync(key, otp);
    await expiresAsync(key, expiryTime);

    // TODO: Integrate with Twilio or AWS SNS
    // await client.messages.create({
    //   body: `Your NovaCine 2FA code: ${otp}`,
    //   from: process.env.TWILIO_PHONE_NUMBER,
    //   to: phoneNumber,
    // });

    console.log(`[SMS] OTP for ${userId}: ${otp}`);

    return {
      success: true,
      message: 'OTP sent to phone',
      expiresIn: expiryTime,
    };
  } catch (error) {
    throw new Error(`Failed to send SMS: ${error.message}`);
  }
};

/**
 * Verify OTP
 */
const verifyOTP = async (userId, otp) => {
  try {
    const key = `otp:${userId}`;
    const storedOTP = await getAsync(key);

    if (!storedOTP) {
      throw new Error('OTP expired or not found');
    }

    if (storedOTP !== otp) {
      throw new Error('Invalid OTP');
    }

    // Delete OTP after verification
    await delAsync(key);

    return {
      success: true,
      message: 'OTP verified successfully',
    };
  } catch (error) {
    throw new Error(`OTP verification failed: ${error.message}`);
  }
};

/**
 * Generate backup codes (for account recovery)
 */
const generateBackupCodes = (count = 10) => {
  const codes = [];
  for (let i = 0; i < count; i++) {
    codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
  }
  return codes;
};

/**
 * Enable 2FA for user
 */
const enable2FA = async (userId, method = 'email') => {
  try {
    const backupCodes = generateBackupCodes();
    const secret = crypto.randomBytes(16).toString('base64');

    // Store in Redis
    const key = `2fa:${userId}`;
    const data = {
      enabled: true,
      method,
      secret,
      backupCodes,
      enabledAt: new Date(),
    };

    await setAsync(key, JSON.stringify(data));

    return {
      success: true,
      message: '2FA enabled',
      backupCodes,
    };
  } catch (error) {
    throw new Error(`Failed to enable 2FA: ${error.message}`);
  }
};

/**
 * Disable 2FA for user
 */
const disable2FA = async (userId) => {
  try {
    const key = `2fa:${userId}`;
    await delAsync(key);

    return {
      success: true,
      message: '2FA disabled',
    };
  } catch (error) {
    throw new Error(`Failed to disable 2FA: ${error.message}`);
  }
};

/**
 * Check if 2FA is enabled
 */
const is2FAEnabled = async (userId) => {
  try {
    const key = `2fa:${userId}`;
    const data = await getAsync(key);

    if (!data) {
      return { enabled: false };
    }

    const parsed = JSON.parse(data);
    return {
      enabled: parsed.enabled,
      method: parsed.method,
      enabledAt: parsed.enabledAt,
    };
  } catch (error) {
    throw new Error(`Failed to check 2FA status: ${error.message}`);
  }
};

module.exports = {
  generateOTP,
  sendOTPviaEmail,
  sendOTPviaSMS,
  verifyOTP,
  generateBackupCodes,
  enable2FA,
  disable2FA,
  is2FAEnabled,
};