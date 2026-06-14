import { Client } from "@notionhq/client";
import dotenv from "dotenv";

dotenv.config();

const notion = new Client({ auth: process.env.NOTION_TOKEN });

async function setupDatabase() {
  const dbId = process.env.NOTION_DATABASE_ID;
  const token = process.env.NOTION_TOKEN;

  if (!token || !dbId) {
    console.error("Error: Please make sure NOTION_TOKEN and NOTION_DATABASE_ID are set in your backend/.env file.");
    process.exit(1);
  }

  console.log("Setting up Notion database schema for Database ID:", dbId);

  try {
    const response = await notion.databases.update({
      database_id: dbId,
      properties: {
        // Rename the Title property from default "Name" to "Problem Name"
        "Name": {
          name: "Problem Name",
          title: {}
        },
        // Add all required properties matching the schema exactly
        "URL": {
          url: {}
        },
        "Topic": {
          multi_select: {}
        },
        "Pattern": {
          select: {}
        },
        "Difficulty": {
          select: {}
        },
        "Time Taken": {
          rich_text: {}
        },
        "Date Solved": {
          date: {}
        },
        "Revisited": {
          checkbox: {}
        },
        "Status": {
          select: {
            options: [
              { name: "Solved", color: "green" },
              { name: "Struggled", color: "red" },
              { name: "Need Review", color: "yellow" }
            ]
          }
        }
      }
    });

    console.log("\nSuccess! Your Notion database schema has been initialized.");
    console.log("Database Title:", response.title?.[0]?.plain_text || "Untitled");
    console.log("Go check your Notion database to see the new columns!");
  } catch (error) {
    console.error("\nError updating database schema:", error.message);
    console.error("Please verify that your integration token has 'Insert content' capabilities and that you have shared the database with the integration.");
  }
}

setupDatabase();
