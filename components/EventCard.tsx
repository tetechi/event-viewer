"use client";

import { useState } from "react";
import type { Event } from "@/lib/types";

interface Props {
  event: Event;
  onCheckChange: (id: string, checked: boolean) => void;
}

/** 開催日を「〇月〇日」「あと〇日」形式に変換 */
function formatDate(dateStr: string | null): {
  display: string;
  daysLeft: number;
} {
  if (!dateStr) return { display: "日程未定", daysLeft: 9999 };

  // "YYYY-MM-DD" → ローカル日付として解釈
  const [y, m, d] = dateStr.split("-").map(Number);
  const eventDate = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffMs = eventDate.getTime() - today.getTime();
  const daysLeft = Math.round(diffMs / (1000 * 60 * 60 * 24));

  return {
    display: `${m}月${d}日`,
    daysLeft,
  };
}

function DaysLeftBadge({ daysLeft }: { daysLeft: number }) {
  if (daysLeft < 0) return null;
  if (daysLeft === 0)
    return (
      <span className="font-semibold text-red-500 dark:text-red-400">
        今日！
      </span>
    );
  if (daysLeft === 1)
    return (
      <span className="font-semibold text-orange-500 dark:text-orange-400">
        明日
      </span>
    );
  if (daysLeft <= 7)
    return (
      <span className="font-medium text-orange-400 dark:text-orange-300">
        あと{daysLeft}日
      </span>
    );
  return (
    <span className="text-gray-400 dark:text-gray-500">あと{daysLeft}日</span>
  );
}

export default function EventCard({ event, onCheckChange }: Props) {
  const [isPending, setIsPending] = useState(false);
  const { display, daysLeft } = formatDate(event.startDate);

  const handleCheck = async () => {
    if (isPending) return;
    const originalChecked = event.checked; // ロールバック用に保存
    const next = !originalChecked;

    // 楽観的UI更新
    onCheckChange(event.id, next);
    setIsPending(true);

    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageId: event.id, checked: next }),
      });
      if (!res.ok) throw new Error("API error");
    } catch {
      // 失敗時は元の値にロールバック（クロージャで保持した元値を使用）
      onCheckChange(event.id, originalChecked);
    } finally {
      setIsPending(false);
    }
  };

  const isArt = event.category === "アート";

  return (
    <article
      className={`
        rounded-2xl border p-4 transition-all duration-200
        ${
          event.checked
            ? "opacity-40 bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700"
            : "bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 shadow-sm"
        }
      `}
    >
      {/* ヘッダー行: バッジ群 + チェックボタン */}
      <div className="flex items-start gap-2 mb-2.5">
        <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
          {/* カテゴリバッジ */}
          <span
            className={`
              inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full
              ${
                isArt
                  ? "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300"
                  : "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"
              }
            `}
          >
            {isArt ? "🎨" : "🎵"} {event.category}
          </span>

          {/* 来日バッジ */}
          {event.isInternational && (
            <span className="inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
              🌏 来日
            </span>
          )}

          {/* 音楽ジャンルバッジ */}
          {event.musicGenre.map((g) => (
            <span
              key={g}
              className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
            >
              {g}
            </span>
          ))}
        </div>

        {/* チェックボタン */}
        <button
          onClick={handleCheck}
          disabled={isPending}
          aria-label={event.checked ? "チェックを外す" : "チェックする"}
          className={`
            shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center
            transition-all duration-150 active:scale-90
            ${
              isPending
                ? "opacity-50 cursor-wait"
                : "cursor-pointer"
            }
            ${
              event.checked
                ? "bg-emerald-500 border-emerald-500 dark:bg-emerald-500"
                : "border-gray-300 dark:border-gray-600 hover:border-emerald-400 dark:hover:border-emerald-500"
            }
          `}
        >
          {event.checked && (
            <svg
              className="w-3.5 h-3.5 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={3}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </button>
      </div>

      {/* タイトル */}
      <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm leading-snug mb-3">
        {event.title}
      </h3>

      {/* 詳細情報 */}
      <div className="space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
        {/* 会場・都市 */}
        {(event.venue || event.city) && (
          <div className="flex items-start gap-1">
            <span className="shrink-0">📍</span>
            <span>
              {event.venue}
              {event.venue && event.city && (
                <span className="text-gray-400 dark:text-gray-500">
                  {" "}
                  ·{" "}
                </span>
              )}
              {event.city && (
                <span className="font-medium text-gray-600 dark:text-gray-300">
                  {event.city}
                </span>
              )}
            </span>
          </div>
        )}

        {/* 開催日 */}
        <div className="flex items-center gap-2">
          <span>📅</span>
          <span className="font-medium text-gray-700 dark:text-gray-200">
            {display}
          </span>
          <DaysLeftBadge daysLeft={daysLeft} />
        </div>
      </div>

      {/* URLリンク */}
      {event.url && (
        <a
          href={event.url}
          target="_blank"
          rel="noopener noreferrer"
          className="
            mt-3 block text-center text-xs font-medium
            text-blue-600 dark:text-blue-400
            bg-blue-50 dark:bg-blue-900/20
            hover:bg-blue-100 dark:hover:bg-blue-900/40
            active:bg-blue-200 dark:active:bg-blue-900/60
            py-2.5 rounded-xl transition-colors duration-150
          "
        >
          公式サイトを見る →
        </a>
      )}
    </article>
  );
}
