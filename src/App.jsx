import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import PublicLayout from "./layouts/PublicLayout";
import ProtectedRoute from "./components/admin/ProtectedRoute";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import PropertyList from "./pages/admin/PropertyList";
import PropertyForm from "./pages/admin/PropertyForm";
import SiteSettings from "./pages/admin/SiteSettings";
import ServicesManage from "./pages/admin/ServicesManage";
import InquiriesManage from "./pages/admin/InquiriesManage";
import SubscriptionsManage from "./pages/admin/SubscriptionsManage";
import UserLogin from "./pages/UserLogin";
import UserRegister from "./pages/UserRegister";
import UserProtectedRoute from "./components/UserProtectedRoute";

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace("#", "");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/login" element={<UserLogin />} />
        <Route path="/register" element={<UserRegister />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="properties" element={<PropertyList />} />
          <Route path="properties/new" element={<PropertyForm />} />
          <Route path="properties/:id/edit" element={<PropertyForm />} />
          <Route path="messages" element={<InquiriesManage />} />
          <Route path="services" element={<ServicesManage />} />
          <Route path="website" element={<SiteSettings />} />
          <Route path="subscriptions" element={<SubscriptionsManage />} />
        </Route>
        <Route
          path="/*"
          element={
            <UserProtectedRoute>
              <PublicLayout />
            </UserProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
