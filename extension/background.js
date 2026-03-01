const API_BASE = "https://hiredbymorning.com/api";

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "JOB_DETECTED") {
    handleJobDetected(message.data, sender.tab?.id);
    sendResponse({ status: "received" });
  }

  if (message.type === "GET_MATCH_SCORE") {
    getMatchScore(message.data).then(sendResponse);
    return true; // async response
  }

  if (message.type === "SAVE_JOB") {
    saveJob(message.data).then(sendResponse);
    return true;
  }

  if (message.type === "TRACK_APPLICATION") {
    trackApplication(message.data).then(sendResponse);
    return true;
  }
});

async function getAuthToken() {
  const result = await chrome.storage.local.get("authToken");
  return result.authToken;
}

async function handleJobDetected(jobData, tabId) {
  const token = await getAuthToken();
  if (!token) return;

  // Show badge on extension icon
  chrome.action.setBadgeText({ text: "JD", tabId });
  chrome.action.setBadgeBackgroundColor({ color: "#4F7CFF", tabId });

  // Store detected job for popup
  await chrome.storage.local.set({
    currentJob: { ...jobData, detectedAt: Date.now(), tabId },
  });
}

async function getMatchScore(jobData) {
  try {
    const token = await getAuthToken();
    if (!token) return { error: "Not authenticated" };

    const res = await fetch(`${API_BASE}/extension/match-score`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ jobDescription: jobData.description }),
    });

    if (!res.ok) throw new Error("API error");
    return await res.json();
  } catch (error) {
    console.error("Match score error:", error);
    return { error: "Failed to get match score" };
  }
}

async function saveJob(jobData) {
  try {
    const token = await getAuthToken();
    if (!token) return { error: "Not authenticated" };

    const res = await fetch(`${API_BASE}/extension/save-job`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(jobData),
    });

    if (!res.ok) throw new Error("API error");
    return await res.json();
  } catch (error) {
    console.error("Save job error:", error);
    return { error: "Failed to save job" };
  }
}

async function trackApplication(appData) {
  try {
    const token = await getAuthToken();
    if (!token) return { error: "Not authenticated" };

    const res = await fetch(`${API_BASE}/extension/track-application`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(appData),
    });

    if (!res.ok) throw new Error("API error");
    return await res.json();
  } catch (error) {
    console.error("Track application error:", error);
    return { error: "Failed to track application" };
  }
}
