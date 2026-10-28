// auth/utils/token.util.ts
import { SignJWT, jwtVerify, errors } from "jose";
import { randomUUID } from "node:crypto";
import { env } from "../config/env";
import { ApiError } from "./apiError";

// Keys by id, so rotation = add a new key, switch CURRENT_KID, keep the old key until old tokens expire
const KEYS: Record<string, Uint8Array> = {
  k1: new TextEncoder().encode(env.JWT_ACCESS_SECRET), // at least 32 random bytes
  // k2: new TextEncoder().encode(env.JWT_ACCESS_SECRET_NEXT),
};
const CURRENT_KID = "k1";
const ALG = "HS256";
const TYP = "at+jwt";

export const signAccessToken = (userId: string, sessionId: string) => {
  if (!(CURRENT_KID in KEYS)) {
    throw new ApiError("ERROR_WHILE_LOGGING_IN", "Error while logging in", 400);
  }

  return new SignJWT({ sid: sessionId })
    .setProtectedHeader({ alg: ALG, typ: TYP, kid: CURRENT_KID })
    .setIssuer(env.JWT_ISSUER)
    .setAudience(env.JWT_AUDIENCE)
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(env.ACCESS_TTL) // "10m"
    .setJti(randomUUID())
    .sign(KEYS[CURRENT_KID]);
};

export async function verifyAccessToken(token: string) {
  try {
    const { payload } = await jwtVerify(
      token,
      async (header) => {
        const key = header.kid ? KEYS[header.kid] : undefined;
        if (!key) throw new Error("unknown kid");
        return key;
      },
      {
        issuer: env.JWT_ISSUER,
        audience: env.JWT_AUDIENCE,
        algorithms: [ALG],
        typ: TYP,
        clockTolerance: 5,
        requiredClaims: ["sub", "sid", "exp", "iat"],
      },
    );
    return { userId: payload.sub as string, sessionId: payload.sid as string };
  } catch (e) {
    if (e instanceof errors.JWTExpired)
      throw new ApiError("ACCESS_TOKEN_EXPIRED", "Access token expired", 401);
    throw new ApiError("INVALID_ACCESS_TOKEN", "INVALID_ACCESS_TOKEN", 401);
  }
}
