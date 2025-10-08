import { NextResponse } from "next/server";
import { textToSpeech } from "@/lib/elevenLabs";

export async function GET() {
  try {
    const { audioBuffer, latency } = await textToSpeech(
      "Hello from ElevenLabs. The infrastructure is working correctly."
    );

    return new NextResponse(audioBuffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Disposition": 'inline; filename="test.mp3"',
        "x-latency": `${latency}ms`,
      },
    });
  } catch (err: any) {
    return NextResponse.json({
      status: "error",
      message: err.message,
    });
  }
}
