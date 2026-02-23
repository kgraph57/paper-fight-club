# Competitive Analysis (Paper Fight Club)

- Research date: 2026-02-23
- Method: official product pages + product documentation + high-signal primary references
- Note: 一部ベンダー情報は自己申告値のため、導入前に再検証が必要

## 1. Segment Definition

- Direct competitors:
  - OpenEvidence
  - Trip / AskTrip
  - Consensus (medical mode)
  - scite Assistant
- Adjacent tools:
  - Elicit
  - PubPeer
  - Retraction Watch Database
- Substitutes:
  - UpToDate
  - DynaMed
  - BMJ Best Practice
  - 手作業の抄読会・ガイドライン確認

## 2. Comparison Rubric

- Evidence transparency: 判定根拠が追跡可能か
- Recency handling: 最新更新を組み込めるか
- Limitation handling: 限界を明示できるか
- Citation traceability: DOI/PMID等の識別子で監査可能か
- Clinical workflow fit: 忙しい臨床現場に乗るか
- Workflow friction: 入力負荷と解釈負荷

## 3. Competitor Matrix

| Product | Segment | Core Value | Evidence Transparency | Recency Handling | Limitation Handling | Traceability | Weakness |
|---|---|---|---|---|---|---|---|
| OpenEvidence | Direct | 医師向け高速QA、主要医学誌との連携訴求 | 中 | 中 | 低〜中 | 中 | 「支持/反証の同時提示」より回答速度重視に見える |
| Trip / AskTrip | Direct | PICO駆動の臨床検索+AI説明 | 高 | 中 | 中 | 高 | 既存検索UX中心で、SNS主張の判定特化ではない |
| Consensus | Direct | 論文横断要約。Medical DB/ガイドラインを訴求 | 中〜高 | 中 | 中 | 中 | 学術検索強みだが、誤情報文脈での安全設計は要検証 |
| scite Assistant | Direct | 引用文脈（supporting/contrasting）で評価補助 | 高 | 中 | 中 | 高 | 医療文脈の最終判定フレームは利用側に委ねられる |
| Elicit | Adjacent | 文献レビュー自動化 | 中 | 中 | 低〜中 | 中 | 医療安全ガードレールは別途必要 |
| PubPeer | Adjacent | 論文事後レビューの集合知 | 高 | 中 | 高 | 中 | コメント品質ばらつき。臨床判断へ直結不可 |
| Retraction Watch DB | Adjacent | 撤回論文の構造化データ | 高 | 中 | 高 | 高 | 「撤回検知」は強いが、主張判定は別機能が必要 |
| UpToDate | Substitute | 迅速な臨床意思決定支援 | 中 | 高 | 中 | 中 | ブラックボックス化しやすく、SNS主張検証とは用途が異なる |
| DynaMed | Substitute | エビデンスグレード明示の実装志向CDS | 高 | 高 | 中 | 中 | 投稿単位の真偽判定ではなく診療支援が主 |
| BMJ Best Practice | Substitute | 診療フローベースの要点提供 | 中 | 高 | 中 | 中 | SNS検証用途ではワークフローが重い |

## 4. Positioning Implications

- What users cannot currently get:
  - 「SNS主張」単位での、支持論文と反証論文の同時表示
  - limitation と certainty を必須表示したうえでの簡潔判定
  - 医師向け版と一般向け版を同時に出すUX
- Where incumbents are strong:
  - 既存CDS（UpToDate/DynaMed/BMJ）は診療現場の信頼と定着が強い
  - 学術検索系（scite/Consensus/Elicit）は探索効率が高い
- Where we can differentiate:
  - 主張検証特化（claim-centric）
  - 反証優先ロジック
  - freshness / traceability / limitation の同時可視化
  - no-go 条件付きの安全設計

## 5. Strategic Risks

1. 競合の機能統合速度が速く、差別化窓が短い
2. ベンダー自己申告情報の過信による誤比較
3. 医療安全要件を満たさないまま一般公開すると信頼を毀損

## 6. Strategy Recommendation

1. まず「医師向けレビュー補助」に限定してPMF検証
2. 差別化コアを `反証探索 + limitation可視化 + certainty制御` に固定
3. 検索の広さではなく、誤判定回避率と説明責任で勝負する

## 7. Sources

- OpenEvidence product claims and adoption announcements:
  - https://www.openevidence.com/
  - https://www.openevidence.com/announcements/open-evidence-2
  - https://www.openevidence.com/announcements/open-evidence-surpasses-10m-visits
- Consensus product/help documentation:
  - https://consensus.app/
  - https://consensus.app/home/blog/medical-research-with-consensus/
  - https://help.consensus.app/en/articles/10660414-how-does-consensus-find-and-analyze-evidence
- scite product page:
  - https://scite.ai/
- Elicit product page:
  - https://elicit.com/
- Trip / AskTrip:
  - https://blog.tripdatabase.com/2025/09/04/introducing-asktrip/
  - https://www.tripdatabase.com/ai
- PubPeer:
  - https://pubpeer.com/static/about
- Retraction Watch Database:
  - https://retractionwatch.com/the-retraction-watch-database-user-guide/
- UpToDate:
  - https://www.uptodate.com/home/why-uptodate
  - https://www.uptodate.com/home/uptodate-pro-plus
- DynaMed:
  - https://www.dynamed.com/methodology
- BMJ Best Practice:
  - https://bestpractice.bmj.com/

