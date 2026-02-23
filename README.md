# paper-fight-club

医学の通説を、賛成論文 vs 反証論文で検証するためのプロジェクト。
煽りではなく、反証可能性・エビデンス品質・臨床実装を重視します。

## Scope

- 対象: 予防医療（運動・睡眠・栄養）
- 出力: `支持 / 条件付き支持 / 棄却` + `High / Moderate / Low`
- 最終成果: 患者説明と実装KPIまで落とす

## Structure

- `templates/round-template.md`: 1ラウンド記録テンプレ
- `prompts/evidence-battle-prompt.md`: LLM用運用プロンプト
- `scripts/new-round.sh`: 新規ラウンド作成スクリプト
- `rounds/`: ラウンド記録
- `docs/service-spec-ja.md`: サービス仕様
- `docs/evidence-scoring-model-ja.md`: 採点モデル
- `docs/mvp-backlog-ja.md`: 実装バックログ

## Quick Start

```bash
./scripts/new-round.sh 運動 1万歩必須説
```

生成ファイルを `rounds/` で開いて埋める。

## Scoring Engine Demo

```bash
node src/cli.js src/demo/sample-claim.json
```

入力JSONは `src/schemas/claim-input.schema.json` を参照。
