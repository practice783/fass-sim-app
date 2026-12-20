# FASS実務シミュレーション（経理・財務ノベルADV）

FASS検定（経理・財務スキル検定）の実務判断力を、中堅企業の経理担当として社内各部署・監査法人との会話を通じて身につける個人用Webアプリです。  
**4分野（資産・決算・税務・資金）を1つのタイムライン・1つのアプリに統合できる構成**で、知識を少しずつ追加してアップデートできます。

## 公開・利用方法

### 1. GitHub Pages（おすすめ・自動デプロイ）
`main` ブランチへプッシュすると GitHub Actions（`.github/workflows/deploy-pages.yml`）が自動で検証・ビルド・公開します。

- 公開URL：`https://practice783.github.io/fass-sim-app/`
- **スマホのホーム画面に追加（アプリ化）**：
  - iPhone（Safari）：共有ボタン → **「ホーム画面に追加」**
  - Android（Chrome）：メニュー → **「ホーム画面に追加」**

### 2. Streamlit Community Cloud
1. [Streamlit Community Cloud](https://share.streamlit.io/) に GitHub アカウントでログイン
2. **Create app** → **Yup, I have an app** を選択
3. 以下を指定して **Deploy!** をクリック：
   - **Repository**: `practice783/fass-sim-app`
   - **Branch**: `main`
   - **Main file path**: `streamlit_app.py`

> Streamlit 側は `standalone/index.html` を配信します。シナリオやUIを変更した際は `npm run build:standalone` を実行してからプッシュしてください。

## 主な機能

- **ノベル・ADV風 会話シミュレーション画面**
  - ヘッダーに現在月・進捗・3つのリアルタイム財務ゲージ（資産健全度 / 当期純利益 / 監査リスク）を常時表示
  - 4キャラクターのカスタムSVGアイコン＋7表情差分
  - 画面タップ（または Enter / Space）でテンポよくセリフ送り（タイプライター表示）
  - 「関連資料を確認する」ボタンで請求書・契約書・棚卸表などの証憑モーダルをいつでも確認可能
  - 会話ログ表示機能・選択肢ランダムシャッフル（3択）・失敗ミニイベント分岐・FASS実務メモ
- **4分野統合＆学習サポート**
  - `assets` / `closing` / `tax` / `finance` の4ファイルに収録されたエピソードを **期首（4月）〜期末（3月）の1つのタイムライン** に自動統合（分野別フィルターも可能）
  - `localStorage` による自動保存・途中再開・データリセット（エピソードID単位保存のため、問題を追加しても既存記録は消えません）
  - 間違えた話だけを集中的に解き直せる **弱点リベンジモード**
  - リザルト画面（正答率・最終財務ゲージ・FASSレベルE〜A目安・佐藤部長の総評）

## 少しずつ知識を増やすアップデート手順

1. 該当分野のJSONにエピソードを追加します（空のファイルでもOK）：
   - `src/data/scenarios_assets.json`（資産：10話収録）
   - `src/data/scenarios_closing.json`（決算：10話収録）
   - `src/data/scenarios_tax.json`（税務：10話収録）
   - `src/data/scenarios_finance.json`（資金：追加予定）
   - 1件でも追加すると `src/data/index.js` が自動的に1年間の統合タイムライン（4月→3月順）へ組み込みます（手動で順序を指定したい場合は `timelineOrder` 数値を指定可能）。
2. 検証とスタンドアロン生成を実行します：
   ```bash
   npm run verify
   npm run build:standalone
   ```
3. コミット＆プッシュすると、GitHub Pages（および連携済みの Streamlit Community Cloud）が自動更新されます。

## コマンド一覧

```bash
# 依存インストール
npm install

# 開発サーバー起動
npm run dev

# 全4分野シナリオデータの整合性チェック
npm run verify

# 本番ビルド（dist/）
npm run build

# Streamlit用スタンドアロンHTML生成（standalone/index.html）
npm run build:standalone
```
