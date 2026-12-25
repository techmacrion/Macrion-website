/**
 * Macrion API Service Client
 * Handles communication with the backend REST endpoints.
 */

const API_BASE_URL = window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1')
  ? `${window.location.origin}/api`
  : '/api';

export const ApiService = {
  /**
   * Fetches product specifications and finish variants.
   */
  async getProductData() {
    try {
      const response = await fetch(`${API_BASE_URL}/product`);
      if (!response.ok) throw new Error(`HTTP error ${response.status}`);
      return await response.json();
    } catch (err) {
      console.warn('[Macrion API] Could not connect to backend, using fallback data:', err);
      return null;
    }
  },

  /**
   * Submits a new order to the backend.
   */
  async submitPreorder(orderData) {
    try {
      const response = await fetch(`${API_BASE_URL}/preorders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      });
      const data = await response.json();
      if (!response.ok) {
        const error = new Error(data.error || 'Please check the highlighted fields.');
        error.fields = data.field_errors || {};
        throw error;
      }
      return data;
    } catch (err) {
      console.error('[Macrion API] Order submission error:', err);
      throw err;
    }
  },

  /**
   * Looks up the city and state for a PIN code.
   * Returns null if there is no such PIN; throws if the lookup itself failed.
   */
  async lookupPincode(pincode, signal) {
    const response = await fetch(`${API_BASE_URL}/pincode/${pincode}`, { signal });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`HTTP error ${response.status}`);
    return (await response.json()).data;
  },

  /**
   * Finds an order by its reference plus the email or mobile used to place it.
   */
  async trackOrder(orderRef, contact) {
    const response = await fetch(`${API_BASE_URL}/orders/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_ref: orderRef, contact })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not look up the order.');
    return data.order;
  },

  /**
   * Subscribes an email to the waitlist / newsletter.
   */
  async subscribeNewsletter(email) {
    try {
      const response = await fetch(`${API_BASE_URL}/newsletter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to subscribe.');
      }
      return data;
    } catch (err) {
      console.error('[Macrion API] Newsletter error:', err);
      throw err;
    }
  }
};
