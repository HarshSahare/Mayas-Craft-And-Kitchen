import type { Request, Response } from "express";
import { ApiError } from "../../../utils/apiError";
import { successResponse } from "../../../utils/apiResponse";
import { UserService } from "./user.service";
import {
  userChangePasswordRequestDataDto,
  userPasswordResetRequestDataDto,
  userPasswordResetTokenRequestDataDto,
  userSetPasswordRequestDataDto,
} from "shared/modules/auth";

export class UserController {
  constructor(private readonly userService: UserService) {}

  setPassword = async (req: Request, res: Response) => {
    if (!req.auth) {
      throw new ApiError("NO_LOGIN_DETECTED", "No login detected", 401);
    }

    const { password } = userSetPasswordRequestDataDto.parse(req.body);

    await this.userService.setUnsetPassword(
      req.auth.userId,
      req.auth.sessionId,
      password,
    );

    return res.json(successResponse("Successfully set password", null));
  };

  // Change an existing password.
  changePassword = async (req: Request, res: Response) => {
    if (!req.auth) {
      throw new ApiError("NO_LOGIN_DETECTED", "No login detected", 401);
    }

    const { currentPassword, newPassword } =
      userChangePasswordRequestDataDto.parse(req.body);

    await this.userService.changePassword(
      req.auth.userId,
      req.auth.sessionId,
      currentPassword,
      newPassword,
    );

    return res.json(successResponse("Password changed successfully", null));
  };

  // Request a password reset using a verified email or mobile identity.
  requestPasswordReset = async (req: Request, res: Response) => {
    const { provider, username } = userPasswordResetRequestDataDto.parse(
      req.body,
    );

    await this.userService.requestReset(provider, username);

    // Always return the same response to avoid account enumeration.
    return res.json(
      successResponse(
        "If an eligible account exists, password reset instructions will be sent.",
        null,
      ),
    );
  };

  // Complete a password reset using the token delivered to the user.
  resetPassword = async (req: Request, res: Response) => {
    const { token, newPassword } = userPasswordResetTokenRequestDataDto.parse(
      req.body,
    );

    await this.userService.resetPassword(token, newPassword);

    return res.json(successResponse("Password reset successfully", null));
  };
}
