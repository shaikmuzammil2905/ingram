import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { supabase } from "@/lib/supabase";

const DATA_FILE_PATH = path.join(process.cwd(), "src", "data", "live_store.json");
const DEFAULT_SECURITY_CODE = process.env.ADMIN_SECURITY_CODE || "INGRAM2026";

async function readStore(): Promise<any> {
  try {
    const raw = await fs.readFile(DATA_FILE_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function writeStore(store: any): Promise<void> {
  store.updatedAt = new Date().toISOString();
  await fs.writeFile(DATA_FILE_PATH, JSON.stringify(store, null, 2), "utf-8");
}

async function getActiveSecurityCode(): Promise<string> {
  // 1. Check Supabase site_settings if column exists
  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("admin_security_code")
      .eq("id", "main_settings")
      .single();
    if (!error && data && (data as any).admin_security_code) {
      return String((data as any).admin_security_code);
    }
  } catch {
    // fallback to local store
  }

  // 2. Check live_store.json
  const store = await readStore();
  if (store.adminSecurityCode) {
    return String(store.adminSecurityCode);
  }

  return DEFAULT_SECURITY_CODE;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, code, currentCode, newCode } = body;

    const activeCode = await getActiveSecurityCode();

    if (action === "verify") {
      if (!code || typeof code !== "string") {
        return NextResponse.json(
          { success: false, error: "Please enter the security code." },
          { status: 400 }
        );
      }

      if (code.trim() === activeCode) {
        return NextResponse.json({ success: true });
      }

      return NextResponse.json(
        { success: false, error: "Invalid security code. Access denied." },
        { status: 401 }
      );
    }

    if (action === "change") {
      if (!currentCode || !newCode) {
        return NextResponse.json(
          { success: false, error: "Both current and new security codes are required." },
          { status: 400 }
        );
      }

      if (String(currentCode).trim() !== activeCode) {
        return NextResponse.json(
          { success: false, error: "Current security code is incorrect." },
          { status: 401 }
        );
      }

      const trimmedNew = String(newCode).trim();
      if (trimmedNew.length < 4) {
        return NextResponse.json(
          { success: false, error: "New security code must be at least 4 characters." },
          { status: 400 }
        );
      }

      // Save to live_store.json
      const store = await readStore();
      store.adminSecurityCode = trimmedNew;
      await writeStore(store);

      // Try syncing to Supabase site_settings if column exists
      try {
        await supabase
          .from("site_settings")
          .update({ admin_security_code: trimmedNew } as any)
          .eq("id", "main_settings");
      } catch {
        // ignore if column not yet migrated in Supabase
      }

      return NextResponse.json({
        success: true,
        message: "Security code updated successfully.",
      });
    }

    return NextResponse.json({ success: false, error: "Unsupported action." }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Security verification failed." },
      { status: 500 }
    );
  }
}
