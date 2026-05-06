import { processAddress } from "./helper.js";

export const handler = async (event) => {
  try {
  const method = event.requestContext?.http?.method;

  // Handle CORS preflight
  if (method === "OPTIONS") {
    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
      },
      body: ""
    };
  }

  
    const address = event.queryStringParameters?.address;

    if (!address) {
      return response(400, { error: "Missing address" });
    }

    const result = await processAddress(address);

    return response(200, result);

  } catch (err) {
    console.error("Lambda Error:", err);

    return response(500, {
      error: err.message || "Internal server error"
    });
  }
};

const response = (statusCode, body) => ({
  statusCode,
  headers: {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,OPTIONS",
    "Access-Control-Allow-Headers": "*"
  },
  body: JSON.stringify(body),
});