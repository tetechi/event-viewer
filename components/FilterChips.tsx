"use client";

export type CategoryFilter = "all" | "art" | "music";
export type GenreFilter = "ロック・オルタナ" | "ジャズ・ブルース" | "ポップ・その他" | null;

interface FilterChipsProps {
  category: CategoryFilter;
  onCategoryChange: (c: CategoryFilter) => void;
  internationalOnly: boolean;
  onInternationalChange: (v: boolean) => void;
  genre: GenreFilter;
  onGenreChange: (g: GenreFilter) => void;
  totalCount: number;
  filteredCount: number;
}

const GENRES: GenreFilter[] = ["ロック・オルタナ", "ジャズ・ブルース", "ポップ・その他"];

export default function FilterChips({
  category,
  onCategoryChange,
  internationalOnly,
  onInternationalChange,
  genre,
  onGenreChange,
  totalCount,
  filteredCount,
}: FilterChipsProps) {
  const base =
    "shrink-0 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150 active:scale-95";
  const active =
    "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 shadow-sm";
  const inactive =
    "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300";
  const intlActive =
    "bg-emerald-600 dark:bg-emerald-500 text-white shadow-sm";

  const divider = (
    <div className="w-px shrink-0 bg-gray-200 dark:bg-gray-700 self-stretch my-0.5" />
  );

  return (
    <div className="space-y-2">
      {/* スクロール可能なチップ列 */}
      <div className="overflow-x-auto -mx-4 px-4 pb-1 scrollbar-none">
        <div className="flex gap-2 w-max items-center">
          {/* カテゴリ */}
          <button
            className={`${base} ${category === "all" ? active : inactive}`}
            onClick={() => onCategoryChange("all")}
          >
            すべて
          </button>
          <button
            className={`${base} ${category === "art" ? active : inactive}`}
            onClick={() => onCategoryChange("art")}
          >
            🎨 アート
          </button>
          <button
            className={`${base} ${category === "music" ? active : inactive}`}
            onClick={() => onCategoryChange("music")}
          >
            🎵 音楽
          </button>

          {divider}

          {/* 来日フィルタ */}
          <button
            className={`${base} ${internationalOnly ? intlActive : inactive}`}
            onClick={() => onInternationalChange(!internationalOnly)}
          >
            🌏 来日のみ
          </button>

          {divider}

          {/* 音楽ジャンル */}
          {GENRES.map((g) => (
            <button
              key={g}
              className={`${base} ${genre === g ? active : inactive}`}
              onClick={() => onGenreChange(genre === g ? null : g)}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* 件数表示 */}
      <p className="text-xs text-gray-400 dark:text-gray-500">
        {filteredCount === totalCount
          ? `${totalCount}件`
          : `${filteredCount} / ${totalCount}件`}
      </p>
    </div>
  );
}
