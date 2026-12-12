"use strict";

function loadAnswerKey() {
    let answerKey;
    if (Object.prototype.hasOwnProperty.call(process.env, "QUIZ_ANSWER_KEY")) {
        try {
            answerKey = JSON.parse(process.env.QUIZ_ANSWER_KEY);
        } catch (error) {
            throw new Error("QUIZ_ANSWER_KEY must be a JSON array of 100 option indexes.");
        }
    } else if (process.env.NODE_ENV === "production") {
        throw new Error("QUIZ_ANSWER_KEY must be configured for production.");
    } else {
        answerKey = require("./quiz-answer-key");
    }

    if (!Array.isArray(answerKey) || answerKey.length !== 100 ||
        answerKey.some(function (answer) {
            return !Number.isInteger(answer) || answer < 0 || answer > 3;
        })) {
        throw new Error("QUIZ_ANSWER_KEY must be a JSON array of 100 option indexes.");
    }
    return answerKey;
}

const answerKey = loadAnswerKey();

function gradeAnswers(answers) {
    if (!Array.isArray(answers) || answers.length !== answerKey.length) {
        const error = new TypeError("Exactly 100 answers are required.");
        error.statusCode = 400;
        error.code = "invalid_answers";
        throw error;
    }

    let correctAnswers = 0;
    let answeredQuestions = 0;
    answers.forEach(function (answer) {
        if (answer !== null && (!Number.isInteger(answer) || answer < 0 || answer > 3)) {
            const error = new TypeError("Each answer must be an option index or null.");
            error.statusCode = 400;
            error.code = "invalid_answers";
            throw error;
        }
        if (answer !== null) {
            answeredQuestions += 1;
        }
    });

    answers.forEach(function (answer, index) {
        if (answer !== null && answer === answerKey[index]) {
            correctAnswers += 1;
        }
    });

    return {
        totalQuestions: answerKey.length,
        correctAnswers: correctAnswers,
        incorrectAnswers: answeredQuestions - correctAnswers,
        unansweredQuestions: answerKey.length - answeredQuestions,
        score: correctAnswers,
        percentage: correctAnswers
    };
}

function getAnswerKeyForReview() {
    return answerKey.slice();
}

module.exports = { gradeAnswers, getAnswerKeyForReview };
