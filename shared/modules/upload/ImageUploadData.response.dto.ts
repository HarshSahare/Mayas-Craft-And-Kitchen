import z from "zod";
import { ImageType } from "./imageUploadData.request.dto";

export const ImageUploadUrlDataResponseDto = z.object({
  imageId: z.string(),
  storageKey: z.string(),
  contentType: z.enum(ImageType),
  displayOrder: z.int().min(0),
  uploadUrl: z.string(),
});

export const ImageUploadDataResponseDto = z.object({
  urls: z.array(ImageUploadUrlDataResponseDto),
});

export type ImageUploadDataResponseType = z.infer<
  typeof ImageUploadDataResponseDto
>;
