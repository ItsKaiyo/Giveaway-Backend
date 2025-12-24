const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  const protocol = req.headers["x-forwarded-proto"] || req.protocol;
  const host = req.headers.host;

  res.json({
    status: "online",
    access_url: `${protocol}://${host}`,
    endpoints: {
      ai: `${protocol}://${host}/api/ai`,
      spotify_download: `${protocol}://${host}/api/spotify/download`
    }
  });
});

const AI_ENDPOINTS = {
  copilot: "https://magma-api.biz.id/ai/copilot",
  copilot_think: "https://magma-api.biz.id/ai/copilot-think",
  deepseek: "https://magma-api.biz.id/ai/deepseek",
  gptnano: "https://magma-api.biz.id/ai/gptnano"
};

app.get("/api/ai", async (req, res) => {
  try {
    const { model, prompt, imageUrl } = req.query;

    if (!model || !prompt) {
      return res.status(400).json({ error: "invalid_parameters" });
    }

    const endpoint = AI_ENDPOINTS[model];
    if (!endpoint) {
      return res.status(400).json({ error: "invalid_model" });
    }

    let url = endpoint + "?prompt=" + encodeURIComponent(prompt);

    if (model === "gptnano" && imageUrl) {
      url += "&imageUrl=" + encodeURIComponent(imageUrl);
    }

    const response = await fetch(url);
    const data = await response.json();

    res.json({
      success: true,
      model,
      result: data
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "ai_service_error"
    });
  }
});

app.get("/api/spotify/download", async (req, res) => {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({ error: "missing_url" });
    }

    const apiUrl =
      "https://magma-api.biz.id/download/spotify?url=" +
      encodeURIComponent(url);

    const response = await fetch(apiUrl);

    res.setHeader(
      "Content-Disposition",
      "attachment; filename=spotify-track.mp3"
    );
    res.setHeader("Content-Type", "audio/mpeg");

    response.body.pipe(res);
  } catch {
    res.status(500).json({
      error: "spotify_download_error"
    });
  }
});

app.listen(PORT, () => {
  console.log("Backend running on port", PORT);
});
