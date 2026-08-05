# 設計書（PoC版）

## 概要

バーチャル神社「en」PoCは、参拝の所作から寄付への動機づけを検証する**単一ページのReactアプリ**として設計する。前バージョン（AI連携・GA4計測・GDPR対応・Service Workerオフライン対応・E2Eテスト基盤まで含む「本番プロダクト」設計）は、個人PoCには過剰だったため、以下の方針で作り直す。

- **画面遷移をやめ、1ページ内の状態遷移にする。** 前バージョンは `/temizuya`, `/haiden` 等の別ルートに分かれており、しかも `temizuya/page.tsx` から `window.location.href` で遷移するなど、Next.jsルーティングと素のハードナビゲーションが混在していた。PoCでは`useState`で管理する1つのステップ値と、Framer Motionの`AnimatePresence`によるクロスフェードだけで表現する。
- **サーバー通信・外部APIをなくす。** AI分類は手動選択に、寄付は演出のみに置き換えるため、`@tanstack/react-query`もOpenAI連携も不要。
- **永続化をなくす。** 複数訪問の履歴（御朱印帳）を今回のスコープから外すため、IndexedDB・LocalStorageへの保存は不要。参拝1回分のセッション状態のみ`useState`で保持すればよい。

## 技術スタック

**フロントエンド:**
- **Next.js**（既存プロジェクトを流用。Vercelへのデプロイ・共有が容易）
- **React** + **TypeScript**
- **Tailwind CSS**
- **Framer Motion**（画面内クロスフェード、波紋・コイン等の演出）

**状態管理:**
- **React標準の`useState`/`useReducer`**（単一セッション・単一ページのため、Zustandのグローバルストアや永続化ミドルウェアは不要）

**音響:**
- 既存の `src/lib/audio/soundManager.ts`, `src/components/audio/*` をそのまま流用（Web Audio API、合成音フォールバック実装済みで動作確認済み）

**削除するもの（前バージョンからの差分）:**
- `@tanstack/react-query`（サーバー状態がないため）
- OpenAI API / Vercel AI SDK（願意分類は手動選択に置換）
- Google Analytics 4 / Vercel Analytics（フィードバックは画面内表示のみ）
- IndexedDB / LocalStorage永続化レイヤー（`src/lib/storage/`）と、それに依存するZustandストア（`src/lib/store/shrineStore.ts`の履歴・永続化まわり）
- Service Worker、Web Worker最適化、GDPR対応、CSP/XSS個別設計（個人PoCの規模では既定のNext.js設定で十分）

## コンポーネント構成

```
src/
├── app/
│   ├── layout.tsx
│   └── page.tsx              # 唯一のページ。ステップに応じて下記コンポーネントを出し分ける
├── components/
│   ├── shrine/
│   │   ├── Torii.tsx          # 既存流用
│   │   ├── Temizuya.tsx       # 新規（既存 temizuya/page.tsx のUIを移植）
│   │   ├── Haiden.tsx         # 新規（既存 haiden/page.tsx の作法UIを移植）
│   │   ├── EmaOffering.tsx    # 新規（願意選択→架空エピソード→仮供え演出）
│   │   └── Feedback.tsx       # 新規（動機づけアンケート）
│   └── audio/                 # 既存流用（AudioControls, WaterSound, ClapSound等）
├── lib/
│   ├── audio/soundManager.ts  # 既存流用
│   └── content/
│       └── dummyEpisodes.ts   # 新規: カテゴリ→架空エピソードの対応表
└── types/
    └── shrine.ts              # ステップ・願意カテゴリ・セッションデータの型のみに縮小
```

## 状態設計

画面遷移を1つの`useReducer`（または`useState`の組み合わせ）で管理する。

```typescript
type ShrineStep =
  | "torii"
  | "temizuya"
  | "haiden"
  | "ema"
  | "feedback";

type WishCategory =
  | "health" | "family" | "education"
  | "environment" | "community" | "disaster";

interface ShrineSession {
  step: ShrineStep;
  wishText: string;
  category: WishCategory | null;
  offeringAmount: number;
  feedbackAnswer: "positive" | "neutral" | "negative" | null;
  feedbackComment: string;
}
```

グローバルストア（Zustand）は導入しない。`page.tsx`のトップレベルで`useReducer`を持ち、子コンポーネントにpropsで渡す。将来複数訪問の履歴を扱う段になったら、その時点でZustand+永続化を再導入する（YAGNI）。

## 架空エピソードのデータ構造

```typescript
interface DummyEpisode {
  category: WishCategory;
  title: string;       // 例:「〈架空〉海岸清掃を続けるグループの話」
  body: string;        // 短い物語文（実在団体を想起させない）
  isDummy: true;        // UI側で必ず「体験版のダミーです」旨を表示するためのフラグ
}
```

カテゴリごとに1件、`src/lib/content/dummyEpisodes.ts`に静的データとして定義する（今回はAI生成しない。手動で数パターン用意すれば十分）。

## エラーハンドリング

外部API依存がなくなるため、前バージョンにあった「AI APIエラー時のフォールバック」「ネットワークエラー時のオフライン継続」は不要。残るのは:

- **音響システムエラー**: 既存実装のとおり、音声ファイルが無ければ合成音にフォールバック。ブラウザの自動再生制限はユーザー操作後に`AudioContext.resume()`する既存実装をそのまま使う。

## テスト方針

t_wada流TDDに沿って、ロジックのある部分だけテストを書く（演出そのものは目視確認でよい）。対象:

- ステップ遷移のreducer（`torii→temizuya→haiden→ema→feedback`の順序が保たれるか、不正な遷移を弾くか）
- 願意カテゴリ→架空エピソードの対応表が全カテゴリ分揃っているか
- 既存の`soundManager`テスト（`src/lib/audio/__tests__/soundManager.test.ts`）は流用・継続

E2E（Playwright）、パフォーマンス計測、Core Web Vitals監視は今回のスコープ外。

## デプロイ

Vercelへのデプロイのみ（既存想定通り）。環境変数は不要になる見込み（OpenAI/GA4キーが消えるため、`.env.local.example`もこのタイミングで整理する）。
