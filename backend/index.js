const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const chattingHistory = [];

async function askGemini(contents) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-lite",
    contents,
  });
  return response.text;
}

function parseJsonResponse(text) {
  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

async function getWeather(locations) {
  const weatherInfo = [];

  for (const { city, date } of locations) {
    const isToday = String(date).toLowerCase() === "today";
    const url = isToday
      ? `https://api.weatherapi.com/v1/current.json?key=${process.env.WEATHER_API_KEY}&q=${encodeURIComponent(city)}`
      : `https://api.weatherapi.com/v1/future.json?key=${process.env.WEATHER_API_KEY}&q=${encodeURIComponent(city)}&dt=${encodeURIComponent(date)}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || `Unable to fetch weather for ${city}`);
    }

    weatherInfo.push(data);
  }

  return weatherInfo;
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  if (!message || !String(message).trim()) {
    return res.status(400).json({ error: "Message is required." });
  }

  if (!process.env.GEMINI_API_KEY || !process.env.WEATHER_API_KEY) {
    return res.status(500).json({
      error: "Missing GEMINI_API_KEY or WEATHER_API_KEY in the backend .env file.",
    });
  }

  const prompt = `
You are a weather-routing AI agent.
Analyze the user's query and respond ONLY with valid JSON.

If weather information is required:
{
  "weather_details_needed": true,
  "location": [
    {"city": "<city_name>", "date": "<today OR yyyy-mm-dd>"}
  ]
}

Extract ALL cities mentioned by the user.
Use "today" for today's weather.
Convert future dates to yyyy-mm-dd.

If weather information is NOT required:
{
  "weather_details_needed": false,
  "response": "<short response>"
}

Never return markdown or explanations.

User Query:
${message}

Return ONLY valid JSON.
`;

  try {
    chattingHistory.push({
      role: "user",
      parts: [{ text: prompt }],
    });

    const routingText = await askGemini(chattingHistory);
    chattingHistory.push({
      role: "model",
      parts: [{ text: routingText }],
    });

    let routing;
    try {
      routing = parseJsonResponse(routingText);
    } catch {
      return res.status(502).json({
        error: "The AI returned an unexpected response.",
        response: routingText,
      });
    }

    if (!routing.weather_details_needed) {
      return res.json({
        response: routing.response,
        weather: [],
      });
    }

    if (!Array.isArray(routing.location) || routing.location.length === 0) {
      return res.status(502).json({ error: "The AI did not identify a location." });
    }

    const weather = await getWeather(routing.location);

    chattingHistory.push({
      role: "user",
      parts: [{
        text: `Here is the weather data: ${JSON.stringify(weather)}

Respond in this JSON format:
{
  "weather_details_needed": false,
  "response": "<human readable weather summary>"
}
Return ONLY valid JSON.`,
      }],
    });

    const summaryText = await askGemini(chattingHistory);
    chattingHistory.push({
      role: "model",
      parts: [{ text: summaryText }],
    });

    let summary;
    try {
      summary = parseJsonResponse(summaryText);
    } catch {
      summary = { response: "Here is the latest weather information." };
    }

    return res.json({
      response: summary.response,
      weather,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: error.message || "Unable to process the weather request.",
    });
  }
});

const frontendDist = path.join(__dirname, "..", "frontend", "dist");
app.use(express.static(frontendDist));
app.get("/{*path}", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(frontendDist, "index.html"), (error) => {
    if (error) next();
  });
});

app.listen(port, () => {
  console.log(`Weather API is running at http://localhost:${port}`);
});
