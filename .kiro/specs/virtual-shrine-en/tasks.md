# 実装計画（PoC版・TDDテストリスト）

t_wada流TDD（Red→Green→Refactor）で1項目ずつ進める。演出そのもの（アニメーションの見た目）はテスト不要、目視確認でよい。ロジックがある箇所（状態遷移・データ整合性）にはテストを先に書く。

前バージョンからの再利用: 基盤設定・音響システム・鳥居画面は動作確認済みなので流用する（下記0番）。

- [x] 0. 前バージョンからの再利用（変更不要）
  - Next.js/TypeScript/Tailwindの基盤設定
  - `src/lib/audio/soundManager.ts`、`src/components/audio/*`（音響システム一式）
  - `src/components/shrine/Torii.tsx`（鳥居画面、ただしpage.tsxからの呼び出し方は後述9番で変更）

- [ ] 1. セッション状態のreducerをテストファーストで実装
  - テスト: `torii→temizuya→haiden→ema→feedback`の順に遷移すること／逆順や飛び越しでの不正遷移を弾くこと／`wishText`, `category`, `offeringAmount`, `feedbackAnswer`の更新が個別に効くこと
  - 実装: `src/lib/session/shrineReducer.ts`（`useReducer`用、Zustand不使用）
  - 既存 `src/lib/store/shrineStore.ts` と `src/lib/storage/*` は削除（御朱印帳・永続化を撤去するため）
  - _要件: 1_

- [ ] 2. 願意カテゴリ→架空エピソード対応表をテストファーストで実装
  - テスト: 要件3.4で定義した全カテゴリ（健康/家族/教育/環境/地域/災害）に対応するエピソードが1件ずつ存在すること／各エピソードが`isDummy: true`を持つこと
  - 実装: `src/lib/content/dummyEpisodes.ts`
  - _要件: 4.1_

- [ ] 3. 手水舎コンポーネント化
  - 既存`temizuya/page.tsx`のUIを`src/components/shrine/Temizuya.tsx`に移植
  - `window.location.href`によるハード遷移をやめ、完了コールバック（`onComplete`）で親のreducerに通知する形に変更
  - _要件: 2_

- [ ] 4. 拝殿コンポーネント化＋願い入力＋カテゴリ手動選択
  - 既存`haiden/page.tsx`の二拝二拍手一拝UIを`src/components/shrine/Haiden.tsx`に移植
  - 作法完了後に願い自由記述欄とカテゴリ選択UI（6択）を追加
  - _要件: 3_

- [ ] 5. 絵馬奉納コンポーネント（架空エピソード＋仮供え演出）
  - 選択カテゴリに応じて2番のエピソードを表示
  - 金額スライダー＋コイン落下演出（既存`CoinDropSound`流用）
  - 「体験版のため実際の寄付は行われません」の注記を必ず表示
  - _要件: 4_

- [ ] 6. フィードバックコンポーネント
  - 3択の動機づけアンケート＋任意コメント欄
  - 送信先なし（画面内で完結、確認メッセージを表示するのみ）
  - _要件: 5_

- [ ] 7. `page.tsx`で1ページ統合
  - `useReducer`のstepに応じて0・3〜6のコンポーネントを`AnimatePresence`でクロスフェード切り替え
  - ページ遷移（Next.jsルーティング）は使わない。`/temizuya`, `/haiden`, `/ema`, `/result`の各routeファイルは削除
  - _要件: 1_

- [ ] 8. 依存関係の整理
  - `package.json`から`@tanstack/react-query`を削除（他に未使用の依存があれば合わせて削除）
  - `.env.local.example`からOpenAI/GA4関連のキーを削除
  - _関連: 設計書の削除方針_

- [ ] 9. 動作確認とデプロイ
  - `npm run dev`で一連の流れを目視確認
  - `npm run test:run`で1・2番のテストと既存の音響テストが通ることを確認
  - Vercelにデプロイし、共有可能なURLを取得する
