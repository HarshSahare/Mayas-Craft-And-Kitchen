"use client";

import React, { Suspense, useState } from "react";
import CredentialsLayout from "../CredentialLayout";
import { ArrowRightIcon } from "@solar-icons/react/outline";
import Link from "next/link";
import { useNotificationToast } from "@/app/provider/contexts/NotificationToast";
import {
  emailLoginRequestDataDto,
  mobileLoginRequestDataDto,
} from "shared/modules/auth";
import { ApiErrorResponse, ApiResponse } from "shared";
import { AuthRoutes } from "@/app/lib/api/routes/auth";
import { api } from "@/app/lib/api/client";
import { AxiosError } from "axios";

function ForgotPasswordPage() {
  const { addNotificationMessage } = useNotificationToast();
  const [data, setData] = useState<{
    username: string;
  }>({ username: "" });
  const [error, setError] = useState<{
    username: string | null;
  }>({
    username: null,
  });
  const [inputMode, setInputMode] = useState<"email" | "tel">("email");
  const [loading, setLoading] = useState<boolean>(false);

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

  const sendResetLink = async (e: any) => {
    e.preventDefault();
    const canProceed = validateUsername(data.username);
    if (!canProceed) return;

    setLoading(true);

    try {
      const res = await api.post<ApiResponse<null, null>>(
        AuthRoutes.resetPassword,
        {
          provider: inputMode === "email" ? "EMAIL" : "MOBILE",
          username: data.username,
        },
      );
      const resData = res.data;
      if (resData.success) {
        addNotificationMessage("SUCCESS", "Reset Link", resData.message);
        return;
      }

      addNotificationMessage("ERROR", "Reset Link", resData.message);
      return;
    } catch (e) {
      if (e instanceof AxiosError && e.response) {
        const errorData = e.response.data as ApiErrorResponse<null>;
        addNotificationMessage("ERROR", "Reset Link", errorData.message);
        return;
      }
      addNotificationMessage(
        "ERROR",
        "Reset Link",
        "Error while sending reset link. Try again later",
      );
      console.error(e);
    } finally {
      setLoading(false);
    }
  };
  return (
    <CredentialsLayout
      bannerLink="/demo.png"
      dmTitle="Enter Your"
      dancingTitle="Username"
      subtitle="Enter your username to get started."
      showGoogleBtn={false}
      googleBtnDisabled={false}
      googleLoading={false}
      setGoogleLoading={() => {}}
      footer={() => <></>}
    >
      <form
        className="flex flex-col xs:w-[80%] w-[95%] mx-auto font-dm"
        onSubmit={sendResetLink}
      >
        <div className=" flex flex-col gap-3 lg:gap-5 font-dm text-[14px]">
          <div className="w-full mx-auto gap-0.5">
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
              <ul className="font-semibold text-red-600 px-4 text-[12px] list-disc">
                {error.username}
              </ul>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={error.username !== null}
          className="w-full  flex gap-3 mt-4  lg:text-[16px]  justify-center items-center text-white font-bold text-[16px] transition-all bg-linear-to-tr from-[#4B2112] via-[#582819] to-[#492010] px-4 py-4 rounded-4xl opacity-90 enabled:hover:opacity-100 enabled:focus:opacity-100 enabled:active:opacity-100 enabled:focus:border-[#421d0e] enabled:active:border-[#421d0e] border border-white cursor-pointer disabled:opacity-80 disabled:cursor-not-allowed "
        >
          <span>Send Reset Link</span>{" "}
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
      <ForgotPasswordPage />
    </Suspense>
  );
}
