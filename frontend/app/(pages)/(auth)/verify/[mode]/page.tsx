"use client";
import {
  redirect,
  useParams,
  useRouter,
  useSearchParams,
} from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import CredentialsLayout from "../../CredentialLayout";
import Link from "next/link";
import { ArrowRightIcon } from "@solar-icons/react/outline";
import { api } from "@/app/lib/api/client";
import { AuthRoutes } from "@/app/lib/api/routes/auth";
import { api_error, ApiErrorResponse, ApiResponse } from "shared";
import { AxiosError } from "axios";
import { useNotificationToast } from "@/app/provider/contexts/NotificationToast";

const getMaskedEmail = (email: string | undefined): string => {
  if (!email) {
    return "";
  }
  let [start, end] = email.split("@");
  start = start
    .split("")
    .map((l, i) => (i < 2 ? l : "*"))
    .join("");
  return start + "@" + end;
};
const getMaskedMobile = (mobile: string | undefined): string => {
  if (!mobile) return "";
  return mobile
    .split("")
    .map((d, i) => (i > 6 ? i : "*"))
    .join("");
};

function VerifyPage() {
  const toastContext = useNotificationToast();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect-url");
  const optLength = 6;
  const resendMaxTime = 2 * 60 * 1000;
  const router = useRouter();
  const { mode } = useParams<{ mode: string }>();
  const isValidMode = mode === "email" || mode === "mobile";
  if (!isValidMode) {
    redirect("/login");
  }

  const [payload, setPayload] = useState<{ name: string; username: string }>();
  const maskedUsername =
    mode === "email"
      ? getMaskedEmail(payload?.username)
      : getMaskedMobile(payload?.username);
  const [loading, setLoading] = useState<{ verify: boolean; resend: boolean }>({
    verify: false,
    resend: false,
  });
  const [OTP, setOTP] = useState<string[]>(Array(optLength).fill(""));
  const inputFields = useRef<(HTMLInputElement | null)[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const [resendTimer, setResendTimer] = useState<number>(resendMaxTime);
  const resendInterval = useRef<NodeJS.Timeout | null>(null);

  const onChangeHandler = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...OTP];
    next[index] = digit;
    setOTP(next);
    if (digit) {
      const el = inputFields.current[index + 1];
      el?.focus();
      requestAnimationFrame(() => el?.select());

      if (index === optLength - 1) verifyEmail(next.join(""));
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace") {
      if (OTP[index] === "" && index > 0) {
        inputFields.current[index - 1]?.focus();
        const next = [...OTP];
        next[index - 1] = "";
        setOTP(next);
      }
    }
    if (e.key === "ArrowLeft" && index > 0) {
      const el = inputFields.current[index - 1];
      el?.focus();
      requestAnimationFrame(() => el?.select());
    }
    if (e.key === "ArrowRight" && index < optLength - 1) {
      const el = inputFields.current[index + 1];
      el?.focus();
      requestAnimationFrame(() => el?.select());
    }
  };

  const onClickHandler = (index: number) => {
    const el = inputFields.current[index];
    el?.focus();
    requestAnimationFrame(() => el?.select());
  };

  const verifyEmail = async (otp: string, e?: React.SubmitEvent) => {
    e?.preventDefault();
    setLoading((prev) => ({ ...prev, verify: true }));

    try {
      const url =
        mode === "email"
          ? AuthRoutes.signUpVerify.email
          : AuthRoutes.signUpVerify.mobile;
      const res = await api.post<ApiResponse<null, null>>(url, {
        username: payload?.username,
        otp: otp,
      });
      if (res.data.success) {
        sessionStorage.removeItem("pending_signup");
        toastContext.addNotificationMessage(
          "SUCCESS",
          "Verify",
          "Successfully Verified",
        );

        router.push(
          redirectUrl ? `/login?redirect-url=${redirectUrl}` : "/login",
        );
      } else {
        toastContext.addNotificationMessage(
          "ERROR",
          "Verify Error",
          res.data.message,
        );
      }
    } catch (e) {
      if (e instanceof AxiosError && e.response) {
        const data = e.response.data as ApiErrorResponse<api_error>;

        if (data.error.code === "VALIDATION_ERROR" && "details" in data.error) {
          data.error.details.map((error) =>
            toastContext.addNotificationMessage(
              "ERROR",
              error.field,
              error.message,
            ),
          );
        }
        toastContext.addNotificationMessage(
          "ERROR",
          "Verify Error",
          data.message,
        );
        return;
      }
      toastContext.addNotificationMessage(
        "ERROR",
        "Verify Error",
        "Invalid or wrong OTP",
      );
    } finally {
      setLoading((prev) => ({ ...prev, verify: false }));
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, optLength);
    console.log("pasted", pasted);
    const next = Array(optLength).fill("");
    pasted.split("").forEach((d, i) => (next[i] = d));
    setOTP(next);

    if (pasted.length === optLength) {
      verifyEmail(pasted);
    } else if (pasted.length > 0) {
      inputFields.current[pasted.length]?.focus();
    }
  };

  const setResendInterval = () =>
    setInterval(() => {
      setResendTimer((prev) => {
        if (prev === 0) {
          if (resendInterval.current !== null) {
            clearInterval(resendInterval.current);
            resendInterval.current = null;
            console.log("ended");
          }
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);

  useEffect(() => {
    const stringPayload = sessionStorage.getItem("pending_signup");
    if (!stringPayload) {
      router.replace(
        redirectUrl ? `/login?redirect-url=${redirectUrl}` : "/login",
      );
    } else {
      try {
        setPayload(JSON.parse(stringPayload));
      } catch (e) {
        toastContext.addNotificationMessage(
          "ERROR",
          "Verify Error",
          "Please try signup again",
        );
        router.replace(
          redirectUrl ? `/login?redirect-url=${redirectUrl}` : "/login",
        );
      }
    }

    if (!resendInterval.current) {
      resendInterval.current = setResendInterval();
    }

    return () => {
      if (resendInterval.current) {
        clearInterval(resendInterval.current);
        resendInterval.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!("OTPCredential" in window)) return;
    const ac = new AbortController();
    abortRef.current = ac;

    navigator.credentials
      .get({
        // @ts-ignore
        otp: { transport: ["sms"] },
        signal: ac.signal,
      })
      .then((credential: any) => {
        if (credential?.code) {
          const digits = credential.code.slice(0, length).split("");
          setOTP((prev) => {
            const next = [...prev];
            digits.forEach((d: string, i: number) => (next[i] = d));
            return next;
          });
          if (digits.length === optLength)
            verifyEmail(credential.code.slice(0, length));
        }
      })
      .catch((err: any) => {
        if (err.name !== "AbortError")
          toastContext.addNotificationMessage("ERROR", "Verify Error", err);
      });

    return () => ac.abort();
  }, []);

  const resetResendTime = () => {
    if (resendInterval.current === null) {
      setResendTimer(resendMaxTime);
      resendInterval.current = setResendInterval();
    }
  };

  const resendOtp = async () => {
    if (resendTimer !== 0) return;
    setLoading((prev) => ({ ...prev, resend: true }));
    try {
      const url =
        mode === "email" ? AuthRoutes.signup.email : AuthRoutes.signup.mobile;
      const req = await api.post<ApiResponse<any, api_error>>(url, payload);
      const res = req.data;

      if (res.success) {
        toastContext.addNotificationMessage(
          "SUCCESS",
          "OTP",
          "Successfully sent",
        );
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
              toastContext.addNotificationMessage(
                "ERROR",
                msg.field,
                msg.message,
              );
            });
            return;
          }
          toastContext.addNotificationMessage(
            "ERROR",
            "Verify Error",
            data.message,
          );
        }
        return;
      }
      console.log("Error while signing up");
    } finally {
      setLoading((prev) => ({ ...prev, resend: false }));
      resetResendTime();
    }
  };

  return (
    <CredentialsLayout
      bannerLink="/images/loginBannerImage.png"
      dmTitle="Verify Your  "
      dancingTitle={mode === "email" ? "Email" : "Mobile No."}
      subtitle={
        <>
          6-digit OTP sent to {maskedUsername}
          <br />
          <Link
            className="underline lg:text-[18px] text=[12px]"
            href={"/signup?edit=1"}
          >
            {mode === "email" ? "Incorrect email?" : "Incorrect number"}
          </Link>
        </>
      }
      showGoogleBtn={false}
      googleBtnDisabled={true}
      googleLoading={false}
      setGoogleLoading={(_val: boolean) => {}}
      footer={(_url: string | null) => <></>}
    >
      <form
        className="flex flex-col xs:w-[80%] w-[95%] mx-auto font-dm"
        onSubmit={(e) => verifyEmail(OTP.join(""), e)}
      >
        <div className=" flex gap-3 lg:gap-5 font-dm text-[14px] lg:text-[16px] ">
          {OTP.map((v, i) => (
            <div
              key={i}
              className="flex-1 text-center h-17.5 flex justify-center items-center border border-[#E9D6CA] rounded-2xl cursor-text"
              onClick={(e) => {
                e.preventDefault();
                onClickHandler(i);
              }}
            >
              <input
                className="w-full text-center  outline-none"
                ref={(el) => {
                  inputFields.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                autoFocus={i === 0}
                readOnly={loading.verify}
                autoComplete={i === 0 ? "one-time-code" : "off"}
                onPaste={handlePaste}
                value={v}
                onChange={(e) => {
                  onChangeHandler(i, e.target.value);
                }}
                onKeyDown={(e) => handleKeyDown(i, e)}
              />
            </div>
          ))}
        </div>
        <button
          type="submit"
          disabled={OTP.some((v) => v === "")}
          className="w-full  flex gap-3 my-10 lg:text-[16px]  justify-center items-center text-white font-bold text-[16px] transition-all bg-linear-to-tr from-[#4B2112] via-[#582819] to-[#492010] px-4 py-4 rounded-4xl opacity-90 enabled:hover:opacity-100 enabled:focus:opacity-100 enabled:active:opacity-100 enabled:focus:border-[#421d0e] enabled:active:border-[#421d0e] border border-white cursor-pointer disabled:opacity-80 disabled:cursor-not-allowed "
        >
          <span>Verify OTP</span>{" "}
          {loading.verify ? (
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

        <div
          className={`flex  rounded-4xl border border-[#E9D6CA] h-12.5  items-center pl-5 pr-4.5 lg:h-15.25  lg:pl-7.25 lg:pr-5.5  gap-2 justify-center ${resendTimer === 0 || loading.resend ? "cursor-pointer opacity-100" : "cursor-not-allowed opacity-80"} text-[#542615] font-semibold`}
          onClick={resendOtp}
        >
          {loading.resend ? (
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
                stroke="#542615"
              />
              <path
                d="M2.81836 8.03255C4.354 4.48336 7.8872 2 12.0004 2C12.6864 2 13.3562 2.06906 14.0033 2.20061"
                strokeLinecap="round"
                stroke="#542615"
              />
            </svg>
          ) : (
            <svg
              width="19"
              height="19"
              viewBox="0 0 19 19"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9.14193 16C13.0019 16 16.1419 12.86 16.1419 9C16.1419 5.14 13.0019 2 9.14193 2C5.28193 2 2.14193 5.14 2.14193 9C2.14193 12.86 5.28193 16 9.14193 16ZM9.14193 3C12.4519 3 15.1419 5.69 15.1419 9C15.1419 12.31 12.4519 15 9.14193 15C5.83193 15 3.14193 12.31 3.14193 9C3.14193 5.69 5.83193 3 9.14193 3Z"
                fill="#582917"
              />
              <path
                d="M7.14192 11.5C7.23192 11.5 7.32192 11.48 7.40192 11.43L9.90192 9.93C9.97563 9.88513 10.0365 9.82195 10.0785 9.74659C10.1206 9.67124 10.1424 9.58629 10.1419 9.5V5.5C10.1419 5.22 9.92192 5 9.64192 5C9.36192 5 9.14192 5.22 9.14192 5.5V9.22L6.88192 10.57C6.78883 10.6271 6.71688 10.7129 6.67698 10.8145C6.63707 10.9162 6.63139 11.028 6.66078 11.1332C6.69018 11.2383 6.75306 11.331 6.83988 11.3972C6.9267 11.4634 7.03274 11.4995 7.14192 11.5Z"
                fill="#582917"
              />
            </svg>
          )}

          <div className="font-dm">
            Resend OTP in{" "}
            {(() => {
              const totalSec = Math.ceil(resendTimer / 1000);
              const min = Math.floor(totalSec / 60);
              const sec = totalSec % 60;
              return `${min < 10 ? "0" : ""}${min}:${sec < 10 ? "0" : ""}${sec}`;
            })()}
          </div>
        </div>
      </form>
    </CredentialsLayout>
  );
}

export default VerifyPage;
