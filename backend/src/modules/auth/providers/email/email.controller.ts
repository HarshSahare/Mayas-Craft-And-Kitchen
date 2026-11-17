import { Request, Response } from "express";
import { AuthEmailService } from "./email.service";
import { successResponse } from "../../../../utils/apiResponse";
import {
  emailLinkRequestDataDto,
  emailLoginRequestDataDto,
  emailSignUpRequestDataDto,
  emailVerifyLinkRequestDataDto,
  emailVerifyRequestDataDto,
} from "shared/modules/auth";
import { setRefreshCookie } from "..";
import { ApiError } from "../../../../utils/apiError";

export class EmailController {
  constructor(private service: AuthEmailService) {}

  private requireAuth = (req: Request) => {
    if (!req.auth) {
      throw new ApiError("UNAUTHORIZED", "Authentication required", 401);
    }
    return req.auth;
  };

  signup = async (req: Request, res: Response) => {
    const parameter = emailSignUpRequestDataDto.parse(req.body);
    const result = await this.service.signup(
      parameter.name,
      parameter.username,
      parameter.password,
    );
    res.send(
      successResponse(
        result.delivered ? "EMAIL SENT" : "Error while sending email",
        result,
      ),
    );
  };

  verifySignup = async (req: Request, res: Response) => {
    const parameter = emailVerifyRequestDataDto.parse(req.body);
    await this.service.verifySignup(parameter.username, parameter.otp);
    res.send(successResponse("Verified Successfully", null));
  };

  login = async (req: Request, res: Response) => {
    const parameter = emailLoginRequestDataDto.parse(req.body);
    const result = await this.service.login(
      parameter.username,
      parameter.password,
      {
        ip: req.ip ?? null,
        userAgent: req.get("user-agent") ?? null,
      },
    );
    setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);
    res.send(
      successResponse("Verified Successfully", {
        accessToken: result.accessToken,
        userId: result.userId,
        role: result.role,
      }),
    );
  };

  link = async (req: Request, res: Response) => {
    const auth = this.requireAuth(req);
    const parameter = emailLinkRequestDataDto.parse(req.body);
    await this.service.link(parameter.username, auth.userId);
    res.send(successResponse("Verification email requested", null));
  };

  verifyLink = async (req: Request, res: Response) => {
    const auth = this.requireAuth(req);
    const parameter = emailVerifyLinkRequestDataDto.parse(req.body);
    await this.service.verifyLink(
      parameter.username,
      parameter.otp,
      auth.userId,
    );

    res.send(successResponse("Email linked successfully", null));
  };

  unlink = async (req: Request, res: Response) => {
    const auth = this.requireAuth(req);
    await this.service.unlink(auth.userId, auth.sessionId);
    res.send(successResponse("Email unlinked successfully", null));
  };
}
