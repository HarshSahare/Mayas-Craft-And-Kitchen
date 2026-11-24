"use client";
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

type NotificationToastMessageStatusType = "SUCCESS" | "ERROR";

type NotificationToastMessageType = {
  id: string;
  status: NotificationToastMessageStatusType;
  title: string;
  message: string;
};

type NotificationToastType = {
  addNotificationMessage: (
    status: NotificationToastMessageStatusType,
    title: string,
    message: string,
  ) => string;
  removedNotificationMessage: (id: string) => void;
  clearNotificationMessages: () => void;
};

const NotificationToastContext = createContext<
  NotificationToastType | undefined
>(undefined);

function NotificationToast({ children }: { children: React.ReactNode }) {
  const messageTTL = 5 * 1000;
  const notificationCardsRef = useRef<Map<string, HTMLElement>>(new Map());
  const [messages, setMessages] = useState<NotificationToastMessageType[]>([]);

  const addNotificationMessage = (
    status: NotificationToastMessageStatusType,
    title: string,
    message: string,
  ): string => {
    const id = crypto.randomUUID();
    setMessages((prev) => [{ status, id, title, message }, ...prev]);
    // setTimeout(() => {
    //   removedNotificationMessage(id);
    // }, messageTTL);
    return id;
  };

  const removedNotificationMessage = (id: string) => {
    const el = notificationCardsRef.current.get(id);
    if (!el) return;

    gsap.to(el, {
      height: "0px",
      clipPath: "inset(0 0 0 100%)",
      padding: 0,
      margin: 0,
      borderWidth: 0,
      opacity: 0,
      duration: 0.4,
      onComplete: () => {
        setTimeout(() => {
          (notificationCardsRef.current.delete(id),
            setMessages((prev) => prev.filter((m) => m.id !== id)));
        }, 1000);
      },
    });
  };

  const clearNotificationMessages = () => {
    setMessages([]);
  };

  useEffect(() => {
    addNotificationMessage(
      "ERROR",
      "Login Error",
      "Lorem ipsum dolor sit amet consectetur, adipisicing elit. Voluptates, incidunt non! Doloremque assumenda deleniti ut cupiditate omnis debitis laborum odio!",
    );
  }, []);

  return (
    <NotificationToastContext.Provider
      value={{
        addNotificationMessage,
        removedNotificationMessage,
        clearNotificationMessages,
      }}
    >
      <ul className="w-full  max-h-svh lg:max-w-125 fixed right-0 top-3.75 lg:top-5.5 z-50 font-dm lg:mx-5">
        {messages.map((m) => (
          <li
            key={m.id}
            ref={(e) => {
              if (e) {
                if (!notificationCardsRef.current.has(m.id)) {
                  gsap.from(e, {
                    opacity: 0,
                    height: "0px",
                    clipPath: "inset(0 0 0 100%)",
                    transformOrigin: "top right",
                    ease: "back.out(1.4)",
                    duration: 0.4,
                    paddingTop: 0,
                    paddingBottom: 0,
                  });
                }
                notificationCardsRef.current.set(m.id, e);
              }
            }}
            className={`flex gap-5 w-[90%] lg:w-full mx-auto mb-3.75 border p-3.75  rounded-[14px]  ${m.status === "ERROR" ? "border-[#F2C5C1] bg-[#FEE3E3]" : "border-[#ADC88C] bg-[#F5F5EA]"}`}
          >
            <div className="">
              {m.status === "ERROR" ? <ErrorIcon /> : <SuccessIcon />}
            </div>
            <div className="flex-1 text-[#0B0B0B] ">
              <div className="font-semibold text-[12px] lg:text-[16px]  capitalize">
                {m.title}
              </div>
              <div className="text-[10px] lg:text-[14px]">{m.message}</div>
            </div>
            <div className="">
              <svg
                width="13"
                height="13"
                viewBox="0 0 13 13"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-3 h-3 lg:w-3.75 lg:h-3.75 cursor-pointer"
                onClick={() => removedNotificationMessage(m.id)}
              >
                <path
                  d="M11.7758 0.451552C11.9061 0.321241 12.1173 0.321241 12.2476 0.451552C12.3779 0.581862 12.3779 0.793138 12.2476 0.923448L12.0117 0.6875L11.7758 0.451552ZM0.570945 12.6023C0.440659 12.7326 0.229422 12.7326 0.0991359 12.6023C-0.0311506 12.472 -0.0311496 12.2607 0.0991362 12.1304L0.335041 12.3663L0.570945 12.6023ZM12.0117 0.6875L12.2476 0.923448L0.570945 12.6023L0.335041 12.3663L0.0991362 12.1304L11.7758 0.451552L12.0117 0.6875Z"
                  fill="#0B0B0B"
                />
                <path
                  d="M0.599186 0.0999894C0.468899 -0.0303211 0.257663 -0.0303211 0.127377 0.0999894C-0.00290974 0.2303 -0.00290974 0.441575 0.127377 0.571886L0.363281 0.335938L0.599186 0.0999894ZM11.8041 12.2507C11.9343 12.381 12.1456 12.381 12.2759 12.2507C12.4062 12.1204 12.4061 11.9091 12.2759 11.7788L12.04 12.0148L11.8041 12.2507ZM0.363281 0.335938L0.127377 0.571886L11.8041 12.2507L12.04 12.0148L12.2759 11.7788L0.599186 0.0999894L0.363281 0.335938Z"
                  fill="#0B0B0B"
                />
              </svg>
            </div>
          </li>
        ))}
      </ul>
      {children}
    </NotificationToastContext.Provider>
  );
}

export default NotificationToast;

export const useNotificationToast = () => {
  const context = useContext(NotificationToastContext);
  if (!context)
    throw new Error(
      "useNotificationToast must be used inside notification provider",
    );

  return context;
};

const ErrorIcon = () => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 23 23"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-5.5 h-5.5 lg:w-7 lg:h-7"
  >
    <circle cx="11.0105" cy="11.0105" r="11.0105" fill="#D9485F" />
    <path
      d="M10.2812 11.7888C10.3218 12.2084 10.3894 12.5207 10.4842 12.7258C10.5788 12.9309 10.748 13.0335 10.9919 13.0337C11.0376 13.0337 11.0787 13.0261 11.1194 13.0184C11.1605 13.0261 11.201 13.0337 11.2466 13.0337C11.49 13.0335 11.6593 12.9309 11.7543 12.7258C11.8488 12.5207 11.9164 12.2084 11.9569 11.7888L12.1734 8.54971C12.214 7.91832 12.2342 7.46516 12.2342 7.19023C12.2342 6.81578 12.1363 6.52387 11.9405 6.31452C11.7439 6.10495 11.4856 6.00011 11.1657 6C11.1489 6 11.136 6.00385 11.1197 6.00452C11.1035 6.00385 11.0904 6 11.0738 6C10.7535 6 10.4953 6.10484 10.2992 6.31452C10.1031 6.52398 10.0051 6.81594 10.0051 7.1904C10.0051 7.46532 10.0254 7.91848 10.0659 8.54988L10.2822 11.7888M11.1259 14.2165C10.8161 14.2167 10.5515 14.3147 10.3323 14.5104C10.1134 14.707 10.0039 14.9449 10.0039 15.2239C10.0039 15.5401 10.1146 15.788 10.3359 15.9678C10.5577 16.1481 10.8161 16.2389 11.1109 16.2389C11.4114 16.2387 11.6736 16.1496 11.8974 15.9716C12.1215 15.7935 12.2326 15.5443 12.2326 15.2238C12.2326 14.9447 12.1255 14.7069 11.9113 14.5103C11.6975 14.3149 11.4356 14.2165 11.1253 14.2165"
      fill="white"
    />
  </svg>
);

const SuccessIcon = () => (
  <svg
    width="29"
    height="29"
    viewBox="0 0 29 29"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-5.5 h-5.5 lg:w-7 lg:h-7"
  >
    <circle cx="14.2185" cy="14.2185" r="14.2185" fill="#C4D7AC" />
    <path
      d="M21.8547 8.4699C22.027 8.65292 22.1195 8.89685 22.1119 9.14805C22.1043 9.39926 21.9972 9.63717 21.8143 9.80946L11.7928 19.2547C11.5885 19.4471 11.317 19.5519 11.0365 19.5467C10.7559 19.5415 10.4885 19.4267 10.2915 19.2269L6.90463 15.7895C6.81494 15.7014 6.74368 15.5963 6.69501 15.4804C6.64633 15.3644 6.6212 15.24 6.62109 15.1143C6.62099 14.9885 6.64589 14.864 6.69437 14.748C6.74285 14.632 6.81392 14.5268 6.90346 14.4385C6.99299 14.3502 7.09919 14.2806 7.21588 14.2338C7.33257 14.187 7.45741 14.1638 7.58313 14.1657C7.70885 14.1676 7.83294 14.1945 7.94817 14.2448C8.06339 14.2951 8.16746 14.3679 8.25431 14.4588L11.0775 17.3237L20.5152 8.42946C20.6982 8.25722 20.9421 8.16472 21.1933 8.17231C21.4445 8.17989 21.6824 8.28693 21.8547 8.4699Z"
      fill="white"
    />
  </svg>
);
