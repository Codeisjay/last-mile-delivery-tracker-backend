const fs = require('fs');
const path = require('path');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Simple file-based logger
const logger = {
  info: (message, data = {}) => {
    const timestamp = new Date().toISOString();
    const log = JSON.stringify({ timestamp, level: 'INFO', message, ...data });
    console.log(log);
    fs.appendFileSync(path.join(logsDir, 'combined.log'), log + '\n');
  },

  error: (message, data = {}) => {
    const timestamp = new Date().toISOString();
    const log = JSON.stringify({ timestamp, level: 'ERROR', message, ...data });
    console.error(log);
    fs.appendFileSync(path.join(logsDir, 'error.log'), log + '\n');
  },

  warn: (message, data = {}) => {
    const timestamp = new Date().toISOString();
    const log = JSON.stringify({ timestamp, level: 'WARN', message, ...data });
    console.warn(log);
    fs.appendFileSync(path.join(logsDir, 'combined.log'), log + '\n');
  }
};

module.exports = logger;
