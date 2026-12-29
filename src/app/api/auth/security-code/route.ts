import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import { supabase } from "@/lib/supabase";

const TMP_CODE_FILE = path.join(os.tmpdir(), "ingram_security_code.json");
const LOCAL_STORE_FILE = path.join(process.cwd(), "src", "data", "live_store.json");
const DEFAULT_SECURITY_CODE = process.env.ADMIN_SECURITY_CODE || "INGRAM2026";
const CONFIG_ROW_ID = "admin_security_code_config";

async function getActiveSecurityCode(): Promise<string> {
  // 1. Check Supabase activity_logs config row (always exists in schema)
  try {
    const { data, error } = await supabase
      .from("activity_logs")
      .select("details")
      .eq("id", CONFIG_ROW_ID)
      .single();
    if (!error && data?.details && (data.details as any).code) {
      return String((data.details as any).code);
    }
  } catch {
    // ignore
  }

  // 2. Check Supabase site_settings.admin_security_code if column exists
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
    // ignore
  }

  // 3. Check /tmp fallback (writable on Vercel)
  try {
    const raw = await fs.readFile(TMP_CODE_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (parsed?.code) return String(parsed.code);
  } catch {
    // ignore
  }

  // 4. Check local live_store.json
  try {
    const raw = await fs.readFile(LOCAL_STORE_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (parsed?.adminSecurityCode) return String(parsed.adminSecurityCode);
  } catch {
    // ignore
  }

  return DEFAULT_SECURITY_CODE;
}

async function saveActiveSecurityCode(newCode: string): Promise<boolean> {
  let savedToCloud = false;

  // 1. Save to Supabase activity_logs config row (guaranteed table)
  try {
    const { error } = await supabase.from("activity_logs").upsert(
      [
        {
          id: CONFIG_ROW_ID,
          admin_email: "admin@ingram.co.tz",
          action: "security_code_update",
          entity_type: "system_security",
          entity_id: CONFIG_ROW_ID,
          details: { code: newCode, updated_at: new Date().toISOString() },
        },
      ],
      { onConflict: "id" }
    );
    if (!error) savedToCloud = true;
  } catch {
    // ignore
  }

  // 2. Also try site_settings.admin_security_code if column exists
  try {
    await supabase
      .from("site_settings")
      .update({ admin_security_code: newCode } as any)
      .eq("id", "main_settings");
  } catch {
    // ignore
  }

  // 3. Write to /tmp (always writable in serverless/Vercel)
  try {
    await fs.writeFile(TMP_CODE_FILE, JSON.stringify({ code: newCode, updatedAt: new Date().toISOString() }), "utf-8");
    savedToCloud = true;
  } catch {
    // ignore
  }

  // 4. Try writing to local live_store.json (works in local dev, skipped safely on read-only Vercel)
  try {
    const raw = await fs.readFile(LOCAL_STORE_FILE, "utf-8").catch(() => "{}");
    const parsed = JSON.parse(raw);
    parsed.adminSecurityCode = newCode;
    await fs.writeFile(LOCAL_STORE_FILE, JSON.stringify(parsed, null, 2), "utf-8");
    savedToCloud = true;
  } catch {
    // ignore EROFS on Vercel
  }

  return savedToCloud;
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

      const saved = await saveActiveSecurityCode(trimmedNew);
      if (!saved) {
        return NextResponse.json(
          { success: false, error: "Could not persist new security code." },
          { status: 500 }
        );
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
