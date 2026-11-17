import { GoogleLogin } from "@/app/lib/googleLogin";
import Image from "next/image";
import React, { Dispatch, SetStateAction } from "react";

function GoogleLoginButton({
  error,
  disabled,
  loading,
  setGoogleLoading,
  redirectUrl,
}: {
  error: string | null;
  disabled: boolean;
  loading: boolean;
  setGoogleLoading: (val: boolean) => void;
  redirectUrl: string | null;
}) {
  const loginUsingGoogle = async () => {
    setGoogleLoading(true);

    try {
      const verifier = GoogleLogin.generateVerifier();
      const challenge = await GoogleLogin.generateChallenge(verifier);
      const state = GoogleLogin.b64url(
        crypto.getRandomValues(new Uint8Array(16)),
      );

      sessionStorage.setItem("oauth_verifier", verifier);
      sessionStorage.setItem("oauth_state", state);
      if (redirectUrl)
        sessionStorage.setItem("redirect_url_after_login", redirectUrl);

      const googleRedirectUrl = `${window.location.origin}/auth/google/callback`;
      window.location.href = GoogleLogin.getUrl(
        challenge,
        state,
        googleRedirectUrl,
      ).toString();
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="xs:w-[80%] w-[95%] mx-auto">
      <div
        className={` flex flex-row rounded-4xl border ${error ? "border-red-500" : "border-[#E9D6CA]"}  py-2.5 px-4 gap-2 font-dm text-[12px] justify-center ${disabled ? "opacity-80 cursor-not-allowed" : "cursor-pointer"}`}
        onClick={loginUsingGoogle}
      >
        <Image
          src="https://fonts.gstatic.com/s/i/productlogos/googleg/v6/24px.svg"
          width={20}
          height={20}
          loading="eager"
          alt="Google"
        />
        <div>Continue with Google</div>
        {loading && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            strokeWidth="1.5"
            width={20}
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
        )}
      </div>
      <div className="text-red-500 my-2 font-bold text-[14px] mx-4 font-dm text-center">
        {error}
      </div>
    </div>
  );
}

export default GoogleLoginButton;
