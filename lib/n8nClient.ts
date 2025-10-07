import axios from "axios";

const n8nBaseUrl = process.env.N8N_BASE_URL;
const n8nApiKey = process.env.N8N_API_KEY;

export const n8nClient = axios.create({
  baseURL: n8nBaseUrl,
  headers: {
    "X-N8N-API-KEY": n8nApiKey || "",
  },
});
