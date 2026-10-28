export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const invalidCredentials = () =>
  new ApiError(
    "INVALID_USERNAME_OR_PASSWORD",
    "Invalid username or password",
    401,
  );

export const unauthorized = (code: string, message: string) =>
  new ApiError(code, message, 401);
