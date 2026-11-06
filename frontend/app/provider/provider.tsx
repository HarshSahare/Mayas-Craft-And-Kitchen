import React from "react";
import { ThemeProvider } from "./contexts/themeContext";
import CartProvider from "./contexts/cartContext";
import AuthProvider from "./contexts/authContext";

function Provider({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <CartProvider>{children}</CartProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default Provider;
