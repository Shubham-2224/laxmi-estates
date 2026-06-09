import { Routes, Route } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import Home from "../pages/Home";
import AllProperties from "../pages/AllProperties";
import MyListings from "../pages/MyListings";
import PropertyDetail from "../pages/PropertyDetail";

export default function PublicLayout() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/properties" element={<AllProperties />} />
          <Route path="/my-listings" element={<MyListings />} />
          <Route path="/property/:id" element={<PropertyDetail />} />
        </Routes>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
