/**
 * Elevate AB Custom Code — Cart checkout shipping/taxes note
 * https://elevateab.app/
 *
 * Variation: inject "Shipping and taxes calculated at checkout" above checkout button.
 * Shipping links to /pages/shipping (same tab).
 *
 * Paste into Elevate → Custom Code Experiment → Variation → JavaScript
 * Pair with cart-checkout-shipping-taxes-note.css in the CSS field.
 *
 * Pathnames: * (recommended — cart drawer opens on any page) or /cart
 */
(function () {
  'use strict';

  var NOTE_CLASS = 'eab-cart-shipping-taxes-note';
  var NOTE_ATTR = 'data-eab-cart-shipping-note';
  var SHIPPING_FALLBACK = '/pages/shipping';
  var COPY_AFTER_LINK = ' and taxes calculated at checkout';

  function resolveShippingUrl() {
    var link = document.querySelector('a[href*="/pages/shipping"]');
    if (link && link.getAttribute('href')) {
      return link.getAttribute('href');
    }
    return SHIPPING_FALLBACK;
  }

  function buildNoteElement(shippingUrl) {
    var row = document.createElement('div');
    row.className = 'cart__item-row ajaxcart__note cart__shipping-taxes-note ' + NOTE_CLASS;
    row.setAttribute(NOTE_ATTR, '1');

    var small = document.createElement('small');
    var anchor = document.createElement('a');
    anchor.href = shippingUrl;
    anchor.textContent = 'Shipping';

    small.appendChild(anchor);
    small.appendChild(document.createTextNode(COPY_AFTER_LINK));
    row.appendChild(small);
    return row;
  }

  function isVisibleNote(el) {
    if (!el) return false;
    if (el.classList.contains(NOTE_CLASS) || el.getAttribute(NOTE_ATTR) === '1') {
      return window.getComputedStyle(el).display !== 'none';
    }
    if (el.classList.contains('cart__shipping-taxes-note')) {
      return el.classList.contains('cart__shipping-taxes-note--theme-enabled');
    }
    return false;
  }

  function hasNoteNear(wrapper) {
    if (!wrapper || !wrapper.parentElement) return false;
    var prev = wrapper.previousElementSibling;
    if (!prev) return false;
    return isVisibleNote(prev);
  }

  function injectBeforeCheckout(wrapper, shippingUrl) {
    if (!wrapper || hasNoteNear(wrapper)) return false;
    wrapper.parentElement.insertBefore(buildNoteElement(shippingUrl), wrapper);
    return true;
  }

  function injectAll() {
    var shippingUrl = resolveShippingUrl();
    var wrappers = document.querySelectorAll('.cart__checkout-wrapper');
    var injected = 0;

    wrappers.forEach(function (wrapper) {
      var form = wrapper.closest('form');
      if (!form) return;

      var isCartDrawer = form.id === 'CartDrawerForm' || form.getAttribute('data-location') === 'cart-drawer';
      var isCartPage = window.location.pathname.indexOf('/cart') === 0;

      if (isCartDrawer || isCartPage) {
        if (injectBeforeCheckout(wrapper, shippingUrl)) injected += 1;
      }
    });

    return injected;
  }

  function scheduleInject() {
    injectAll();
  }

  function observeCartDom() {
    if (typeof MutationObserver === 'undefined') return;

    var root = document.getElementById('CartDrawer') || document.body;
    var timer;

    var observer = new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(scheduleInject, 80);
    });

    observer.observe(root, { childList: true, subtree: true });
  }

  function onReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  onReady(function () {
    scheduleInject();
    observeCartDom();
    document.addEventListener('shopify:section:load', scheduleInject);
    document.addEventListener('cart:updated', scheduleInject);
  });
})();
