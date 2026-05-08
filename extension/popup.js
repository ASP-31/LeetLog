const DEFAULT_API_URL = "http://localhost:3000";

const form = document.getElementById("settings-form");
const apiUrl = document.getElementById("api-url");
const message = document.getElementById("message");

chrome.storage.sync.get({ apiUrl: DEFAULT_API_URL }, (settings) => {
  apiUrl.value = settings.apiUrl;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  message.dataset.kind = "";
  message.textContent = "";

  try {
    const normalizedUrl = new URL(apiUrl.value);
    const value = normalizedUrl.href.replace(/\/$/, "");

    chrome.storage.sync.set({ apiUrl: value }, () => {
      message.dataset.kind = "success";
      message.textContent = "Saved.";
    });
  } catch {
    message.dataset.kind = "error";
    message.textContent = "Enter a valid backend URL.";
  }
});
