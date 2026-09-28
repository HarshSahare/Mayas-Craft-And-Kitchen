export type ApiSuccessResponse<T> = {
  success: true;
  message: string;
  data: T;
  error: null;
};

type ValidationError = {
  field: string;
  message: string;
};

export type api_error =
  | {
      code: "VALIDATION_ERROR";
      details: ValidationError[];
    }
  | {
      code: string;
    };

export type ApiErrorResponse<E> = {
  success: false;
  message: string;
  data: null;
  error: E;
};

export type ApiResponse<T, E> = ApiSuccessResponse<T> | ApiErrorResponse<E>;
