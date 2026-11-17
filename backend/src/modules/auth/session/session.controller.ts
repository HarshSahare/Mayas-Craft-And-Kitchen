import type { Request, Response } from "express";
import {
  SessionIdParamDto,
  SessionReauthRequestDataDto,
  SessionRefreshResponseDto,
} from "shared/modules/auth";
import { ApiError } from "../../../utils/apiError";
import { successResponse } from "../../../utils/apiResponse";
import { clearRefreshCookie, setRefreshCookie } from "../providers";
import { SessionService } from "./session.service";
import { env } from "../../../config/env";

export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  private requireAuth = (req: Request) => {
    if (!req.auth) {
      throw new ApiError("UNAUTHORIZED", "Authentication required", 401);
    }
    return req.auth;
  };

  getAccessToken = async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.[env.refresh_token_cookie_key];
    const result = await this.sessionService.getAccessToken(refreshToken);
    const data = SessionRefreshResponseDto.parse({
      userId: result.userId,
      accessToken: result.accessToken,
      role: result.role,
    });
    res.status(200).json(successResponse("Login successful", data));
  };

  refresh = async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.[env.refresh_token_cookie_key];

    const result = await this.sessionService.refresh(refreshToken);

    setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);

    const data = SessionRefreshResponseDto.parse({
      userId: result.userId,
      accessToken: result.accessToken,
      role: result.role,
    });

    return res.json(successResponse("Session refreshed successfully", data));
  };

  logout = async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.[env.refresh_token_cookie_key];

    await this.sessionService.logout(refreshToken);
    clearRefreshCookie(res);

    return res.json(successResponse("Logged out successfully", null));
  };

  listSessions = async (req: Request, res: Response) => {
    if (!req.auth) {
      throw new ApiError("NO_LOGIN_DETECTED", "Authentication required", 401);
    }

    const sessions = await this.sessionService.listActiveSessions(
      req.auth.userId,
    );

    return res.json(
      successResponse("Sessions retrieved successfully", {
        sessions: sessions,
      }),
    );
  };

  revokeSession = async (req: Request, res: Response) => {
    if (!req.auth) {
      throw new ApiError("NO_LOGIN_DETECTED", "Authentication required", 401);
    }

    const { sessionId } = SessionIdParamDto.parse(req.params);

    await this.sessionService.revokeSessionsByUser(req.auth.userId, sessionId);

    return res.json(successResponse("Session revoked successfully", null));
  };

  logoutAll = async (req: Request, res: Response) => {
    if (!req.auth) {
      throw new ApiError("NO_LOGIN_DETECTED", "Authentication required", 401);
    }

    await this.sessionService.logoutAll(req.auth.userId);
    clearRefreshCookie(res);

    return res.json(
      successResponse("All sessions logged out successfully", null),
    );
  };

  reauthUsingPassword = async (req: Request, _res: Response) => {
    const auth = this.requireAuth(req);
    const parameter = SessionReauthRequestDataDto.parse(req.body);
    await this.sessionService.reauthWithPassword(
      auth.userId,
      auth.sessionId,
      parameter.password,
    );
  };
}
