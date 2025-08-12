# バーチャル神社 en

日本の伝統的な参拝体験をバーチャル化し、ユーザーの願いを社会貢献アクションへと結び付ける革新的な Web アプリケーションです。

## 概要

バーチャル神社「en」は、手水舎での清めの所作から始まり、拝殿での祈願、絵馬奉納を通じて、ユーザーが継続的な社会貢献への「ご縁」を築くことを目的としています。

## 技術スタック

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Framer Motion** (アニメーション)
- **Zustand** (状態管理)
- **React Hook Form + Zod** (フォーム管理)
- **OpenAI API** (AI 機能)

## 開発環境のセットアップ

1. 依存関係のインストール:

```bash
npm install
```

2. 環境変数の設定:

```bash
cp .env.local.example .env.local
# .env.local を編集して必要なAPIキーを設定
```

3. 開発サーバーの起動:

```bash
npm run dev
```

4. ブラウザで http://localhost:3000 を開く

## プロジェクト構造

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx           # 鳥居画面（ランディング）
│   ├── temizuya/          # 手水舎画面
│   ├── haiden/            # 拝殿画面
│   ├── ema/               # 絵馬奉納画面
│   └── result/            # 結果画面
├── components/            # Reactコンポーネント
│   ├── shrine/           # 神社関連コンポーネント
│   ├── animations/       # アニメーションコンポーネント
│   ├── audio/            # 音響関連コンポーネント
│   ├── forms/            # フォームコンポーネント
│   └── ui/               # 共通UIコンポーネント
├── lib/                  # ユーティリティとライブラリ
│   ├── ai/               # AI機能
│   ├── audio/            # 音響システム
│   ├── storage/          # データ永続化
│   ├── analytics/        # 分析機能
│   └── utils/            # ユーティリティ
└── types/                # TypeScript型定義
```

## 参拝フロー

1. **鳥居** - ランディングページ
2. **手水舎** - 清めの所作
3. **拝殿** - 二拝二拍手一拝と願い入力
4. **絵馬奉納** - AI 分析による誓い生成と仮奉納
5. **結果** - ご縁みくじと御朱印帳

## 開発コマンド

```bash
# 開発サーバー起動
npm run dev

# ビルド
npm run build

# 本番サーバー起動
npm start

# リント
npm run lint
```

## ライセンス

MIT License
