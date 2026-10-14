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
   * Submits a new pre-order to the backend.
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
        throw new Error(data.errors ? data.errors.join(', ') : (data.error || 'Pre-order submission failed.'));
      }
      return data;
    } catch (err) {
      console.error('[Macrion API] Pre-order submission error:', err);
      throw err;
    }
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
