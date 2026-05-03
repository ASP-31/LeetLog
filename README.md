# 🚀 LeetLog: AI-Powered DSA Tracker

**LeetLog** is a productivity automation tool that bridges the gap between solving problems on LeetCode and tracking progress in Notion. It transforms a manual logging process into a one-click experience, allowing developers to focus on learning patterns rather than data entry.

## 📌 Project Overview
Solving DSA problems is only half the battle; the real growth comes from **spaced repetition** and **pattern recognition**. LeetLog is a Chrome Extension that detects a successful LeetCode submission and allows the user to instantly sync the problem details, difficulty, and timing into a structured Notion Database.

### The Problem it Solves:
- **Manual Entry Friction:** No more copying and pasting URLs and problem names into a tracker.
- **Forgotten Logic:** By integrating with Notion, users can store their "Aha!" moments inside the problem page.
- **Lack of Structure:** Standardizes how problems are categorized by "Patterns" (e.g., Sliding Window, Two Pointers).

---

## ✨ Key Features
- **One-Click Sync:** Injects a "Sync to Notion" button directly into the LeetCode submission success page.
- **Smart Duplicate Handling:** 
  - If the problem is new $\rightarrow$ Creates a new entry.
  - If the problem was solved previously $\rightarrow$ Marks as `Revisited` and updates the `Last Solved` date.
- **Customizable Data Entry:** A popup allows users to input the "Time Taken" and "Pattern" before syncing, as these are often subjective.
- **Notion Knowledge Hub:** Every tracked problem becomes a Notion page, allowing users to store code snippets and notes.
- **Template Integration:** Provides a standardized Notion DB schema to ensure data consistency.

---

## 🛠 Tech Stack
- **Frontend (Client):** 
  - **JavaScript (ES6+):** Chrome Extension Manifest V3.
  - **Content Scripts:** For DOM scraping and UI injection on LeetCode.
  - **Popup UI:** HTML/CSS for custom data input.
- **Backend (Bridge):** 
  - **Node.js & Express:** To handle API requests securely.
  - **Notion SDK (`@notionhq/client`):** For interacting with the Notion API.
- **Deployment:** 
  - **Vercel/Railway:** To host the backend API.
- **Database:** 
  - **Notion Database:** Serving as the primary storage and visualization layer.

---

## 🔄 Data Flow
`LeetCode Page` $\xrightarrow{Scrape}$ `Chrome Extension` $\xrightarrow{POST Request}$ `Node.js Backend` $\xrightarrow{API Call}$ `Notion DB`

1. **Trigger:** User successfully submits a problem on LeetCode.
2. **Extraction:** Extension scrapes `Problem Title`, `URL`, and `Difficulty`.
3. **User Input:** User clicks "Sync," enters `Time Taken` and `Pattern` in the popup.
4. **Processing:** Backend receives data $\rightarrow$ Checks Notion for existing URL $\rightarrow$ Determines whether to `CREATE` or `UPDATE`.
5. **Finalization:** Notion DB is updated; user receives a "Success" notification.

---

## 📋 Notion Database Schema
The automation expects a database with the following properties:

| Property | Type | Description |
| :--- | :--- | :--- |
| **Problem Name** | Title | Name of the LeetCode problem |
| **URL** | URL | Direct link to the problem |
| **Topic** | Multi-select | Category (e.g., Array, DP, Graph) |
| **Pattern** | Select | Algorithm pattern (e.g., Two Pointers, BFS) |
| **Difficulty** | Select | Easy, Medium, Hard |
| **Time Taken** | Text | Duration to solve |
| **Date Solved** | Date | Timestamp of submission |
| **Revisited** | Checkbox | Indicates if solved $>1$ time |
| **Status** | Select | Solved, Struggled, Need Review |

---

## 🚀 Future Improvements (V2)
- **Automatic Pattern Suggestion:** Use an LLM (Claude/GPT) to suggest the "Pattern" based on the problem tags.
- **Timed Solving:** Start a timer automatically when the user opens a problem and stop it upon submission.
- **GitHub Integration:** Automatically push the solved code to a `leetcode-solutions` GitHub repo.
- **OAuth Flow:** Implement full Notion OAuth 2.0 so users don't have to manually create integration tokens.
- **Analytics Dashboard:** Build a simple frontend to visualize "Problems solved per week" using Notion data.

---

## 🛠 Setup Guide (For Later)
1. **Notion Setup:** Create the DB $\rightarrow$ Create Integration $\rightarrow$ Invite Integration to DB.
2. **Backend Setup:** `npm init` $\rightarrow$ Install `express` & `@notionhq/client` $\rightarrow$ Deploy to Vercel.
3. **Extension Setup:** Create `manifest.json` $\rightarrow$ Write `content.js` $\rightarrow$ Load "Unpacked Extension" in Chrome.
