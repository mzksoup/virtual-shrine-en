# 設計書

## 概要

バーチャル神社「en」は、日本の伝統的な参拝体験をバーチャル化し、ユーザーの願いを社会貢献アクションへと結び付ける Web アプリケーションです。没入感のある体験を提供するため、リッチなアニメーション、音響効果、AI 機能を統合した SPA（Single Page Application）として設計します。

## アーキテクチャ

### 技術スタック

**フロントエンド:**

- **React 18** + **TypeScript**: コンポーネントベースの開発とタイプセーフティ
- **Next.js 14** (App Router): SSR/SSG、ルーティング、最適化
- **Tailwind CSS**: レスポンシブデザインとユーティリティファースト
- **Framer Motion**: 滑らかなアニメーションと遷移効果
- **React Hook Form** + **Zod**: フォーム管理とバリデーション

**状態管理:**

- **Zustand**: 軽量でシンプルな状態管理
- **React Query (TanStack Query)**: サーバー状態管理とキャッシング

**AI・API:**

- **OpenAI GPT-4**: 願意分析と誓いテンプレート生成
- **Vercel AI SDK**: AI 機能の統合とストリーミング

**音響・視覚効果:**

- **Web Audio API**: 水音、拍手音などの効果音
- **Canvas API** / **SVG**: 波紋、コイン落下などのアニメーション
- **CSS Animations** + **Framer Motion**: UI 遷移とマイクロインタラクション

**分析・トラッキング:**

- **Google Analytics 4**: ユーザー行動分析
- **Vercel Analytics**: パフォーマンス監視

**データ永続化:**

- **LocalStorage**: ユーザーの参拝履歴と誓い進捗（MVP 版）
- **IndexedDB**: 大容量データ（絵馬画像など）の保存

### システム構成

```mermaid
graph TB
    A[ユーザー] --> B[Next.js Frontend]
    B --> C[OpenAI API]
    B --> D[LocalStorage]
    B --> E[Google Analytics]
    B --> F[Web Audio API]
    B --> G[Canvas/SVG]

    subgraph "Frontend Components"
        H[参拝フローコンポーネント]
        I[アニメーションエンジン]
        J[音響システム]
        K[AI統合レイヤー]
    end

    B --> H
    B --> I
    B --> J
    B --> K
```

## コンポーネントとインターフェース

### 画面コンポーネント構成

```
src/
├── app/
│   ├── layout.tsx                 # ルートレイアウト
│   ├── page.tsx                   # 鳥居画面（ランディング）
│   ├── temizuya/page.tsx         # 手水舎画面
│   ├── haiden/page.tsx           # 拝殿画面
│   ├── ema/page.tsx              # 絵馬奉納画面
│   └── result/page.tsx           # 結果画面（みくじ・御朱印帳）
├── components/
│   ├── shrine/
│   │   ├── Torii.tsx             # 鳥居コンポーネント
│   │   ├── Temizuya.tsx          # 手水舎コンポーネント
│   │   ├── Haiden.tsx            # 拝殿コンポーネント
│   │   ├── EmaOffering.tsx       # 絵馬奉納コンポーネント
│   │   └── Results.tsx           # 結果表示コンポーネント
│   ├── animations/
│   │   ├── WaterRipple.tsx       # 波紋アニメーション
│   │   ├── CoinDrop.tsx          # コイン落下アニメーション
│   │   ├── BowingAnimation.tsx   # お辞儀アニメーション
│   │   └── EmaCreation.tsx       # 絵馬生成アニメーション
│   ├── audio/
│   │   ├── AudioManager.tsx      # 音響管理
│   │   ├── WaterSound.tsx        # 水音効果
│   │   └── ClapSound.tsx         # 拍手音効果
│   ├── forms/
│   │   ├── WishForm.tsx          # 願い入力フォーム
│   │   └── PledgeForm.tsx        # 誓い確認フォーム
│   └── ui/
│       ├── Button.tsx            # 共通ボタン
│       ├── Modal.tsx             # モーダル
│       └── ProgressBar.tsx       # 進捗表示
├── lib/
│   ├── ai/
│   │   ├── wishAnalyzer.ts       # 願意分析AI
│   │   └── pledgeGenerator.ts    # 誓いテンプレート生成
│   ├── audio/
│   │   └── soundManager.ts       # 音響システム管理
│   ├── storage/
│   │   ├── localStorage.ts       # ローカルストレージ管理
│   │   └── indexedDB.ts          # IndexedDB管理
│   ├── analytics/
│   │   └── tracking.ts           # GA4イベント送信
│   └── utils/
│       ├── animations.ts         # アニメーションユーティリティ
│       └── constants.ts          # 定数定義
├── types/
│   ├── shrine.ts                 # 神社関連の型定義
│   ├── wish.ts                   # 願い・誓い関連の型定義
│   └── analytics.ts              # 分析関連の型定義
└── styles/
    └── globals.css               # グローバルスタイル
```

### 主要インターフェース

```typescript
// 願い・誓い関連
interface Wish {
  id: string;
  content: string;
  category: WishCategory;
  tags: string[];
  createdAt: Date;
}

interface Pledge {
  id: string;
  wishId: string;
  content: string;
  template: string;
  isCompleted: boolean;
  dueDate: Date;
}

interface Offering {
  id: string;
  wishId: string;
  amount: number;
  isReal: boolean; // MVP版では常にfalse
  createdAt: Date;
}

// 絵馬関連
interface DigitalEma {
  id: string;
  wish: Wish;
  pledge: Pledge;
  offering: Offering;
  imageUrl: string;
  createdAt: Date;
}

// みくじ関連
interface GoEnMikuji {
  id: string;
  wishCategory: WishCategory;
  advice: string;
  npoCategory: string;
  createdAt: Date;
}

// 御朱印帳関連
interface Goshuin {
  id: string;
  ema: DigitalEma;
  mikuji: GoEnMikuji;
  visitNumber: number;
  createdAt: Date;
}
```

## データモデル

### 願意カテゴリ分類

```typescript
enum WishCategory {
  HEALTH = "health", // 健康
  FAMILY = "family", // 家族
  EDUCATION = "education", // 教育
  ENVIRONMENT = "environment", // 環境
  COMMUNITY = "community", // 地域
  DISASTER = "disaster", // 災害
  PEACE = "peace", // 平和
  PROSPERITY = "prosperity", // 繁栄
}
```

### ローカルストレージ構造

```typescript
interface LocalStorageData {
  user: {
    id: string;
    visitCount: number;
    lastVisit: Date;
  };
  wishes: Wish[];
  pledges: Pledge[];
  offerings: Offering[];
  emas: DigitalEma[];
  mikujis: GoEnMikuji[];
  goshuin: Goshuin[];
  settings: {
    soundEnabled: boolean;
    animationsEnabled: boolean;
  };
}
```

## エラーハンドリング

### エラー分類と対応

1. **AI API エラー**

   - OpenAI API 制限・障害時の代替処理
   - 事前定義されたテンプレートへのフォールバック
   - ユーザーへの適切なメッセージ表示

2. **音響システムエラー**

   - ブラウザの音声再生制限への対応
   - ユーザー操作後の音声初期化
   - 音声無効時の視覚的代替表現

3. **ストレージエラー**

   - LocalStorage 容量制限への対応
   - データ破損時の復旧処理
   - 一時的なメモリ保存への切り替え

4. **ネットワークエラー**
   - オフライン時の基本機能継続
   - 再接続時のデータ同期
   - 適切なローディング状態表示

### エラー境界の実装

```typescript
// エラー境界コンポーネント
class ShrineErrorBoundary extends React.Component {
  // 参拝体験を中断させない優雅なエラー処理
  // 代替UI表示とエラー報告
}
```

## テスト戦略

### テスト分類

1. **ユニットテスト** (Jest + React Testing Library)

   - AI 分析ロジック
   - 音響システム
   - ストレージ管理
   - ユーティリティ関数

2. **統合テスト**

   - 参拝フロー全体
   - AI→ 誓い生成 → 絵馬作成の連携
   - ストレージと UI 状態の同期

3. **E2E テスト** (Playwright)

   - 完全な参拝体験フロー
   - 異なるブラウザでの動作確認
   - モバイル端末での操作性

4. **パフォーマンステスト**
   - アニメーション性能
   - 音声再生遅延
   - 初期読み込み時間

### テスト環境

```typescript
// テスト用のモック設定
const mockAIResponse = {
  category: WishCategory.HEALTH,
  pledgeTemplate: "今週ウォーキングを3回行う",
};

const mockAudioContext = {
  // Web Audio APIのモック
};
```

## パフォーマンス最適化

### 読み込み最適化

1. **コード分割**

   - 画面ごとの動的インポート
   - 重いライブラリの遅延読み込み
   - AI 機能の必要時読み込み

2. **アセット最適化**

   - 音声ファイルの圧縮・プリロード
   - 画像の最適化と WebP 対応
   - フォントの最適化

3. **キャッシュ戦略**
   - Service Worker によるオフライン対応
   - 静的アセットの長期キャッシュ
   - AI 応答の適切なキャッシュ

### アニメーション最適化

1. **GPU 加速の活用**

   - transform/opacity プロパティの使用
   - will-change プロパティの適切な設定
   - レイヤー分離による最適化

2. **60FPS 維持**
   - requestAnimationFrame の使用
   - 重い処理の Web Worker 移行
   - アニメーション中の不要な再レンダリング防止

## セキュリティ考慮事項

### データ保護

1. **個人情報の取り扱い**

   - 願い内容の暗号化保存
   - 個人を特定できない分析データ
   - GDPR 準拠のデータ管理

2. **AI API セキュリティ**

   - API キーの適切な管理
   - レート制限の実装
   - 入力データのサニタイゼーション

3. **XSS/CSRF 対策**
   - ユーザー入力の適切なエスケープ
   - CSP ヘッダーの設定
   - セキュアな Cookie 設定

## 運用・監視

### 分析指標

1. **KPI 追跡**

   - 参拝完了率の監視
   - 誓い確定率の測定
   - 再訪率の分析

2. **パフォーマンス監視**

   - Core Web Vitals の追跡
   - エラー率の監視
   - API 応答時間の測定

3. **ユーザー体験分析**
   - 各画面での離脱率
   - アニメーション完了率
   - 音声再生成功率

### ログ設計

```typescript
interface AnalyticsEvent {
  event: string;
  category: "shrine_experience" | "ai_interaction" | "user_engagement";
  action: string;
  label?: string;
  value?: number;
  custom_parameters?: Record<string, any>;
}
```

この設計により、没入感のある参拝体験と社会貢献への自然な導線を両立し、継続的な改善が可能なシステムを構築します。
