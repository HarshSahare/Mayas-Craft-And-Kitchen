export const AuthRoutes = {
  login: {
    email: "/auth/email/login",
    mobile: "/auth/mobile/login",
    google: "/auth/google/login",
  },
  signup: {
    email: "/auth/email/signup",
    mobile: "/auth/mobile/signup",
    google: "/auth/google/login",
  },
  signUpVerify: {
    email: "/auth/email/verify/signup",
    mobile: "/auth/mobile/verify/signup",
  },
  link: {
    email: "/auth/email/link",
    mobile: "/auth/mobile/link",
    google: "/auth/google/link",
  },
  linkVerify: {
    email: "/auth/email/verify/link",
    mobile: "/auth/mobile/verify/link",
  },
  unlink: {
    email: "/auth/email/unlink",
    mobile: "/auth/mobile/unlink",
    google: "/auth/google/unlink",
  },

  resetPassword: "/auth/user/password/reset/request",
  resetPasswordVerify: "/auth/user/password/reset/confirm",
  changePassword: "/auth/user/password/change",
  setPassword: "/auth/user/password/set",

  reauth: {
    password: "/auth/user/password/reauth",
    google: "/auth/google/reauth",
  },

  logout: "/auth/session/logout",
  refreshToken: "/auth/session/refresh",
  accessToken: "/auth/session/refresh",
  listSessions: "/auth/session/list",
  removeSession: "/auth/session/",
  logoutFromAllDevices: "/auth/session/logout-all",
};
