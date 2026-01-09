// Currency formatting utility for Indian Rupees
export const formatCurrency = (amount) => {
  return `₹${parseFloat(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
};

export const FREE_SHIPPING_THRESHOLD = 5000; // ₹5000 for free shipping
export const SHIPPING_COST = 100; // ₹100 shipping cost
export const TAX_RATE = 0.18; // 18% GST in India
