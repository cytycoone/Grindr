const MEASUREMENT_ID = "G-3ZJKH4GWHP";
window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}
// Default analytics and ad consent to denied so we are compliant with privacy
gtag("consent", "default", {
  analytics_storage: "denied",
  ad_storage: "denied",
});

gtag("js", new Date());
gtag("config", MEASUREMENT_ID, { anonymize_ip: true });

// Listen to the OneTrustGroupsUpdated event emmited by the OneTrust popup
window.addEventListener("OneTrustGroupsUpdated", (event) => {
  if (event && Array.isArray(event.detail)) {
    // According to this documentation, if consent is granted,
    // the active group should contain the string ",C0002,":
    // https://my.onetrust.com/articles/en_US/Knowledge/UUID-301b21c8-a73a-05e8-175a-36c9036728dc
    const hasGrantedConsent = event.detail.some(
      (element) => element === "C0002"
    );
    // Update gtag consent base on hasGrantedConsent
    gtag("consent", "update", {
      analytics_storage: hasGrantedConsent ? "granted" : "denied",
      ad_storage: hasGrantedConsent ? "granted" : "denied",
    });
    // Disable or enable measurement base on hasGrantedConsent.
    // If hasGrantedConsent is true, we should NOT disable measurement, therefore we are inverting the condition here.
    window[`ga-disable-${MEASUREMENT_ID}`] = !hasGrantedConsent;
  }
});
