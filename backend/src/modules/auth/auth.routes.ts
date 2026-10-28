import { Router } from "express";
import emailRoutes from "./providers/email/email.routes";
import mobileRoutes from "./providers/mobile/mobile.routes";
import sessionRoutes from "./session/session.routes";
import userRoutes from "./user/user.routes";
import googleRoutes from "./providers/google/google.routes";

const routes = Router();

// Authentication
routes.use("/email", emailRoutes);
routes.use("/mobile", mobileRoutes);
routes.use("/session", sessionRoutes);
routes.use("/user", userRoutes);
routes.use("/google", googleRoutes);

export default routes;
