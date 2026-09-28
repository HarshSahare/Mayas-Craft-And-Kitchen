import { StorageService } from "../infrastructure/storage/storage.service";

const storage = new StorageService();

storage
  .createUploadUrl("test/hello.txt", "text/plain")
  .then((url) => console.log(url));
