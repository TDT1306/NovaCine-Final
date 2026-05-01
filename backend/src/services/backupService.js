// ─── Database Backup & Restore Service ───
const { spawn } = require('child_process');
const fs = require('fs').promises;
const path = require('path');
const moment = require('moment');

const BACKUP_DIR = process.env.BACKUP_DIR || './backups';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/novacine';

/**
 * Create database backup
 */
const createBackup = async () => {
  try {
    // Ensure backup directory exists
    await fs.mkdir(BACKUP_DIR, { recursive: true });

    const timestamp = moment().format('YYYY-MM-DD_HH-mm-ss');
    const backupName = `novacine_${timestamp}`;
    const backupPath = path.join(BACKUP_DIR, backupName);

    return new Promise((resolve, reject) => {
      // Use mongodump to create backup
      const mongodump = spawn('mongodump', [
        '--uri', MONGODB_URI,
        '--out', backupPath,
        '--gzip',
      ]);

      let errorOutput = '';

      mongodump.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      mongodump.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`Backup failed: ${errorOutput}`));
        } else {
          resolve({
            success: true,
            backupName,
            backupPath,
            timestamp,
            message: `Backup created: ${backupName}`,
          });
        }
      });

      mongodump.on('error', (error) => {
        reject(new Error(`Failed to execute mongodump: ${error.message}`));
      });
    });
  } catch (error) {
    throw new Error(`Backup creation failed: ${error.message}`);
  }
};

/**
 * List all backups
 */
const listBackups = async () => {
  try {
    const files = await fs.readdir(BACKUP_DIR);
    const backups = await Promise.all(
      files.map(async (file) => {
        const filePath = path.join(BACKUP_DIR, file);
        const stats = await fs.stat(filePath);
        return {
          name: file,
          path: filePath,
          size: (stats.size / 1024 / 1024).toFixed(2) + ' MB',
          created: stats.birthtime,
          modified: stats.mtime,
        };
      })
    );

    return {
      success: true,
      backups: backups.sort((a, b) => b.modified - a.modified),
      count: backups.length,
    };
  } catch (error) {
    throw new Error(`Failed to list backups: ${error.message}`);
  }
};

/**
 * Restore database from backup
 */
const restoreBackup = async (backupName) => {
  try {
    const backupPath = path.join(BACKUP_DIR, backupName);

    // Verify backup exists
    await fs.stat(backupPath);

    return new Promise((resolve, reject) => {
      const mongorestore = spawn('mongorestore', [
        '--uri', MONGODB_URI,
        '--gzip',
        backupPath,
      ]);

      let errorOutput = '';

      mongorestore.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      mongorestore.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`Restore failed: ${errorOutput}`));
        } else {
          resolve({
            success: true,
            message: `Database restored from ${backupName}`,
            timestamp: new Date(),
          });
        }
      });

      mongorestore.on('error', (error) => {
        reject(new Error(`Failed to execute mongorestore: ${error.message}`));
      });
    });
  } catch (error) {
    throw new Error(`Restore failed: ${error.message}`);
  }
};

/**
 * Delete old backups (keep only last N backups)
 */
const cleanupOldBackups = async (keepCount = 7) => {
  try {
    const { backups } = await listBackups();

    if (backups.length <= keepCount) {
      return {
        success: true,
        message: `No cleanup needed. Current backups: ${backups.length}`,
        deleted: [],
      };
    }

    const toDelete = backups.slice(keepCount);
    const deleted = [];

    for (const backup of toDelete) {
      await fs.rm(backup.path, { recursive: true, force: true });
      deleted.push(backup.name);
    }

    return {
      success: true,
      message: `Cleaned up ${deleted.length} old backups`,
      deleted,
      remaining: keepCount,
    };
  } catch (error) {
    throw new Error(`Cleanup failed: ${error.message}`);
  }
};

module.exports = {
  createBackup,
  listBackups,
  restoreBackup,
  cleanupOldBackups,
};