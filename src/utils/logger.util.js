const LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
};

/**
 * Reads the configured log level and falls back to info when the value is missing or unsupported.
 * @returns {'error'|'warn'|'info'|'debug'} Active log level.
 */
function getConfiguredLevel() {
  const configuredLevel = String(process.env.LOG_LEVEL || 'info').toLowerCase();
  return Object.prototype.hasOwnProperty.call(LEVELS, configuredLevel)
    ? configuredLevel
    : 'info';
}

/**
 * Checks whether a message should be written for the requested log level.
 * @param {'error'|'warn'|'info'|'debug'} level - Message severity.
 * @returns {boolean} True when the message should be logged.
 */
function shouldLog(level) {
  return LEVELS[level] <= LEVELS[getConfiguredLevel()];
}

/**
 * Converts log values into readable strings while preserving useful Error details.
 * @param {*} value - Value passed to a logger method.
 * @returns {string} Formatted value.
 */
function formatValue(value) {
  if (value instanceof Error) {
    return value.stack || value.message;
  }

  if (typeof value === 'object' && value !== null) {
    return JSON.stringify(value);
  }

  return String(value);
}

/**
 * Writes a formatted log message to the appropriate console method.
 * @param {'error'|'warn'|'info'|'debug'} level - Message severity.
 * @param {Array<*>} values - Values to include in the log message.
 * @returns {void}
 */
function write(level, values) {
  if (!shouldLog(level)) {
    return;
  }

  const timestamp = new Date().toISOString();
  const message = values.map(formatValue).join(' ');
  const output = `[${timestamp}] [${level.toUpperCase()}] ${message}`;

  if (level === 'error') {
    console.error(output);
    return;
  }

  if (level === 'warn') {
    console.warn(output);
    return;
  }

  console.info(output);
}

module.exports = {
  /**
   * Logs an error-level message.
   * @param {...*} values - Values to log.
   * @returns {void}
   */
  error: (...values) => write('error', values),

  /**
   * Logs a warning-level message.
   * @param {...*} values - Values to log.
   * @returns {void}
   */
  warn: (...values) => write('warn', values),

  /**
   * Logs an info-level message.
   * @param {...*} values - Values to log.
   * @returns {void}
   */
  info: (...values) => write('info', values),

  /**
   * Logs a debug-level message.
   * @param {...*} values - Values to log.
   * @returns {void}
   */
  debug: (...values) => write('debug', values)
};
