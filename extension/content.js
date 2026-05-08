const DEFAULT_API_URL = "http://localhost:3000";
const BUTTON_ID = "leetlog-sync-button";
const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const STATUSES = ["Solved", "Struggled", "Need Review"];

function cleanText(value) {
  return value?.replace(/\s+/g, " ").trim() || "";
}

function getProblemSlug() {
  const match = window.location.pathname.match(/^\/problems\/([^/]+)/);
  return match?.[1] || "";
}

function titleFromSlug(slug) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getProblemTitle() {
  const selectors = [
    '[data-cy="question-title"]',
    "a[href^='/problems/'] div",
    "h1",
    ".mr-2.text-lg.font-medium"
  ];

  for (const selector of selectors) {
    const text = cleanText(document.querySelector(selector)?.textContent);
    if (text && !DIFFICULTIES.includes(text)) return text.replace(/^\d+\.\s*/, "");
  }

  return titleFromSlug(getProblemSlug());
}

function getDifficulty() {
  for (const difficulty of DIFFICULTIES) {
    const candidate = Array.from(document.querySelectorAll("div, span"))
      .find((element) => cleanText(element.textContent) === difficulty);
    if (candidate) return difficulty;
  }

  return "";
}

function getTopicTags() {
  return Array.from(document.querySelectorAll("a[href*='/tag/'], a[href*='/problem-list/']"))
    .map((element) => cleanText(element.textContent))
    .filter((tag) => tag && tag.length <= 40)
    .filter((tag, index, tags) => tags.indexOf(tag) === index)
    .slice(0, 8);
}

function hasAcceptedSubmissionSignal() {
  const pageText = document.body.innerText || "";
  return /\bAccepted\b/i.test(pageText);
}

function problemPayloadBase() {
  const slug = getProblemSlug();
  return {
    problemName: getProblemTitle(),
    url: `https://leetcode.com/problems/${slug}/`,
    difficulty: getDifficulty(),
    topic: getTopicTags()
  };
}

function storageGet(keys) {
  return new Promise((resolve) => chrome.storage.sync.get(keys, resolve));
}

function injectButton() {
  if (document.getElementById(BUTTON_ID) || !getProblemSlug()) return;

  const button = document.createElement("button");
  button.id = BUTTON_ID;
  button.className = "leetlog-button";
  button.type = "button";
  button.textContent = hasAcceptedSubmissionSignal() ? "Sync to Notion" : "Log in Notion";
  if (hasAcceptedSubmissionSignal()) button.dataset.state = "ready";
  button.addEventListener("click", openModal);

  document.body.appendChild(button);
}

function closeModal() {
  document.querySelector(".leetlog-backdrop")?.remove();
}

function field(name, label, input) {
  const wrapper = document.createElement("div");
  wrapper.className = "leetlog-field";

  const labelElement = document.createElement("label");
  labelElement.htmlFor = `leetlog-${name}`;
  labelElement.textContent = label;

  input.id = `leetlog-${name}`;
  input.name = name;

  wrapper.append(labelElement, input);
  return wrapper;
}

function textInput(name, placeholder, value = "") {
  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = placeholder;
  input.value = value;
  input.autocomplete = "off";
  input.name = name;
  return input;
}

function selectInput(name, options, value = "") {
  const select = document.createElement("select");
  select.name = name;

  for (const option of options) {
    const optionElement = document.createElement("option");
    optionElement.value = option;
    optionElement.textContent = option || "Choose one";
    select.appendChild(optionElement);
  }

  select.value = value;
  return select;
}

async function openModal() {
  const existing = document.querySelector(".leetlog-backdrop");
  if (existing) return;

  const payload = problemPayloadBase();
  const settings = await storageGet({ apiUrl: DEFAULT_API_URL });

  const backdrop = document.createElement("div");
  backdrop.className = "leetlog-backdrop";

  const modal = document.createElement("section");
  modal.className = "leetlog-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");

  const header = document.createElement("div");
  header.className = "leetlog-header";

  const headingWrap = document.createElement("div");
  const title = document.createElement("h2");
  title.className = "leetlog-title";
  title.textContent = "Sync problem";
  const subtitle = document.createElement("p");
  subtitle.className = "leetlog-subtitle";
  subtitle.textContent = "Add the parts LeetCode cannot know.";
  headingWrap.append(title, subtitle);

  const close = document.createElement("button");
  close.className = "leetlog-close";
  close.type = "button";
  close.textContent = "x";
  close.setAttribute("aria-label", "Close");
  close.addEventListener("click", closeModal);
  header.append(headingWrap, close);

  const form = document.createElement("form");
  form.className = "leetlog-form";

  const summary = document.createElement("div");
  summary.className = "leetlog-summary";
  const summaryTitle = document.createElement("strong");
  summaryTitle.textContent = payload.problemName || "Unknown problem";
  const summaryMeta = document.createElement("span");
  summaryMeta.textContent = `${payload.difficulty || "Difficulty not detected"} - ${payload.url}`;
  summary.append(summaryTitle, summaryMeta);

  const pattern = textInput("pattern", "Two Pointers, BFS, Sliding Window...");
  const topic = textInput("topic", "Array, Graph, Dynamic Programming...", payload.topic.join(", "));
  const timeTaken = textInput("timeTaken", "25 min");
  const status = selectInput("status", STATUSES, "Solved");
  const difficulty = selectInput("difficulty", ["", ...DIFFICULTIES], payload.difficulty);

  const message = document.createElement("div");
  message.className = "leetlog-message";

  const actions = document.createElement("div");
  actions.className = "leetlog-actions";

  const cancel = document.createElement("button");
  cancel.className = "leetlog-secondary";
  cancel.type = "button";
  cancel.textContent = "Cancel";
  cancel.addEventListener("click", closeModal);

  const submit = document.createElement("button");
  submit.className = "leetlog-primary";
  submit.type = "submit";
  submit.textContent = "Sync";

  actions.append(cancel, submit);
  form.append(
    summary,
    field("difficulty", "Difficulty", difficulty),
    field("timeTaken", "Time Taken", timeTaken),
    field("pattern", "Pattern", pattern),
    field("topic", "Topic", topic),
    field("status", "Status", status),
    message,
    actions
  );

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    submit.disabled = true;
    submit.textContent = "Syncing...";
    message.dataset.kind = "";
    message.textContent = "";

    const formData = new FormData(form);
    const requestPayload = {
      ...payload,
      difficulty: formData.get("difficulty"),
      timeTaken: formData.get("timeTaken"),
      pattern: formData.get("pattern"),
      topic: formData.get("topic"),
      status: formData.get("status")
    };

    try {
      const apiUrl = String(settings.apiUrl || DEFAULT_API_URL).replace(/\/$/, "");
      const response = await fetch(`${apiUrl}/api/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestPayload)
      });

      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Sync failed");
      }

      message.dataset.kind = "success";
      message.textContent = result.action === "created" ? "Created in Notion." : "Updated existing Notion page.";
      submit.textContent = "Synced";
      setTimeout(closeModal, 900);
    } catch (error) {
      message.dataset.kind = "error";
      message.textContent = error.message;
      submit.disabled = false;
      submit.textContent = "Sync";
    }
  });

  modal.append(header, form);
  backdrop.appendChild(modal);
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal();
  });

  document.body.appendChild(backdrop);
  pattern.focus();
}

injectButton();

const observer = new MutationObserver(() => {
  const button = document.getElementById(BUTTON_ID);
  if (!button) {
    injectButton();
    return;
  }

  if (hasAcceptedSubmissionSignal()) {
    button.textContent = "Sync to Notion";
    button.dataset.state = "ready";
  }
});

observer.observe(document.body, { childList: true, subtree: true });
