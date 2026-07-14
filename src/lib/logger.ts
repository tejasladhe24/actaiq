import { createLogger, format, transports } from "winston"

export const logger = createLogger({
  level: "info",
  format: format.combine(
    format.errors({ stack: true }), // Captures stack traces first
    format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), // Adds timestamp
    format.json() // Serializes everything into structured JSON
  ),
  transports: [
    //
    // - Write all logs with importance level of `error` or higher to `error.log`
    //   (i.e., error, fatal, but not other levels)
    //
    new transports.File({ filename: "logs/error.log", level: "error" }),
    //
    // - Write all logs with importance level of `info` or higher to `combined.log`
    //   (i.e., fatal, error, warn, and info, but not trace)
    //
    new transports.File({ filename: "logs/combined.log" }),
  ],
})

//
// If we're not in production then log to the `console` with the format:
// `${info.level}: ${info.message} JSON.stringify({ ...rest }) `
//
if (process.env.NODE_ENV !== "production") {
  logger.add(
    new transports.Console({
      format: format.simple(),
    })
  )
}
