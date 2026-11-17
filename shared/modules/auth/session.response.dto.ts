import z from "zod";

export const SessionDataResponseDto = z.object({
  id: z.uuidv7(),
  deviceName: z.string().nullable(),
  deviceType: z.string().nullable(),
  ipAddress: z.string().nullable(),
  userAgent: z.string().nullable(),
  createdAt: z.date(),
  lastUsedAt: z.date(),
  authenticatedAt: z.date(),
  expiresAt: z.date(),
});

export type SessionDataResponseType = z.infer<typeof SessionDataResponseDto>;

export const SessionListResponseDto = z.object({
  sessions: z.array(SessionDataResponseDto),
});

export type SessionListResponseType = z.infer<typeof SessionListResponseDto>;

export const SessionRefreshResponseDto = z.object({
  userId: z.uuidv7(),
  accessToken: z.string().min(1),
  role: z.string().default("USER"),
});

export type SessionRefreshResponseType = z.infer<
  typeof SessionRefreshResponseDto
>;
