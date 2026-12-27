import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "webnext",
    timestamp: new Date().toISOString(),
  });
}
