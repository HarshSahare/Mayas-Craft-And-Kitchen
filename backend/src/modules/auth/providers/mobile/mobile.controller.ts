import { Request, Response } from "express";
import { successResponse } from "../../../../utils/apiResponse";
import {
  mobileLinkRequestDataDto,
  mobileLoginRequestDataDto,
  mobileSignUpRequestDataDto,
  mobileVerifyLinkRequestDataDto,
  mobileVerifyRequestDataDto,
} from "shared/modules/auth";
import { setRefreshCookie } from "..";
import { AuthMobileService } from "./mobile.service";
import { ApiError } from "../../../../utils/apiError";

export class AuthMobileController {
  constructor(private service: AuthMobileService) {}

  private requireAuth = (req: Request) => {
    if (!req.auth) {
      throw new ApiError("UNAUTHORIZED", "Authentication required", 401);
    }
    return req.auth;
  };

  signup = async (req: Request, res: Response) => {
    const parameter = mobileSignUpRequestDataDto.parse(req.body);
    const result = await this.service.signup(
      parameter.name,
      parameter.mobile as string,
      parameter.password,
    );
    res.send(
      successResponse(
        result.delivered
          ? "OTP SENT"
          : "Error while sending OTP to this number",
        result,
      ),
    );
  };

  verifySignup = async (req: Request, res: Response) => {
    const parameter = mobileVerifyRequestDataDto.parse(req.body);
    await this.service.verifySignup(parameter.mobile as string, parameter.otp);
    res.send(successResponse("Verified Successfully", null));
  };

  login = async (req: Request, res: Response) => {
    const parameter = mobileLoginRequestDataDto.parse(req.body);
    const result = await this.service.login(
      parameter.mobile as string,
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
    const parameter = mobileLinkRequestDataDto.parse(req.body);
    await this.service.link(parameter.mobile, auth.userId);
    res.send(successResponse("Verification SMS requested", null));
  };

  verifyLink = async (req: Request, res: Response) => {
    const auth = this.requireAuth(req);
    const parameter = mobileVerifyLinkRequestDataDto.parse(req.body);
    await this.service.verifyLink(parameter.mobile, parameter.otp, auth.userId);
    res.send(successResponse("Mobile linked successfully", null));
  };

  unlink = async (req: Request, res: Response) => {
    const auth = this.requireAuth(req);
    await this.service.unlink(auth.userId, auth.sessionId);
    res.send(successResponse("Mobile unlinked successfully", null));
  };
}
