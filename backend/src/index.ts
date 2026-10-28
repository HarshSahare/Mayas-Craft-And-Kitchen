import express from "express";
import { env } from "./config/env";
import cors from "cors";
import productRoutes from "./modules/product/product.routes";
import uploadRoutes from "./modules/upload/upload.routes";
import categoryRoutes from "./modules/category/category.route";
import discountRoutes from "./modules/discount/discount.routes";
import homepageCategoryRoutes from "./modules/homeCategory/homeCategory.router";
import { errorMiddleware } from "./middleware/error.middleware";
import { optionalAuth } from "./middleware/auth.middleware";
import AuthRoutes from "./modules/auth/auth.routes";
import cookieParser from "cookie-parser";

const app = express();

app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true
  }),
);

app.use(express.json());
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.json({
    message: "Maya's Craft Kitchen API",
  });
});

app.use("/api/auth", AuthRoutes);

app.use("/api/product", optionalAuth, productRoutes);

app.use("/api/upload", uploadRoutes);

app.use("/api/category", categoryRoutes);

app.use("/api/discount", discountRoutes);

app.use("/api/homepageCategory", homepageCategoryRoutes);

app.use(errorMiddleware);

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});

export default app;
