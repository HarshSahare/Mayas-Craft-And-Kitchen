import { Request, Response, NextFunction } from "express";
import { api_error } from "shared";
import { z } from "zod";
import { ApiError } from "../utils/apiError";
import { errorResponse } from "../utils/apiResponse";
import { Prisma } from "../generated/prisma/client";
export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  console.error(err);

  if (err instanceof z.ZodError) {
    return res.status(400).json(
      errorResponse<api_error>("Validation Error", {
        code: "VALIDATION_ERROR",
        details: err.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      }),
    );
  }

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json(
      errorResponse<api_error>(err.message, {
        code: err.code,
      }),
    );
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002":
        return res.status(409).json(
          errorResponse<api_error>("Resource already exists", {
            code: "RESOURCE_ALREADY_EXISTS",
          }),
        );

      case "P2003":
        return res.status(409).json(
          errorResponse<api_error>("Related resource conflict", {
            code: "RELATION_CONFLICT",
          }),
        );

      case "P2025":
        return res.status(404).json(
          errorResponse<api_error>("Resource not found", {
            code: "RESOURCE_NOT_FOUND",
          }),
        );

      case "P2024":
        return res.status(503).json(
          errorResponse<api_error>("Database temporarily unavailable", {
            code: "DATABASE_UNAVAILABLE",
          }),
        );
    }
  }

  return res.status(500).json(
    errorResponse<api_error>("Internal server error", {
      code: "INTERNAL_SERVER_ERROR",
    }),
  );
}
