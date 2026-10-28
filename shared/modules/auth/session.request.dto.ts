import z from "zod";

export const SessionIdParamDto = z.object({
  sessionId: z.uuidv7(),
});

export const SessionReauthRequestDataDto = z.object({
  password: z.string(),
});

export type SessionIdParamType = z.infer<typeof SessionIdParamDto>;
export type SessionReauthRequestType = z.infer<typeof SessionReauthRequestDataDto>