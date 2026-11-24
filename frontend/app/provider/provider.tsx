import React from "react";
import { ThemeProvider } from "./contexts/themeContext";
import CartProvider from "./contexts/cartContext";
import AuthProvider from "./contexts/authContext";
import NotificationToast from "./contexts/NotificationToast";

function Provider({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <NotificationToast>
          <CartProvider>{children}</CartProvider>
        </NotificationToast>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default Provider;
