import z from "zod";
import { ApiError } from "./apiError";

export function encodeCategoryCursor<T>(data: T | null): string {
  return Buffer.from(JSON.stringify(data)).toString("base64");
}

export function decodeCategoryCursor<T>(
  token: string | null,
  schema: z.ZodType<T>,
): T | null {
  if (token === null) return null;

  let json: string;
  try {
    json = Buffer.from(token, "base64").toString();
  } catch {
    throw new ApiError("INVALID_CURSOR", "Invalid cursor", 409);
  }

  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new ApiError("INVALID_CURSOR", "Invalid cursor", 409);
  }

  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new ApiError("INVALID_CURSOR", "Invalid cursor", 400);
  }

  return result.data;
}
