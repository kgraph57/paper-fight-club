#!/usr/bin/env node
const http = require("http");
const { evaluateWithValidation, prepareInput } = require("./services/evaluationService");
const { extractCitations } = require("./analysis/citationExtractor");
const { enrichCitationInput } = require("./services/citationEnrichmentService");

const PORT = Number(process.env.PORT || 8787);
const MAX_BODY_BYTES = 1024 * 1024;

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error("Request body is too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      const bodyText = Buffer.concat(chunks).toString("utf8").trim();
      if (!bodyText) return resolve({});
      try {
        resolve(JSON.parse(bodyText));
      } catch (error) {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", reject);
  });
}

function routeNotFound(res) {
  sendJson(res, 404, { error: "Not Found" });
}

function routeMethodNotAllowed(res) {
  sendJson(res, 405, { error: "Method Not Allowed" });
}

function createServer(options = {}) {
  const fetchImpl = options.fetchImpl;

  return http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

    if (req.method === "GET" && url.pathname === "/health") {
      sendJson(res, 200, {
        status: "ok",
        service: "paper-fight-club",
        date_utc: new Date().toISOString(),
      });
      return;
    }

    if (url.pathname === "/api/parse-claim") {
      if (req.method !== "POST") {
        routeMethodNotAllowed(res);
        return;
      }

      try {
        const body = await parseBody(req);
        const prepared = prepareInput(body);
        sendJson(res, 200, {
          claim: prepared.claim || null,
          inferred_domain: prepared.domain || null,
        });
      } catch (error) {
        sendJson(res, 400, { error: error.message });
      }
      return;
    }

    if (url.pathname === "/api/extract-citations") {
      if (req.method !== "POST") {
        routeMethodNotAllowed(res);
        return;
      }

      try {
        const body = await parseBody(req);
        const text = String(body.sns_text || body.text || "");
        const citations = extractCitations(text);
        sendJson(res, 200, {
          ...citations,
          total: citations.dois.length + citations.pmids.length,
        });
      } catch (error) {
        sendJson(res, 400, { error: error.message });
      }
      return;
    }

    if (url.pathname === "/api/enrich-citations") {
      if (req.method !== "POST") {
        routeMethodNotAllowed(res);
        return;
      }

      try {
        const body = await parseBody(req);
        const enriched = await enrichCitationInput(body, { fetchImpl });
        sendJson(res, 200, enriched);
      } catch (error) {
        sendJson(res, 400, { error: error.message });
      }
      return;
    }

    if (url.pathname === "/api/triage-post") {
      if (req.method !== "POST") {
        routeMethodNotAllowed(res);
        return;
      }

      try {
        const body = await parseBody(req);
        const prepared = prepareInput(body);
        const enrichment = await enrichCitationInput(body, { fetchImpl });
        sendJson(res, 200, {
          claim: prepared.claim || null,
          inferred_domain: prepared.domain || null,
          ...enrichment,
        });
      } catch (error) {
        sendJson(res, 400, { error: error.message });
      }
      return;
    }

    if (url.pathname === "/api/evaluate") {
      if (req.method !== "POST") {
        routeMethodNotAllowed(res);
        return;
      }

      try {
        const body = await parseBody(req);
        const referenceYear = Number(body.reference_year || new Date().getFullYear());
        const evaluation = evaluateWithValidation(body, { referenceYear });
        if (!evaluation.ok) {
          sendJson(res, 422, {
            error: "Validation failed",
            details: evaluation.errors,
            prepared_input: evaluation.prepared_input,
          });
          return;
        }

        sendJson(res, 200, {
          result: evaluation.result,
          markdown_report: evaluation.markdown,
          prepared_input: evaluation.prepared_input,
        });
      } catch (error) {
        sendJson(res, 400, { error: error.message });
      }
      return;
    }

    routeNotFound(res);
  });
}

function startServer(port = PORT) {
  const server = createServer();
  server.listen(port, () => {
    process.stdout.write(`paper-fight-club API listening on http://localhost:${port}\n`);
  });
  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = {
  createServer,
  startServer,
};
