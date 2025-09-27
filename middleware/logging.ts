import type { NextFunction, Request, Response } from "express";

const loggingMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path} - IP: ${req.ip}`);

  if (["POST", "PUT", "PATCH"].includes(req.method)) {
    const logBody = { ...req.body };
    if (logBody.password) logBody.password = "[REDACTED]";
    console.log(`[${timestamp}] Request body:`, logBody);
  }

  next();
};

export default loggingMiddleware;
