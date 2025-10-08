import { NextResponse } from "next/server";
import { testGptMaker } from "@/lib/gptMaker";

export async function GET() {
  try {
    const { data, latency } = await testGptMaker("Hello from GPTMaker");
    return NextResponse.json({
      status: "success",
      message: "GPTMaker connection successful ✅",
      latency: `${latency} ms`,
      sampleResponse: data,
    });
  } catch (err: any) {
    return NextResponse.json({
      status: "error",
      message: err.message,
    });
  }
}
