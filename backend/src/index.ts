import express from "express";
import { env } from "./config/env";
import cors from "cors";
import productRoutes from "./modules/product/product.routes";
import uploadRoutes from "./modules/upload/upload.routes";
import categoryRoutes from "./modules/category/category.route";
import discountRoutes from "./modules/discount/discount.routes";
import homepageCategoryRoutes from "./modules/homeCategory/homeCategory.router";
import { errorMiddleware } from "./middleware/error.middleware";

const app = express();

app.use(
  cors({
    origin: env.FRONTEND_URL,
  }),
);

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    message: "Maya's Craft Kitchen API",
  });
});

app.use("/api/product", productRoutes);

app.use("/api/upload", uploadRoutes);

app.use("/api/category", categoryRoutes);

app.use("/api/discount", discountRoutes);

app.use("/api/homepageCategory", homepageCategoryRoutes);

app.use(errorMiddleware);

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});

export default app;
