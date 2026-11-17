import { Request, Response } from "express";
import { ApiError } from "../../../../utils/apiError";
import { successResponse } from "../../../../utils/apiResponse";
import { setRefreshCookie } from "..";
import { AuthGoogleService } from "./google.service";
import { googleCodeRequestDataDto } from "shared/modules/auth";

export class GoogleController {
  constructor(private service: AuthGoogleService) {}

  private requireAuth(req: Request) {
    if (!req.auth)
      throw new ApiError("UNAUTHORIZED", "Authentication required", 401);
    return req.auth;
  }

  login = async (req: Request, res: Response) => {
    const parameter = googleCodeRequestDataDto.parse(req.body);
    const result = await this.service.login(parameter, {
      ip: req.ip ?? null,
      userAgent: req.get("user-agent") ?? null,
    });

    setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);

    res.send(
      successResponse("Logged in successfully", {
        accessToken: result.accessToken,
        userId: result.userId,
        role: result.role,
      }),
    );
  };

  link = async (req: Request, res: Response) => {
    const auth = this.requireAuth(req);
    const parameter = googleCodeRequestDataDto.parse(req.body);
    await this.service.link(auth.userId, parameter);
    res.send(successResponse("Google account linked successfully", null));
  };

  unlink = async (req: Request, res: Response) => {
    const auth = this.requireAuth(req);
    await this.service.unlink(auth.userId, auth.sessionId);
    res.send(successResponse("Google account unlinked successfully", null));
  };

  reauth = async (req: Request, res: Response) => {
    const auth = this.requireAuth(req);
    const parameter = googleCodeRequestDataDto.parse(req.body);
    await this.service.reauth(auth.userId, auth.sessionId, parameter);
    res.send(successResponse("Re-authenticated successfully", null));
  };
}
