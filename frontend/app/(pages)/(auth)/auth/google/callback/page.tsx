"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/app/lib/api/client";
import { AuthRoutes } from "@/app/lib/api/routes/auth";
import { tokenStore } from "@/app/lib/token-store";
import { api_error, ApiResponse } from "shared";
import { SessionRefreshResponseType } from "shared/modules/auth";
import { useAuth } from "@/app/provider/contexts/authContext";
import { useNotificationToast } from "@/app/provider/contexts/NotificationToast";

export default function GoogleCallback() {
  const { addNotificationMessage } = useNotificationToast();
  const authContext = useAuth();
  const router = useRouter();
  const processed = useRef(false);

  const addLockAndLoginUsingCodeAndVerifier = async (
    redirectUrl: string | null,
    code: string,
    verifier: string,
  ) => {
    await navigator.locks.request("login", { mode: "exclusive" }, async () => {
      const accessData = tokenStore.getAccessData();

      if (accessData !== null) {
        sessionStorage.removeItem("redirect_url_after_login");
        router.replace(redirectUrl || "/");
        return;
      }

      try {
        const request = await api.post<
          ApiResponse<SessionRefreshResponseType, api_error>
        >(AuthRoutes.login.google, {
          code,
          codeVerifier: verifier,
        });

        const res = request.data;

        if (res.success) {
          authContext.login(
            res.data.accessToken,
            res.data.userId,
            res.data.role,
          );
          sessionStorage.removeItem("redirect_url_after_login");
          addNotificationMessage(
            "SUCCESS",
            "Google login",
            "Successfully Authenticated",
          );
          router.replace(redirectUrl || "/");
        }
      } catch (e) {
        router.replace("/login?error=Google Auth Failed");
      }
    });
  };

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");
    const redirectUrl = sessionStorage.getItem("redirect_url_after_login");

    const expectedState = sessionStorage.getItem("oauth_state");
    const verifier = sessionStorage.getItem("oauth_verifier");

    if (!code || state !== expectedState || !verifier) {
      router.replace("/login?error=Google Auth Failed");
      return;
    }

    sessionStorage.removeItem("oauth_verifier");
    sessionStorage.removeItem("oauth_state");

    addLockAndLoginUsingCodeAndVerifier(redirectUrl || null, code, verifier);
  }, [router]);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        strokeWidth="1.5"
        width={32}
        className="solar solar-loader-broken animate-spin"
      >
        <path
          d="M2 12C2 17.5229 6.47715 22 12 22C17.5228 22 22 17.5229 22 12C22 11.3187 21.9319 10.6533 21.802 10.0102"
          strokeLinecap="round"
          stroke="#000"
        />
        <path
          d="M2.81836 8.03255C4.354 4.48336 7.8872 2 12.0004 2C12.6864 2 13.3562 2.06906 14.0033 2.20061"
          strokeLinecap="round"
          stroke="#000"
        />
      </svg>
    </div>
  );
}
