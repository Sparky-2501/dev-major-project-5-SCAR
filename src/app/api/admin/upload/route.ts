import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { saveImage } from "@/lib/upload";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const files = (form?.getAll("files") ?? []).filter((f): f is File => f instanceof File);
  if (!files.length) return NextResponse.json({ error: "No files" }, { status: 400 });
  try {
    const urls: string[] = [];
    for (const f of files.slice(0, 10)) urls.push(await saveImage(f));
    return NextResponse.json({ urls });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed" }, { status: 400 });
  }
}
