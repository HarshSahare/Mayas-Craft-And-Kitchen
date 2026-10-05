import z from "zod";

export enum ImageType {
  JPG = "image/jpeg",
  PNG = "image/png",
  WEBP = "image/webp",
}

export const ImageUploadDataRequestDto = z.object({
  productId: z.uuidv7(),
  images: z
    .array(
      z.object({
        contentType: z.enum(ImageType),
        displayOrder: z.int().min(0).max(10),
      }),
    )
    .min(1),
});

export type ImageUploadDataRequestType = z.infer<
  typeof ImageUploadDataRequestDto
>;
