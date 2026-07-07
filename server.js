const express = require("express");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const app = express();
const PORT = 3001;
const POST_INPUT_PATH = path.join(__dirname, "data", "post.json");

app.use(express.json({ limit: "2mb" }));

app.get("/health", (req, res) => {
  console.log("Health check received");
  res.json({ success: true, status: "server running" });
});

app.post("/publish-linkedin", (req, res) => {
  console.log("Publish request received");
  console.log("Body:", req.body);

  const { text } = req.body || {};
  const dryRun = req.body?.dryRun === false || req.body?.dryRun === "false" ? false : true;

  if (!text || text.trim().length === 0) {
    console.log("Rejected: empty post text");
    return res.status(400).json({
      success: false,
      error: "Post text is empty"
    });
  }

  const payload = { text, dryRun };

  fs.writeFileSync(
    POST_INPUT_PATH,
    JSON.stringify(payload, null, 2),
    "utf8"
  );

  console.log("post.json written");
  console.log("Dry run:", dryRun);
  console.log("Text length:", text.length);

  exec(
    "node post.js",
    { cwd: __dirname },
    (error, stdout, stderr) => {
      console.log("post.js finished");
      console.log("STDOUT:", stdout);
      console.log("STDERR:", stderr);

      if (error) {
        console.log("post.js error:", error.message);
        return res.status(500).json({
          success: false,
          error: error.message,
          stdout,
          stderr
        });
      }

      return res.json({
        success: true,
        stdout,
        stderr
      });
    }
  );
});

app.listen(PORT, () => {
  console.log(`LinkedIn publisher server running at http://localhost:${PORT}`);
});
