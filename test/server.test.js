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
  const server = createServer();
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

    const evaluate = await requestJson(server, "POST", "/api/evaluate", loadSampleClaim());
    assert.equal(evaluate.statusCode, 200);
    assert.ok(evaluate.body.result.verdict);
    assert.ok(evaluate.body.markdown_report.includes("# Paper Fight Club Report"));
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
});
