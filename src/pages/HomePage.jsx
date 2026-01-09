import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { formatCurrency } from '../utils/currency';
import ProductImage from '../components/ProductImage';
import './HomePage.css';

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const response = await axios.get('https://e-commerce-lsnp.onrender.com/api/products?featured=true&limit=6');
      setFeaturedProducts(response.data.products);
    } catch (error) {
      console.error('Error fetching featured products:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="homepage">
      <section className="hero">
        <div className="hero-content">
          <h1>Welcome to Our E-Commerce Store</h1>
          <p>Discover amazing products at great prices. Shop with confidence in India! 🇮🇳</p>
          <Link to="/products" className="btn btn-primary">
            Shop Now
          </Link>
        </div>
      </section>

      <section className="featured-products">
        <div className="container">
          <h2>Featured Products</h2>
          {loading ? (
            <div className="loading">Loading...</div>
          ) : (
            <div className="products-grid">
              {featuredProducts.length > 0 ? (
                featuredProducts.map((product) => (
                  <div key={product._id} className="product-card">
                    <Link to={`/products/${product._id}`}>
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        className="product-image"
                        fallback="https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop&q=80"
                      />
                      <div className="product-info">
                        <h3>{product.name}</h3>
                        <p className="product-price">{formatCurrency(product.price)}</p>
                        {product.stock > 0 ? (
                          <span className="in-stock">In Stock</span>
                        ) : (
                          <span className="out-of-stock">Out of Stock</span>
                        )}
                      </div>
                    </Link>
                  </div>
                ))
              ) : (
                <p>No featured products available</p>
              )}
            </div>
          )}
          <div className="view-all">
            <Link to="/products" className="btn btn-secondary">
              View All Products
            </Link>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <div className="features-grid">
            <div className="feature">
              <h3>Free Shipping</h3>
              <p>On orders over ₹5000</p>
            </div>
            <div className="feature">
              <h3>Secure Payment</h3>
              <p>100% secure transactions</p>
            </div>
            <div className="feature">
              <h3>Easy Returns</h3>
              <p>7-day return policy</p>
            </div>
            <div className="feature">
              <h3>24/7 Support</h3>
              <p>Always here to help</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
