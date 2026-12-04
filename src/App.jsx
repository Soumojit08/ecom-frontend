import { Routes, Route, useLocation } from "react-router-dom";
import ErrorPage from "@/pages/ErrorPage";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import About from "./pages/About";
import Shop from "./pages/Shop";
import PCBuilder from "./pages/PCBuilder";
import Contact from "./pages/Contact";
import { Toaster } from "react-hot-toast";
import ProductDetails from "./components/shop/ProductDetails";
import AddProduct from "./components/admin/AddProduct";
import ProtectedRoute from "./auth/ProtectedRoutes";
import AdminRoute from "./auth/AdminRoute";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Wishlist from "./pages/Wishlist";
import Orders from "./pages/Orders";
import Payment from "./pages/Payment";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin-dashboard") || /^\/admin\/(orders|delivery)\/?$/i.test(location.pathname);

  return (
    <>
      {!isAdminRoute && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/:category" element={<Shop />} />
        <Route path="/shop/:category/:id" element={<ProductDetails />} />
        <Route path="/pc-builder" element={<PCBuilder />} />
        <Route path="/contact" element={<Contact />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminRoute />}>
            <Route path="/admin/orders" element={<AdminDashboard section="orders" />} />
            <Route path="/admin/delivery" element={<AdminDashboard section="delivery" />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/add-product" element={<AddProduct />} />
          </Route>
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/orders" element={<Orders />} />
        </Route>
        {[401, 403, 404, 500, "missing-files"].map((status) => (
          <Route key={status} path={`/error/${status}`} element={<ErrorPage status={status} />} />
        ))}
        <Route path="*" element={<ErrorPage status={404} />} />
      </Routes>
      <Toaster />
    </>
  );
}

export default App;
