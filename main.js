'use strict';
const root=document.documentElement;
const toggle=document.querySelector('.theme');
const system=matchMedia('(prefers-color-scheme: dark)');
let theme;
try { theme=localStorage.getItem('theme') } catch {}
function applyTheme(){
  const dark=theme?theme==='dark':system.matches;
  root.dataset.theme=dark?'dark':'light';
  toggle.title=dark?'Switch to light mode':'Switch to dark mode';
  toggle.setAttribute('aria-label',toggle.title);
}
applyTheme();
toggle.hidden=false;
toggle.addEventListener('click',()=>{
  theme=root.dataset.theme==='dark'?'light':'dark';
  applyTheme();
  try {localStorage.setItem('theme',theme)} catch {}
});
system.addEventListener('change',applyTheme);
document.querySelector('#year').textContent=new Date().getFullYear();

const small=matchMedia('(max-width: 47.99rem)');
const menuButton=document.querySelector('.menu');
const navigation=document.querySelector('#navigation');
function menu(open){
  menuButton.hidden=!small.matches;
  menuButton.setAttribute('aria-expanded',String(open));
  navigation.hidden=small.matches&&!open;
}
menu(false);
small.addEventListener('change',()=>menu(false));
menuButton.addEventListener('click',()=>menu(navigation.hidden));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&small.matches&&!navigation.hidden){
    menu(false);
    menuButton.focus();
  }
});
document.addEventListener('focusin',event=>{
  if(small.matches&&!navigation.hidden&&!menuButton.parentElement.contains(event.target))menu(false);
});
document.addEventListener('click',event=>{
  if(!menuButton.parentElement.contains(event.target))menu(false);
});
// A direct visit has no Work scroll position to restore.
if(document.querySelector('[data-back]')&&!document.referrer.startsWith(location.origin+'/work.html')&&
   !document.referrer.startsWith(location.origin+'/case-studies/')&&!document.referrer.startsWith(location.origin+'/art-direction/')){
  try {sessionStorage.removeItem('workPosition')} catch {}
}
const category=new URLSearchParams(location.search).get('category');
if(['art-direction','product-design'].includes(category)){
  for(const a of document.querySelectorAll('[data-sibling],[data-back]')){
    const neighbor=a.getAttribute('data-'+category);
    if(neighbor==='')a.hidden=true;
    if(neighbor)a.href=neighbor;
    if(neighbor||a.hasAttribute('data-back'))a.search='?category='+category;
  }
}
for(const a of document.querySelectorAll('[data-back]')){
  a.addEventListener('click',()=>{
    try {sessionStorage.setItem('returnWork','1')}catch{}
  });
}
for(const img of document.querySelectorAll('picture img')){
  function failed(){
    const pic=img.closest('picture');
    if(!pic)return;
    if(pic.querySelector('source')){
      pic.querySelectorAll('source').forEach(source=>source.remove());
      img.src=img.getAttribute('src');
    }else{
      const message=document.createElement('span');
      message.className='unavailable';
      message.textContent='Image unavailable. '+img.alt;
      pic.replaceChildren(message);
      pic.classList.remove('zoom');
      for(const control of pic.closest('figure')?.querySelectorAll('.enlarge,[data-motion]')||[])control.hidden=true;
    }
  }
  img.addEventListener('error',failed);
  if(img.complete&&!img.naturalWidth)failed();
}


/* portfolio-analytics-v1 */
(function () {
  "use strict";

  const key = "portfolio-analytics-consent-v1";
  const ga = "G-YQWWY1YMDN";
  const clarity = "zzfoojli1r";
  const gpc = navigator.globalPrivacyControl === true;
  const production =
    location.hostname === "www.josephhuckabee.com" ||
    location.hostname === "josephhuckabee.com";

  let choice = null;
  let started = false;

  try {
    choice = localStorage.getItem(key);
  } catch (_) {}

  function load(src) {
    const script = document.createElement("script");
    script.async = true;
    script.src = src;
    document.head.appendChild(script);
  }

  function startAnalytics() {
    if (started || gpc || !production) return;
    if (/^\/contact(?:\.html)?\/?$/.test(location.pathname)) return;
    if (location.search) return;

    started = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };

    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });

    window.gtag("js", new Date());

    window.gtag("config", ga, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname
    });

    load("https://www.googletagmanager.com/gtag/js?id=" + ga);

    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };

    window.clarity("consentv2", {
      ad_Storage: "denied",
      analytics_Storage: "granted"
    });

    load("https://www.clarity.ms/tag/" + clarity);
  }

  function clearAnalyticsCookies() {
    document.cookie.split(";").forEach(function (item) {
      const name = item.split("=")[0].trim();

      if (/^(_ga($|_)|_clck$|_clsk$)/.test(name)) {
        ["", "; domain=.josephhuckabee.com"].forEach(function (domain) {
          document.cookie = name +
            "=; Max-Age=0; path=/" + domain;
        });
      }
    });
  }

  function save(value) {
    choice = value;

    try {
      localStorage.setItem(key, value);
    } catch (_) {}

    if (value === "accepted") {
      startAnalytics();
    } else {
      window["ga-disable-" + ga] = true;

      if (window.gtag) {
        window.gtag("consent", "update", {
          analytics_storage: "denied"
        });
      }

      if (window.clarity) {
        window.clarity("consentv2", {
          ad_Storage: "denied",
          analytics_Storage: "denied"
        });
      }

      clearAnalyticsCookies();

      if (started) location.reload();
    }
  }

  function preferences() {
    if (document.getElementById("analytics-panel")) return;

    const panel = document.createElement("section");
    panel.id = "analytics-panel";
    panel.setAttribute("aria-labelledby", "analytics-title");

    const title = document.createElement("h2");
    title.id = "analytics-title";
    title.textContent = "Analytics preferences";

    const text = document.createElement("p");
    text.textContent = gpc
      ? "Global Privacy Control is enabled. Optional analytics are disabled."
      : "Optional analytics help me understand how visitors use this portfolio. You can accept or decline without affecting access to my work.";

    panel.append(title, text);

    function button(label, action) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", function () {
        action();
        panel.remove();
        document.getElementById("analytics-preferences")?.focus();
      });
      panel.appendChild(b);
    }

    if (!gpc) {
      button("Accept analytics", function () {
        save("accepted");
      });
    }

    button("Decline analytics", function () {
      save("declined");
    });

    document.body.appendChild(panel);
  }

  function init() {
    const trigger = document.getElementById("analytics-preferences");

    if (trigger) {
      trigger.hidden = false;
      trigger.addEventListener("click", preferences);
    }

    if (gpc) {
      clearAnalyticsCookies();
      return;
    }

    if (choice === "accepted") {
      startAnalytics();
    } else if (choice !== "declined") {
      preferences();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();


/* portfolio-analytics-events-v1 */
(function () {
  "use strict";

  function track(name, params = {}) {
    if (navigator.globalPrivacyControl === true) return;
    if (!["josephhuckabee.com", "www.josephhuckabee.com"].includes(location.hostname)) return;
    if (location.search || location.hash) return;
    if (/^\/contact(?:\.html)?\/?$/.test(location.pathname)) return;

    try {
      if (localStorage.getItem("portfolio-analytics-consent-v1") !== "accepted") return;
    } catch (_) {
      return;
    }

    if (typeof window.gtag !== "function") return;
    window.gtag("event", name, params);
  }

  document.addEventListener("click", function (event) {
    const link = event.target.closest("a[href]");
    if (!link) return;

    let url;
    try {
      url = new URL(link.href, location.origin);
    } catch (_) {
      return;
    }

    if (!["http:", "https:"].includes(url.protocol)) return;

    const internal = [
      "josephhuckabee.com",
      "www.josephhuckabee.com"
    ].includes(url.hostname);

    const path = url.pathname;

    const projectMatch = path.match(
      /^\/(case-studies|art-direction)\/([a-z0-9-]+)\.html$/
    );

    const projects = [
      "now-roaming",
      "hair-color-portfolio",
      "historical-glass-museum",
      "sirius",
      "anthropos",
      "devs",
      "pet-pricing",
      "nyc-bike-riders",
      "dusk-til-dawn",
      "xplor"
    ];

    if (internal && projectMatch && projects.includes(projectMatch[2])) {
      track(
        projectMatch[1] === "case-studies"
          ? "case_study_click"
          : "art_direction_click",
        { project_name: projectMatch[2] }
      );
    } else if (internal && /resume/i.test(path)) {
      track("resume_click");
    } else if (!internal && /live site|live project|view site/i.test(link.textContent)) {
      track("live_project_click");
    } else if (!internal && /(^|\.)(linkedin\.com|instagram\.com|github\.com)$/.test(url.hostname)) {
      track("social_link_click");
    } else if (!internal) {
      track("external_link_click");
    } else if (link.closest("header nav")) {
      track("navigation_click");
    }
  });

  document.addEventListener("click", function (event) {
    const button = event.target.closest("[data-filter]");
    if (!button) return;

    const category = button.dataset.filter;
    if (["all", "product-design", "art-direction"].includes(category)) {
      track("project_filter", {category});
    }
  });

  function initEvents() {
    if (/^Page not found/i.test(document.title)) {
      track("page_not_found");
    }

    try {
      if (
        typeof window.gtag === "function" &&
        localStorage.getItem("portfolio-analytics-consent-v1") === "accepted" &&
        navigator.globalPrivacyControl !== true &&
        !location.search &&
        !location.hash &&
        !/^\/contact(?:\.html)?\/?$/.test(location.pathname) &&
        sessionStorage.getItem("portfolio-contact-success") === "1"
      ) {
        track("generate_lead");
        sessionStorage.removeItem("portfolio-contact-success");
      }
    } catch (_) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initEvents);
  } else {
    initEvents();
  }
})();
