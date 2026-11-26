import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import "./style.css";

function WeatherCard({ data }) {
  const location = data.location;
  const current = data.current;
  const forecast = data.forecast?.forecastday?.[0];

  const title = location?.name || "Weather";
  const temperature = current?.temp_c ?? forecast?.day?.avgtemp_c;
  const condition = current?.condition?.text || forecast?.day?.condition?.text;
  const icon = current?.condition?.icon || forecast?.day?.condition?.icon;
  const humidity = current?.humidity ?? forecast?.day?.avghumidity;

  return (
    <article className="weather-card">
      <div className="weather-card__location">
        <span>{title}</span>
        {location?.country && <small>{location.country}</small>}
      </div>
      <div className="weather-card__main">
        {icon && <img src={`https:${icon}`} alt={condition || "Weather"} />}
        <strong>{temperature !== undefined ? `${Math.round(temperature)}°C` : "--"}</strong>
      </div>
      {condition && <p>{condition}</p>}
      {humidity !== undefined && <small>Humidity {Math.round(humidity)}%</small>}
    </article>
  );
}

function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Ask me about the weather anywhere.",
      weather: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEnd = useRef(null);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(event) {
    event.preventDefault();
    const message = input.trim();
    if (!message || loading) return;

    setMessages((current) => [...current, { role: "user", content: message }]);
    setInput("");
    setLoading(true);

    try {
      const { data } = await axios.post(
  `${import.meta.env.VITE_API_URL}/api/chat`,
  { message }
);
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.response,
          weather: data.weather || [],
        },
      ]);
    } catch (error) {
      const detail =
        error.response?.data?.error ||
        error.message ||
        "Unable to connect to the weather service.";
      setMessages((current) => [
        ...current,
        { role: "assistant", content: detail, weather: [] },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="chat-panel">
        <header className="chat-header">
          <div className="weather-mark" aria-hidden="true">☀</div>
          <div>
            <h1>Weather Agent</h1>
            <p><span /> Online</p>
          </div>
        </header>

        <div className="messages" aria-live="polite">
          {messages.map((message, index) => (
            <div className={`message-row message-row--${message.role}`} key={index}>
              <div className="bubble">
                <p>{message.content}</p>
                {message.weather?.length > 0 && (
                  <div className="weather-grid">
                    {message.weather.map((item, weatherIndex) => (
                      <WeatherCard data={item} key={weatherIndex} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="message-row message-row--assistant">
              <div className="bubble loading-bubble" aria-label="Loading">
                <span /><span /><span />
              </div>
            </div>
          )}
          <div ref={messagesEnd} />
        </div>

        <form className="chat-input" onSubmit={sendMessage}>
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about weather in a city..."
            aria-label="Weather question"
          />
          <button type="submit" disabled={loading || !input.trim()}>
            <span>Send</span>
            <b aria-hidden="true">↗</b>
          </button>
        </form>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
