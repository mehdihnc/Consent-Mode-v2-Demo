(function () {
  var measurementId = "G-0WCR6V3RGL";

  if (typeof window.gtag !== "function") {
    console.warn("gtag is not available; GA4 cannot start.");
    return;
  }

  function emitPageView() {
    window.gtag("config", measurementId, { send_page_view: false });
    window.gtag("event", "page_view", {
      page_location: window.location.href,
      page_title: document.title,
    });
    console.info("GA4 page_view emitted after consent.");
  }

  function onConsentGranted() {
    emitPageView();
    window.removeEventListener("consent-granted", onConsentGranted);
  }

  if (window.__consentState === "granted") {
    emitPageView();
  } else {
    window.addEventListener("consent-granted", onConsentGranted, { once: true });
  }
})();
