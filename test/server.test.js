"use strict";

const assert = require("node:assert/strict");
const http = require("node:http");
const { test } = require("node:test");
const { createPlatformServer, createRedirectServer, createRequestHandler, createServer } = require("../server");

async function withServer(run) {
    const server = http.createServer(createRequestHandler());
    await new Promise(function (resolve, reject) {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", resolve);
    });

    try {
        return await run("http://127.0.0.1:" + server.address().port);
    } finally {
        await new Promise(function (resolve, reject) {
            server.close(function (error) {
                if (error) {
                    reject(error);
                } else {
                    resolve();
                }
            });
        });
    }
}

test("requires HTTPS credentials for the application server", function () {
    assert.throws(function () {
        createServer();
    }, /HTTPS certificate and passphrase are required/);
});

test("redirects HTTP requests to the configured HTTPS origin", async function () {
    const server = createRedirectServer("127.0.0.1", 8443);
    await new Promise(function (resolve, reject) {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", resolve);
    });

    try {
        const response = await fetch("http://127.0.0.1:" + server.address().port + "/?next=leaderboard", {
            redirect: "manual"
        });
        assert.equal(response.status, 308);
        assert.equal(response.headers.get("location"), "https://127.0.0.1:8443/?next=leaderboard");
        assert.equal(response.headers.get("cache-control"), "no-store");
    } finally {
        await new Promise(function (resolve, reject) {
            server.close(function (error) {
                if (error) {
                    reject(error);
                } else {
                    resolve();
                }
            });
        });
    }
});

test("can bind redirects on all interfaces while retaining the HTTPS origin", async function () {
    const server = createRedirectServer("192.168.0.103", 8443, "0.0.0.0");
    await new Promise(function (resolve, reject) {
        server.once("error", reject);
        server.listen(0, server.listenHost, resolve);
    });

    try {
        const response = await fetch("http://127.0.0.1:" + server.address().port + "/welcome", {
            redirect: "manual"
        });
        assert.equal(response.status, 308);
        assert.equal(response.headers.get("location"), "https://192.168.0.103:8443/welcome");
    } finally {
        await new Promise(function (resolve, reject) {
            server.close(function (error) {
                if (error) {
                    reject(error);
                } else {
                    resolve();
                }
            });
        });
    }
});

test("adds HSTS only when the trusted platform reports HTTPS", async function () {
    const server = createPlatformServer();
    await new Promise(function (resolve, reject) {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", resolve);
    });

    try {
        const baseUrl = "http://127.0.0.1:" + server.address().port;
        const httpsResponse = await fetch(baseUrl + "/", {
            headers: { "x-forwarded-proto": "https" }
        });
        assert.equal(httpsResponse.status, 200);
        assert.equal(httpsResponse.headers.get("strict-transport-security"), "max-age=31536000");

        const httpResponse = await fetch(baseUrl + "/");
        assert.equal(httpResponse.headers.get("strict-transport-security"), null);
    } finally {
        await new Promise(function (resolve, reject) {
            server.close(function (error) {
                if (error) {
                    reject(error);
                } else {
                    resolve();
                }
            });
        });
    }
});

test("serves the leaderboard app without AI UI or API references", async function () {
    await withServer(async function (baseUrl) {
        const page = await fetch(baseUrl + "/");
        const html = await page.text();
        assert.equal(page.status, 200);
        assert.match(html, /Stars Leaderboard/);
        assert.match(html, /href="#leaderboard"/);
        assert.match(html, /<h3>Groups<\/h3>/);
        assert.match(html, /id="quizGroupList"/);
        assert.doesNotMatch(html, /AI Study Assistant|assistant\.js|\/api\/chat|Ask AI|Plan with AI/);

        const script = await fetch(baseUrl + "/script.js");
        assert.equal(script.status, 200);
        const scriptText = await script.text();
        assert.match(scriptText, /starsLeaderboard/);
        [
            "Science",
            "Business Studies",
            "Biology",
            "Mathematics",
            "Higher Mathematics",
            "Chemistry",
            "Physics",
            "Bangladesh and Global Studies (BGS)",
            "Bangla-1",
            "Bangla-2",
            "English-1",
            "English-2",
            "ICT",
            "Islam"
        ].forEach(function (subject) {
            assert.ok(scriptText.includes(subject), "Missing quiz group or subject: " + subject);
        });

        const logo = await fetch(baseUrl + "/logo.svg");
        assert.equal(logo.status, 200);
        assert.match(logo.headers.get("content-type"), /image\/svg\+xml/);
        assert.match(await logo.text(), /<svg/);

        const assistantScript = await fetch(baseUrl + "/assistant.js");
        assert.equal(assistantScript.status, 404);
        const api = await fetch(baseUrl + "/api/chat");
        assert.equal(api.status, 404);
        const answerKey = await fetch(baseUrl + "/quiz-answer-key.js");
        assert.equal(answerKey.status, 404);
    });
});

test("serves app assets but does not expose server or environment files", async function () {
    await withServer(async function (baseUrl) {
        const stylesheet = await fetch(baseUrl + "/style.css");
        assert.equal(stylesheet.status, 200);
        assert.match(stylesheet.headers.get("content-type"), /text\/css/);
        assert.match(stylesheet.headers.get("content-security-policy"), /default-src 'self'/);
        assert.match(stylesheet.headers.get("content-security-policy"), /connect-src 'self'/);
        assert.match(stylesheet.headers.get("content-security-policy"), /form-action 'self'/);
        assert.equal(stylesheet.headers.get("strict-transport-security"), null);

        const resource = await fetch(baseUrl + "/resources/class-10-math-vacation-homework-2026.pdf");
        assert.equal(resource.status, 404);

        const serverSource = await fetch(baseUrl + "/server.js");
        assert.equal(serverSource.status, 404);
        const environmentFile = await fetch(baseUrl + "/.env");
        assert.equal(environmentFile.status, 404);
    });
});

test("grades a submitted quiz with the configured server key", async function () {
    await withServer(async function (baseUrl) {
        const response = await fetch(baseUrl + "/api/quiz-check/chapter-1-real-numbers", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Origin": baseUrl
            },
            body: JSON.stringify({
                groupId: "science",
                answers: Array(100).fill(0)
            })
        });
        const result = await response.json();
        assert.equal(response.status, 200);
        assert.equal(result.attempt.score, 100);
        assert.equal(result.attempt.unansweredQuestions, 0);
        assert.deepEqual(result.answerKey, Array(100).fill(0));
    });
});

test("rejects non-read methods for static files", async function () {
    await withServer(async function (baseUrl) {
        const response = await fetch(baseUrl + "/", { method: "POST" });
        const body = await response.json();
        assert.equal(response.status, 405);
        assert.equal(response.headers.get("allow"), "GET, HEAD");
        assert.equal(body.error.code, "method_not_allowed");
    });
});

test("supports HEAD and rejects traversal and encoded traversal paths", async function () {
    await withServer(async function (baseUrl) {
        const head = await fetch(baseUrl + "/", { method: "HEAD" });
        assert.equal(head.status, 200);
        assert.equal(await head.text(), "");

        const traversal = await fetch(baseUrl + "/../server.js");
        assert.equal(traversal.status, 404);

        const encodedTraversal = await fetch(baseUrl + "/%2e%2e%2fserver.js");
        assert.equal(encodedTraversal.status, 404);

        const invalidEncoding = await fetch(baseUrl + "/%");
        assert.equal(invalidEncoding.status, 400);

        const headFailure = await fetch(baseUrl + "/missing", { method: "HEAD" });
        assert.equal(headFailure.status, 404);
        assert.equal(await headFailure.text(), "");
    });
});
