import axios from "axios";

const elevenBaseUrl = process.env.ELEVENLABS_BASE_URL!;
const elevenApiKey = process.env.ELEVENLABS_API_KEY!;
const voiceId = process.env.ELEVENLABS_VOICE_ID || "EXAVITQu4vr4xnSDxMaL";

export async function textToSpeech(text: string) {
  const start = Date.now();
  const response = await axios.post(
    `${elevenBaseUrl}/text-to-speech/${voiceId}`,
    {
      text,
      model_id: "eleven_monolingual_v1",
      voice_settings: {
        stability: 0.4,
        similarity_boost: 0.8,
      },
    },
    {
      headers: {
        "xi-api-key": elevenApiKey,
        "Content-Type": "application/json",
      },
      responseType: "arraybuffer",
    }
  );
  const latency = Date.now() - start;
  return { audioBuffer: response.data, latency };
}
