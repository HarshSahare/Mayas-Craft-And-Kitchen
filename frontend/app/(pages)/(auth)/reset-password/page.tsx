"use client";

import { redirect, useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useState } from "react";
import CredentialsLayout from "../CredentialLayout";
import {
  ArrowRightIcon,
  EyeClosedIcon,
  EyeIcon,
} from "@solar-icons/react/outline";
import { passwordSchema } from "shared/modules/auth";
import Link from "next/link";
import { AuthRoutes } from "@/app/lib/api/routes/auth";
import { api } from "@/app/lib/api/client";
import { ApiErrorResponse, ApiResponse } from "shared";
import { useNotificationToast } from "@/app/provider/contexts/NotificationToast";
import { AxiosError } from "axios";

function ResetPasswordPage() {
  const { addNotificationMessage } = useNotificationToast();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  if (!token) redirect("/forgot-password");

  const [data, setData] = useState<{
    password: string;
    confirmPassword: string;
  }>({ password: "", confirmPassword: "" });
  const [error, setError] = useState<{
    password: string[] | null;
    confirmPassword: string | null;
  }>({
    password: null,
    confirmPassword: null,
  });
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  const validatePassword = (password: string) => {
    const parseData = passwordSchema.safeParse(password);
    if (!parseData.success) {
      const data = JSON.parse(parseData.error.message);
      if (Array.isArray(data) && data.every((i) => "message" in i)) {
        const errors = data.map((i) => i.message);
        setError((prev) => ({ ...prev, password: errors }));
      } else {
        setError((prev) => ({
          ...prev,
          password: ["Password should be strong"],
        }));
      }
      return false;
    }
    setError((prev) => ({ ...prev, password: null }));
    return true;
  };

  const validateConfirmPassword = (
    password: string,
    confirmPassword: string,
  ) => {
    if (password !== confirmPassword) {
      setError((prev) => ({
        ...prev,
        confirmPassword: "Password and confirm password does not match",
      }));
      return false;
    }
    setError((prev) => ({ ...prev, confirmPassword: null }));
    return true;
  };

  const resetPassword = async (e: any) => {
    e.preventDefault();
    const canProceed =
      validatePassword(data.password) &&
      validateConfirmPassword(data.password, data.confirmPassword);
    if (!canProceed) return;

    setLoading(true);

    try {
      const res = await api.post<ApiResponse<null, null>>(
        AuthRoutes.resetPasswordVerify,
        { token, newPassword: data.password },
      );
      const resData = res.data;
      if (resData.success) {
        addNotificationMessage(
          "SUCCESS",
          "Password",
          "Password reset successfully",
        );
        router.push("/login");
        return;
      }

      addNotificationMessage("ERROR", "Reset Verification", resData.message);
      return;
    } catch (e) {
      if (e instanceof AxiosError && e.response) {
        const errorData = e.response.data as ApiErrorResponse<null>;
        addNotificationMessage(
          "ERROR",
          "Reset Verification",
          errorData.message,
        );
        return;
      }
      addNotificationMessage(
        "ERROR",
        "Reset Verification",
        "Error while Verifying",
      );
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <CredentialsLayout
      bannerLink="/demo.png"
      dmTitle="Reset Your"
      dancingTitle="Password"
      subtitle="Create new password to login"
      showGoogleBtn={false}
      googleBtnDisabled={false}
      googleLoading={false}
      setGoogleLoading={() => {}}
      footer={() => <></>}
    >
      <form
        className="flex flex-col xs:w-[80%] w-[95%] mx-auto font-dm"
        onSubmit={resetPassword}
      >
        <div className=" flex flex-col gap-3 lg:gap-5 font-dm text-[14px]">
          <div className="w-full mx-auto gap-0.5">
            <div
              className={`flex  rounded-4xl border ${error.password !== null ? "border-red-600" : "border-[#E9D6CA]"} h-12.5  items-center pl-5 pr-4.5 lg:h-15.25  lg:pl-7.25 lg:pr-5.5 lg:gap-5.25 gap-4 `}
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 21 21"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6.06987 8.45461V5.91987C6.06987 4.79945 6.52664 3.72492 7.33968 2.93266C8.15272 2.1404 9.25544 1.69531 10.4053 1.69531C11.5551 1.69531 12.6578 2.1404 13.4708 2.93266C14.2839 3.72492 14.7406 4.79945 14.7406 5.91987V8.45461M6.06987 8.45461H4.33572C3.37797 8.45461 2.60156 9.21117 2.60156 10.1444V16.9037C2.60156 17.837 3.37797 18.5936 4.33572 18.5936H16.4748C17.4326 18.5936 18.209 17.837 18.209 16.9037V10.1444C18.209 9.21117 17.4326 8.45461 16.4748 8.45461H14.7406M6.06987 8.45461H14.7406M11.2723 13.5241C11.2723 13.9907 10.8841 14.369 10.4053 14.369C9.92639 14.369 9.53818 13.9907 9.53818 13.5241C9.53818 13.0575 9.92639 12.6792 10.4053 12.6792C10.8841 12.6792 11.2723 13.0575 11.2723 13.5241Z"
                  strokeWidth="1.60076"
                  strokeLinecap="round"
                  stroke={
                    error.password !== null
                      ? "oklch(57.7% 0.245 27.325)"
                      : "#542615"
                  }
                />
              </svg>
              <input
                className="outline-none transform-none w-full lg:text-[16px]"
                autoComplete="new-password"
                type={showPassword ? "text" : "password"}
                value={data.password}
                onChange={(e) => {
                  setData((prev) => ({
                    ...prev,
                    password: e.target.value,
                  }));
                  if (error.password) validatePassword(e.target.value);
                }}
                onBlur={() => validatePassword(data.password)}
                name="password"
                id="password"
                placeholder="Password"
              />
              {showPassword ? (
                <EyeIcon
                  size={20}
                  className="flex justify-center cursor-pointer"
                  onClick={() => setShowPassword(false)}
                  color={
                    error.password !== null
                      ? "oklch(57.7% 0.245 27.325)"
                      : "#542615"
                  }
                />
              ) : (
                <EyeClosedIcon
                  size={20}
                  className="flex justify-center cursor-pointer"
                  onClick={() => setShowPassword(true)}
                  color={
                    error.password !== null
                      ? "oklch(57.7% 0.245 27.325)"
                      : "#542615"
                  }
                />
              )}
            </div>
            {error.password && (
              <ul className="font-semibold text-red-600 px-4 text-[12px] list-disc">
                {error.password.map((er, idx) => (
                  <li key={idx}>{er}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="w-full mx-auto gap-0.5">
            <div
              className={`flex  rounded-4xl border ${error.confirmPassword !== null ? "border-red-600" : "border-[#E9D6CA]"} h-12.5  items-center pl-5 pr-4.5 lg:h-15.25  lg:pl-7.25 lg:pr-5.5 lg:gap-5.25 gap-4 `}
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 21 21"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6.06987 8.45461V5.91987C6.06987 4.79945 6.52664 3.72492 7.33968 2.93266C8.15272 2.1404 9.25544 1.69531 10.4053 1.69531C11.5551 1.69531 12.6578 2.1404 13.4708 2.93266C14.2839 3.72492 14.7406 4.79945 14.7406 5.91987V8.45461M6.06987 8.45461H4.33572C3.37797 8.45461 2.60156 9.21117 2.60156 10.1444V16.9037C2.60156 17.837 3.37797 18.5936 4.33572 18.5936H16.4748C17.4326 18.5936 18.209 17.837 18.209 16.9037V10.1444C18.209 9.21117 17.4326 8.45461 16.4748 8.45461H14.7406M6.06987 8.45461H14.7406M11.2723 13.5241C11.2723 13.9907 10.8841 14.369 10.4053 14.369C9.92639 14.369 9.53818 13.9907 9.53818 13.5241C9.53818 13.0575 9.92639 12.6792 10.4053 12.6792C10.8841 12.6792 11.2723 13.0575 11.2723 13.5241Z"
                  strokeWidth="1.60076"
                  strokeLinecap="round"
                  stroke={
                    error.confirmPassword !== null
                      ? "oklch(57.7% 0.245 27.325)"
                      : "#542615"
                  }
                />
              </svg>
              <input
                className="outline-none transform-none w-full lg:text-[16px]"
                autoComplete="new-password"
                type={showPassword ? "text" : "password"}
                value={data.confirmPassword}
                onChange={(e) => {
                  setData((prev) => ({
                    ...prev,
                    confirmPassword: e.target.value,
                  }));
                  if (error.confirmPassword)
                    validateConfirmPassword(data.password, e.target.value);
                }}
                onBlur={(e) =>
                  validateConfirmPassword(data.password, e.target.value)
                }
                name="confirm"
                id="confirm"
                placeholder="Confirm Password"
              />
              {showPassword ? (
                <EyeIcon
                  size={20}
                  className="flex justify-center cursor-pointer"
                  onClick={() => setShowPassword(false)}
                  color={
                    error.confirmPassword !== null
                      ? "oklch(57.7% 0.245 27.325)"
                      : "#542615"
                  }
                />
              ) : (
                <EyeClosedIcon
                  size={20}
                  className="flex justify-center cursor-pointer"
                  onClick={() => setShowPassword(true)}
                  color={
                    error.confirmPassword !== null
                      ? "oklch(57.7% 0.245 27.325)"
                      : "#542615"
                  }
                />
              )}
            </div>
            {error.confirmPassword && (
              <div className="font-semibold text-red-600 px-4 text-[12px] list-disc">
                {error.confirmPassword}
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={error.password !== null || error.confirmPassword !== null}
          className="w-full  flex gap-3 mt-4  lg:text-[16px]  justify-center items-center text-white font-bold text-[16px] transition-all bg-linear-to-tr from-[#4B2112] via-[#582819] to-[#492010] px-4 py-4 rounded-4xl opacity-90 enabled:hover:opacity-100 enabled:focus:opacity-100 enabled:active:opacity-100 enabled:focus:border-[#421d0e] enabled:active:border-[#421d0e] border border-white cursor-pointer disabled:opacity-80 disabled:cursor-not-allowed "
        >
          <span>Reset Password</span>{" "}
          {loading ? (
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
                stroke="#fff"
              />
              <path
                d="M2.81836 8.03255C4.354 4.48336 7.8872 2 12.0004 2C12.6864 2 13.3562 2.06906 14.0033 2.20061"
                strokeLinecap="round"
                stroke="#fff"
              />
            </svg>
          ) : (
            <ArrowRightIcon size={20} color="#fff" />
          )}
        </button>

        <div className="w-full flex items-center gap-1 my-2.5 lg:my-4">
          <div className=" flex-1 bg-linear-210 h-[1.5px] from-[#D8BFB0] to-[#d8bfb000]"></div>
          <div className="font-dm text-[12px]">OR</div>
          <div className=" flex-1 bg-linear-120 h-[1.5px] from-[#D8BFB0] to-[#d8bfb000]"></div>
        </div>

        <div className="text-[12px] lg:text-[14px] text-[#5B2B19] font-semibold text-center">
          Go Back to{" "}
          <Link className="underline" href={"/login"}>
            Login
          </Link>
        </div>
      </form>
    </CredentialsLayout>
  );
}

export default function page() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center h-screen w-screen">
          Loading...
        </div>
      }
    >
      <ResetPasswordPage />
    </Suspense>
  );
}
