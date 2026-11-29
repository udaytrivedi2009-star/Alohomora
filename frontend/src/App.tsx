import AppRoutes from "./routes/AppRoutes";
import { ShopProvider } from "./store/ShopContext";
import { AuthProvider } from "./store/AuthContext";
import ScrollReveal from "./components/ScrollReveal";

export default function App() {
  return (
    <AuthProvider>
      <ShopProvider>
        <ScrollReveal />
        <AppRoutes />
      </ShopProvider>
    </AuthProvider>
  );
}