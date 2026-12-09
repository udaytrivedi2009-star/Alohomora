import { useEffect, useState } from "react";

import AppRoutes from "./routes/AppRoutes";
import { ShopProvider } from "./store/ShopContext";
import { AuthProvider } from "./store/AuthContext";
import ScrollReveal from "./components/ScrollReveal";
import SplashScreen from "./components/SplashScreen";

function AppContent() {
  const [showSplash, setShowSplash] = useState(true);
  const [splashExiting, setSplashExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => {
      setSplashExiting(true);
    }, 3400);

    const removeTimer = window.setTimeout(() => {
      setShowSplash(false);
    }, 4100);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  return (
    <>
      <ScrollReveal />
      <AppRoutes />

      {showSplash && (
        <SplashScreen exiting={splashExiting} />
      )}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ShopProvider>
        <AppContent />
      </ShopProvider>
    </AuthProvider>
  );
}