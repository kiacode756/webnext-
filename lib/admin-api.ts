import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";

export async function requireAdminApi() {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { session, response: null };
}

export function databaseUnavailable() {
  return NextResponse.json(
    { error: "Database is not configured. Add DATABASE_URL to the Railway service variables." },
    { status: 503 }
  );
}
