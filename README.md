# イベントビューア

Notion DBに蓄積されたアート・音楽イベントをスマホで快適に閲覧・管理するWebアプリ。

## 機能

- イベントカード表示（開催日順）
- カテゴリ / 来日のみ / 音楽ジャンルでフィルタ
- チェックボタンでNotion「チェック済み」を更新（楽観的UI）
- チェック済みは半透明で下部に移動
- スマホファースト・ダークモード対応・PWA（ホーム画面追加可能）

---

## セットアップ

### 1. 依存関係インストール

```bash
cd event-viewer
npm install
```

### 2. Notion インテグレーション作成

1. [https://www.notion.so/my-integrations](https://www.notion.so/my-integrations) を開く
2. 「新しいインテグレーション」を作成
3. 「内部インテグレーション」→ 機能は「コンテンツを読み取る」「コンテンツを更新する」にチェック
4. 生成された **APIキー**（`ntn_xxx...`）をコピー

### 3. NotionデータベースにIntegrationを接続

1. イベントDBのページを開く
2. 右上「...」→「接続」→ 作成したインテグレーションを選択

### 4. 環境変数の設定

`.env.local` を作成（`.env.example` をコピーして編集）:

```bash
cp .env.example .env.local
```

```env
NOTION_API_KEY=ntn_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NOTION_DATABASE_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**DATABASE_ID の確認方法**: Notion DBのURLが
`https://www.notion.so/xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx?v=...`
の場合、`?v=` より前の32文字（ハイフン除く）がIDです。

### 5. ローカル起動確認

```bash
npm run dev
```

`http://localhost:3000` にアクセスして動作確認。

---

## Vercel デプロイ

### Step 1: GitHubにリポジトリを作成してpush

```bash
cd event-viewer
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/<yourname>/event-viewer.git
git push -u origin main
```

### Step 2: Vercelにデプロイ

```bash
npm i -g vercel   # Vercel CLIインストール（初回のみ）
vercel login      # ブラウザでログイン
vercel            # デプロイ実行（初回はウィザード形式）
```

または [https://vercel.com/new](https://vercel.com/new) からGitHubリポジトリをインポート。

### Step 3: 環境変数をVercelに設定

デプロイ後、Vercelダッシュボード → プロジェクト → **Settings** → **Environment Variables** で以下を追加:

| 変数名 | 値 |
|---|---|
| `NOTION_API_KEY` | `ntn_xxx...` |
| `NOTION_DATABASE_ID` | DBのID |

「Production」「Preview」「Development」すべてにチェック。

### Step 4: 再デプロイ（環境変数反映）

```bash
vercel --prod
```

または Vercelダッシュボードの「Redeploy」ボタン。

### Step 5: スマホのホーム画面に追加

**Android（Chrome）の場合:**
Chromeで公式URLを開く → 右上「⋮」メニュー → 「ホーム画面に追加」または「アプリをインストール」

**iOSの場合:**
Safariで公式URLを開く → 共有アイコン → 「ホーム画面に追加」

> **注意:** iOSではSafariのみPWAのホーム画面追加に対応しています（ChromeはiOS上でPWAインストール不可）。

---

## ファイル構成

```
event-viewer/
├── app/
│   ├── globals.css
│   ├── layout.tsx          # HTML骨格・PWAメタデータ
│   ├── page.tsx            # メイン画面（EventListをマウント）
│   └── api/
│       ├── events/route.ts # Notion → イベント一覧取得 (5分キャッシュ)
│       └── check/route.ts  # チェック済み更新
├── components/
│   ├── EventCard.tsx       # イベントカード（楽観的チェック）
│   ├── EventList.tsx       # フィルタ管理 + カードリスト
│   └── FilterChips.tsx     # フィルタチップ（横スクロール）
├── lib/
│   ├── notion.ts           # Notion APIクライアント（サーバー専用）
│   └── types.ts            # Event型定義
├── public/
│   └── manifest.json       # PWAマニフェスト
├── .env.example
├── .env.local              # ← APIキーをここに記載（Git管理外）
├── next.config.ts
├── tailwind.config.ts
└── package.json
```

---

## キャッシュ設定

`/api/events` は **5分**のキャッシュを設定済み（Vercel Edge Cache）。
最新データを即時反映したい場合は Vercelダッシュボードの「Invalidate Cache」か、`revalidate` 値を変更。

---

## 注意事項

- APIキー（`NOTION_API_KEY`）は `.env.local` にのみ記載し、Gitにコミットしないこと
- 「チェック済み」の更新はNext.js API Route経由のため、APIキーがフロントに露出しない
- アート展覧会は開始日のみNotionに記録されているため、開催中の展覧会は「開始日 ≥ 今日」で絞り込まれない場合あり
