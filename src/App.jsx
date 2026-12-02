import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import CustomerProtectedRoute from "./components/CustomerProtectedRoute";

import { AuthProvider } from "./context/AuthContext";
import { CustomerAuthProvider } from "./context/CustomerAuthContext";

import Home from "./pages/Home";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import About from "./pages/About";
import Cart from "./pages/Cart";
import Favourites from "./pages/Favourites";
import ProductDetails from "./pages/ProductDetails";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import OrderHistory from "./pages/OrderHistory";

// IMPORTANT: Match the actual filename casing.
import OrderDetails from "./pages/orderdetails";

import AdminLogin from "./pages/AdminLogin";
import CustomerRegister from "./pages/CustomerRegister";
import CustomerLogin from "./pages/CustomerLogin";
import CustomerProfile from "./pages/CustomerProfile";

import AdminDashboard from "./pages/AdminDashboard";
import AdminOrders from "./pages/AdminOrders";
import AdminProducts from "./pages/AdminProducts";
import AdminCategories from "./pages/AdminCategories";
import AdminPromotionBanners from "./pages/AdminPromotionBanners";

function App() {
  return (
    <AuthProvider>
      <CustomerAuthProvider>
        <>
          <Navbar />

          <Routes>
            {/* Admin Login */}
            <Route
              path="/admin/login"
              element={<AdminLogin />}
            />

            {/* Customer Authentication */}
            <Route
              path="/customer/register"
              element={<CustomerRegister />}
            />

            <Route
              path="/customer/login"
              element={<CustomerLogin />}
            />

            {/* Protected Customer Profile */}
            <Route
              path="/customer/profile"
              element={
                <CustomerProtectedRoute>
                  <CustomerProfile />
                </CustomerProtectedRoute>
              }
            />

            {/* Protected Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute>
                  <AdminOrders />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/products"
              element={
                <ProtectedRoute>
                  <AdminProducts />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/categories"
              element={
                <ProtectedRoute>
                  <AdminCategories />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/promotions"
              element={
                <ProtectedRoute>
                  <AdminPromotionBanners />
                </ProtectedRoute>
              }
            />

            {/* Public Storefront Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/about" element={<About />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/favourites" element={<Favourites />} />

            <Route
              path="/products/:id"
              element={<ProductDetails />}
            />

            <Route path="/checkout" element={<Checkout />} />

            <Route
              path="/orderconfirmation"
              element={<OrderConfirmation />}
            />

            <Route path="/orders" element={<OrderHistory />} />

            <Route
              path="/orders/:id"
              element={<OrderDetails />}
            />
          </Routes>

          <Footer />
        </>
      </CustomerAuthProvider>
    </AuthProvider>
  );
}

export default App;