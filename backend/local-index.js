import express from "express";
import { handler } from "./local-helper.js";
import cors from "cors";

const app = express();


app.use(express.json());
app.use(cors());

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.header("Access-Control-Allow-Headers", "*");
  next();
});

app.get("/address", async (req, res) => {
  try {
    const event = {
      queryStringParameters: req.query,
      requestContext: {
        http: { method: "GET" }
      }
    };

    const response = await handler(event);

    res.status(response.statusCode).json(JSON.parse(response.body));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log("Local backend running on http://localhost:3000");
});