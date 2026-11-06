import { decodeJwt } from "jose";

let accessData: { accessToken: string; createdAt: number } | null = null;
let refreshTimeout: NodeJS.Timeout | null = null;

function setRefreshTimeout(fn: () => void, timeout: number): void {
  if (refreshTimeout) clearTimeout(refreshTimeout);
  refreshTimeout = setTimeout(fn, timeout);
}

function clearRefreshTimeout(): void {
  if (refreshTimeout) clearTimeout(refreshTimeout);
}

export const tokenStore = {
  getAccessData(): { accessToken: string; createdAt: number } | null {
    return accessData;
  },

  setAccessToken(
    token: string,
    createdAt: number,
    fn: () => void,
    timeout?: number,
  ): void {
    accessData = { accessToken: token, createdAt: createdAt };
    const decodedAccessToken = decodeJwt(token);
    const jitter = 30000 + Math.random() * 30000;
    const intervalTimeOut = decodedAccessToken.exp
      ? Math.max(
          decodedAccessToken.exp * 1000 - Date.now() - 30000 - jitter,
          1 * 60 * 1000,
        )
      : 7 * 60 * 1000 + jitter;
    setRefreshTimeout(fn, timeout || intervalTimeOut);
  },

  clearAccessToken(): void {
    accessData = null;
    clearRefreshTimeout();
  },
};
