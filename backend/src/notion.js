import { Client } from "@notionhq/client";
import { config } from "./config.js";

const notion = new Client({ auth: config.notionToken });

const PROPERTIES = {
  name: "Problem Name",
  url: "URL",
  topic: "Topic",
  pattern: "Pattern",
  difficulty: "Difficulty",
  timeTaken: "Time Taken",
  dateSolved: "Date Solved",
  revisited: "Revisited",
  status: "Status"
};

function compactText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function textProperty(value) {
  const text = compactText(value);
  return {
    rich_text: text ? [{ type: "text", text: { content: text } }] : []
  };
}

function selectProperty(value) {
  const name = compactText(value);
  return name ? { select: { name } } : { select: null };
}

function multiSelectProperty(value) {
  const values = Array.isArray(value)
    ? value
    : compactText(value)
      .split(",")
      .map((item) => item.trim());

  return {
    multi_select: values.filter(Boolean).map((name) => ({ name }))
  };
}

function createProperties(payload, revisited = false) {
  const now = new Date().toISOString();

  return {
    [PROPERTIES.name]: {
      title: [{ type: "text", text: { content: compactText(payload.problemName) } }]
    },
    [PROPERTIES.url]: {
      url: compactText(payload.url)
    },
    [PROPERTIES.topic]: multiSelectProperty(payload.topic),
    [PROPERTIES.pattern]: selectProperty(payload.pattern),
    [PROPERTIES.difficulty]: selectProperty(payload.difficulty),
    [PROPERTIES.timeTaken]: textProperty(payload.timeTaken),
    [PROPERTIES.dateSolved]: {
      date: { start: payload.dateSolved || now }
    },
    [PROPERTIES.revisited]: {
      checkbox: Boolean(revisited)
    },
    [PROPERTIES.status]: selectProperty(payload.status || "Solved")
  };
}

function updateProperties(payload) {
  const properties = {
    [PROPERTIES.dateSolved]: {
      date: { start: payload.dateSolved || new Date().toISOString() }
    },
    [PROPERTIES.revisited]: {
      checkbox: true
    }
  };

  if (compactText(payload.timeTaken)) {
    properties[PROPERTIES.timeTaken] = textProperty(payload.timeTaken);
  }

  if (compactText(payload.pattern)) {
    properties[PROPERTIES.pattern] = selectProperty(payload.pattern);
  }

  if (compactText(payload.topic)) {
    properties[PROPERTIES.topic] = multiSelectProperty(payload.topic);
  }

  if (compactText(payload.status)) {
    properties[PROPERTIES.status] = selectProperty(payload.status);
  }

  return properties;
}

export function validateSubmission(payload) {
  const required = ["problemName", "url", "difficulty"];
  const missing = required.filter((field) => !compactText(payload?.[field]));

  if (missing.length > 0) {
    return `Missing required field(s): ${missing.join(", ")}`;
  }

  try {
    const parsedUrl = new URL(payload.url);
    if (!parsedUrl.hostname.includes("leetcode.com")) {
      return "URL must be a LeetCode problem link.";
    }
  } catch {
    return "URL must be valid.";
  }

  return null;
}

export async function findProblemByUrl(url) {
  const response = await notion.databases.query({
    database_id: config.notionDatabaseId,
    filter: {
      property: PROPERTIES.url,
      url: {
        equals: url
      }
    },
    page_size: 1
  });

  return response.results[0] || null;
}

export async function syncSubmission(payload) {
  const existingPage = await findProblemByUrl(payload.url);

  if (existingPage) {
    const page = await notion.pages.update({
      page_id: existingPage.id,
      properties: updateProperties(payload)
    });

    return {
      action: "updated",
      pageId: page.id,
      notionUrl: page.url
    };
  }

  const page = await notion.pages.create({
    parent: { database_id: config.notionDatabaseId },
    properties: createProperties(payload)
  });

  return {
    action: "created",
    pageId: page.id,
    notionUrl: page.url
  };
}
