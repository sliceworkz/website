/*
 * Google Analytics, only with the visitor's consent (Google's Consent Mode v2, basic: Google's tag is not even loaded
 * before the visitor accepts).
 * - A banner asks once: "Decline" and "Accept", equally prominent. The choice is kept for 6 months in localStorage
 *   (sliceworkz-consent), then asked again. Without a choice nothing is measured.
 * - Google's tag is loaded on the production site only (sliceworkz.com): a local preview and any other address show
 *   the banner and keep the choice, but never send anything to Google.
 * - Any element with data-cookie-settings (the footer's "Cookie settings") opens the banner again. Declining after
 *   accepting removes Google Analytics' cookies and reloads the page, so Google's tag is gone.
 * Every page loads it (<script src="js/analytics.js" defer>); no page places Google's tag itself.
 */
(function () {
  var MEASUREMENT_ID = 'G-T4038M686Q';
  var PRODUCTION_HOST = 'sliceworkz.com';
  var KEY = 'sliceworkz-consent';
  var MAX_AGE = 182 * 24 * 60 * 60 * 1000;   // 6 months
  var script = document.currentScript;
  var policy = script ? new URL('../privacy-policy.html#cookies', script.src).href : '/privacy-policy.html#cookies';
  var live = location.hostname === PRODUCTION_HOST;
  var loaded = false;
  var banner = null;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
  });

  function stored() {
    try {
      var c = JSON.parse(window.localStorage.getItem(KEY));
      if (c && (c.choice === 'granted' || c.choice === 'denied') && Date.now() - c.at < MAX_AGE) return c.choice;
    } catch (e) { /* no storage (private window, blocked): ask again */ }
    return null;
  }

  function store(choice) {
    try { window.localStorage.setItem(KEY, JSON.stringify({ choice: choice, at: Date.now() })); } catch (e) { /* asked again next page */ }
  }

  function start() {
    gtag('consent', 'update', { analytics_storage: 'granted' });
    if (!live || loaded) return;
    loaded = true;
    gtag('js', new Date());
    gtag('config', MEASUREMENT_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEASUREMENT_ID;
    document.head.appendChild(tag);
  }

  function removeCookies() {
    var domains = ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0 || name === '_gid') {
        domains.forEach(function (d) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  function choose(choice) {
    store(choice);
    banner.hidden = true;
    if (choice === 'granted') {
      start();
    } else {
      gtag('consent', 'update', { analytics_storage: 'denied' });
      removeCookies();
      if (loaded) location.reload();
    }
  }

  function show(focus) {
    if (!banner) {
      banner = document.createElement('section');
      banner.className = 'consent-banner';
      banner.setAttribute('aria-label', 'Cookies');
      banner.innerHTML =
        '<p>May we use Google Analytics to see how visitors use our website? Google sets cookies for it; without your ' +
        'consent we measure nothing. <a href="' + policy + '">Privacy policy</a></p>' +
        '<div class="consent-actions">' +
        '<button type="button" class="btn btn-white" data-choice="denied">Decline</button>' +
        '<button type="button" class="btn btn-white" data-choice="granted">Accept</button>' +
        '</div>';
      banner.addEventListener('click', function (e) {
        var choice = e.target.getAttribute && e.target.getAttribute('data-choice');
        if (choice) choose(choice);
      });
      document.body.appendChild(banner);
    }
    banner.hidden = false;
    if (focus) banner.querySelector('button').focus();
  }

  document.addEventListener('click', function (e) {
    var settings = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (!settings) return;
    e.preventDefault();
    show(true);
  });

  var choice = stored();
  if (choice === 'granted') start();
  else if (choice === null) show(false);
})();
