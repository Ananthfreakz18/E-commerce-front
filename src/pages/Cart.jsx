import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatCurrency, FREE_SHIPPING_THRESHOLD, SHIPPING_COST, TAX_RATE } from '../utils/currency';
import './Cart.css';

const Cart = () => {
  const { user } = useAuth();
  const { cart, loading, updateCartItem, removeFromCart, loadCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (!cart) {
      loadCart();
    }
  }, [user, cart, navigate, loadCart]);

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      await updateCartItem(itemId, newQuantity);
      toast.success('Cart updated');
    } catch (error) {
      toast.error(error.message || 'Failed to update cart');
    }
  };

  const handleRemoveItem = async (itemId) => {
    if (window.confirm('Are you sure you want to remove this item?')) {
      try {
        await removeFromCart(itemId);
        toast.success('Item removed from cart');
      } catch (error) {
        toast.error(error.message || 'Failed to remove item');
      }
    }
  };

  if (loading) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="loading">Loading cart...</div>
        </div>
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <h1>Your Cart</h1>
          <div className="empty-cart">
            <p>Your cart is empty</p>
            <Link to="/products" className="btn btn-primary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1>Your Cart</h1>
        <div className="cart-content">
          <div className="cart-items">
            {cart.items.map((item) => (
              <div key={item._id} className="cart-item">
                <div className="item-image">
                  <img
                    src={item.product?.image || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=200&h=200&fit=crop&auto=format&q=90'}
                    alt={item.product?.name || 'Product'}
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=200&h=200&fit=crop&auto=format&q=90';
                    }}
                  />
                </div>
                <div className="item-details">
                  <h3>
                    <Link to={`/products/${item.product?._id}`}>
                      {item.product?.name}
                    </Link>
                  </h3>
                  <p className="item-price">{formatCurrency(item.price)} each</p>
                  {item.product?.stock < item.quantity && (
                    <p className="stock-warning">
                      Only {item.product.stock} available in stock
                    </p>
                  )}
                </div>
                <div className="item-quantity">
                  <div className="quantity-controls">
                    <button
                      onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="qty-btn"
                    >
                      -
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                      disabled={item.product?.stock <= item.quantity}
                      className="qty-btn"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="item-total">
                  <p className="total-price">
                    {formatCurrency((item.price || 0) * item.quantity)}
                  </p>
                  <button
                    onClick={() => handleRemoveItem(item._id)}
                    className="remove-btn"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>{formatCurrency(cart.totalPrice || 0)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping:</span>
              <span>
                {cart.totalPrice > FREE_SHIPPING_THRESHOLD ? 'Free' : formatCurrency(SHIPPING_COST)}
              </span>
            </div>
            <div className="summary-row">
              <span>Tax (GST 18%):</span>
              <span>{formatCurrency((cart.totalPrice || 0) * TAX_RATE)}</span>
            </div>
            <div className="summary-row total">
              <span>Total:</span>
              <span>
                {formatCurrency(
                  (cart.totalPrice || 0) +
                  (cart.totalPrice > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST) +
                  (cart.totalPrice || 0) * TAX_RATE
                )}
              </span>
            </div>
            {cart.totalPrice > FREE_SHIPPING_THRESHOLD && (
              <p className="free-shipping">🎉 You qualify for free shipping!</p>
            )}
            <Link to="/checkout" className="btn btn-checkout">
              Proceed to Checkout
            </Link>
            <Link to="/products" className="btn btn-continue">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
