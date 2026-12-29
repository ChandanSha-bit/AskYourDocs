import { Request, Response, NextFunction } from 'express';
import { Logger } from '../utils/logger.js';

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  Logger.error('Unhandled Server Error:', err);

  // If a streaming response has already started, we cannot send a JSON error.
  // Just terminate the stream cleanly.
  if (res.headersSent) {
    if (!res.writableEnded) res.end();
    return;
  }

  let statusCode: number = err.statusCode || err.status || 500;
  let message: string = err.message || 'Internal Server Error';

  if (err.name === 'MulterError') {
    statusCode = 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'File too large. Maximum allowed size is 25MB per file.'
        : err.code === 'LIMIT_FILE_COUNT'
        ? 'Too many files. Maximum 10 files per upload.'
        : `Upload error: ${err.message}`;
  }

  res.status(statusCode).json({
    error: {
      message,
      status: statusCode,
      timestamp: new Date().toISOString(),
    },
  });
}
