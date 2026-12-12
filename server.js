"use strict";

const fs = require("node:fs");
const https = require("node:https");
const http = require("node:http");
const path = require("node:path");
const { gradeAnswers, getAnswerKeyForReview, parseAnswerKey } = require("./quiz-grading");

const ROOT = __dirname;
const STATIC_FILES = new Map([
    ["/", path.join(ROOT, "index.html")],
    ["/index.html", path.join(ROOT, "index.html")],
    ["/style.css", path.join(ROOT, "style.css")],
    ["/script.js", path.join(ROOT, "script.js")],
    ["/logo.svg", path.join(ROOT, "logo.svg")]
]);

if (typeof process.loadEnvFile === "function") {
    const envPath = path.join(ROOT, ".env");
    if (fs.existsSync(envPath)) {
        try {
            process.loadEnvFile(envPath);
        } catch (error) {
            console.error("Could not load the local configuration file.", error.message);
        }
    }
}

function loadAnswerKey() {
    if (Object.prototype.hasOwnProperty.call(process.env, "QUIZ_ANSWER_KEY")) {
        return parseAnswerKey(process.env.QUIZ_ANSWER_KEY);
    }
    if (process.env.NODE_ENV === "production") {
        throw new Error("QUIZ_ANSWER_KEY must be configured for production.");
    }
    return require("./quiz-answer-key");
}

const answerKey = loadAnswerKey();

function getContentType(filePath) {
    const extension = path.extname(filePath).toLowerCase();
    const types = {
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".svg": "image/svg+xml",
        ".pdf": "application/pdf"
    };
    return types[extension] || "application/octet-stream";
}

function setSecurityHeaders(response, request, trustForwardedProto) {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    response.setHeader("X-Frame-Options", "DENY");
    response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    if (response.socket.encrypted ||
        (trustForwardedProto && request.headers["x-forwarded-proto"] === "https")) {
        response.setHeader("Strict-Transport-Security", "max-age=31536000");
    }
    response.setHeader(
        "Content-Security-Policy",
        "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; form-action 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
    );
}

function sendError(response, statusCode, code, message, suppressBody) {
    response.writeHead(statusCode, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
    });
    response.end(suppressBody ? undefined : JSON.stringify({ error: { code: code, message: message } }));
}

function sendJson(response, statusCode, value, headers) {
    response.writeHead(statusCode, Object.assign({
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
    }, headers || {}));
    response.end(JSON.stringify(value));
}

function createHttpError(statusCode, code, message) {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.code = code;
    return error;
}

async function readJsonBody(request) {
    if (!(request.headers["content-type"] || "").toLowerCase().startsWith("application/json")) {
        throw createHttpError(415, "unsupported_media_type", "Send request data as JSON.");
    }

    const chunks = [];
    let length = 0;
    for await (const chunk of request) {
        length += chunk.length;
        if (length > 16384) {
            throw createHttpError(413, "request_too_large", "The request is too large.");
        }
        chunks.push(chunk);
    }
    try {
        const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            throw new TypeError("Expected a JSON object.");
        }
        return body;
    } catch (error) {
        if (error instanceof SyntaxError || error instanceof TypeError) {
            throw createHttpError(400, "invalid_json", "The request body must be a valid JSON object.");
        }
        throw error;
    }
}

function requestIsSecure(request, trustForwardedProto) {
    return Boolean(request.socket.encrypted ||
        (trustForwardedProto && request.headers["x-forwarded-proto"] === "https"));
}

function verifySameOrigin(request, trustForwardedProto) {
    const protocol = requestIsSecure(request, trustForwardedProto) ? "https" : "http";
    if (!request.headers.origin || request.headers.origin !== protocol + "://" + request.headers.host) {
        throw createHttpError(403, "invalid_origin", "The request origin could not be verified.");
    }
}

async function handleApiRequest(request, response, url, trustForwardedProto) {
    const pathname = url.pathname;
    const method = request.method;
    if (!pathname.startsWith("/api/")) {
        await serveStatic(request, response, pathname);
        return;
    }
    if (pathname !== "/api/quiz-check/chapter-1-real-numbers") {
        sendError(response, 404, "not_found", "The requested API resource was not found.");
        return;
    }
    if (method !== "POST") {
        response.setHeader("Allow", "POST");
        sendError(response, 405, "method_not_allowed", "This API method is not allowed.");
        return;
    }

    verifySameOrigin(request, trustForwardedProto);
    const body = await readJsonBody(request);
    if (Object.keys(body).some(function (key) {
        return !["answers", "groupId"].includes(key);
    })) {
        throw createHttpError(400, "invalid_attempt", "The submission contains unsupported fields.");
    }
    if (!["science", "businessStudies"].includes(body.groupId)) {
        throw createHttpError(400, "invalid_group", "Select a valid Mathematics group.");
    }

    const grade = gradeAnswers(body.answers, answerKey);
    sendJson(response, 200, {
        attempt: grade,
        answerKey: getAnswerKeyForReview(answerKey)
    });
}

async function serveStatic(request, response, pathname) {
    if (!["GET", "HEAD"].includes(request.method)) {
        response.setHeader("Allow", "GET, HEAD");
        sendError(response, 405, "method_not_allowed", "This method is not allowed for static files.", request.method === "HEAD");
        return;
    }

    let decodedPath;
    try {
        decodedPath = decodeURIComponent(pathname);
    } catch (error) {
        sendError(response, 400, "invalid_path", "The requested path is invalid.");
        return;
    }

    const filePath = STATIC_FILES.get(decodedPath);
    if (!filePath) {
        sendError(response, 404, "not_found", "The requested page was not found.");
        return;
    }

    let content;
    try {
        content = await fs.promises.readFile(filePath);
    } catch (error) {
        console.error("Could not read a configured static file.", error);
        sendError(response, 500, "file_unavailable", "The requested file could not be served.");
        return;
    }

    response.writeHead(200, {
        "Content-Type": getContentType(filePath),
        "Content-Length": content.length,
        "Cache-Control": "no-store"
    });
    response.end(request.method === "HEAD" ? undefined : content);
}

function createRequestHandler(options) {
    const trustForwardedProto = Boolean(options && options.trustForwardedProto);
    return function (request, response) {
        setSecurityHeaders(response, request, trustForwardedProto);
        let url;
        try {
            url = new URL(request.url, "http://127.0.0.1");
        } catch (error) {
            sendError(response, 400, "invalid_url", "The request URL is invalid.");
            return;
        }

        handleApiRequest(request, response, url, trustForwardedProto).catch(function (error) {
            if (response.headersSent || response.destroyed) {
                response.destroy();
                return;
            }
            if (error && Number.isInteger(error.statusCode)) {
                sendError(response, error.statusCode, error.code, error.message);
                return;
            }
            console.error("Unexpected server error.", error);
            sendError(response, 500, "internal_error", "The server could not complete the request.");
        });
    };
}

function createServer(tlsOptions, options) {
    if (!tlsOptions || !tlsOptions.pfx || !tlsOptions.passphrase) {
        throw new Error("An HTTPS certificate and passphrase are required.");
    }
    return https.createServer(tlsOptions, createRequestHandler(options));
}

function createPlatformServer(options) {
    return http.createServer(createRequestHandler(Object.assign({}, options || {}, { trustForwardedProto: true })));
}

function createRedirectServer(host, httpsPort, bindHost) {
    const secureOrigin = new URL("https://" + host + ":" + httpsPort);
    const redirectServer = http.createServer(function (request, response) {
        setSecurityHeaders(response, request, false);
        let url;
        try {
            url = new URL(request.url, "http://" + (host || "127.0.0.1"));
        } catch (error) {
            sendError(response, 400, "invalid_url", "The request URL is invalid.");
            return;
        }
        response.writeHead(308, {
            "Location": new URL(url.pathname + url.search, secureOrigin).toString(),
            "Cache-Control": "no-store"
        });
        response.end();
    });
    redirectServer.listenHost = bindHost || host;
    return redirectServer;
}

if (require.main === module) {
    const httpPort = Number(process.env.PORT || 8080);
    const httpsPort = Number(process.env.HTTPS_PORT || 8443);
    const platformTerminatesTls = process.env.PLATFORM_HTTPS_TERMINATED === "true";
    const host = process.env.HOST || (platformTerminatesTls ? "0.0.0.0" : "127.0.0.1");
    const pfxPath = process.env.TLS_PFX_PATH;
    const pfxPassphrase = process.env.TLS_PFX_PASSPHRASE;
    if (platformTerminatesTls) {
        const server = createPlatformServer();
        server.on("error", function (error) {
            console.error("Could not start the Student Learning Hub server.", error);
            process.exitCode = 1;
        });
        server.listen(httpPort, host, function () {
            console.log("Student Learning Hub server listening behind the platform HTTPS proxy on port " + httpPort);
        });
    } else if (!Number.isInteger(httpPort) || httpPort < 1 || httpPort > 65535 ||
        !Number.isInteger(httpsPort) || httpsPort < 1 || httpsPort > 65535 ||
        httpPort === httpsPort) {
        console.error("PORT and HTTPS_PORT must be different integers between 1 and 65535.");
        process.exitCode = 1;
    } else if (!pfxPath || !pfxPassphrase) {
        console.error("HTTPS is not configured. Run scripts\\setup-https.ps1 to create a local certificate.");
        process.exitCode = 1;
    } else {
        let tlsOptions;
        try {
            tlsOptions = {
                pfx: fs.readFileSync(path.resolve(ROOT, pfxPath)),
                passphrase: pfxPassphrase
            };
        } catch (error) {
            console.error("Could not load the HTTPS certificate.", error.message);
            process.exitCode = 1;
        }
        if (tlsOptions) {
            const secureServer = createServer(tlsOptions);
            const listenHost = "0.0.0.0";
            const redirectServer = createRedirectServer(host, httpsPort, listenHost);
            function stopServers(error) {
                console.error("Could not start the Student Learning Hub server.", error);
                if (secureServer.listening) {
                    secureServer.close();
                }
                if (redirectServer.listening) {
                    redirectServer.close();
                }
                process.exitCode = 1;
            }
            secureServer.on("error", stopServers);
            redirectServer.on("error", stopServers);
            secureServer.listen(httpsPort, listenHost, function () {
                console.log("Student Learning Hub server listening at https://" + host + ":" + httpsPort);
            });
            redirectServer.listen(httpPort, redirectServer.listenHost, function () {
                console.log("HTTP requests redirect to HTTPS at https://" + host + ":" + httpsPort);
            });
        }
    }
}

module.exports = { createPlatformServer, createRedirectServer, createRequestHandler, createServer };
