import { Response } from "express";
import { env } from "../../../config/env";

const options = {
  httpOnly: true,
  secure: true,
  sameSite: "lax" as const, // use "none" (+ secure) only if web and API are on different sites
  path: "/api/auth/session", // only refresh/logout ever receive it
};

export const setRefreshCookie = (
  res: Response,
  refreshToken: string,
  expires: Date,
) => {
  res.cookie(env.refresh_token_cookie_key, refreshToken, {
    ...options,
    expires: expires,
  });
};

export const clearRefreshCookie = (res: Response) => {
  res.clearCookie(env.refresh_token_cookie_key, options);
};
