import { cleanupService } from "../modules/cleanup/cleanup.container";

const main = async () => {
  console.log("Started Removing the deleted images");
  await cleanupService.permanentlyDeleteExpiredImages();
  console.log("Ended Removing the deleted images");
  console.log("Started Removing the deleted unused images");
  await cleanupService.deleteUnusedProductImage();
  console.log("Ended Removing the deleted unused images");
};

main();
