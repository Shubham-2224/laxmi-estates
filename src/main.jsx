import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { PropertyProvider } from "./context/PropertyContext.jsx";
import { SiteProvider } from "./context/SiteContext.jsx";
import { ServicesProvider } from "./context/ServicesContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { UserAuthProvider } from "./context/UserAuthContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <UserAuthProvider>
        <SiteProvider>
          <ServicesProvider>
            <PropertyProvider>
              <App />
            </PropertyProvider>
          </ServicesProvider>
        </SiteProvider>
      </UserAuthProvider>
    </AuthProvider>
  </StrictMode>
);
