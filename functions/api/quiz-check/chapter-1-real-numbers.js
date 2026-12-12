import grading from "../../../quiz-grading.js";

const MAX_REQUEST_BYTES = 16384;
const RESPONSE_HEADERS = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
    "Content-Security-Policy": "default-src 'none'; base-uri 'none'; frame-ancestors 'none'"
};

function respond(status, body, extraHeaders) {
    return new Response(JSON.stringify(body), {
        status: status,
        headers: Object.assign({}, RESPONSE_HEADERS, extraHeaders || {})
    });
}

function fail(status, code, message, extraHeaders) {
    return respond(status, { error: { code: code, message: message } }, extraHeaders);
}

export async function onRequestPost(context) {
    const request = context.request;
    const origin = request.headers.get("Origin");
    if (!origin || origin !== new URL(request.url).origin) {
        return fail(403, "invalid_origin", "The request origin could not be verified.");
    }
    if (!(request.headers.get("Content-Type") || "").toLowerCase().startsWith("application/json")) {
        return fail(415, "unsupported_media_type", "Send request data as JSON.");
    }

    const contentLength = Number(request.headers.get("Content-Length") || 0);
    if (contentLength > MAX_REQUEST_BYTES) {
        return fail(413, "request_too_large", "The request is too large.");
    }

    let rawBody;
    try {
        rawBody = await request.text();
    } catch (error) {
        return fail(400, "invalid_json", "The request body must be valid JSON.");
    }
    if (new TextEncoder().encode(rawBody).length > MAX_REQUEST_BYTES) {
        return fail(413, "request_too_large", "The request is too large.");
    }

    let body;
    try {
        body = JSON.parse(rawBody);
    } catch (error) {
        return fail(400, "invalid_json", "The request body must be a valid JSON object.");
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return fail(400, "invalid_json", "The request body must be a valid JSON object.");
    }
    if (Object.keys(body).some(function (key) {
        return !["answers", "groupId"].includes(key);
    })) {
        return fail(400, "invalid_attempt", "The submission contains unsupported fields.");
    }
    if (!["science", "businessStudies"].includes(body.groupId)) {
        return fail(400, "invalid_group", "Select a valid Mathematics group.");
    }
    if (!context.env || !context.env.QUIZ_ANSWER_KEY) {
        console.error("Cloudflare is missing the private QUIZ_ANSWER_KEY secret.");
        return fail(503, "grading_unavailable", "Quiz grading is not configured.");
    }

    try {
        const answerKey = grading.parseAnswerKey(context.env.QUIZ_ANSWER_KEY);
        const attempt = grading.gradeAnswers(body.answers, answerKey);
        return respond(200, {
            attempt: attempt,
            answerKey: grading.getAnswerKeyForReview(answerKey)
        });
    } catch (error) {
        if (Number.isInteger(error.statusCode) && error.statusCode >= 400 && error.statusCode < 500) {
            return fail(error.statusCode, error.code || "invalid_attempt", error.message);
        }
        console.error("Cloudflare could not load the private quiz answer key.", error.message);
        return fail(503, "grading_unavailable", "Quiz grading is not configured.");
    }
}
