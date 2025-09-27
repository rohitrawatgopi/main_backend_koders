import type { NextFunction, Request, Response } from "express";
import User from "../models/user.js";
import { verifyToken } from "../utils/jwt.js";

export interface UserPayload {
  userId: string;
  role: string;
}

// Extend Express Request to include 'user'
declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
    }
  }
}

export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers["authorization"];

  const token = authHeader?.split(" ")[1];
  console.log("tkoedddn", token);

  if (!token) return res.status(401).json({ error: "Access token required" });

  try {
    const decoded = verifyToken(token) as UserPayload;

    const user = await User.findById(decoded.userId);
    if (!user)
      return res.status(401).json({ error: "User not found or deleted" });

    req.user = { userId: user._id.toString(), role: user.role };
    next();
  } catch (err) {
    console.log(err);

    res.status(403).json({ error: "Invalid or expired token" });
  }
};

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};
