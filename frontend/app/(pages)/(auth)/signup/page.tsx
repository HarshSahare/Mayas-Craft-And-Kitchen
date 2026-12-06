"use client";
import React, { Suspense, useEffect, useState } from "react";
import { UserRoundedIcon } from "@solar-icons/react/outline/user-rounded";
import { EyeClosedIcon } from "@solar-icons/react/outline/eye-closed";
import { ArrowRightIcon } from "@solar-icons/react/outline/arrow-right";
import { EyeIcon } from "@solar-icons/react/outline/eye";
import {
  emailLoginRequestDataDto,
  mobileLoginRequestDataDto,
  passwordSchema,
} from "shared/modules/auth";
import Link from "next/link";
import { api } from "@/app/lib/api/client";
import { AuthRoutes } from "@/app/lib/api/routes/auth";
import { api_error, ApiErrorResponse, ApiResponse } from "shared";
import { AxiosError } from "axios";
import { useSearchParams } from "next/navigation";
import CredentialsLayout from "../CredentialLayout";
import { useRouter } from "next/navigation";
import { useNotificationToast } from "@/app/provider/contexts/NotificationToast";

function SignUpPage() {
  const toastContext = useNotificationToast();
  const searchParams = useSearchParams();
  const router = useRouter();
  const parameterError = searchParams.get("error");
  const redirectUrl = searchParams.get("redirect-url");
  const isEdit = searchParams.get("edit");
  const [data, setData] = useState<{
    name: string;
    username: string;
    password: string;
    confirmPassword: string;
  }>({ name: "", username: "", password: "", confirmPassword: "" });
  const [error, setError] = useState<{
    name: string | null;
    username: string | null;
    password: string[] | null;
    confirmPassword: string | null;
  }>({
    name: null,
    username: null,
    password: null,
    confirmPassword: null,
  });
  const [inputMode, setInputMode] = useState<"email" | "tel">("email");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<{
    googleLoading: boolean;
    signupLoading: boolean;
  }>({
    googleLoading: false,
    signupLoading: false,
  });

  const validateName = (name: string) => {
    if (name.length === 0) {
      setError((prev) => ({ ...prev, name: "Name is required" }));
      return false;
    } else {
      setError((prev) => ({ ...prev, name: null }));
      return true;
    }
  };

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

  const validateAndSignupUser = async (e: React.SubmitEvent) => {
    e.preventDefault();
    const isValidUsername = validateUsername(data.username);
    const isValidPassword = validatePassword(data.password);
    const isValidName = validateName(data.name);
    const isValidConfirmPassword = validateConfirmPassword(
      data.password,
      data.confirmPassword,
    );

    if (
      !isValidPassword ||
      !isValidUsername ||
      !isValidName ||
      !isValidConfirmPassword
    ) {
      return;
    }
    setLoading((prev) => ({ ...prev, signupLoading: true }));

    try {
      const payload = {
        name: data.name,
        username: data.username,
        mobile: data.username,
        password: data.password,
      };
      const url =
        inputMode === "email"
          ? AuthRoutes.signup.email
          : AuthRoutes.signup.mobile;
      const req = await api.post<ApiResponse<any, api_error>>(url, payload);
      const res = req.data;

      if (res.success) {
        sessionStorage.setItem("pending_signup", JSON.stringify(payload));
        toastContext.addNotificationMessage("SUCCESS", "Signup", "OTP Sent");
        const emailUrl = redirectUrl
          ? `/verify/email?redirect-url=${redirectUrl}`
          : "/verify/email";
        const mobileUrl = redirectUrl
          ? `/verify/mobile?redirect-url=${redirectUrl}`
          : "/verify/mobile";
        console.log(redirectUrl, emailUrl, mobileUrl);
        router.push(inputMode === "tel" ? mobileUrl : emailUrl);
      }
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
              } else if (msg.field === "password") {
                setError((prev) => ({ ...prev, password: ["Weak Password"] }));
              } else {
                setError((prev) => ({ ...prev, name: msg.message }));
              }
            });
          }
          toastContext.addNotificationMessage(
            "ERROR",
            "Signup Error",
            data.message,
          );
        }
        return;
      }
      toastContext.addNotificationMessage(
        "ERROR",
        "Signup Error",
        "Server not responding",
      );
    } finally {
      setLoading({ googleLoading: false, signupLoading: false });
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

  useEffect(() => {
    if (isEdit && Number(isEdit) == 1) {
      const stringPayload = sessionStorage.getItem("pending_signup") || null;
      if (!stringPayload) return;
      const payload: { name: string; username: string } =
        JSON.parse(stringPayload);

      setData((prev) => ({
        ...prev,
        name: payload.name,
        username: payload.username,
      }));
    }
    if (!isEdit) sessionStorage.removeItem("pending_signup");
  }, [isEdit]);

  useEffect(() => {
    if (parameterError)
      toastContext.addNotificationMessage(
        "ERROR",
        "Google Login Error",
        parameterError,
      );
  }, [parameterError]);

  return (
    <CredentialsLayout
      bannerLink="/images/loginBannerImage.png"
      dmTitle="Create Your "
      dancingTitle="Account"
      subtitle="Your sweet moments start here."
      showGoogleBtn={true}
      googleBtnDisabled={loading.googleLoading || loading.signupLoading}
      googleLoading={loading.googleLoading}
      setGoogleLoading={(val: boolean) => {
        setLoading((prev) => ({ ...prev, googleLoading: val }));
      }}
      footer={footer}
    >
      <form
        className="flex flex-col xs:w-[80%] w-[95%] mx-auto font-dm"
        onSubmit={validateAndSignupUser}
      >
        <div className=" flex flex-col gap-3 lg:gap-5 font-dm text-[14px]">
          <div className="w-full  flex flex-col gap-0.5">
            <div
              className={`flex  rounded-4xl border ${error.name !== null ? "border-red-600" : "border-[#E9D6CA]"} h-12.5  items-center pl-5 pr-4.5 lg:h-15.25  lg:pl-7.25 lg:pr-5.5 lg:gap-5.25 gap-4 `}
            >
              <UserRoundedIcon
                size={20}
                color={
                  error.name !== null ? "oklch(57.7% 0.245 27.325)" : "#542615"
                }
              />
              <input
                className="outline-none transform-none w-full lg:text-[16px]"
                autoComplete="name"
                type="text"
                value={data.name}
                onChange={(e) => {
                  setData((prev) => ({ ...prev, name: e.target.value }));
                  if (error.name) {
                    validateName(e.target.value);
                  }
                }}
                onBlur={() => validateName(data.name)}
                name="name"
                id="name"
                placeholder="Your Name"
              />
            </div>
            {error.name && (
              <p className="font-semibold text-red-600 px-4 text-[12px]">
                {error.name}
              </p>
            )}
          </div>

          <div className="w-full  flex flex-col gap-0.5">
            <div
              className={`flex  rounded-4xl border ${error.username !== null ? "border-red-600" : "border-[#E9D6CA]"} h-12.5  items-center pl-5 pr-4.5 lg:h-15.25  lg:pl-7.25 lg:pr-5.5 lg:gap-5.25 gap-4 `}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12.0001 1.25C10.7403 1.25 9.5321 1.75044 8.6413 2.64124C7.7505 3.53204 7.25006 4.74022 7.25006 6C7.25006 7.25978 7.7505 8.46796 8.6413 9.35876C9.5321 10.2496 10.7403 10.75 12.0001 10.75C13.2598 10.75 14.468 10.2496 15.3588 9.35876C16.2496 8.46796 16.7501 7.25978 16.7501 6C16.7501 4.74022 16.2496 3.53204 15.3588 2.64124C14.468 1.75044 13.2598 1.25 12.0001 1.25ZM8.75006 6C8.75006 5.13805 9.09247 4.3114 9.70196 3.7019C10.3115 3.09241 11.1381 2.75 12.0001 2.75C12.862 2.75 13.6887 3.09241 14.2982 3.7019C14.9076 4.3114 15.2501 5.13805 15.2501 6C15.2501 6.86195 14.9076 7.6886 14.2982 8.2981C13.6887 8.90759 12.862 9.25 12.0001 9.25C11.1381 9.25 10.3115 8.90759 9.70196 8.2981C9.09247 7.6886 8.75006 6.86195 8.75006 6ZM12.0001 12.25C9.68706 12.25 7.55506 12.776 5.97606 13.664C4.42006 14.54 3.25006 15.866 3.25006 17.5V17.602C3.24906 18.764 3.24806 20.222 4.52706 21.264C5.15606 21.776 6.03706 22.141 7.22706 22.381C8.41906 22.623 9.97406 22.75 12.0001 22.75C14.0261 22.75 15.5801 22.623 16.7741 22.381C17.9641 22.141 18.8441 21.776 19.4741 21.264C20.7531 20.222 20.7511 18.764 20.7501 17.602V17.5C20.7501 15.866 19.5801 14.54 18.0251 13.664C16.4451 12.776 14.3141 12.25 12.0001 12.25ZM4.75006 17.5C4.75006 16.649 5.37206 15.725 6.71106 14.972C8.02706 14.232 9.89506 13.75 12.0011 13.75C14.1051 13.75 15.9731 14.232 17.2891 14.972C18.6291 15.725 19.2501 16.649 19.2501 17.5C19.2501 18.808 19.2101 19.544 18.5261 20.1C18.1561 20.402 17.5361 20.697 16.4761 20.911C15.4191 21.125 13.9741 21.25 12.0001 21.25C10.0261 21.25 8.58006 21.125 7.52406 20.911C6.46406 20.697 5.84406 20.402 5.47406 20.101C4.79006 19.544 4.75006 18.808 4.75006 17.5Z"
                  fillRule="evenodd"
                  clipRule="evenodd"
                  fill={
                    error.username !== null
                      ? "oklch(57.7% 0.245 27.325)"
                      : "#542615"
                  }
                />
              </svg>
              <input
                className="outline-none transform-none w-full lg:text-[16px]"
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
              <p className="font-semibold text-red-600 px-4 text-[12px]">
                {error.username}
              </p>
            )}
          </div>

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
          disabled={
            loading.googleLoading === true ||
            loading.signupLoading === true ||
            error.username !== null ||
            error.password !== null ||
            error.name !== null ||
            error.confirmPassword !== null
          }
          className="w-full  flex gap-3 mt-4  lg:text-[16px]  justify-center items-center text-white font-bold text-[16px] transition-all bg-linear-to-tr from-[#4B2112] via-[#582819] to-[#492010] px-4 py-4 rounded-4xl opacity-90 enabled:hover:opacity-100 enabled:focus:opacity-100 enabled:active:opacity-100 enabled:focus:border-[#421d0e] enabled:active:border-[#421d0e] border border-white cursor-pointer disabled:opacity-80 disabled:cursor-not-allowed "
        >
          <span>Sign Up</span>{" "}
          {loading.signupLoading ? (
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

const footer = (redirectUrl: string | null) => (
  <div className="font-dm flex flex-row text-[12px] lg:text-[16px] gap-2 justify-center my-4 text-[#795343] ">
    <span>Already have an account ?</span>
    <Link
      href={
        redirectUrl !== null ? `/login/?redirect-url=${redirectUrl}` : `/login`
      }
      className="text-[#795343] underline underline-offset-3 font-bold"
    >
      Log in
    </Link>
  </div>
);

export default function page() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center h-screen w-screen">
          Loading...
        </div>
      }
    >
      <SignUpPage />
    </Suspense>
  );
}
