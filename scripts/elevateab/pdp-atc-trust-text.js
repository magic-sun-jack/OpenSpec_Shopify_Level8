/**
 * Elevate AB Custom Code — PDP trust line below Add to Cart
 * https://elevateab.app/
 *
 * Variation: inject trust/guarantee copy below Add to Cart on standard PDP.
 * Gated by #header-trust-badges-setting[data-show-trust-badges="true"].
 * Copy resolved via COPY_BY_MARKET (data-market-handle → hostname → default).
 *
 * Paste into Elevate → Custom Code Experiment → Variation → JavaScript
 * Pair with pdp-atc-trust-text.css in the CSS field.
 *
 * Pathnames: /products/*
 */
(function () {
  'use strict';

  var WRAP_CLASS = 'eab-pdp-atc-trust-text-wrap';
  var TRUST_ATTR = 'data-eab-pdp-atc-trust';
  var TRUST_SETTING_ID = 'header-trust-badges-setting';
  var DEFAULT_DESKTOP_COPY =
    'Lifetime warranty · Free shipping · 30-day returns · Secure checkout';
  var DEFAULT_MOBILE_COPY = 'Lifetime warranty · Free shipping · 30-day returns';

  var COPY_BY_MARKET = {
    us: { desktop: DEFAULT_DESKTOP_COPY, mobile: DEFAULT_MOBILE_COPY },
    eu: { desktop: DEFAULT_DESKTOP_COPY, mobile: DEFAULT_MOBILE_COPY },
    uk: { desktop: DEFAULT_DESKTOP_COPY, mobile: DEFAULT_MOBILE_COPY },
    canada: { desktop: DEFAULT_DESKTOP_COPY, mobile: DEFAULT_MOBILE_COPY },
    default: { desktop: DEFAULT_DESKTOP_COPY, mobile: DEFAULT_MOBILE_COPY }
  };

  var HOSTNAME_TO_MARKET = {
    'www.level8cases.com': 'us',
    'level8cases.com': 'us',
    'eu.level8cases.com': 'eu',
    'uk.level8cases.com': 'uk',
    'ca.level8cases.com': 'canada'
  };

  function isProductPage() {
    return window.location.pathname.indexOf('/products/') === 0;
  }

  function isTrustBadgesEnabled() {
    var settingEl = document.getElementById(TRUST_SETTING_ID);
    if (!settingEl) return false;
    return settingEl.getAttribute('data-show-trust-badges') === 'true';
  }

  function resolveMarket(form) {
    var handleEl = form && form.querySelector('[data-market-handle]');
    var handle = handleEl && handleEl.getAttribute('data-market-handle');
    if (handle && COPY_BY_MARKET[handle]) return handle;

    var host = (window.location.hostname || '').toLowerCase();
    if (HOSTNAME_TO_MARKET[host]) return HOSTNAME_TO_MARKET[host];

    return 'default';
  }

  function getCopy(form) {
    var market = resolveMarket(form);
    return COPY_BY_MARKET[market] || COPY_BY_MARKET.default;
  }

  function findAnchor(form) {
    var paymentButtons = form.querySelector('.payment-buttons');
    if (paymentButtons) return paymentButtons;

    return form.querySelector('#spk-payment-buttons-btn') || form.querySelector('button[name="add"]');
  }

  function buildTrustLine(copy) {
    var wrap = document.createElement('div');
    wrap.className = WRAP_CLASS;
    wrap.setAttribute(TRUST_ATTR, '1');

    var desktop = document.createElement('p');
    desktop.className = 'eab-pdp-atc-trust-text eab-pdp-atc-trust-text--desktop';
    desktop.textContent = copy.desktop;

    var mobile = document.createElement('p');
    mobile.className = 'eab-pdp-atc-trust-text eab-pdp-atc-trust-text--mobile';
    mobile.textContent = copy.mobile;

    wrap.appendChild(desktop);
    wrap.appendChild(mobile);
    return wrap;
  }

  function removeAllTrustLines() {
    document.querySelectorAll('[' + TRUST_ATTR + ']').forEach(function (el) {
      el.remove();
    });
  }

  function removeStaleTrustLines(form, anchor) {
    form.querySelectorAll('[' + TRUST_ATTR + '="1"]').forEach(function (el) {
      if (el.previousElementSibling !== anchor) el.remove();
    });
  }

  function injectIntoForm(form) {
    var anchor = findAnchor(form);
    if (!anchor) return false;

    var next = anchor.nextElementSibling;
    if (next && next.getAttribute(TRUST_ATTR) === '1') return false;

    removeStaleTrustLines(form, anchor);
    anchor.insertAdjacentElement('afterend', buildTrustLine(getCopy(form)));
    return true;
  }

  function injectAll() {
    if (!isProductPage()) return 0;

    if (!isTrustBadgesEnabled()) {
      removeAllTrustLines();
      return 0;
    }

    var forms = document.querySelectorAll('form.product-single__form');
    var injected = 0;

    forms.forEach(function (form) {
      if (injectIntoForm(form)) injected += 1;
    });

    return injected;
  }

  function observeProductDom() {
    if (typeof MutationObserver === 'undefined') return;

    var root =
      document.querySelector('[id^="ProductSection-"]') ||
      document.querySelector('.product-section') ||
      document.body;
    var timer;

    var observer = new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(injectAll, 80);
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
    injectAll();
    observeProductDom();
    document.addEventListener('shopify:section:load', injectAll);
  });
})();
