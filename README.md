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
- `src/scoring/scoringEngine.js`: 採点ロジック
- `src/validation/validateClaimInput.js`: 入力検証
- `src/server.js`: HTTP API
- `test/`: 自動テスト

## Quick Start

```bash
./scripts/new-round.sh 運動 1万歩必須説
```

生成ファイルを `rounds/` で開いて埋める。

## Scoring Engine Demo

```bash
node src/cli.js --input src/demo/sample-claim.json --format both
```

入力JSONは `src/schemas/claim-input.schema.json` を参照。

## API Server

```bash
node src/server.js
```

- `GET /health`
- `POST /api/parse-claim`
- `POST /api/extract-citations`
- `POST /api/enrich-citations`
- `POST /api/triage-post`
- `POST /api/evaluate`

### `POST /api/evaluate` request example

```json
{
  "domain": "運動",
  "claim": "予防医療で1日1万歩は必須である",
  "supporting_papers": [
    {
      "id": "S1",
      "title": "Example supporting paper",
      "design": "prospective_cohort",
      "bias_risk": "some_concerns",
      "year": 2024
    }
  ],
  "contradicting_papers": [
    {
      "id": "C1",
      "title": "Example contradicting paper",
      "design": "meta_analysis_rct",
      "bias_risk": "low",
      "year": 2025
    }
  ]
}
```

### `POST /api/extract-citations` request example

```json
{
  "sns_text": "論文はこちら DOI:10.1000/xyz123 PMID:31234567"
}
```

### `POST /api/enrich-citations` request example

```json
{
  "sns_text": "論文はこちら DOI:10.1000/xyz123 PMID:31234567"
}
```

### `POST /api/triage-post` request example

```json
{
  "sns_text": "論文で1日1万歩は必須という主張 DOI:10.1000/xyz123"
}
```

## Tests

```bash
npm test
```

## GitHub Pages

このリポジトリは `web/` を GitHub Pages として公開できます。

1. `main` に push すると `.github/workflows/deploy-pages.yml` が実行される
2. GitHub の `Settings > Pages` で `Build and deployment` を `GitHub Actions` にする
3. 公開URLは通常 `https://kgraph57.github.io/paper-fight-club/`

Pages で開く静的UIは `web/index.html` です。

## Planning Docs

- `docs/planning/requirements-spec.md`
- `docs/planning/competitive-analysis.md`
- `docs/planning/prior-case-analysis.md`
- `docs/planning/go-to-market-plan.md`
