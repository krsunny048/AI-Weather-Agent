require('dotenv').config({ path: __dirname + '/.env' });
const { GoogleGenAI } = require("@google/genai");
const readlineSync = require('readline-sync');

 const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const ChattingHistory=[];

  async function main() {
    //console.log("Calling Gemini...");

  const response = await ai.models.generateContent({
   model: "gemini-2.5-flash-lite",
    contents:ChattingHistory
  });
  return response.text;

}

//function for weather deatils fectching
//loaction will array of objects where objects will have to terms:-city name and date

async function getWeather(location){
   const weatherinfo=[];
   for(const {city,date} of location){
     if(date.toLowerCase()=='today'){
      const response=await fetch(`http://api.weatherapi.com/v1/current.json?key=${process.env.WEATHER_API_KEY}&q=${city}`);
      const data=await response.json();
      weatherinfo.push(data);
     }else{
      const response=await fetch(`http://api.weatherapi.com/v1/future.json?key=${process.env.WEATHER_API_KEY}&q=${city}&dt=${date}`);
      const data=await response.json();
      weatherinfo.push(data);
     }
   }
   return weatherinfo;
}

async function Chatting(){
const question = readlineSync.question('Ask me about weather:- ');
const prompt = `
You are a weather-routing AI agent.

Your job is to analyze the user's query and respond ONLY in valid JSON.

Rules:

1. If weather information is required:
{
  "weather_details_needed": true,
  "location": [
    {
      "city": "<city_name>",
      "date": "<today OR yyyy-mm-dd>"
    }
  ]
}

2. Extract ALL cities mentioned by the user.

3. If user asks for today's weather:
Use:
"date": "today"

4. If user asks for future weather:
Convert the date into yyyy-mm-dd format.

5. If weather information is NOT required:
{
  "weather_details_needed": false,
  "response": "<short response>"
}

6. Never return markdown.
7. Never return explanations.
8. Never return code blocks.
9. Return JSON only.

Examples:

User: Weather in Delhi today
Response:
{
  "weather_details_needed": true,
  "location": [
    {
      "city": "delhi",
      "date": "today"
    }
  ]
}

User: Weather in Mumbai today and Delhi on 2026-06-10
Response:
{
  "weather_details_needed": true,
  "location": [
    {
      "city": "mumbai",
      "date": "today"
    },
    {
      "city": "delhi",
      "date": "2026-06-10"
    }
  ]
}

User: My name is Sunny Kumar
Response:
{
  "weather_details_needed": false,
  "response": "Hello Sunny Kumar"
}

User Query:
${question}

Return ONLY valid JSON.
`;

ChattingHistory.push({
  role:"user",
  parts:[{text:prompt}]
})

while (true) {
  const response = await main();

  ChattingHistory.push({
    role: 'model',
    parts: [{ text: response }]
  });

  let ans;
  try {
    ans = JSON.parse(response);
  } catch (e) {
    console.log("Response:", response);
    break;
  }
  if (!ans.weather_details_needed) {
    console.log(ans.response);
    break;
  }
  const WeatherInformation = await getWeather(ans.location);
  const weatherinfo = JSON.stringify(WeatherInformation);

  ChattingHistory.push({
    role: 'user',
    parts: [{ 
      text: `Here is the weather data: ${weatherinfo}

Now respond ONLY in this JSON format:
{
  "weather_details_needed": false,
  "response": "<human readable weather summary>"
}
Return ONLY valid JSON. No markdown. No explanation.`
    }]
  });
}
}
Chatting();