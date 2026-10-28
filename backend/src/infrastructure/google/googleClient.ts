import { OAuth2Client } from "google-auth-library";
import { env } from "../../config/env";
import { ApiError } from "../../utils/apiError";
import { GoogleCodeInput } from "shared/modules/auth";

export type GoogleProfile = {
  sub: string; // stable Google user id: this is what we store as providerIdentityId
  email: string | null;
  emailVerified: boolean;
  name: string | null;
  picture: string | null;
};

export class GoogleOAuth {
  private readonly client = new OAuth2Client(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
  );

  // Exchanges the code (+ PKCE verifier) with Google, then verifies the ID token's
  // signature, audience and expiry. Never trust anything the client sends besides the code.
  async verifyCode(input: GoogleCodeInput): Promise<GoogleProfile> {
    try {
      const { tokens } = await this.client.getToken({
        code: input.code,
        codeVerifier: input.codeVerifier,
        redirect_uri: env.GOOGLE_REDIRECT_URI,
      });
      if (!tokens.id_token) throw new Error("No id_token returned");

      const ticket = await this.client.verifyIdToken({
        idToken: tokens.id_token,
        audience: env.GOOGLE_CLIENT_ID,
      });
      const p = ticket.getPayload();
      if (!p?.sub) throw new Error("No subject in id_token");

      return {
        sub: p.sub,
        email: p.email ?? null,
        emailVerified: p.email_verified === true,
        name: p.name ?? null,
        picture: p.picture ?? null,
      };
    } catch (e) {
      console.error("Google code verification failed", e);
      throw new ApiError(
        "GOOGLE_AUTH_FAILED",
        "Google sign-in failed, please try again",
        401,
      );
    }
  }
}
