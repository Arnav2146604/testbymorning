// hiredbymorning Extension Popup Logic

const API_BASE = "https://hiredbymorning.com/api";

const $ = (sel) => document.querySelector(sel);

// DOM refs
const authScreen = $("#authScreen");
const mainScreen = $("#mainScreen");
const emailInput = $("#emailInput");
const passwordInput = $("#passwordInput");
const loginBtn = $("#loginBtn");
const openWebBtn = $("#openWebBtn");
const authError = $("#authError");
const tierBadge = $("#tierBadge");
const jobCard = $("#jobCard");
const noJob = $("#noJob");
const jobTitle = $("#jobTitle");
const jobCompany = $("#jobCompany");
const jobLocation = $("#jobLocation");
const matchScoreArea = $("#matchScoreArea");
const saveJobBtn = $("#saveJobBtn");
const tailorBtn = $("#tailorBtn");
const scanBtn = $("#scanBtn");
const signOutLink = $("#signOutLink");

// Init
document.addEventListener("DOMContentLoaded", async () => {
  const { authToken, userTier, userName } = await chrome.storage.local.get([
    "authToken",
    "userTier",
    "userName",
  ]);

  if (authToken) {
    showMainScreen(userTier || "FREE");
    loadCurrentJob();
    loadQuickStats(authToken);
  } else {
    showAuthScreen();
  }
});

// Auth
function showAuthScreen() {
  authScreen.style.display = "block";
  mainScreen.style.display = "none";
}

function showMainScreen(tier) {
  authScreen.style.display = "none";
  mainScreen.style.display = "block";

  tierBadge.textContent = tier;
  tierBadge.className = `tier-badge tier-${tier.toLowerCase()}`;
}

loginBtn.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showError("Please fill in both fields");
    return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = "Signing in...";
  authError.classList.add("hidden");

  try {
    const res = await fetch(`${API_BASE}/auth/extension-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      showError(data.error || "Invalid credentials");
      return;
    }

    // Store auth data
    await chrome.storage.local.set({
      authToken: data.token,
      userTier: data.tier,
      userName: data.name,
      userEmail: data.email,
    });

    showMainScreen(data.tier);
    loadCurrentJob();
    loadQuickStats(data.token);
  } catch (err) {
    showError("Connection failed. Please try again.");
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = "Sign In";
  }
});

openWebBtn.addEventListener("click", () => {
  chrome.tabs.create({ url: "https://hiredbymorning.com/login" });
});

function showError(msg) {
  authError.textContent = msg;
  authError.classList.remove("hidden");
}

// Current job
async function loadCurrentJob() {
  const { currentJob } = await chrome.storage.local.get("currentJob");

  if (currentJob && Date.now() - currentJob.detectedAt < 10 * 60 * 1000) {
    // Show job card if detected within last 10 minutes
    jobCard.classList.remove("hidden");
    noJob.classList.add("hidden");

    jobTitle.textContent = currentJob.title || "Untitled Position";
    jobCompany.textContent = currentJob.company || "Unknown Company";
    jobLocation.textContent = currentJob.location || "";

    // Load match score
    const { authToken } = await chrome.storage.local.get("authToken");
    if (authToken && currentJob.description) {
      try {
        const res = await fetch(`${API_BASE}/extension/match-score`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            jobDescription: currentJob.description,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const score = data.matchScore;
          const cls =
            score >= 85
              ? "score-green"
              : score >= 70
              ? "score-blue"
              : score >= 50
              ? "score-yellow"
              : "score-red";

          matchScoreArea.innerHTML = `
            <div class="match-score-num ${cls}">${score}%</div>
            <div class="match-score-label">match</div>
          `;
        }
      } catch (e) {
        matchScoreArea.innerHTML = `<div class="match-score-label">Error</div>`;
      }
    }

    // Save job button
    saveJobBtn.addEventListener("click", async () => {
      const { authToken } = await chrome.storage.local.get("authToken");
      try {
        const res = await fetch(`${API_BASE}/extension/save-job`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(currentJob),
        });
        saveJobBtn.textContent = res.ok ? "Saved ✓" : "Error";
      } catch {
        saveJobBtn.textContent = "Error";
      }
    });

    // Tailor button
    tailorBtn.addEventListener("click", () => {
      chrome.tabs.create({
        url: `https://hiredbymorning.com/dashboard/tailor?jd=${encodeURIComponent(
          currentJob.url
        )}`,
      });
    });

    // Scan button
    scanBtn.addEventListener("click", () => {
      chrome.tabs.create({
        url: "https://hiredbymorning.com/dashboard/scan",
      });
    });
  } else {
    jobCard.classList.add("hidden");
    noJob.classList.remove("hidden");
  }
}

// Quick stats
async function loadQuickStats(token) {
  try {
    const res = await fetch(`${API_BASE}/dashboard/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.ok) {
      const data = await res.json();
      $("#statScans").textContent = data.totalScans || 0;
      $("#statScore").textContent = data.avgScore ? Math.round(data.avgScore) : "—";
      $("#statApps").textContent = data.activeApplications || 0;
    }
  } catch (e) {
    // Silently fail
  }
}

// Sign out
signOutLink.addEventListener("click", async (e) => {
  e.preventDefault();
  await chrome.storage.local.remove([
    "authToken",
    "userTier",
    "userName",
    "userEmail",
    "currentJob",
  ]);
  showAuthScreen();
});

// Listen for auth updates from web app (via storage changes)
chrome.storage.onChanged.addListener((changes) => {
  if (changes.authToken?.newValue) {
    showMainScreen(changes.userTier?.newValue || "FREE");
    loadCurrentJob();
    loadQuickStats(changes.authToken.newValue);
  }
});
