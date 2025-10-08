import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

export async function GET() {
  try {
    // test SELECT query
    const { data, error } = await supabase
      .from("profiles")
      .select("id, email")
      .limit(1);

    if (error) throw error;

    return NextResponse.json({
      status: "success",
      message: "Supabase connected successfully ✅",
      sampleUser: data[0] || null,
    });
  } catch (err: any) {
    return NextResponse.json({
      status: "error",
      message: err.message,
    });
  }
}
