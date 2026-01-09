import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { formatCurrency } from '../utils/currency';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    image: '',
    featured: false
  });
  const [editingProduct, setEditingProduct] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);

  useEffect(() => {
    if (activeTab === 'products') {
      fetchProducts();
    } else if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('https://e-commerce-lsnp.onrender.com/api/products?limit=100');
      setProducts(response.data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get('https://e-commerce-lsnp.onrender.com/api/orders/admin/all');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleProductInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProductForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const productData = {
        ...productForm,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock)
      };

      if (editingProduct) {
        await axios.put(`https://e-commerce-lsnp.onrender.com/api/products/${editingProduct._id}`, productData);
        toast.success('Product updated successfully');
      } else {
        await axios.post('https://e-commerce-lsnp.onrender.com/api/products', productData);
        toast.success('Product created successfully');
      }

      setProductForm({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: '',
        image: '',
        featured: false
      });
      setEditingProduct(null);
      setShowProductForm(false);
      fetchProducts();
    } catch (error) {
      const message = error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || 'Failed to save product';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      stock: product.stock.toString(),
      image: product.image || '',
      featured: product.featured || false
    });
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await axios.delete(`https://e-commerce-lsnp.onrender.com/api/products/${productId}`);
      toast.success('Product deleted successfully');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const handleDeliverOrder = async (orderId) => {
    try {
      await axios.put(`https://e-commerce-lsnp.onrender.com/api/orders/${orderId}/deliver`);
      toast.success('Order marked as delivered');
      fetchOrders();
    } catch (error) {
      toast.error('Failed to update order');
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="admin-dashboard">
      <div className="container">
        <h1>Admin Dashboard</h1>
        <div className="admin-tabs">
          <button
            className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            Products
          </button>
          <button
            className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            Orders
          </button>
        </div>

        <div className="admin-content">
          {activeTab === 'products' && (
            <div className="products-section">
              <div className="section-header">
                <h2>Manage Products</h2>
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setProductForm({
                      name: '',
                      description: '',
                      price: '',
                      category: '',
                      stock: '',
                      image: '',
                      featured: false
                    });
                    setShowProductForm(!showProductForm);
                  }}
                  className="btn btn-primary"
                >
                  {showProductForm ? 'Cancel' : 'Add New Product'}
                </button>
              </div>

              {showProductForm && (
                <form onSubmit={handleProductSubmit} className="product-form">
                  <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Product Name *</label>
                      <input
                        type="text"
                        name="name"
                        value={productForm.name}
                        onChange={handleProductInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Category *</label>
                      <input
                        type="text"
                        name="category"
                        value={productForm.category}
                        onChange={handleProductInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Description *</label>
                    <textarea
                      name="description"
                      value={productForm.description}
                      onChange={handleProductInputChange}
                      required
                      rows="4"
                    ></textarea>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Price *</label>
                      <input
                        type="number"
                        step="0.01"
                        name="price"
                        value={productForm.price}
                        onChange={handleProductInputChange}
                        required
                        min="0"
                      />
                    </div>
                    <div className="form-group">
                      <label>Stock *</label>
                      <input
                        type="number"
                        name="stock"
                        value={productForm.stock}
                        onChange={handleProductInputChange}
                        required
                        min="0"
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Image URL</label>
                    <input
                      type="url"
                      name="image"
                      value={productForm.image}
                      onChange={handleProductInputChange}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                  <div className="form-group">
                    <label>
                      <input
                        type="checkbox"
                        name="featured"
                        checked={productForm.featured}
                        onChange={handleProductInputChange}
                      />
                      Featured Product
                    </label>
                  </div>
                  <button type="submit" disabled={loading} className="btn btn-submit">
                    {loading ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
                  </button>
                </form>
              )}

              {loading ? (
                <div className="loading">Loading products...</div>
              ) : (
                <div className="products-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Image</th>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Featured</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr key={product._id}>
                          <td>
                            <img
                              src={product.image || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop&auto=format&q=90'}
                              alt={product.name || 'Product'}
                              className="product-thumb"
                              onError={(e) => {
                                e.target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop&auto=format&q=90';
                              }}
                            />
                          </td>
                          <td>{product.name}</td>
                          <td>{product.category}</td>
                          <td>{formatCurrency(product.price)}</td>
                          <td>{product.stock}</td>
                          <td>{product.featured ? 'Yes' : 'No'}</td>
                          <td>
                            <div className="action-buttons">
                              <button
                                onClick={() => handleEditProduct(product)}
                                className="btn btn-edit"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product._id)}
                                className="btn btn-delete"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {products.length === 0 && (
                    <p className="empty-state">No products found</p>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="orders-section">
              <h2>All Orders</h2>
              {loading ? (
                <div className="loading">Loading orders...</div>
              ) : (
                <div className="orders-list">
                  {orders.map((order) => (
                    <div key={order._id} className="order-card">
                      <div className="order-header">
                        <div>
                          <h3>Order #{order._id.slice(-8).toUpperCase()}</h3>
                          <p className="order-date">{formatDate(order.createdAt)}</p>
                          <p className="order-user">
                            Customer: {order.user?.name || 'N/A'} ({order.user?.email || 'N/A'})
                          </p>
                        </div>
                        <div className="order-status">
                          <span className={`status-badge ${order.isPaid ? 'paid' : 'unpaid'}`}>
                            {order.isPaid ? 'Paid' : 'Unpaid'}
                          </span>
                          <span className={`status-badge ${order.isDelivered ? 'delivered' : 'pending'}`}>
                            {order.isDelivered ? 'Delivered' : 'Pending'}
                          </span>
                        </div>
                      </div>
                      <div className="order-items">
                        {order.orderItems.map((item, index) => (
                          <div key={index} className="order-item">
                              <img
                                src={item.image || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=150&h=150&fit=crop&auto=format&q=90'}
                                alt={item.name || 'Product'}
                                className="order-item-image"
                                onError={(e) => {
                                  e.target.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=150&h=150&fit=crop&auto=format&q=90';
                                }}
                              />
                            <div className="order-item-info">
                              <h4>{item.name}</h4>
                              <p>Quantity: {item.quantity} × {formatCurrency(item.price)}</p>
                            </div>
                            <div className="order-item-total">
                              {formatCurrency(item.price * item.quantity)}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="order-footer">
                        <div className="order-shipping">
                          <p><strong>Shipping Address:</strong></p>
                          <p>
                            {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
                            {order.shippingAddress.state} {order.shippingAddress.zipCode},{' '}
                            {order.shippingAddress.country}
                          </p>
                          <p><strong>Payment:</strong> {order.paymentMethod}</p>
                        </div>
                        <div className="order-actions">
                          <p className="order-total"><strong>Total: {formatCurrency(order.totalPrice)}</strong></p>
                          {!order.isDelivered && (
                            <button
                              onClick={() => handleDeliverOrder(order._id)}
                              className="btn btn-deliver"
                            >
                              Mark as Delivered
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && (
                    <p className="empty-state">No orders found</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
