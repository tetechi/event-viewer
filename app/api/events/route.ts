/**
 * GET /api/events
 * Notion DBからイベント一覧を取得して返す
 * Vercel Edge Cache: 5分 (revalidate = 300)
 */

import { NextResponse } from "next/server";
import { getEvents } from "@/lib/notion";

// 5分キャッシュ
export const revalidate = 300;

export async function GET() {
  try {
    const events = await getEvents();
    return NextResponse.json(events, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=60",
      },
    });
  } catch (error) {
    console.error("[API/events] Error:", error);
    return NextResponse.json(
      { error: "イベントの取得に失敗しました" },
      { status: 500 }
    );
  }
}
