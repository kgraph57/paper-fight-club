const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("http");
const fs = require("fs");
const path = require("path");
const { createServer } = require("../src/server");

function loadSampleClaim() {
  const filePath = path.resolve(__dirname, "../src/demo/sample-claim.json");
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function createFetchMock(routes) {
  return async (url) => {
    const route = routes.find((item) => url.includes(item.contains));
    if (!route) {
      return { ok: false, status: 404, json: async () => ({}) };
    }
    return {
      ok: route.ok !== false,
      status: route.status || 200,
      json: async () => route.body,
    };
  };
}

function requestJson(server, method, pathname, payload) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const body = payload ? JSON.stringify(payload) : "";

    const req = http.request(
      {
        hostname: "127.0.0.1",
        port: address.port,
        path: pathname,
        method,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          const json = text ? JSON.parse(text) : {};
          resolve({ statusCode: res.statusCode, body: json });
        });
      },
    );

    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

test("server health and evaluate endpoints", async (t) => {
  const fetchImpl = createFetchMock([
    {
      contains: "api.crossref.org/works",
      body: {
        message: {
          title: ["Mock DOI paper"],
          DOI: "10.1000/mock",
          "container-title": ["Mock Journal"],
          created: { "date-parts": [[2024, 1, 1]] },
        },
      },
    },
  ]);

  const server = createServer({ fetchImpl });
  try {
    await new Promise((resolve, reject) => {
      const onError = (error) => {
        server.off("listening", onListening);
        reject(error);
      };
      const onListening = () => {
        server.off("error", onError);
        resolve();
      };

      server.once("error", onError);
      server.once("listening", onListening);
      server.listen(0, "127.0.0.1");
    });
  } catch (error) {
    if (error && error.code === "EPERM") {
      t.skip("Socket listen is not permitted in this sandbox");
      return;
    }
    throw error;
  }

  try {
    const health = await requestJson(server, "GET", "/health");
    assert.equal(health.statusCode, 200);
    assert.equal(health.body.status, "ok");

    const parse = await requestJson(server, "POST", "/api/parse-claim", {
      sns_text: "研究によると歩数を増やすと健康に良い",
    });
    assert.equal(parse.statusCode, 200);
    assert.equal(parse.body.inferred_domain, "運動");

    const extract = await requestJson(server, "POST", "/api/extract-citations", {
      sns_text: "DOI:10.1000/mock",
    });
    assert.equal(extract.statusCode, 200);
    assert.equal(extract.body.total, 1);

    const enrich = await requestJson(server, "POST", "/api/enrich-citations", {
      sns_text: "DOI:10.1000/mock",
    });
    assert.equal(enrich.statusCode, 200);
    assert.equal(enrich.body.summary.total, 1);
    assert.equal(enrich.body.summary.ok, 1);

    const triage = await requestJson(server, "POST", "/api/triage-post", {
      sns_text: "論文で1日1万歩が重要 DOI:10.1000/mock",
    });
    assert.equal(triage.statusCode, 200);
    assert.ok(triage.body.claim);
    assert.equal(triage.body.summary.total, 1);

    const evaluate = await requestJson(server, "POST", "/api/evaluate", loadSampleClaim());
    assert.equal(evaluate.statusCode, 200);
    assert.ok(evaluate.body.result.verdict);
    assert.ok(evaluate.body.markdown_report.includes("# Paper Fight Club Report"));
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
});
