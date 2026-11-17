import axios from "axios";
import { tokenStore } from "../token-store";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const data = tokenStore.getAccessData();
  if (data) {
    config.headers.Authorization = `Bearer ${data.accessToken}`;
  }

  return config;
});
