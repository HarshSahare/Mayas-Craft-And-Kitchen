"use client";
import { BroadCastEvents, BroadCastService } from "@/app/lib/broadcastService";
import { api } from "@/app/lib/api/client";
import { AuthRoutes } from "@/app/lib/api/routes/auth";
import { tokenStore } from "@/app/lib/token-store";
import { AxiosError, AxiosResponse } from "axios";
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";
import { api_error, ApiErrorResponse, ApiResponse } from "shared";
import { SessionRefreshResponseType } from "shared/modules/auth";

type AuthStatus = "LOADING" | "LOADED";

type AuthContextType = {
  status: AuthStatus;
  userId: string | null;
  role: string | null;
  login: (accessToken: string, id: string, role: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function AuthProvider({ children }: { children: React.ReactNode }) {
  const accessTokenRequest = useRef<Promise<
    AxiosResponse<refreshResponseType>
  > | null>(null);
  type refreshResponseType = ApiResponse<SessionRefreshResponseType, api_error>;
  const refreshTokenRequest = useRef<Promise<
    AxiosResponse<refreshResponseType>
  > | null>(null);
  const refreshTries = useRef<number>(0);

  const lockName = "auth-token";
  const [status, setStatus] = useState<AuthStatus>("LOADING");
  const [userId, setUserId] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);

  const login = (accessToken: string, id: string, role: string) => {
    setUserId(id);
    setStatus("LOADED");
    setRole(role);
    tokenStore.setAccessToken(accessToken, Date.now(), refreshToken);
    BroadCastService.sendMessage(BroadCastEvents.LOGIN, {
      accessToken,
      userId: id,
      role: role,
    });
  };

  const logout = async () => {
    await backendLogout();
  };

  const frontendLogout = () => {
    tokenStore.clearAccessToken();
    BroadCastService.sendMessage(BroadCastEvents.LOGOUT, {});
    addLoginListener();
    setUserId(null);
    setRole(null);
    setStatus("LOADED");
  };

  const backendLogout = async () => {
    const currentToken = tokenStore.getAccessData();
    if (currentToken === null) return;
    try {
      const res = await api.post(AuthRoutes.logout);
      if (res.status === 200) {
        frontendLogout();
      }
    } catch (e) {
      if (e instanceof AxiosError && e.response) {
        const data = e.response.data as ApiErrorResponse<api_error>;
        console.error(data.message);
        return;
      }
      console.error(e);
    }
  };

  const refreshToken = async (): Promise<void> => {
    if (refreshTokenRequest.current !== null) {
      await refreshTokenRequest.current;
      return;
    }
    if (refreshTries.current <= 3) {
      const prevAccessData = tokenStore.getAccessData();
      await navigator.locks.request(
        lockName,
        { mode: "exclusive" },
        async () => {
          const data = tokenStore.getAccessData();
          if (
            (data !== null && prevAccessData === null) ||
            (prevAccessData !== null &&
              data !== null &&
              prevAccessData.createdAt < data.createdAt)
          ) {
            return;
          }

          refreshTokenRequest.current = api.post<refreshResponseType>(
            AuthRoutes.refreshToken,
          );

          try {
            const response = await refreshTokenRequest.current;
            const data = response.data;

            if (data.success) {
              refreshTries.current = 0;
              const { accessToken, userId, role } = data.data;
              setUserId(userId);
              setRole(role);
              tokenStore.setAccessToken(accessToken, Date.now(), refreshToken);
              BroadCastService.sendMessage(
                BroadCastEvents.REFRESHED_ACCESS_TOKEN,
                {
                  accessToken,
                  userId,
                  role,
                },
              );
            }
          } catch (error) {
            refreshTries.current = refreshTries.current + 1;
            if (error instanceof AxiosError && error.response) {
              const data = error.response.data as ApiErrorResponse<api_error>;
              if (error.status === 401) {
                frontendLogout();
                return;
              }
              console.error("Error refreshing token: ", data.message);
              if (prevAccessData) {
                tokenStore.setAccessToken(
                  prevAccessData.accessToken,
                  prevAccessData.createdAt,
                  refreshToken,
                  10000,
                );
              }
              return;
            }
            console.error("Error refreshing token: ", error);
            if (prevAccessData) {
              tokenStore.setAccessToken(
                prevAccessData.accessToken,
                prevAccessData.createdAt,
                refreshToken,
                10000,
              );
            }
            return;
          } finally {
            refreshTokenRequest.current = null;
          }
        },
      );
      return;
    }
    console.error("Reached token retry limit");
    frontendLogout();
    refreshTries.current = 0;
  };

  const addRefreshTokenListener = () =>
    BroadCastService.addListener(
      BroadCastEvents.REFRESHED_ACCESS_TOKEN,
      (data) => {
        const prevAccessData = tokenStore.getAccessData();
        if (
          prevAccessData === null ||
          (prevAccessData !== null && data.createdAt > prevAccessData.createdAt)
        ) {
          setUserId(data.userId);
          setRole(data.role);
          setStatus("LOADED");
          tokenStore.setAccessToken(
            data.accessToken,
            data.createdAt,
            refreshToken,
          );
          return;
        }
      },
    );

  const addLoginListener = () => {
    BroadCastService.addListener(BroadCastEvents.LOGIN, (data) => {
      if (tokenStore.getAccessData() == null) {
        setUserId(data.userId);
        setRole(data.role);
        setStatus("LOADED");
        tokenStore.setAccessToken(
          data.accessToken,
          data.createdAt,
          refreshToken,
        );
      }
      BroadCastService.removeListener(BroadCastEvents.LOGIN);
    });
  };

  const requestAccessToken = async () => {
    if (accessTokenRequest.current === null) {
      await navigator.locks.request(
        lockName,
        { mode: "exclusive" },
        async () => {
          if (tokenStore.getAccessData() !== null) return;

          try {
            accessTokenRequest.current = api.get<refreshResponseType>(
              AuthRoutes.accessToken,
            );
            const response = await accessTokenRequest.current;
            const data = response.data;

            if (data.success) {
              const { accessToken, userId, role } = data.data;
              setUserId(userId);
              setRole(role);
              setStatus("LOADED");
              tokenStore.setAccessToken(accessToken, Date.now(), refreshToken);
              BroadCastService.sendMessage(BroadCastEvents.LOGIN, {
                accessToken: accessToken,
                userId: userId,
                role: role,
              });
              BroadCastService.removeListener(BroadCastEvents.LOGIN);
            }
          } catch (error) {
            if (error instanceof AxiosError && error.response) {
              if (error.status === 401) {
                frontendLogout();
              }
            }
          } finally {
            accessTokenRequest.current = null;
            setStatus("LOADED");
          }
        },
      );
    }
  };

  const addLogoutListener = () => {
    BroadCastService.addListener(BroadCastEvents.LOGOUT, async (data) => {
      const currentToken = tokenStore.getAccessData();
      if (currentToken !== null && currentToken.createdAt < data.createdAt) {
        frontendLogout();
      }
    });
  };

  useEffect(() => {
    addLoginListener();
    addRefreshTokenListener();
    addLogoutListener();
    requestAccessToken();

    return () => {
      BroadCastService.removeListener(BroadCastEvents.REFRESHED_ACCESS_TOKEN);
      BroadCastService.removeListener(BroadCastEvents.LOGOUT);
      BroadCastService.removeListener(BroadCastEvents.LOGIN);
    };
  }, []);

  useEffect(
    () => console.log("Current Status : ", status, userId, role),
    [status],
  );

  return (
    <AuthContext.Provider
      value={{ status, userId, role, login: login, logout: logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within a AuthProvider");
  }

  return context;
}

export default AuthProvider;
