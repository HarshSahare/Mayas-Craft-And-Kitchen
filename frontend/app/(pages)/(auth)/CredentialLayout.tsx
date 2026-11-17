"use client";
import React, { useEffect, useLayoutEffect } from "react";
import { useAuth } from "@/app/provider/contexts/authContext";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import GoogleLoginButton from "./googleLoginButton";

function CredentialsLayout({
  bannerLink,
  dmTitle,
  dancingTitle,
  subtitle,
  children,
  googleError,
  googleBtnDisabled,
  googleLoading,
  setGoogleLoading,
  footer,
}: {
  dmTitle: string;
  dancingTitle: string;
  subtitle: string;
  bannerLink: string;
  children: React.ReactNode;
  googleError: string | null;
  googleBtnDisabled: boolean;
  googleLoading: boolean;
  setGoogleLoading: (val: boolean) => void;
  footer: (url: string | null) => React.ReactNode;
}) {
  const authContext = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect-url");

  useLayoutEffect(() => {
    if (authContext.userId && authContext.status === "LOADED")
      router.replace(redirectUrl ? redirectUrl : "/");
  }, [authContext.userId]);

  if (authContext.userId && authContext.status === "LOADED") {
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
            stroke="#542615"
          />
          <path
            d="M2.81836 8.03255C4.354 4.48336 7.8872 2 12.0004 2C12.6864 2 13.3562 2.06906 14.0033 2.20061"
            strokeLinecap="round"
            stroke="#542615"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row  bg-background px-0!">
      <div className="w-full relative lg:flex-1 lg:overflow-hidden">
        <Image
          src={bannerLink}
          width={1024}
          height={720}
          alt="login image"
          className="w-full object-cover aspect-square lg:aspect-auto lg:h-[calc(100svh+20px)] lg:rounded-tr-[55%] lg:-mt-5"
        />
        <div className="absolute w-full bottom-0 lg:hidden">
          <WaveDivider1
            fill="var(--background)"
            className="absolute top-0 left-0 right-0"
          />
          <WaveDivider2 fill="var(--background)" />
        </div>
      </div>
      <div className="lg:flex-1 lg:flex">
        <div className="m-auto w-full lg:max-w-[70%]">
          <div className=" tracking-[-1.07px] mt-2.5 flex items-baseline justify-center gap-[1ch]">
            <span className="font-medium text-[32px] font-dm">{dmTitle}</span>{" "}
            <span className="font-dancing text-[44px]">{dancingTitle}</span>
          </div>
          <div className="text-center font-dm text-[#8C685A] font-normal text-[14px]">
            {subtitle}
          </div>
          <Divider />

          {children}

          <div className="w-full flex items-center gap-1 my-6">
            <div className=" flex-1 bg-linear-210 h-0.5 from-[#D8BFB0] to-[#d8bfb000]"></div>
            <div className="font-dm text-[12px]">OR</div>
            <div className=" flex-1 bg-linear-120 h-0.5 from-[#D8BFB0] to-[#d8bfb000]"></div>
          </div>

          <GoogleLoginButton
            error={googleError}
            disabled={googleBtnDisabled}
            loading={googleLoading}
            setGoogleLoading={setGoogleLoading}
            redirectUrl={redirectUrl}
          />

          {footer(redirectUrl)}
        </div>
      </div>
    </div>
  );
}

export default CredentialsLayout;

const WaveDivider1 = ({
  className,
  fill,
}: {
  className?: string;
  fill: string;
}) => (
  <div className={`overflow-hidden bg-transparent ${className}`}>
    <svg
      viewBox="0 0 390 83"
      fill="none"
      className="w-full h-auto block"
      preserveAspectRatio="none"
      style={{
        filter: "drop-shadow(0 -4px 4.3px rgba(0, 0, 0, 0.39))",
        marginBottom: "-10px",
        marginLeft: "-10px",
        marginRight: "-10px",
        width: "calc(100% + 20px)",
      }}
    >
      <path
        d="M390 13.1487C286.367 5.71828 155.245 77.299 0 26.461V47.461V57.961V77.4609H390V13.1487Z"
        fill={fill}
      />
    </svg>
  </div>
);

const WaveDivider2 = ({
  className,
  fill,
}: {
  className?: string;
  fill?: string;
}) => (
  <div className={`overflow-hidden  ${className}`}>
    <svg
      viewBox="0 0 390 90"
      fill="none"
      className="w-full h-auto block"
      preserveAspectRatio="none"
      style={{
        filter: "drop-shadow(0 -6px 4.5px rgba(0, 0, 0, 0.07))",
        marginBottom: "-10px",
        marginLeft: "-10px",
        marginRight: "-10px",
        width: "calc(100% + 20px)",
      }}
    >
      <path
        d="M390 37.9475C180.017 107.495 78.796 -1.38734 0 17.1618V86.6641H390V37.9475Z"
        fill={fill}
      />
    </svg>
  </div>
);

const Divider = () => (
  <svg
    viewBox="0 0 137 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-[50%] h-auto block mx-auto my-2.5"
  >
    <g clipPath="url(#clip0_1894_330)">
      <rect
        y="6.27344"
        width="53.8922"
        height="0.800379"
        fill="url(#paint0_linear_1894_330)"
      />
      <path
        d="M69.1659 6.67424C69.1659 7.1347 68.9793 7.55156 68.6775 7.85331M69.1659 6.67424C69.1659 6.21381 68.9793 5.79696 68.6776 5.49521M67.4985 5.00679L67.4985 4.17306C67.4985 3.67837 67.6452 3.19479 67.92 2.78348C68.1948 2.37216 68.5855 2.05158 69.0425 1.86227C69.4995 1.67296 70.0024 1.62343 70.4876 1.71994C70.9728 1.81644 71.4185 2.05466 71.7683 2.40446C72.1181 2.75425 72.3563 3.19992 72.4528 3.6851C72.5493 4.17029 72.4998 4.67319 72.3104 5.13022C72.1211 5.58725 71.8006 5.97789 71.3892 6.25272C70.9779 6.52755 70.4943 6.67425 69.9996 6.67425L69.1659 6.67424M68.6775 7.85331C68.3758 8.15507 67.9589 8.3417 67.4985 8.3417M68.6775 7.85331L68.6769 7.85265M68.6775 7.85331L69.7218 8.89759M67.4985 8.3417C67.038 8.3417 66.6212 8.15508 66.3194 7.85335M65.831 6.67424L64.9973 6.67425C64.5026 6.67425 64.019 6.82094 63.6077 7.09577C63.1964 7.3706 62.8758 7.76124 62.6865 8.21827C62.4972 8.6753 62.4476 9.17821 62.5442 9.66339C62.6407 10.1486 62.8789 10.5942 63.2287 10.944C63.5785 11.2938 64.0241 11.532 64.5093 11.6286C64.9945 11.7251 65.4974 11.6755 65.9544 11.4862C66.4115 11.2969 66.8021 10.9763 67.0769 10.565C67.3518 10.1537 67.4985 9.67012 67.4985 9.17543L67.4985 8.3417M68.6776 5.49521C68.3758 5.19344 67.9589 5.00679 67.4985 5.00679M68.6776 5.49521L68.6769 5.49591M68.6776 5.49521L69.7218 4.45097M67.4985 5.00679C67.038 5.00679 66.6211 5.19342 66.3194 5.49518M69.9996 6.67425C70.4943 6.67425 70.9779 6.82094 71.3892 7.09577C71.8006 7.3706 72.1211 7.76124 72.3104 8.21827C72.4998 8.6753 72.5493 9.17821 72.4528 9.66339C72.3563 10.1486 72.1181 10.5942 71.7683 10.944C71.4185 11.2938 70.9728 11.532 70.4876 11.6286C70.0024 11.7251 69.4995 11.6755 69.0425 11.4862C68.5855 11.2969 68.1948 10.9763 67.92 10.565C67.6452 10.1537 67.4985 9.67012 67.4985 9.17543M66.3194 7.85335C66.0177 7.55159 65.831 7.13472 65.831 6.67424M66.3194 7.85335L65.2752 8.89759M66.3194 7.85335L66.3201 7.85265M65.831 6.67424C65.831 6.21379 66.0176 5.79693 66.3194 5.49518M66.3194 5.49518L65.2752 4.45097M66.3194 5.49518L66.3201 5.49591M64.9973 6.67425C64.5026 6.67425 64.019 6.52755 63.6077 6.25272C63.1964 5.97789 62.8758 5.58725 62.6865 5.13022C62.4972 4.67319 62.4476 4.17029 62.5442 3.6851C62.6407 3.19992 62.8789 2.75425 63.2287 2.40446C63.5785 2.05466 64.0241 1.81644 64.5093 1.71994C64.9945 1.62343 65.4974 1.67296 65.9544 1.86227C66.4115 2.05158 66.8021 2.37216 67.0769 2.78348C67.3518 3.19479 67.4985 3.67837 67.4985 4.17306"
        strokeWidth="0.960455"
        strokeLinecap="round"
        stroke="#A84D20"
      />
      <rect
        x="81.1055"
        y="6.27344"
        width="53.8922"
        height="0.800379"
        fill="url(#paint1_linear_1894_330)"
      />
    </g>
    <defs>
      <linearGradient
        id="paint0_linear_1894_330"
        x1="0"
        y1="6.27344"
        x2="53.8922"
        y2="6.27344"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#B77D4E" stopOpacity="0.0823529" />
        <stop offset="1" stopColor="#B77D4E" />
      </linearGradient>
      <linearGradient
        id="paint1_linear_1894_330"
        x1="134.998"
        y1="6.27344"
        x2="81.1055"
        y2="6.27344"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#B77D4E" stopOpacity="0.0823529" />
        <stop offset="1" stopColor="#B77D4E" />
      </linearGradient>
      <clipPath id="clip0_1894_330">
        <rect width="136.064" height="13.3397" fill="white" />
      </clipPath>
    </defs>
  </svg>
);
