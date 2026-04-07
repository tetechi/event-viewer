/**
 * Notion API クライアント（サーバーサイド専用）
 * @notionhq/client を使用し、APIキーをフロントに露出させない
 */

import { Client } from "@notionhq/client";
import type { PageObjectResponse } from "@notionhq/client/build/src/api-endpoints";
import type { Event } from "./types";

// サーバーサイドでのみ初期化
const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

// ---------- パーサーユーティリティ ----------

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseTitle(prop: any): string {
  return (prop?.title ?? []).map((t: { plain_text: string }) => t.plain_text).join("").trim();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseRichText(prop: any): string {
  return (prop?.rich_text ?? []).map((t: { plain_text: string }) => t.plain_text).join("").trim();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseSelect(prop: any): string {
  return prop?.select?.name ?? "";
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseMultiSelect(prop: any): string[] {
  return (prop?.multi_select ?? []).map((s: { name: string }) => s.name);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseCheckbox(prop: any): boolean {
  return prop?.checkbox ?? false;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseDate(prop: any): string | null {
  return prop?.date?.start ?? null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseUrl(prop: any): string | null {
  return prop?.url ?? null;
}

function parsePage(page: PageObjectResponse): Event {
  const p = page.properties;
  return {
    id: page.id,
    title: parseTitle(p["タイトル"]),
    category: parseSelect(p["カテゴリ"]),
    musicGenre: parseMultiSelect(p["音楽ジャンル"]),
    isInternational: parseCheckbox(p["来日フラグ"]),
    startDate: parseDate(p["開催日"]),
    venue: parseRichText(p["会場"]),
    city: parseSelect(p["都市"]),
    checked: parseCheckbox(p["チェック済み"]),
    url: parseUrl(p["URL"]),
    source: parseRichText(p["取得元"]),
  };
}

// ---------- 公開関数 ----------

/**
 * Notion DBからイベント一覧を取得
 * 開催日が今日以降のイベントのみ返す（全ページ取得）
 */
export async function getEvents(): Promise<Event[]> {
  const dbId = process.env.NOTION_DATABASE_ID;
  if (!dbId) throw new Error("NOTION_DATABASE_ID が設定されていません");

  const today = new Date().toISOString().slice(0, 10);
  const allPages: PageObjectResponse[] = [];
  let cursor: string | undefined;

  do {
    const response = await notion.databases.query({
      database_id: dbId,
      filter: {
        property: "開催日",
        date: { on_or_after: today },
      },
      sorts: [{ property: "開催日", direction: "ascending" }],
      start_cursor: cursor,
      page_size: 100,
    });

    allPages.push(...(response.results as PageObjectResponse[]));
    cursor = response.has_more ? (response.next_cursor ?? undefined) : undefined;
  } while (cursor);

  return allPages.map(parsePage);
}

/**
 * 「チェック済み」フィールドを更新する
 */
export async function updateCheckStatus(
  pageId: string,
  checked: boolean
): Promise<void> {
  await notion.pages.update({
    page_id: pageId,
    properties: {
      チェック済み: { checkbox: checked },
    },
  });
}
