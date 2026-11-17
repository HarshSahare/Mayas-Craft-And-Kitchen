"use client";
import React, { useState } from "react";
import { UserRoundedIcon } from "@solar-icons/react/outline/user-rounded";
import { EyeClosedIcon } from "@solar-icons/react/outline/eye-closed";
import { ArrowRightIcon } from "@solar-icons/react/outline/arrow-right";
import { EyeIcon } from "@solar-icons/react/outline/eye";
import { LockIcon } from "@solar-icons/react/outline/lock";
import {
  emailLoginRequestDataDto,
  mobileLoginRequestDataDto,
  SessionRefreshResponseType,
} from "shared/modules/auth";
import Link from "next/link";
import { api } from "@/app/lib/api/client";
import { AuthRoutes } from "@/app/lib/api/routes/auth";
import { api_error, ApiErrorResponse, ApiResponse } from "shared";
import { useAuth } from "@/app/provider/contexts/authContext";
import { AxiosError } from "axios";
import { useSearchParams } from "next/navigation";
import CredentialsLayout from "../CredentialLayout";

function LoginPage() {
  const authContext = useAuth();
  const searchParams = useSearchParams();
  const parameterError = searchParams.get("error");
  const [data, setData] = useState<{
    username: string;
    password: string;
  }>({ username: "", password: "" });
  const [error, setError] = useState<{
    username: string | null;
    password: string | null;
    apiError: string | null;
    googleError: string | null;
  }>({
    username: null,
    password: null,
    apiError: null,
    googleError: parameterError,
  });
  const [inputMode, setInputMode] = useState<"email" | "tel">("email");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<{
    googleLoading: boolean;
    loginLoading: boolean;
  }>({
    googleLoading: false,
    loginLoading: false,
  });

  const validateUsername = (username: string) => {
    const dummyPassword = "dummy12345";
    const emailParse = emailLoginRequestDataDto.safeParse({
      username: username,
      password: dummyPassword,
    });
    const mobileParse = mobileLoginRequestDataDto.safeParse({
      password: dummyPassword,
      mobile: username,
    });
    if (!emailParse.success && !mobileParse.success) {
      setError((prev) => ({
        ...prev,
        username: "Invalid Email or Mobile No.",
      }));
      if (emailParse.success || mobileParse.success)
        setInputMode(emailParse.success ? "email" : "tel");

      return false;
    } else {
      setError((prev) => ({ ...prev, username: null }));
      return true;
    }
  };

  const validatePassword = (password: string) => {
    if (password === null || password.length < 8) {
      setError((prev) => ({
        ...prev,
        password: "Password should be at least 8 characters",
      }));
      return false;
    } else {
      setError((prev) => ({ ...prev, password: null }));
      return true;
    }
  };

  const validateAndLoginUsingPassword = async (e: React.SubmitEvent) => {
    e.preventDefault();
    const isValidUsername = validateUsername(data.username);
    const isValidPassword = validatePassword(data.password);

    if (!isValidPassword || !isValidUsername) {
      return;
    }
    setLoading((prev) => ({ ...prev, loginLoading: true }));

    try {
      const url =
        inputMode === "email"
          ? AuthRoutes.login.email
          : AuthRoutes.login.mobile;
      const req = await api.post<
        ApiResponse<SessionRefreshResponseType, api_error>
      >(url, {
        username: data.username,
        mobile: data.username,
        password: data.password,
      });
      const res = req.data;

      if (res.success) {
        const data = res.data;
        authContext.login(data.accessToken, data.userId, data.role);
      }
      setError((prev) => ({ ...prev, apiError: null }));
    } catch (e) {
      if (e instanceof AxiosError && e.response) {
        const data = e.response.data as ApiErrorResponse<api_error>;

        if (data.success === false) {
          if (
            data.error.code === "VALIDATION_ERROR" &&
            "details" in data.error
          ) {
            const errorMessages = data.error.details;
            errorMessages.map((msg) => {
              if (msg.field === "username" || msg.field === "mobile") {
                setError((prev) => ({ ...prev, username: msg.message }));
              } else {
                setError((prev) => ({ ...prev, password: msg.message }));
              }
            });
            console.log(errorMessages);
          }
          setError((prev) => ({ ...prev, apiError: data.message }));
        }
        return;
      }
      setError((prev) => ({ ...prev, apiError: "Error while Login" }));
    } finally {
      setLoading({ googleLoading: false, loginLoading: false });
    }
  };

  const usernameChangeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const username = e.target.value;
    setData((prev) => ({
      ...prev,
      username: username,
    }));

    if (
      username.length !== 0 &&
      (!Number.isNaN(Number(username[0])) || username[0] === "+")
    ) {
      setInputMode("tel");
    } else {
      if (username.length !== 0) {
        setInputMode("email");
      }
    }

    if (error.username) {
      validateUsername(username);
    }
  };

  return (
    <CredentialsLayout
      bannerLink="/demo.png"
      dmTitle="Welcome "
      dancingTitle="Back !"
      subtitle="Log in to continue"
      googleError={error.googleError}
      googleBtnDisabled={loading.googleLoading || loading.loginLoading}
      googleLoading={loading.googleLoading}
      setGoogleLoading={(val: boolean) => {
        setLoading((prev) => ({ ...prev, googleLoading: val }));
      }}
      footer={footer}
    >
      <form
        className="flex flex-col xs:w-[80%] w-[95%] mx-auto"
        onSubmit={validateAndLoginUsingPassword}
      >
        <div className=" flex flex-col gap-3 font-dm text-[14px]">
          <div className="w-full  flex flex-col gap-0.5">
            <div
              className={`flex  rounded-4xl border ${error.username !== null ? "border-red-500" : "border-[#E9D6CA]"} py-2.5 px-4 gap-2`}
            >
              <UserRoundedIcon
                size={20}
                color={error.username !== null ? "red" : "#542615"}
              />
              <input
                className="outline-none transform-none w-full"
                autoComplete="username"
                type="text"
                value={data.username}
                onChange={usernameChangeHandler}
                onBlur={() => validateUsername(data.username)}
                inputMode={inputMode}
                name="username"
                id="username"
                placeholder="Email Address / Mobile No."
              />
            </div>
            {error.username && (
              <p className="font-semibold text-red-500 px-4 text-[12px]">
                {error.username}
              </p>
            )}
          </div>

          <div className="w-full mx-auto gap-0.5">
            <div
              className={`flex rounded-4xl border ${error.password !== null ? "border-red-500" : "border-[#E9D6CA]"} py-2.5 px-4 gap-2`}
            >
              <LockIcon
                size={20}
                color={error.password !== null ? "red" : "#542615"}
              />
              <input
                className="outline-none transform-none w-full"
                autoComplete="current-password"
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
                  color={error.password !== null ? "red" : "#542615"}
                />
              ) : (
                <EyeClosedIcon
                  size={20}
                  className="flex justify-center cursor-pointer"
                  onClick={() => setShowPassword(true)}
                  color={error.password !== null ? "red" : "#542615"}
                />
              )}
            </div>
            {error.password && (
              <p className="font-semibold text-red-500 px-4 text-[12px]">
                {error.password}
              </p>
            )}
          </div>
        </div>

        <div className="text-red-500 xs:w-[80%] w-full my-2 font-bold text-[14px] mx-4 font-dm">
          {error.apiError}
        </div>

        <div className="flex my-3">
          <Link
            href={"/forgot-password"}
            className="text-[14px] text-[#542615] font-dm ml-auto"
          >
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={
            loading.googleLoading === true ||
            loading.loginLoading === true ||
            error.username !== null ||
            error.password !== null
          }
          className="w-full flex gap-3 justify-center items-center text-white font-bold text-[16px] transition-all bg-linear-to-tr from-[#4B2112] via-[#582819] to-[#492010] px-4 py-2.5 rounded-4xl opacity-90 enabled:hover:opacity-100 enabled:focus:opacity-100 enabled:active:opacity-100 enabled:focus:border-[#421d0e] enabled:active:border-[#421d0e] border border-white cursor-pointer disabled:opacity-80 disabled:cursor-not-allowed "
        >
          <span>Log In</span>{" "}
          {loading.loginLoading ? (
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
      </form>
    </CredentialsLayout>
  );
}
export default LoginPage;

const footer = (redirectUrl: string | null) => (
  <div className="font-dm flex flex-row text-[12px] gap-2 justify-center my-4 text-[#795343]">
    <span>Don’t have an account?</span>
    <Link
      href={redirectUrl ? `/signup/?redirect=${redirectUrl}` : `/signup`}
      className="text-[#795343] underline underline-offset-3 font-bold"
    >
      Sign Up
    </Link>
  </div>
);
