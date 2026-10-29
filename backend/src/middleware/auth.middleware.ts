import type { NextFunction, Request, RequestHandler, Response } from "express";
import { verifyAccessToken } from "../utils/token.util";
import { ApiError, unauthorized } from "../utils/apiError";
import {
  identityRepository,
  sessionRepository,
} from "../modules/auth/auth.container";
import { env } from "../config/env";
import { UserRoles } from "../modules/auth/user/user.type";

declare global {
  namespace Express {
    interface Request {
      auth?: {
        userId: string;
        role: string;
        sessionId: string;
        authenticatedAt: Date;
      } | null;
    }
  }
}

export const optionalAuth: RequestHandler = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return next();
  const token = header.split(" ").splice(1).join("");
  const { userId, sessionId } = await verifyAccessToken(token);
  const session = await sessionRepository.findActiveSession(sessionId);
  if (!session || session.userId !== userId)
    throw unauthorized("SESSION_REVOKED", "Session Revoked");
  req.auth = {
    userId: session.userId,
    role: session.user.role?.name ?? UserRoles.USER,
    sessionId: session.id,
    authenticatedAt: session.authenticatedAt,
  };
  next();
};

export const requireAuth: RequestHandler = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer "))
    throw unauthorized("TOKEN_NOT_FOUND", "Please login first");
  const token = header.split(" ").splice(1).join("");
  const { userId, sessionId } = await verifyAccessToken(token);
  const session = await sessionRepository.findActiveSession(sessionId);
  if (!session || session.userId !== userId)
    throw unauthorized("SESSION_REVOKED", "Session Revoked");
  req.auth = {
    userId: session.userId,
    role: session.user.role?.name ?? UserRoles.USER,
    sessionId: session.id,
    authenticatedAt: session.authenticatedAt,
  };
  next();
};

export const requireRole = (...allowedRoles: string[]): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      throw new ApiError("UNAUTHORIZED", "Authentication required", 401);
    }

    if (!allowedRoles.includes(req.auth.role)) {
      throw new ApiError("FORBIDDEN", "Insufficient permissions", 403);
    }

    next();
  };
};

export const requireRecentAuth =
  (ms: number = env.RECENT_AUTH_MS) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth || Date.now() - req.auth.authenticatedAt.getTime() > ms) {
      return next(new ApiError("REAUTH_REQUIRED", "Please login again", 403));
    }
    next();
  };

// CSRF defense for cookie-based endpoints (refresh/logout)
export const requireAllowedOrigin = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const origin = req.get("origin");
  if (!origin || !env.ALLOWED_ORIGINS.split(",").includes(origin))
    return next(new ApiError("BAD_ORIGIN", "Origin not allowed", 403));
  next();
};

// Checkout: a linked phone alone isn't enough; enforce a VERIFIED one server-side
export const requireVerifiedMobile = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    if (
      !req.auth ||
      !(await identityRepository.hasVerifiedIdentity(req.auth.userId, "MOBILE"))
    ) {
      throw new ApiError(
        "VERIFIED_MOBILE_REQUIRED",
        "Link a mobile number to this account",
        403,
      );
    }
    next();
  } catch (e) {
    next(e);
  }
};
