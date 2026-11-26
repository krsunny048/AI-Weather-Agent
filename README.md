# AI Weather Agent

An AI-powered Weather Assistant built using **Node.js**, **Google Gemini API**, and **WeatherAPI**.

The agent understands natural language weather queries, extracts city and date information using Gemini, fetches live weather data from WeatherAPI, and generates human-readable responses.

## 🚀 Features

* Natural language weather queries
* Multi-city weather support
* Today's weather support
* Future weather forecast support
* AI-based city and date extraction
* JSON-based agent workflows
* Environment variable support using `.env`

## 🛠️ Tech Stack

* Node.js
* Google Gemini API
* WeatherAPI
* dotenv
* Express
* React
* Vite
* Axios

## ⚙️ Installation

Install backend dependencies:

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
WEATHER_API_KEY=YOUR_WEATHER_API_KEY
```

Start the backend (from the `backend` directory):

```bash
npm start
```

Install frontend dependencies and start the React app (from another terminal):

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (usually `http://localhost:5173`).

## 💡 Example Queries

```text
Delhi ka mausam
Weather in Mumbai today
Weather in Delhi today and Mumbai tomorrow
Weather in Bangalore on 2026-06-15
```

## 🔄 Agent Workflow

1. User enters a weather-related query.
2. Gemini analyzes the query and extracts city/date information.
3. WeatherAPI fetches weather details.
4. Gemini converts raw weather data into a user-friendly response.
5. The final weather report is displayed to the user.

## 📸 Sample Interaction

```text
How can I help you?
> Delhi ka mausam

Delhi temperature is 38°C with partly cloudy conditions.
```

## 🎯 What I Learned

Through this project, I learned:

* API Integration
* Prompt Engineering
* Environment Variables
* AI Agent Workflow
* JSON-based LLM Responses
* Node.js Backend Development

## 📌 Future Improvements

* Voice Input Support
* Web Interface
* Weather Alerts
* Weather History Analysis
* Support for Additional AI Tools

## 👨‍💻 Author

Sunny Kumar

ECE Undergraduate at NIT Silchar

Learning and building projects in AI, Machine Learning, and Software Development.
