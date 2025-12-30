const winston = require('winston')

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'music-cms-backend' },
  transports: [
    // Write all logs to console
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    // Write errors to file
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error' 
    }),
    // Write all logs to file
    new winston.transports.File({ 
      filename: 'logs/combined.log' 
    })
  ]
})

// Create logs directory if missing
const fs = require('fs')
const path = require('path')
fs.mkdirSync(path.join(__dirname, '..', 'logs'), { recursive: true })

// Request logger for Morgan
const morganMiddleware = require('morgan')
const stream = {
  write: (message) => logger.http(message.trim())
}

module.exports = {
  logger,
  morganStream: stream
}
