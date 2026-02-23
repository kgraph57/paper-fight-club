# Prior-Case Analysis (Medical Evidence & Trust Products)

- Date: 2026-02-23
- Goal: 先行事例から「何を真似るか / 何を避けるか」を明文化する

## 1. Case Summary

| Case | Category | What they tried | Outcome |
|---|---|---|---|
| Google Flu Trends | Failure pattern | 検索行動データで流行推定を高速化 | 初期成功後に過大推定・ドリフト問題が顕在化 |
| PubPeer | Mixed pattern | 研究コミュニティ主導の事後査読 | 研究健全性への貢献大。ただし匿名投稿品質はばらつく |
| Retraction Watch DB | Success pattern | 撤回情報の構造化・可視化 | 学術エコシステムの基盤機能として定着 |
| UpToDate系CDS | Success pattern | 臨床現場で使える形へ知識を編集・更新 | 高い実務浸透。ただし投稿単位検証には直結しない |

## 2. Success Patterns

1. 「検索」より「意思決定の場面」に寄せたUXが定着しやすい
2. 透明性を担保する識別子と更新運用が長期信頼を作る
3. 機能の網羅性より、責任境界と品質運用の明確化が重要

## 3. Failure Patterns

1. 入力分布の変化（ドリフト）を監視しないと急速に精度が劣化する
2. 高確信の断定出力は、誤り時のダメージが極端に大きい
3. 監査可能性が弱いと「正しそう」に見えるだけの製品になる

## 4. Operational Lessons

- Evidence operations:
  - freshness監視を日次/週次で回し、古い根拠を機械的にフラグ化する
- Human review design:
  - `Low certainty` / `outdated` / `low traceability` は必ず人間レビューへ
- User trust UX:
  - 判定ラベル単独表示を禁止し、limitationと根拠IDを強制表示する
- Launch sequencing:
  - 一般公開より先に医師レビュー運用で誤判定パターンを収集する

## 5. Application to Paper Fight Club

- What to copy now:
  - 出典トレース可能性（DOI/PMID）
  - 更新運用と監査ログ
  - 実運用の判断場面に合わせた短報フォーマット
- What to avoid now:
  - 「AIが正解を断定する」表現
  - 反証探索なしの片側エビデンス提示
  - 自己申告メトリクスだけで品質主張する運用
- What to validate in pilot:
  - 医師レビューとの一致率
  - 低確実性ケースのレビュー導線有効性
  - 一般向け説明の誤解率

## 6. Sources

- Google Flu Trends critique:
  - https://dash.harvard.edu/entities/publication/73120378-f6e8-6bd4-e053-0100007fdf3b
  - DOI: https://doi.org/10.1126/science.1248506
- PubPeer about:
  - https://pubpeer.com/static/about
- Retraction Watch Database:
  - https://retractionwatch.com/the-retraction-watch-database-user-guide/
- UpToDate context:
  - https://www.uptodate.com/home/why-uptodate

