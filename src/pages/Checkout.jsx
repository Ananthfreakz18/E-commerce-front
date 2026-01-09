import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatCurrency, FREE_SHIPPING_THRESHOLD, SHIPPING_COST, TAX_RATE } from '../utils/currency';
import './Checkout.css';

const Checkout = () => {
  const { user } = useAuth();
  const { cart, loadCart, clearCart } = useCart();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    paymentMethod: 'Credit Card'
  });
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!cart || !cart.items || cart.items.length === 0) {
      navigate('/cart');
      return;
    }

    // Pre-fill form with user address if available
    if (user.address) {
      setFormData(prev => ({
        ...prev,
        street: user.address.street || '',
        city: user.address.city || '',
        state: user.address.state || '',
        zipCode: user.address.zipCode || '',
        country: user.address.country || ''
      }));
    }
  }, [user, cart, navigate]);

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const validateForm = () => {
    const { street, city, state, zipCode, country } = formData;
    if (!street || !city || !state || !zipCode || !country) {
      toast.error('Please fill in all shipping address fields');
      return false;
    }
    return true;
  };

  const calculateTotals = () => {
    const itemsPrice = cart?.totalPrice || 0;
    const shippingPrice = itemsPrice > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
    const taxPrice = itemsPrice * TAX_RATE;
    const totalPrice = itemsPrice + shippingPrice + taxPrice;
    return { itemsPrice, shippingPrice, taxPrice, totalPrice };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      const { itemsPrice, shippingPrice, taxPrice, totalPrice } = calculateTotals();

      const shippingAddress = {
        street: formData.street,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        country: formData.country
      };

      const response = await axios.post('https://e-commerce-lsnp.onrender.com/api/orders', {
        shippingAddress,
        paymentMethod: formData.paymentMethod
      });

      // Mark order as paid (in a real app, this would be done after payment confirmation)
      await axios.put(`https://e-commerce-lsnp.onrender.com/api/orders/${response.data._id}/pay`);

      setOrderId(response.data._id);
      setOrderPlaced(true);
      await clearCart();
      toast.success('Order placed successfully!');
    } catch (error) {
      console.error('Error placing order:', error);
      const message = error.response?.data?.message || 'Failed to place order';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="checkout-page">
        <div className="container">
          <div className="order-confirmation">
            <h1>Order Confirmed!</h1>
            <p className="success-message">Thank you for your order.</p>
            <p>Order ID: {orderId}</p>
            <p>We'll send you a confirmation email shortly.</p>
            <div className="confirmation-actions">
              <button onClick={() => navigate('/account')} className="btn btn-primary">
                View Orders
              </button>
              <button onClick={() => navigate('/products')} className="btn btn-secondary">
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return null;
  }

  const { itemsPrice, shippingPrice, taxPrice, totalPrice } = calculateTotals();

  return (
    <div className="checkout-page">
      <div className="container">
        <h1>Checkout</h1>
        <form onSubmit={handleSubmit} className="checkout-form">
          <div className="checkout-content">
            <div className="shipping-section">
              <h2>Shipping Address</h2>
              <div className="form-group">
                <label>Street Address *</label>
                <input
                  type="text"
                  name="street"
                  value={formData.street}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>State *</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Zip Code *</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Country *</label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <h2>Payment Method</h2>
              <div className="form-group">
                <label>Payment Method *</label>
                <select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleInputChange}
                  required
                >
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="UPI">UPI (PhonePe, GPay, Paytm)</option>
                  <option value="Net Banking">Net Banking</option>
                  <option value="Cash on Delivery">Cash on Delivery</option>
                </select>
              </div>

              <button type="submit" disabled={loading} className="btn btn-submit">
                {loading ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>

            <div className="order-summary">
              <h2>Order Summary</h2>
              <div className="summary-items">
                {cart.items.map((item) => (
                  <div key={item._id} className="summary-item">
                    <div className="item-info">
                      <span className="item-name">{item.product?.name}</span>
                      <span className="item-quantity">Qty: {item.quantity}</span>
                    </div>
                    <span className="item-price">
                      {formatCurrency((item.price || 0) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="summary-totals">
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(itemsPrice)}</span>
                </div>
                <div className="summary-row">
                  <span>Shipping:</span>
                  <span>{shippingPrice > 0 ? formatCurrency(shippingPrice) : 'Free'}</span>
                </div>
                <div className="summary-row">
                  <span>Tax (GST 18%):</span>
                  <span>{formatCurrency(taxPrice)}</span>
                </div>
                <div className="summary-row total">
                  <span>Total:</span>
                  <span>{formatCurrency(totalPrice)}</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
