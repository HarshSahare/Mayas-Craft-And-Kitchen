import { Request, Response } from "express";
import { successResponse } from "../../utils/apiResponse";
import { UploadService } from "./upload.service";
import { imageUploadDataDto } from "shared/modules/upload";

export class UploadController {
  constructor(private service: UploadService) {}

  createPresignedUploadUrls = async (req: Request, res: Response) => {
    const parameter = imageUploadDataDto.parse(req.body);

    const result = await this.service.createPresignedUploadUrls(parameter);

    res
      .status(200)
      .json(successResponse("Upload URLs created successfully", result));
  };
}
