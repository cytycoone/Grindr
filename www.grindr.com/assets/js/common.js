//set cookie
function setCookies() {
  if (typeof docCookies !== 'undefined') {
    docCookies.setItem("agreeCookiePolicy", "Yes", 31536e3, "/");
  }
  $("#cookieBanner").hide();
}

function toggleAppDownloadPopup() {
  var element = document.getElementById("app-download-popup");
  element.classList.toggle("hidden");
}

function openAppDownload() {
  var u = navigator.userAgent;
  var isAndroid = u.indexOf("Android") > -1 || u.indexOf("Adr") > -1; //android终端或者uc浏览器
  var isiOS = !!u.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/); //ios终端
  if (isAndroid) {
    window.open("https://app.appsflyer.com/com.grindrapp.android?pid=grindr_download_android_button");
    return;
  }
  if (isiOS) {
    window.open("https://app.appsflyer.com/id319881193?pid=grindr_download_ios_button");
    return;
  }
  toggleAppDownloadPopup();
}

$(function () {
  //get the year
  var date = new Date();
  var year = date.getFullYear();
  $(".js-year").html(year);

  //open and close menu
  $(".bottom-icon .for").click(function () {
    $(".nav").addClass("on");
  });
  $(".nav-close").click(function () {
    $(".nav").removeClass("on");
  });
  //Is it in the app?
  var url = new URL(location.href);
  if (url.searchParams.get("app") === "true") {
    sessionStorage.setItem("in_app", "Yes");
  }
  if (sessionStorage.getItem("in_app") === "Yes") {
    $("#navigation").hide();
  }
  //Whether to display the cookie policy prompt
  if (typeof docCookies !== 'undefined') {
    var has_cookie = docCookies.getItem("agreeCookiePolicy");
    if (has_cookie !== "Yes" && sessionStorage.getItem("in_app") !== "Yes") {
      $("#cookieBanner").show();
    }
  }

  $(".cookie-btn").click(setCookies);
  $(".app-download-popup-close").click(toggleAppDownloadPopup);

  var activeLink = window.location.pathname;
  $(".nav .nav-list li a").each(function (li) {
    if (activeLink === $(this).attr("href")) {
      $(this).parent("li").addClass("active");
    }
  });
  $(".bottom-icon a").each(function (a) {
    if (activeLink === $(this).attr("href")) {
      $(this).addClass("active");
    }
  });
});

/**
 * Show 'UPDATED' badge on privacy policy link in the nav bar
 */
$(function () {
  const PRIVACY_POLICY_VISITED_DATE_KEY = "privacy-policy-visited-date";
  const PRIVACY_POLICY_UPDATED_DATE = 1607403600888; // Dec 08, 2020

  if (Date.now() > 1000 * 60 * 60 * 24 * 60 + PRIVACY_POLICY_UPDATED_DATE) {
    // If it's been more than 60 days since last update,
    // we don't need to add the badge anymore
    return;
  }

  if (window.location.href.includes("privacy-policy")) {
    window.localStorage.setItem(PRIVACY_POLICY_VISITED_DATE_KEY, Date.now());
  }

  const visitedDate = window.localStorage.getItem(
    PRIVACY_POLICY_VISITED_DATE_KEY
  );
  if (!visitedDate || visitedDate < PRIVACY_POLICY_UPDATED_DATE) {
    $(".nav-link").each(function () {
      const link = $(this);
      if (link.data("nav") === "privacy-policy") {
        link.addClass("updated-nav-link");
      }
    });
  }
});

function addSmoothScroll(classSelector) {
  $(classSelector).on("click", function (event) {
    var sectionId = $(this).data("section");
    if (sectionId) {
      event.preventDefault();
      $("html, body").animate(
        { scrollTop: $(sectionId).offset().top - 20 },
        800,
        function () {
          if (history.pushState) {
            window.history.pushState(null, null, sectionId);
          } else {
            window.location.hash = sectionId;
          }
        }
      );
    }
  });
  // Scroll to content if url has a hash on page load
  if (window.location.hash) {
    $(window).scrollTop($(window.location.hash).offset().top - 20);
  }
}

const appHeight = () => {
  const doc = document.documentElement;
  doc.style.setProperty("--app-height", window.innerHeight + "px");
};
appHeight();