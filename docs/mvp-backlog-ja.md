# MVP Backlog (paper-fight-club)

## Phase 1: 判定エンジンの核

1. 入力正規化
- URL/テキスト主張を受け取り、claimを1文に正規化

2. 参照文献抽出
- DOI/PMID抽出
- タイトル照合

3. 論文評価データ構造
- `design, N, effect_size, limitation, year, doi, pmid` を標準化

4. スコア計算
- `evidence-scoring-model-ja.md` に沿って合計点を計算

5. 判定生成
- `支持 / 条件付き支持 / 棄却`
- `High / Moderate / Low`

## Phase 2: 反証と最新性

1. 反証探索ロジック
- 同一PICOで逆方向の結論を持つ研究を優先提示

2. 最新性判定
- 最新レビュー/メタ解析の有無で更新フラグ

3. limitation自動要約
- 論文ごとに主要limitationを短文化

## Phase 3: UI

1. Claim入力画面
2. 判定ダッシュボード
3. 支持/反証タブ
4. limitationタブ
5. 患者向け30秒説明出力

## Phase 4: 品質保証

1. ゴールドセット作成（20主張）
2. 医師レビュー一致率の計測
3. 低一致ケースの再調整

## 最初の開発タスク（今日やるなら）

1. claim入力JSONスキーマ作成
2. paper評価JSONスキーマ作成
3. スコア計算関数の実装
4. 1主張分のダミーデータで出力確認

