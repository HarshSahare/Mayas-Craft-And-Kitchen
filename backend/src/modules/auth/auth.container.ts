import { prisma } from "../../infrastructure/database/prisma";
import { IdentityRepository } from "./identity/identity.repository";
import { IdentityService } from "./identity/identity.service";
import { AuthNotifierService } from "./notification/authNotifier.service";
import { OtpRepository } from "./otp/otp.repository";
import { OtpService } from "./otp/otp.service";
import { EmailController } from "./providers/email/email.controller";
import { AuthEmailRepository } from "./providers/email/email.repository";
import { AuthEmailService } from "./providers/email/email.service";
import { AuthMobileController } from "./providers/mobile/mobile.controller";
import { AuthMobileRepository } from "./providers/mobile/mobile.repository";
import { AuthMobileService } from "./providers/mobile/mobile.service";
import { SessionController } from "./session/session.controller";
import { SessionRepository } from "./session/session.repository";
import { SessionService } from "./session/session.service";
import { UserController } from "./user/user.controller";
import { UserRepository } from "./user/user.repository";
import { UserService } from "./user/user.service";
import { AuthGoogleService } from "./providers/google/google.service";
import { AuthGoogleRepository } from "./providers/google/google.repository";
import { GoogleOAuth } from "../../infrastructure/google/googleClient";
import { GoogleController } from "./providers/google/google.controller";

// 1. Create repositories
const userRepo = new UserRepository(prisma);
export const sessionRepository = new SessionRepository(prisma);
export const identityRepository = new IdentityRepository(prisma);
const otpRepo = new OtpRepository(prisma);
const emailRepo = new AuthEmailRepository(prisma);
const mobileRepo = new AuthMobileRepository(prisma);
const googleRepo = new AuthGoogleRepository(prisma);

// 2. Create services
const authNotifier = new AuthNotifierService();
const otpService = new OtpService(otpRepo, authNotifier);

const userService = new UserService(
  userRepo,
  identityRepository,
  sessionRepository,
  authNotifier,
);

const identityService = new IdentityService(
  identityRepository,
  userRepo,
  otpService,
);

const sessionService = new SessionService(
  sessionRepository,
  userRepo,
  identityRepository,
);

// 3. Create provider services
const emailService = new AuthEmailService(
  emailRepo,
  identityService,
  userService,
  sessionService,
  otpService,
);

const mobileService = new AuthMobileService(
  mobileRepo,
  identityService,
  userService,
  sessionService,
  otpService,
);

// controller
export const emailController = new EmailController(emailService);
export const mobileController = new AuthMobileController(mobileService);
export const userController = new UserController(userService);
export const sessionController = new SessionController(sessionService);

const googleService = new AuthGoogleService(
  googleRepo,
  new GoogleOAuth(),
  identityService,
  userService,
  sessionService,
);
export const googleController = new GoogleController(googleService);
