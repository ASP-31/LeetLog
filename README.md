# LeetLog: AI-Powered DSA Tracker

LeetLog is a Chrome extension and Node.js bridge API that turns a solved LeetCode problem into a structured Notion database entry. It removes the copy-paste work from DSA tracking so you can focus on revision, patterns, and notes.

## What It Does

- Adds a floating **Sync to Notion** action on LeetCode problem pages.
- Scrapes the problem name, URL, detected difficulty, and available topic tags.
- Lets you add subjective fields like time taken, pattern, and status.
- Sends the submission to a backend API.
- Creates a new Notion page for new problems.
- Updates the existing Notion page and marks it as revisited when the URL already exists.

## Project Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config.js
│   │   ├── notion.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── extension/
│   ├── content.css
│   ├── content.js
│   ├── manifest.json
│   ├── popup.css
│   ├── popup.html
│   └── popup.js
└── README.md
```

## Notion Database Schema

Create a Notion database with these properties:

| Property | Type | Description |
| :--- | :--- | :--- |
| Problem Name | Title | Name of the LeetCode problem |
| URL | URL | Direct link to the problem |
| Topic | Multi-select | Tags such as Array, Graph, Dynamic Programming |
| Pattern | Select | Algorithm pattern such as Two Pointers, BFS, Sliding Window |
| Difficulty | Select | Easy, Medium, Hard |
| Time Taken | Text | Duration to solve |
| Date Solved | Date | Last solved timestamp |
| Revisited | Checkbox | Checked when the same problem is synced again |
| Status | Select | Solved, Struggled, Need Review |

The property names must match exactly.

## Backend Setup

1. Create a Notion integration at <https://www.notion.so/my-integrations>.
2. Copy the internal integration token.
3. Share your Notion database with that integration.
4. Copy the database ID from the Notion database URL.
5. Create a backend environment file:

```bash
cd backend
cp .env.example .env
```

6. Fill in `.env`:

```env
PORT=3000
NOTION_TOKEN=secret_your_notion_integration_token
NOTION_DATABASE_ID=your_notion_database_id
ALLOWED_ORIGINS=*
```

7. Install and run:

```bash
npm install
npm run dev
```

The backend should be available at:

```text
http://localhost:3000
```

Health check:

```text
http://localhost:3000/health
```

## Chrome Extension Setup

1. Open Chrome and go to `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `extension` folder from this project.
5. Click the LeetLog extension icon.
6. Set the backend URL to `http://localhost:3000`.
7. Open a LeetCode problem page and use the floating LeetLog button.

## API

### `POST /api/sync`

Example request:

```json
{
  "problemName": "Two Sum",
  "url": "https://leetcode.com/problems/two-sum/",
  "difficulty": "Easy",
  "topic": "Array, Hash Table",
  "pattern": "Hash Map",
  "timeTaken": "12 min",
  "status": "Solved"
}
```

Example response:

```json
{
  "ok": true,
  "action": "created",
  "pageId": "notion-page-id",
  "notionUrl": "https://www.notion.so/..."
}
```

`action` is either `created` or `updated`.

## Deployment Notes

You can deploy `backend/` to Vercel, Railway, Render, or any Node.js host. After deployment, update the extension popup with your hosted API URL.

For production, replace `ALLOWED_ORIGINS=*` with your Chrome extension origin:

```env
ALLOWED_ORIGINS=chrome-extension://YOUR_EXTENSION_ID
```

## Future Improvements

- Suggest patterns automatically using an LLM.
- Start a timer when a problem page opens and stop it after accepted submission.
- Push accepted code to a GitHub solutions repo.
- Add Notion OAuth so users do not need manual integration tokens.
- Build an analytics dashboard for weekly solve counts and weak topics.
