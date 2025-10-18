(function () {
  var dataLayer = (window.dataLayer = window.dataLayer || []);

  function gtag() {
    dataLayer.push(arguments);
  }

  window.gtag = window.gtag || gtag;

  var consentDefaults = {
    ad_storage: "denied",
    analytics_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  };

  var consentGranted = {
    ad_storage: "granted",
    analytics_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
  };

  function applyDefaultConsent() {
    window.__consentState = "denied";
    window.gtag("consent", "default", consentDefaults);
  }

  function applyGrantedConsent() {
    if (window.__consentState === "granted") {
      return;
    }

    window.__consentState = "granted";
    window.gtag("consent", "update", consentGranted);
    window.dispatchEvent(new Event("consent-granted"));
  }

  window.updateConsent = applyGrantedConsent;

  window.resetConsent = function () {
    applyDefaultConsent();
    window.dispatchEvent(new Event("consent-denied"));
  };

  if (typeof window.__consentState === "undefined") {
    window.gtag("js", new Date());
    applyDefaultConsent();
  }
})();
