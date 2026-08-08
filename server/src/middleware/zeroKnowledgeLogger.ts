import winston from 'winston';
import { Request, Response, NextFunction } from 'express';

// Configure Winston Zero-Knowledge Logger
export const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

// Middleware to log API access WITHOUT sensitive payload content
export const zeroKnowledgeLoggerMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const { method, originalUrl, ip } = req;

  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;

    // Log metadata ONLY — NO body, NO authorization tokens, NO plaintext messages or keys
    logger.info('API Access Event', {
      method,
      path: originalUrl,
      status: statusCode,
      durationMs: duration,
      clientIp: ip ? ip.replace(/^.*:/, '') : 'unknown'
    });
  });

  next();
};
