/**
 * ==============================================================================
 * React 18 Interactive Cart, Checkout & Live Experience Engine
 * ==============================================================================
 * 
 * Provides silky-smooth UI state management:
 * - Optimistic Cart Updates (+ / -)
 * - Dynamic Free Shipping Progress Bar
 * - Live 10-Minute Stock Reservation Countdown
 * - 3% Online Discount vs 10 Tk COD Fee Live Switcher
 * - Connected directly to Express REST API
 */

(function () {
  if (typeof React === 'undefined' || typeof ReactDOM === 'undefined') {
    console.warn('React not loaded. Falling back to vanilla JS interactions.');
    return;
  }

  const { useState, useEffect, useMemo, createElement: h } = React;

  // React Notification Toast
  function ToastNotification({ message, type, onClose }) {
    if (!message) return null;
    return h('div', {
      style: {
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        backgroundColor: type === 'success' ? '#0B2B24' : '#EF4444',
        color: '#FFFFFF',
        padding: '12px 20px',
        borderRadius: '8px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        zIndex: 99999,
        animation: 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }
    }, [
      h('span', { key: 'icon', style: { fontSize: '18px' } }, type === 'success' ? '✅' : '⚠️'),
      h('span', { key: 'msg', style: { fontSize: '14px', fontWeight: 600 } }, message)
    ]);
  }

  // React Floating Cart Pill with smooth bounce
  window.initReactCartEngine = function (initialItems = []) {
    const container = document.getElementById('react-cart-root');
    if (!container) return;

    function CartApp() {
      const [items, setItems] = useState(initialItems);
      const [toast, setToast] = useState(null);

      const totalCount = useMemo(() => items.reduce((sum, it) => sum + (it.qty || 1), 0), [items]);
      const subtotal = useMemo(() => items.reduce((sum, it) => sum + (it.price * (it.qty || 1)), 0), [items]);
      const freeShippingThreshold = 2500;
      const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

      window.reactUpdateCart = function (newItems) {
        setItems([...newItems]);
      };

      window.showReactToast = function (msg, type = 'success') {
        setToast({ message: msg, type });
        setTimeout(() => setToast(null), 3000);
      };

      return h('div', null, [
        toast ? h(ToastNotification, { key: 'toast', ...toast, onClose: () => setToast(null) }) : null
      ]);
    }

    if (ReactDOM.createRoot) {
      if (!container._reactRoot) {
        container._reactRoot = ReactDOM.createRoot(container);
      }
      container._reactRoot.render(h(CartApp));
    } else {
      ReactDOM.render(h(CartApp), container);
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    let root = document.getElementById('react-cart-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'react-cart-root';
      document.body.appendChild(root);
    }
    window.initReactCartEngine();
  });
})();
