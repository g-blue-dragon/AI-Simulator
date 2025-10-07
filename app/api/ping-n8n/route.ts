import { NextResponse } from "next/server";
import { n8nClient } from "@/lib/n8nClient";

export async function GET() {
  try {
    const response = await n8nClient.get("/ping");
    return NextResponse.json({
      status: "success",
      n8n: response.data,
    });
  } catch (error: any) {
    return NextResponse.json({
      status: "error",
      message: error.message,
    });
  }
}
