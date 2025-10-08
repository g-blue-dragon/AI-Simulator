import axios from "axios";

const gptMakerBaseUrl = process.env.GPTMAKER_BASE_URL!;
const gptMakerApiKey = process.env.GPTMAKER_API_KEY!;

export const gptMakerClient = axios.create({
  baseURL: gptMakerBaseUrl,
  headers: {
    Authorization: `Bearer ${gptMakerApiKey}`,
    "Content-Type": "application/json",
  },
});

export async function testGptMaker(prompt: string) {
  const start = Date.now();
  const response = await gptMakerClient.post("/chat", {
    prompt,
    role: "test",
  });
  const latency = Date.now() - start;
  return { data: response.data, latency };
}
