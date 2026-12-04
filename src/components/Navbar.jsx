import { NavLink, useNavigate } from "react-router-dom";
import { useContext, useEffect, useState } from "react";

import "../styles/navbar.css";

import { CartContext } from "../context/CartContex";
import { FavouriteContext } from "../context/FavouriteContext";
import { useAuth } from "../context/AuthContext";
import { useCustomerAuth } from "../context/CustomerAuthContext";

import { getCategories } from "../services/productApi";

function Navbar() {
  const navigate = useNavigate();

  const { cart } = useContext(CartContext);
  const { favourites } = useContext(FavouriteContext);

  // Get Admin authentication information.
  const { isAuthenticated, adminUser, logout } = useAuth();

  // Get Customer authentication information.
  const {
    isCustomerAuthenticated,
    customerUser,
    logoutCustomer,
  } = useCustomerAuth();

  // Store categories retrieved from the backend.
  const [categories, setCategories] = useState([]);

  // Track whether the mobile navigation menu is open.
  const [menuOpen, setMenuOpen] = useState(false);

  // Track whether the category dropdown is open.
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  // Calculate the total number of items in the cart.
  const totalCartItems = cart.reduce(
    (acc, current) => acc + current.quantity,
    0
  );

  // Calculate the total number of favourite products.
  const totalNumberOfFavourites = favourites.length;

  // Retrieve categories from SQL Server through the API.
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        console.error("Error fetching navbar categories:", error);
      }
    };

    fetchCategories();
  }, []);

  // Close the mobile navigation menu.
  const closeMenu = () => {
    setMenuOpen(false);
    setCategoriesOpen(false);
  };

  // Log out the Admin and return to the storefront.
  const handleAdminLogout = () => {
    logout();
    closeMenu();
    navigate("/", { replace: true });
  };

  // Log out the Customer and return to the storefront.
  const handleCustomerLogout = () => {
    logoutCustomer();
    closeMenu();
    navigate("/", { replace: true });
  };

  return (
    <nav className="main-navbar">
      {/* Website logo */}
      <div className="logo">
        <NavLink to="/" onClick={closeMenu} aria-label="BinodShopZone Home">
          <img
            src="/binodshopzone-logo.jpg"
            alt="BinodShopZone"
            className="navbar-logo"
          />
        </NavLink>
      </div>

      {/* Main navigation links */}
      <ul className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}>
        <li>
          <NavLink to="/" onClick={closeMenu}>
            Home
          </NavLink>
        </li>

        <li>
          <NavLink to="/products" onClick={closeMenu}>
            Products
          </NavLink>
        </li>

        {/* Dynamic category navigation */}
        <li
          className="nav-category-item"
          onMouseEnter={() => setCategoriesOpen(true)}
          onMouseLeave={() => setCategoriesOpen(false)}
        >
          <button
            type="button"
            className="nav-category-toggle"
            onClick={() => setCategoriesOpen((previous) => !previous)}
            aria-expanded={categoriesOpen}
          >
            Categories <span>▾</span>
          </button>

          {categoriesOpen && (
            <ul className="nav-category-dropdown">
              <li>
                <NavLink to="/categories" onClick={closeMenu}>
                  All Categories
                </NavLink>
              </li>

              {categories.map((category) => (
                <li key={category.id}>
                  <NavLink
                    to={`/products?category=${encodeURIComponent(category.name)}`}
                    onClick={closeMenu}
                  >
                    {category.name}
                  </NavLink>
                </li>
              ))}
            </ul>
          )}
        </li>

        <li>
          <NavLink to="/about" onClick={closeMenu}>
            About
          </NavLink>
        </li>

        <li>
          <NavLink to="/orders" onClick={closeMenu}>
            My Orders
          </NavLink>
        </li>

        {/* Customer authentication navigation */}
        {isCustomerAuthenticated ? (
          <>
            <li className="nav-admin-user">
              <span>
                Welcome, {customerUser?.fullName || "Customer"}
              </span>
            </li>

            <li>
              <button
                type="button"
                className="nav-logout-button"
                onClick={handleCustomerLogout}
              >
                Logout
              </button>
            </li>
          </>
        ) : (
          <>
            <li>
              <NavLink to="/customer/login" onClick={closeMenu}>
                Customer Sign In
              </NavLink>
            </li>

            <li>
              <NavLink to="/customer/register" onClick={closeMenu}>
                Register
              </NavLink>
            </li>
          </>
        )}

        {/* Admin authentication navigation */}
        {isAuthenticated ? (
          <>
            <li>
              <NavLink to="/admin" onClick={closeMenu}>
                Admin Dashboard
              </NavLink>
            </li>

            <li className="nav-admin-user">
              <span>
                Welcome, {adminUser?.fullName || "Admin"}
              </span>
            </li>

            <li>
              <button
                type="button"
                className="nav-logout-button"
                onClick={handleAdminLogout}
              >
                Admin Logout
              </button>
            </li>
          </>
        ) : (
          <li>
            <NavLink to="/admin/login" onClick={closeMenu}>
              Admin Demo
            </NavLink>
          </li>
        )}
      </ul>

      {/* Favourite and shopping cart icons */}
      <div className="nav-icons">
        <NavLink to="/favourites" aria-label="Favourites">
          {totalNumberOfFavourites >= 1 ? "❤️" : "♡"}

          {totalNumberOfFavourites > 0 && (
            <span>{totalNumberOfFavourites}</span>
          )}
        </NavLink>

        <NavLink to="/cart" aria-label="Shopping cart">
          🛒

          {totalCartItems > 0 && <span>{totalCartItems}</span>}
        </NavLink>
      </div>

      {/* Mobile hamburger menu button */}
      <button
        className="menu-toggle"
        onClick={() => setMenuOpen((previous) => !previous)}
        aria-label={
          menuOpen ? "Close navigation menu" : "Open navigation menu"
        }
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>
    </nav>
  );
}

export default Navbar;