import cors from "cors";
import express from "express";
import morgan from "morgan";
import { assertConfig, config } from "./config.js";
import { syncSubmission, validateSubmission } from "./notion.js";

assertConfig();

const app = express();

app.use(express.json({ limit: "64kb" }));
app.use(morgan("tiny"));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || config.allowedOrigins.includes("*") || config.allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin not allowed: ${origin}`));
    }
  })
);

app.get("/health", (_request, response) => {
  response.json({ ok: true, service: "leetlog-backend" });
});

app.post("/api/sync", async (request, response, next) => {
  try {
    const validationError = validateSubmission(request.body);

    if (validationError) {
      response.status(400).json({ ok: false, error: validationError });
      return;
    }

    const result = await syncSubmission(request.body);
    response.json({ ok: true, ...result });
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({
    ok: false,
    error: error.message || "Unexpected server error"
  });
});

app.listen(config.port, () => {
  console.log(`LeetLog backend listening on http://localhost:${config.port}`);
});
