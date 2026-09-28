import { ApiResponse } from "shared";

export function successResponse<T>(
  message: string,
  data: T,
): ApiResponse<T, null> {
  return {
    success: true,
    message: message,
    data: data,
    error: null,
  };
}

export function errorResponse<T>(
  message: string,
  error: T,
): ApiResponse<null, T> {
  return {
    success: false,
    message: message,
    data: null,
    error: error,
  };
}
