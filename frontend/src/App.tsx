
import AppRoutes from "./routes/AppRoutes";
import { ShopProvider } from "./store/ShopContext";
import { AuthProvider } from "./store/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <ShopProvider>
        <AppRoutes />
      </ShopProvider>
    </AuthProvider>
  );
}
