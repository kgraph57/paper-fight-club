# Paper Fight Club Requirements Spec (v0.1)

- Last updated: 2026-02-23
- Owner: product/planning
- Scope: preventive medicine misinformation and overclaim checking (運動・睡眠・栄養)

## 1. Problem & Users

- Problem statement: SNS上の医療系投稿は「論文がある」という一点で正当化されやすく、エビデンスの質・最新性・limitationが見えないため、誤学習と過信を生みやすい。
- Primary user: 医師・医療者（投稿検証、患者説明準備）
- Secondary user: 医療情報を読む一般ユーザー、医療メディア編集者
- Critical failure to prevent: 根拠薄弱または古い主張を、サービスが「支持」と誤判定して拡散を後押しすること

## 2. Product Goals (12 months)

- Business goal: 週次で継続利用される「医療主張検証ワークフロー」を成立させる
- User outcome goal: 1主張あたり5分以内で、検証可能な判定レポートを生成できる
- Safety goal:
  - citation traceability rate: 100%
  - limitation explicitness rate: 100%
  - low-certainty時の人間レビュー誘導率: 100%

## 3. MVP Scope

### In scope

1. 主張入力（テキスト/URL）
2. 支持論文 vs 反証論文の比較評価
3. 判定（Support / Conditional Support / Reject）+ Certainty（High / Moderate / Low）
4. limitation、最新性、トレーサビリティの可視化
5. 医師向け短報と患者向け30秒説明の出力

### Out of scope

1. 完全自動での最終診療判断代替
2. 全診療領域の同時対応（初期は予防医療3領域に限定）
3. リアルタイムで全世界文献を網羅する継続クロール基盤
4. 患者個人データを使う診療支援機能

## 4. Functional Requirements

| ID | Requirement | Why | Acceptance Criteria |
|---|---|---|---|
| FR-01 | Claim正規化 | あいまい主張を評価可能にする | 1入力につき反証可能な1文へ変換できる |
| FR-02 | Citation抽出 | 出典追跡を可能にする | DOI/PMID抽出の成功時に識別子を保持する |
| FR-03 | 論文比較評価 | 片側バイアスを防ぐ | 支持3-5本/反証3-5本の枠で同一軸評価できる |
| FR-04 | 総合判定 | ユーザー意思決定を短縮する | 3値判定+確実性がJSON/Markdownで出力される |
| FR-05 | limitation集約 | 「論文がある=正しい」を防ぐ | 上位limitationを件数付きで表示できる |
| FR-06 | 最新性判定 | 古い結論の固定化を防ぐ | newest year と years_since_latest を表示できる |
| FR-07 | トレーサビリティ判定 | 監査可能性を確保する | DOI/PMID coverage率を表示できる |
| FR-08 | レビュー旗揚げ | 低信頼判定の誤利用を防ぐ | needs_human_review と理由を返せる |
| FR-09 | API提供 | 外部UI連携を容易にする | `/api/evaluate` で評価結果を返せる |
| FR-10 | 静的ページ提供 | 体験導線を早期確保する | Pages上で入力→結果表示が動作する |

## 5. Non-Functional Requirements

| ID | Requirement | Target |
|---|---|---|
| NFR-1 | Explainability | 判定理由を機械可読 + 人間可読で保持 |
| NFR-2 | Citation traceability | 全件で DOI/PMID フィールドを保持（不明時は null） |
| NFR-3 | Update cadence | 主要競合・根拠ソースを月次レビュー |
| NFR-4 | Human-review trigger | Low certainty / outdated / low traceability で自動フラグ |
| NFR-5 | Performance | サンプル規模入力で数秒〜数十秒で返答 |
| NFR-6 | Safety copy | 医療行為の最終判断は専門家確認が必要と明記 |

## 6. Risk Controls

- Misinterpretation risk:
  - 判定ラベル単独表示を避け、必ず limitation と certainty を同時表示
- Evidence hallucination risk:
  - 出典識別子未確認の文献は「要検証」扱いに固定
- Outdated evidence risk:
  - freshness が `outdated` の場合は review flag を強制
- Medico-legal risk:
  - サービス文言で「教育・情報支援」であることを明記
  - 患者個別助言は「主治医相談」をデフォルト導線化

## 7. Release Gates

- Go criteria:
  - 内部ゴールドセット20主張で、判定再現率とレビュー一致が事前閾値を満たす
  - すべての出力に source / limitation / certainty が含まれる
  - 低確実性ケースでレビュー誘導が機能する
- No-go criteria:
  - 出典追跡不能な判定が一定割合を超える
  - 高確実性誤判定（false high confidence）が検出される
  - limitation非表示の出力経路が残存する

## 8. Immediate Next Build

1. PubMed/Crossref接続を追加し、DOI/PMID抽出後の自動補完を実装
2. 競合比較の更新ジョブ（月次）を実装
3. 医師レビュー画面（review override + 監査ログ）を実装

