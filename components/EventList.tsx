"use client";

import { useState, useEffect, useCallback } from "react";
import EventCard from "./EventCard";
import FilterChips, {
  type CategoryFilter,
  type GenreFilter,
} from "./FilterChips";
import type { Event } from "@/lib/types";

// トースト通知
function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[90vw]">
      <div className="bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-sm font-medium px-4 py-2.5 rounded-xl shadow-lg">
        ⚠️ {message}
      </div>
    </div>
  );
}

export default function EventList() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // フィルタ状態
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [internationalOnly, setInternationalOnly] = useState(false);
  const [genre, setGenre] = useState<GenreFilter>(null);

  useEffect(() => {
    fetch("/api/events")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: Event[]) => {
        setEvents(data);
        setLoading(false);
      })
      .catch(() => {
        setToast("イベントの読み込みに失敗しました");
        setLoading(false);
      });
  }, []);

  // 楽観的UI更新
  const handleCheckChange = useCallback((id: string, checked: boolean) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, checked } : e))
    );
  }, []);

  // フィルタリング
  const filtered = events.filter((e) => {
    if (category === "art" && e.category !== "アート") return false;
    if (category === "music" && e.category !== "音楽") return false;
    if (internationalOnly && !e.isInternational) return false;
    if (genre && !e.musicGenre.includes(genre)) return false;
    return true;
  });

  // チェック未済を先に、チェック済みを後に
  const unchecked = filtered.filter((e) => !e.checked);
  const checked = filtered.filter((e) => e.checked);
  const sorted = [...unchecked, ...checked];

  return (
    <>
      {/* スティッキーヘッダー */}
      <header className="sticky top-0 z-10 bg-gray-50/95 dark:bg-gray-900/95 backdrop-blur-sm px-4 pt-4 pb-3 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-baseline justify-between mb-3">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">
            🗓 イベント
          </h1>
        </div>
        <FilterChips
          category={category}
          onCategoryChange={setCategory}
          internationalOnly={internationalOnly}
          onInternationalChange={setInternationalOnly}
          genre={genre}
          onGenreChange={setGenre}
          totalCount={events.length}
          filteredCount={filtered.length}
        />
      </header>

      {/* メインコンテンツ */}
      <main className="px-4 py-4 space-y-3 pb-8">
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <div className="w-8 h-8 border-2 border-gray-200 dark:border-gray-700 border-t-blue-500 dark:border-t-blue-400 rounded-full animate-spin mb-3" />
            <p className="text-sm">読み込み中...</p>
          </div>
        )}

        {!loading && sorted.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400">
            <p className="text-3xl mb-3">📭</p>
            <p className="text-sm">該当するイベントがありません</p>
          </div>
        )}

        {!loading &&
          unchecked.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onCheckChange={handleCheckChange}
            />
          ))}

        {/* チェック済みの区切り */}
        {!loading && checked.length > 0 && unchecked.length > 0 && (
          <div className="flex items-center gap-3 py-2">
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
            <p className="text-xs text-gray-400 dark:text-gray-500 shrink-0">
              チェック済み {checked.length}件
            </p>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
          </div>
        )}

        {!loading &&
          checked.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onCheckChange={handleCheckChange}
            />
          ))}
      </main>

      {/* トースト通知 */}
      {toast && (
        <Toast message={toast} onClose={() => setToast(null)} />
      )}
    </>
  );
}
