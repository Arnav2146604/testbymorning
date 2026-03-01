// hiredbymorning Content Script
// Detects job descriptions on supported job sites and injects match score UI

(function () {
  "use strict";

  const SELECTORS = {
    "linkedin.com": {
      title: ".job-details-jobs-unified-top-card__job-title, .t-24.t-bold",
      company: ".job-details-jobs-unified-top-card__company-name, .t-14 a",
      description: ".jobs-description__content, .jobs-box__html-content",
      location: ".job-details-jobs-unified-top-card__bullet, .t-14 span",
    },
    "naukri.com": {
      title: ".jd-header-title, h1.styles_jd-header-title",
      company: ".jd-header-comp-name, a.styles_jd-header-comp-name",
      description: ".styles_JDC__dang-inner-html, .dang-inner-html",
      location: ".location, .ni-job-tuple-icon-srp-location",
    },
    "indeed.com": {
      title: ".jobsearch-JobInfoHeader-title, h1[data-testid='jobsearch-JobInfoHeader-title']",
      company: "[data-testid='inlineHeader-companyName'], .css-1h46us5",
      description: "#jobDescriptionText, .jobsearch-JobComponent-description",
      location: "[data-testid='inlineHeader-companyLocation'], .css-6z8o9s",
    },
    "glassdoor.com": {
      title: "[data-test='jobTitle'], .e1tk4kwz4",
      company: "[data-test='employer-name'], .e1tk4kwz1",
      description: ".jobDescriptionContent, .desc",
      location: "[data-test='emp-location'], .e1tk4kwz2",
    },
  };

  let currentHost = "";
  let injected = false;

  function init() {
    currentHost = Object.keys(SELECTORS).find((host) =>
      window.location.hostname.includes(host)
    ) || "";

    if (!currentHost) return;

    // Wait for page to load, then detect
    const observer = new MutationObserver(debounce(detectJobDescription, 1000));
    observer.observe(document.body, { childList: true, subtree: true });

    // Also try immediately
    setTimeout(detectJobDescription, 2000);
  }

  function detectJobDescription() {
    const selectors = SELECTORS[currentHost];
    if (!selectors) return;

    const descEl = document.querySelector(selectors.description);
    if (!descEl || injected) return;

    const jobData = {
      title: getText(selectors.title),
      company: getText(selectors.company),
      description: descEl.innerText?.trim().substring(0, 5000),
      location: getText(selectors.location),
      url: window.location.href,
      source: currentHost,
    };

    if (!jobData.description || jobData.description.length < 50) return;

    // Send to background
    chrome.runtime.sendMessage({
      type: "JOB_DETECTED",
      data: jobData,
    });

    // Inject match score widget
    injectWidget(jobData);
    injected = true;
  }

  function getText(selector) {
    const el = document.querySelector(selector);
    return el?.innerText?.trim() || "";
  }

  function injectWidget(jobData) {
    // Create floating widget
    const widget = document.createElement("div");
    widget.id = "hbm-widget";
    widget.innerHTML = `
      <div class="hbm-widget-inner">
        <div class="hbm-logo">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
              fill="#4F7CFF" stroke="#4F7CFF" stroke-width="2"/>
          </svg>
          <span>hiredbymorning</span>
        </div>
        <div class="hbm-score-area">
          <div class="hbm-loading">Analyzing match...</div>
        </div>
        <div class="hbm-actions">
          <button class="hbm-btn hbm-btn-save">Save Job</button>
          <button class="hbm-btn hbm-btn-tailor">Tailor Resume</button>
        </div>
      </div>
    `;

    document.body.appendChild(widget);

    // Get match score
    chrome.runtime.sendMessage(
      { type: "GET_MATCH_SCORE", data: jobData },
      (response) => {
        const scoreArea = widget.querySelector(".hbm-score-area");
        if (response?.error) {
          scoreArea.innerHTML = `<div class="hbm-error">Sign in to see match</div>`;
          return;
        }
        if (response?.matchScore !== undefined) {
          const score = response.matchScore;
          const color =
            score >= 85 ? "#34D399" : score >= 70 ? "#4F7CFF" : score >= 50 ? "#FBBF24" : "#F87171";
          scoreArea.innerHTML = `
            <div class="hbm-score" style="color: ${color}">
              <span class="hbm-score-num">${score}%</span>
              <span class="hbm-score-label">match</span>
            </div>
          `;
        }
      }
    );

    // Event listeners
    widget.querySelector(".hbm-btn-save")?.addEventListener("click", () => {
      chrome.runtime.sendMessage({ type: "SAVE_JOB", data: jobData }, (res) => {
        const btn = widget.querySelector(".hbm-btn-save");
        if (btn) btn.textContent = res?.error ? "Error" : "Saved ✓";
      });
    });

    widget.querySelector(".hbm-btn-tailor")?.addEventListener("click", () => {
      window.open(
        `https://hiredbymorning.com/dashboard/tailor?jd=${encodeURIComponent(jobData.url)}`,
        "_blank"
      );
    });
  }

  function debounce(fn, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  // Reset on navigation (SPA sites)
  let lastUrl = window.location.href;
  new MutationObserver(() => {
    if (window.location.href !== lastUrl) {
      lastUrl = window.location.href;
      injected = false;
      const existing = document.getElementById("hbm-widget");
      if (existing) existing.remove();
      setTimeout(detectJobDescription, 2000);
    }
  }).observe(document.body, { childList: true, subtree: true });

  init();
})();
