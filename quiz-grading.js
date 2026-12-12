"use strict";

function parseAnswerKey(value) {
    let answerKey;
    if (typeof value === "string") {
        try {
            answerKey = JSON.parse(value);
        } catch (error) {
            throw new Error("QUIZ_ANSWER_KEY must be a JSON array of 100 option indexes.");
        }
    } else {
        answerKey = value;
    }

    if (!Array.isArray(answerKey) || answerKey.length !== 100 ||
        answerKey.some(function (answer) {
            return !Number.isInteger(answer) || answer < 0 || answer > 3;
        })) {
        throw new Error("QUIZ_ANSWER_KEY must be a JSON array of 100 option indexes.");
    }
    return answerKey.slice();
}

function gradeAnswers(answers, answerKey) {
    const key = parseAnswerKey(answerKey);
    if (!Array.isArray(answers) || answers.length !== key.length) {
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
        if (answer !== null && answer === key[index]) {
            correctAnswers += 1;
        }
    });

    return {
        totalQuestions: key.length,
        correctAnswers: correctAnswers,
        incorrectAnswers: answeredQuestions - correctAnswers,
        unansweredQuestions: key.length - answeredQuestions,
        score: correctAnswers,
        percentage: correctAnswers
    };
}

function getAnswerKeyForReview(answerKey) {
    return parseAnswerKey(answerKey);
}

module.exports = { gradeAnswers, getAnswerKeyForReview, parseAnswerKey };
