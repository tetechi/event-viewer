/**
 * POST /api/check
 * Notion DBの「チェック済み」フィールドを更新する
 * Body: { pageId: string, checked: boolean }
 */

import { NextRequest, NextResponse } from "next/server";
import { updateCheckStatus } from "@/lib/notion";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { pageId, checked } = body as { pageId: string; checked: boolean };

    if (!pageId || typeof checked !== "boolean") {
      return NextResponse.json(
        { error: "pageId と checked (boolean) が必要です" },
        { status: 400 }
      );
    }

    await updateCheckStatus(pageId, checked);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[API/check] Error:", error);
    return NextResponse.json(
      { error: "チェック状態の更新に失敗しました" },
      { status: 500 }
    );
  }
}
