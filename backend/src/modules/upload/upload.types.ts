import { ImageType } from "shared/modules/upload";

type ImageData = {
  contentType: ImageType;
  displayOrder: number;
};

export type uploadImageData = {
  productId: string;
  images: ImageData[];
};
