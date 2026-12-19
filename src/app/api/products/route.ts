import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";

// public: only live products
export async function GET(req: Request) {
  const category = new URL(req.url).searchParams.get("category") ?? undefined;
  return NextResponse.json(await getStore().list({ status: "live", category }));
}
