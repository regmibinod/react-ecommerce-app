import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import Products from "./Products";

import { getCategories } from "../services/productApi";
import { getActivePromotionBanners } from "../services/promotionBannerApi";

import "../styles/home.css";
import "../styles/promotioncarousel.css";

// Only allow internal storefront navigation.
const getSafeBannerLink = (link) => {
  if (
    typeof link === "string" &&
    link.startsWith("/") &&
    !link.startsWith("//") &&
    !link.includes("\\")
  ) {
    return link;
  }

  return "/products";
};

function Home() {
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  // Store active promotional banners from the database.
  const [banners, setBanners] = useState([]);
  const [bannersLoading, setBannersLoading] = useState(true);

  // Track the currently displayed promotional banner.
  const [currentSlide, setCurrentSlide] = useState(0);

  // Fetch categories and promotional banners.
  useEffect(() => {
    const fetchHomepageData = async () => {
      // Fetch categories.
      try {
        const categoryData = await getCategories();
        setCategories(categoryData);
      } catch (error) {
        console.error("Failed to load homepage categories:", error);
      } finally {
        setCategoriesLoading(false);
      }

      // Fetch active promotional banners.
      try {
        const bannerData = await getActivePromotionBanners();

        // Sort banners according to their display order.
        const sortedBanners = [...bannerData].sort(
          (a, b) => a.displayOrder - b.displayOrder,
        );

        setBanners(sortedBanners);
      } catch (error) {
        console.error("Failed to load promotional banners:", error);
      } finally {
        setBannersLoading(false);
      }
    };

    fetchHomepageData();
  }, []);

  // Automatically move to the next slide every five seconds.
  useEffect(() => {
    if (banners.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % banners.length);
    }, 5000);

    // Clean up the interval when the component unmounts.
    return () => clearInterval(interval);
  }, [banners.length]);

  // Move to the previous banner.
  const handlePrevious = () => {
    setCurrentSlide((previous) =>
      previous === 0 ? banners.length - 1 : previous - 1,
    );
  };

  // Move to the next banner.
  const handleNext = () => {
    setCurrentSlide((previous) => (previous + 1) % banners.length);
  };

  // Display the original hero if no active banners are available.
  const renderDefaultHero = () => (
    <section className="home-hero">
      <div className="hero-content">
        <span className="hero-label">WELCOME TO BinodShopZone</span>

        <h1>
          Discover Products
          <span> You'll Love.</span>
        </h1>

        <p>
          Explore our collection of products and discover something
          special for yourself. Shopping made simple, convenient
          and enjoyable.
        </p>

        <div className="hero-buttons">
          <Link to="/products" className="hero-btn primary-btn">
            Shop Now
          </Link>

          <Link to="/categories" className="hero-btn secondary-btn">
            Explore Categories
          </Link>
        </div>
      </div>

      <div className="hero-decoration">
        <div className="hero-circle">
          <span>🛍️</span>
        </div>

        <div className="hero-small-circle">✨</div>
      </div>
    </section>
  );

  // Render the dynamic promotional carousel.
  const renderPromotionCarousel = () => {
    const banner = banners[currentSlide];

    if (!banner) return null;

    return (
      <section
        className="promotion-carousel"
        aria-label="Store promotions"
      >
        {/* Responsive desktop and mobile promotional images */}
        <picture className="promotion-picture">
          <source
            media="(max-width: 768px)"
            srcSet={banner.mobileImageUrl}
          />

          <img
            src={banner.desktopImageUrl}
            alt={banner.title}
            className="promotion-banner-image"
          />
        </picture>

        {/* Promotional text and call-to-action button */}
        <div className="promotion-content">
          <div className="promotion-text">
            <span className="promotion-label">
              BINODSHOPZONE SPECIAL OFFER
            </span>

            <h1>{banner.title}</h1>

            {banner.description && (
              <p>{banner.description}</p>
            )}

            {banner.buttonText && (
              <Link
                to={getSafeBannerLink(banner.buttonLink)}
                className="promotion-button"
              >
                {banner.buttonText}
              </Link>
            )}
          </div>
        </div>

        {/* Previous and next navigation */}
        {banners.length > 1 && (
          <>
            <button
              type="button"
              className="promotion-arrow promotion-previous"
              onClick={handlePrevious}
              aria-label="Previous promotion"
            >
              &#10094;
            </button>

            <button
              type="button"
              className="promotion-arrow promotion-next"
              onClick={handleNext}
              aria-label="Next promotion"
            >
              &#10095;
            </button>
          </>
        )}

        {/* Slide indicators */}
        {banners.length > 1 && (
          <div className="promotion-indicators">
            {banners.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={
                  index === currentSlide
                    ? "promotion-indicator active"
                    : "promotion-indicator"
                }
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to promotion ${index + 1}`}
                aria-current={
                  index === currentSlide ? "true" : undefined
                }
              />
            ))}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="home-page">

      {/* Dynamic promotional carousel or original hero */}
      {bannersLoading
        ? renderDefaultHero()
        : banners.length > 0
          ? renderPromotionCarousel()
          : renderDefaultHero()}

      {/* Shopping benefits */}
      <section className="home-benefits">
        <div className="benefit-item">
          <span>🚚</span>
          <div>
            <h3>Convenient Shopping</h3>
            <p>Browse products with ease.</p>
          </div>
        </div>

        <div className="benefit-item">
          <span>🔒</span>
          <div>
            <h3>Simple Checkout</h3>
            <p>Enjoy a straightforward checkout experience.</p>
          </div>
        </div>

        <div className="benefit-item">
          <span>💳</span>
          <div>
            <h3>Easy Ordering</h3>
            <p>Manage your shopping cart effortlessly.</p>
          </div>
        </div>
      </section>

      {/* Dynamic categories from the database */}
      <section className="home-categories">
        <div className="home-section-heading">
          <span>SHOP BY CATEGORY</span>
          <h2>Explore Our Categories</h2>
          <p>Discover our collections and find exactly what you need.</p>
        </div>

        {categoriesLoading ? (
          <p className="loading">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="loading">No categories available yet.</p>
        ) : (
          <div className="home-category-grid">
            {categories.map((category) => (
              <Link
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="home-category-card"
                key={category.id}
              >
                {category.imageUrl ? (
                  <img
                    src={category.imageUrl}
                    alt={category.name}
                    className="home-category-image"
                  />
                ) : (
                  <div className="home-category-placeholder">
                    🛍️
                  </div>
                )}

                <h3>{category.name}</h3>

                <p>
                  {category.description ||
                    `Explore our ${category.name} collection.`}
                </p>

                <span>Explore Collection →</span>
              </Link>
            ))}
          </div>
        )}

        <div className="home-category-footer">
          <Link to="/categories" className="hero-btn secondary-btn">
            View All Categories
          </Link>
        </div>
      </section>

      {/* Featured products */}
      <section className="home-products">
        <div className="home-section-heading">
          <span>OUR COLLECTION</span>
          <h2>Explore Our Products</h2>
          <p>Find something that matches your style and needs.</p>
        </div>

        <Products />
      </section>

    </div>
  );
}

export default Home;