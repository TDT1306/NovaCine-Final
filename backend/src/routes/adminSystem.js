// ─── Admin System Management Routes ───
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

// Import services
const { checkHealth, deepHealthCheck } = require('../services/healthCheck');
const {
  createBackup,
  listBackups,
  restoreBackup,
  cleanupOldBackups,
} = require('../services/backupService');
const {
  createIndexes,
  listIndexes,
  dropIndex,
  rebuildIndexes,
} = require('../services/indexingService');
const {
  getBookingAnalytics,
  getPopularMovies,
  getCinemaAnalytics,
  getSeatOccupancyRate,
  getRevenueReport,
} = require('../services/bookingAnalytics');
const { logAudit, getAuditLogsByAction } = require('../models/AuditLog');
const {
  unlockAccount,
  unblockIP,
} = require('../services/accountSecurity');
const {
  getPendingRetries,
  getRetryStatistics,
} = require('../models/PaymentRetry');

// Middleware: Admin check
const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }
  next();
};

// ─── Health & System Status ───────────────────────────────────────────

router.get('/health', async (req, res, next) => {
  try {
    const health = await checkHealth();
    const statusCode = health.status === 'healthy' ? 200 : 503;
    res.status(statusCode).json(health);
  } catch (error) {
    next(error);
  }
});

router.get('/health/deep', protect, adminOnly, async (req, res, next) => {
  try {
    const health = await deepHealthCheck();
    res.json(health);
  } catch (error) {
    next(error);
  }
});

// ─── Backup Management ───────────────────────────────────────────────

router.post('/backup/create', protect, adminOnly, async (req, res, next) => {
  try {
    const result = await createBackup();
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/backup/list', protect, adminOnly, async (req, res, next) => {
  try {
    const result = await listBackups();
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post('/backup/restore', protect, adminOnly, async (req, res, next) => {
  try {
    const { backupName } = req.body;
    const result = await restoreBackup(backupName);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post('/backup/cleanup', protect, adminOnly, async (req, res, next) => {
  try {
    const { keepCount = 7 } = req.body;
    const result = await cleanupOldBackups(keepCount);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// ─── Database Indexing ──────────────────────────────────────────────

router.post('/indexes/create', protect, adminOnly, async (req, res, next) => {
  try {
    const result = await createIndexes();
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/indexes/list', protect, adminOnly, async (req, res, next) => {
  try {
    const result = await listIndexes();
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post('/indexes/rebuild', protect, adminOnly, async (req, res, next) => {
  try {
    const result = await rebuildIndexes();
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// ─── Analytics & Reporting ────────────────────────────────────────────

router.get('/analytics/bookings', protect, adminOnly, async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const result = await getBookingAnalytics(startDate, endDate);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/analytics/popular-movies', protect, adminOnly, async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;
    const result = await getPopularMovies(parseInt(limit));
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/analytics/cinema/:cinemaId', protect, adminOnly, async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const result = await getCinemaAnalytics(req.params.cinemaId, startDate, endDate);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/analytics/occupancy/:showtimeId', protect, adminOnly, async (req, res, next) => {
  try {
    const result = await getSeatOccupancyRate(req.params.showtimeId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/analytics/revenue', protect, adminOnly, async (req, res, next) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query;
    const result = await getRevenueReport(startDate, endDate, groupBy);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// ─── Audit Logs ─────────────────────────────────────────────────────

router.get('/audit-logs', protect, adminOnly, async (req, res, next) => {
  try {
    const { action, limit = 50 } = req.query;
    const result = await getAuditLogsByAction(action, parseInt(limit));
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// ─── Security Management ────────────────────────────────────────────

router.post('/security/unlock-account', protect, adminOnly, async (req, res, next) => {
  try {
    const { userId } = req.body;
    const result = await unlockAccount(userId);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post('/security/unblock-ip', protect, adminOnly, async (req, res, next) => {
  try {
    const { ipAddress } = req.body;
    const result = await unblockIP(ipAddress);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// ─── Payment Management ────────────────────────────────────────────

router.get('/payments/pending-retries', protect, adminOnly, async (req, res, next) => {
  try {
    const { limit = 50 } = req.query;
    const retries = await getPendingRetries(parseInt(limit));
    res.json({ success: true, data: retries });
  } catch (error) {
    next(error);
  }
});

router.get('/payments/statistics', protect, adminOnly, async (req, res, next) => {
  try {
    const result = await getRetryStatistics();
    res.json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;