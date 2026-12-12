
// 1. Welcome Button
if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
}
window.scrollTo(0, 0);
const initialSectionId = window.location.hash.slice(1);
const dashboardSectionIds = ["dashboard", "quizzes", "leaderboard", "tasks", "resources"];

const welcomeButtons = document.querySelectorAll(".welcome-open-dashboard");
const welcomeScreen = document.getElementById("welcomeScreen");
const dashboard = document.getElementById("dashboard");
const navbar = document.querySelector(".navbar");
const footer = document.querySelector(".dashboard-footer");

function revealDashboard() {
    welcomeScreen.hidden = true;
    dashboard.hidden = false;
    navbar.hidden = false;
    footer.hidden = false;
    dashboard.classList.add("dashboard-enter");
    window.setTimeout(function () {
        dashboard.classList.remove("dashboard-enter");
    }, 300);
}

if (dashboardSectionIds.includes(initialSectionId)) {
    revealDashboard();
    window.requestAnimationFrame(function () {
        document.getElementById(initialSectionId).scrollIntoView({
            behavior: "auto",
            block: "start"
        });
    });
} else if (initialSectionId && initialSectionId !== "welcomeScreen") {
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    window.scrollTo(0, 0);
}

function openDashboard() {
    revealDashboard();
    dashboard.focus({ preventScroll: true });
    dashboard.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
    });
}

welcomeButtons.forEach(function (button) {
    button.addEventListener("click", openDashboard);
});

const showcaseContent = {
    quizzes: {
        kicker: "MAKE IT YOURS",
        title: "Start with a subject you love.",
        description: "Choose a subject, add chapters, and practice at your own pace.",
        number: "01",
        footTitle: "Three subjects to explore",
        footNote: "Build your own learning path",
        footer: "Start simple. Keep going."
    },
    tasks: {
        kicker: "KEEP YOUR NEXT STEP CLOSE",
        title: "Turn a big goal into one small task.",
        description: "Write down what matters today, check it off when it is done, and keep your focus moving.",
        number: "02",
        footTitle: "A calmer way to stay on track",
        footNote: "Add tasks, then check them off",
        footer: "One thing at a time is plenty."
    },
    stars: {
        kicker: "CELEBRATE THE PRACTICE",
        title: "Your effort deserves a little sparkle.",
        description: "Each quiz has a 100-star pool. Your best score for each quiz counts toward your total.",
        number: "03",
        footTitle: "Your best score counts",
        footNote: "Up to 100 stars per quiz",
        footer: "Progress saved in this browser."
    }
};
const showcaseTabs = Array.from(document.querySelectorAll("[data-showcase-tab]"));
const showcasePanel = document.getElementById("showcasePanel");

function selectShowcaseTab(tab, moveFocus) {
    const selectedContent = showcaseContent[tab.dataset.showcaseTab];
    if (!selectedContent) {
        return;
    }

    showcaseTabs.forEach(function (item) {
        const selected = item === tab;
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
    });

    showcasePanel.setAttribute("aria-labelledby", tab.id);
    document.getElementById("showcaseKicker").textContent = selectedContent.kicker;
    document.getElementById("showcaseTitle").textContent = selectedContent.title;
    document.getElementById("showcaseDescription").textContent = selectedContent.description;
    document.getElementById("showcaseNumber").textContent = selectedContent.number;
    document.getElementById("showcaseFootTitle").textContent = selectedContent.footTitle;
    document.getElementById("showcaseFootNote").textContent = selectedContent.footNote;
    document.getElementById("showcaseFooterText").textContent = selectedContent.footer;

    if (moveFocus) {
        tab.focus();
    }
}

showcaseTabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
        selectShowcaseTab(tab, false);
    });
    tab.addEventListener("keydown", function (event) {
        let nextIndex = index;
        if (event.key === "ArrowRight") {
            nextIndex = (index + 1) % showcaseTabs.length;
        } else if (event.key === "ArrowLeft") {
            nextIndex = (index - 1 + showcaseTabs.length) % showcaseTabs.length;
        } else if (event.key === "Home") {
            nextIndex = 0;
        } else if (event.key === "End") {
            nextIndex = showcaseTabs.length - 1;
        } else {
            return;
        }
        event.preventDefault();
        selectShowcaseTab(showcaseTabs[nextIndex], true);
    });
});

if (welcomeScreen && !welcomeScreen.hidden &&
    "IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll(".welcome-showcase, .welcome-features, .welcome-metrics, .welcome-closing")
        .forEach(function (section) {
            section.classList.add("reveal-on-scroll");
            revealObserver.observe(section);
        });
}

// 2. Study Task Manager
const taskInput = document.getElementById("taskInput");
const addTaskButton = document.getElementById("addTaskButton");
const taskList = document.getElementById("taskList");
const progressText = document.getElementById("progressText");
const pendingTasksCount = document.getElementById("pendingTasksCount");
const designDialog = document.getElementById("designDialog");
const designSettingsButton = document.getElementById("designSettingsButton");
const storageStatus = document.getElementById("storageStatus");
const defaultDesignSettings = {
    theme: "light",
    accent: "coral",
    layout: "comfortable"
};
const designOptions = {
    theme: ["light", "dark"],
    accent: ["coral", "amber", "blue", "green", "violet", "rose"],
    layout: ["comfortable", "compact", "wide"]
};
const storageReadFailureNotice = "Your browser blocked saved data. Changes will only last for this visit.";
const storageWriteFailureNotice = "Your browser could not save changes. They will only last for this visit.";

function showStorageStatus(message) {
    storageStatus.textContent = message;
    storageStatus.hidden = message === "";
}

function readStoredValue(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        console.error("Could not read saved data from local storage.", error);
        showStorageStatus(storageReadFailureNotice);
        return null;
    }
}

function writeStoredValue(key, value) {
    try {
        localStorage.setItem(key, value);
        if ([storageReadFailureNotice, storageWriteFailureNotice].includes(storageStatus.textContent)) {
            showStorageStatus("");
        }
        return true;
    } catch (error) {
        console.error("Could not save data to local storage.", error);
        showStorageStatus(storageWriteFailureNotice);
        return false;
    }
}

// Add chapter quiz data here when provided: subject -> chapter ID -> quiz array.
// Each quiz uses { title, questions: [{ prompt, options, answer }] }; answer is a zero-based option index.
const quizContent = {
    mathematics: {},
    science: {},
    computerStudies: {}
};
const scienceGroupSubjects = [
    { id: "biology", name: "Biology", description: "Explore living systems and the natural world." },
    { id: "mathematics", name: "Mathematics", description: "Practice problem solving, numbers, and equations." },
    { id: "higherMathematics", name: "Higher Mathematics", description: "Build confidence with advanced mathematical ideas." },
    { id: "chemistry", name: "Chemistry", description: "Explore matter, reactions, and chemical principles." },
    { id: "physics", name: "Physics", description: "Study motion, energy, forces, and the physical world." },
    { id: "bangladeshGlobalStudies", name: "Bangladesh and Global Studies (BGS)", description: "Learn about Bangladesh, society, and the wider world." },
    { id: "bangla-1", name: "Bangla-1", description: "Practice Bangla language and literature." },
    { id: "bangla-2", name: "Bangla-2", description: "Practice Bangla language and literature." },
    { id: "english-1", name: "English-1", description: "Practice English language and literature." },
    { id: "english-2", name: "English-2", description: "Practice English language and literature." },
    { id: "ict", name: "ICT", description: "Explore information and communication technology." },
    { id: "islam", name: "Islam", description: "Study Islamic knowledge and values." }
];
const quizSubjects = scienceGroupSubjects.concat([
    { id: "science", name: "Science", description: "Explore scientific ideas through chapter quizzes." },
    { id: "computerStudies", name: "Computer Studies", description: "Build digital knowledge with focused practice." }
]);
const quizGroups = [
    { id: "science", name: "Science", subjects: scienceGroupSubjects },
    { id: "businessStudies", name: "Business Studies", subjects: [] }
];
const quizGroupList = document.getElementById("quizGroupList");
const quizGroupPlaceholder = document.getElementById("quizGroupPlaceholder");
const quizGroupSubjectPage = document.getElementById("quizGroupSubjectPage");
const quizGroupSubjectDescription = document.getElementById("quizGroupSubjectDescription");
const quizGroupSubjectList = document.getElementById("quizGroupSubjectList");
const quizSubjectWorkspace = document.getElementById("quizSubjectWorkspace");
const backToGroupSubjectsButton = document.getElementById("backToGroupSubjectsButton");
const quizSubjectCount = document.getElementById("quizSubjectCount");
const completedQuizzesCount = document.getElementById("completedQuizzesCount");
const selectedSubjectLabel = document.getElementById("selectedSubjectLabel");
const selectedSubjectTitle = document.getElementById("selectedSubjectTitle");
const selectedSubjectDescription = document.getElementById("selectedSubjectDescription");
const chapterForm = document.getElementById("chapterForm");
const chapterNameInput = document.getElementById("chapterName");
const quizChapterList = document.getElementById("quizChapterList");
const quizListPanel = document.getElementById("quizListPanel");
const quizDialog = document.getElementById("quizDialog");
const quizAttemptForm = document.getElementById("quizAttemptForm");
const quizDialogContext = document.getElementById("quizDialogContext");
const quizDialogTitle = document.getElementById("quizDialogTitle");
const quizQuestionList = document.getElementById("quizQuestionList");
const quizResult = document.getElementById("quizResult");
const submitQuizButton = document.getElementById("submitQuizButton");
const leaderboardPlayerForm = document.getElementById("leaderboardPlayerForm");
const leaderboardPlayerName = document.getElementById("leaderboardPlayerName");
const leaderboardList = document.getElementById("leaderboardList");
const leaderboardEmpty = document.getElementById("leaderboardEmpty");
const quizzesPerChapter = 100;
const quizzesPerPage = 20;
const leaderboardStorageKey = "starsLeaderboard";
const activePlayerStorageKey = "activeLeaderboardPlayer";
let chaptersBySubject = {};
let selectedGroupId = null;
let selectedSubjectId = null;
let selectedChapterId = null;
let currentQuiz = null;
let currentQuizKey = null;
let completedQuizKeys = new Set();
let leaderboardPlayers = [];
let activeLeaderboardPlayerId = null;

quizSubjects.forEach(function (subject) {
    chaptersBySubject[subject.id] = [];
});
quizSubjectCount.textContent = String(quizSubjects.length);

function getChaptersForSubject(subjectId) {
    return chaptersBySubject[subjectId] || [];
}

function createQuizKey(subjectId, chapterId, quizNumber) {
    return subjectId + ":" + chapterId + ":" + quizNumber;
}

function updateCompletedQuizCount() {
    completedQuizzesCount.textContent = String(completedQuizKeys.size);
}

function loadCompletedQuizzes() {
    const savedCompletions = readStoredValue("completedQuizzes");
    if (!savedCompletions) {
        updateCompletedQuizCount();
        return;
    }

    let completions;
    try {
        completions = JSON.parse(savedCompletions);
    } catch (error) {
        console.error("Saved quiz completions are invalid JSON.", error);
        showStorageStatus("Saved quiz completions could not be read. The original saved data was kept.");
        updateCompletedQuizCount();
        return;
    }

    if (!Array.isArray(completions)) {
        console.error("Saved quiz completions have an invalid format.", new TypeError("Expected an array of quiz completions."));
        showStorageStatus("Saved quiz completions have an invalid format. The original saved data was kept.");
        updateCompletedQuizCount();
        return;
    }

    let skippedInvalidCompletion = false;
    completions.forEach(function (completion) {
        if (
            !completion ||
            typeof completion !== "object" ||
            !quizSubjects.some(function (subject) { return subject.id === completion.subjectId; }) ||
            typeof completion.chapterId !== "string" ||
            !getChaptersForSubject(completion.subjectId).some(function (chapter) { return chapter.id === completion.chapterId; }) ||
            !Number.isInteger(completion.quizNumber) ||
            completion.quizNumber < 1 ||
            completion.quizNumber > quizzesPerChapter
        ) {
            skippedInvalidCompletion = true;
            return;
        }

        completedQuizKeys.add(createQuizKey(completion.subjectId, completion.chapterId, completion.quizNumber));
    });

    updateCompletedQuizCount();
    if (skippedInvalidCompletion) {
        console.error("Some saved quiz completions had invalid data.", new TypeError("A completion must refer to a known chapter and quiz number."));
        showStorageStatus("Some saved quiz completions were invalid and skipped. The original saved data was kept.");
    }
}

function saveCompletedQuizzes() {
    const completions = [];
    completedQuizKeys.forEach(function (key) {
        const parts = key.split(":");
        completions.push({
            subjectId: parts[0],
            chapterId: parts[1],
            quizNumber: Number(parts[2])
        });
    });
    writeStoredValue("completedQuizzes", JSON.stringify(completions));
}

function getPlayerTotalStars(player) {
    return Object.values(player.quizStars).reduce(function (total, stars) {
        return total + stars;
    }, 0);
}

function getActiveLeaderboardPlayer() {
    return leaderboardPlayers.find(function (player) {
        return player.id === activeLeaderboardPlayerId;
    }) || null;
}

function saveLeaderboardPlayers() {
    writeStoredValue(leaderboardStorageKey, JSON.stringify(leaderboardPlayers));
}

function renderLeaderboard() {
    const activePlayer = getActiveLeaderboardPlayer();
    if (activePlayer) {
        leaderboardPlayerName.value = activePlayer.name;
        if (currentQuiz && quizDialog.open) {
            submitQuizButton.disabled = false;
        }
    }

    leaderboardList.replaceChildren();
    const sortedPlayers = leaderboardPlayers.slice().sort(function (first, second) {
        return getPlayerTotalStars(second) - getPlayerTotalStars(first) ||
            first.name.localeCompare(second.name);
    });

    sortedPlayers.forEach(function (player, index) {
        const row = document.createElement("tr");
        row.classList.toggle("is-current-player", player.id === activeLeaderboardPlayerId);

        const rank = document.createElement("td");
        rank.textContent = String(index + 1);
        const identity = document.createElement("td");
        const profile = document.createElement("div");
        profile.className = "leaderboard-profile";
        const avatar = document.createElement("span");
        avatar.className = "leaderboard-avatar";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = player.name.split(/\s+/).slice(0, 2).map(function (part) {
            return part.charAt(0);
        }).join("").toUpperCase();
        const name = document.createElement("span");
        name.textContent = player.name;
        profile.appendChild(avatar);
        profile.appendChild(name);
        identity.appendChild(profile);

        const stars = document.createElement("td");
        stars.className = "leaderboard-stars";
        stars.textContent = String(getPlayerTotalStars(player)) + " ★";
        row.appendChild(rank);
        row.appendChild(identity);
        row.appendChild(stars);
        leaderboardList.appendChild(row);
    });

    leaderboardEmpty.hidden = leaderboardPlayers.length > 0;
}

function loadLeaderboard() {
    const savedPlayers = readStoredValue(leaderboardStorageKey);
    if (savedPlayers) {
        try {
            const parsedPlayers = JSON.parse(savedPlayers);
            if (!Array.isArray(parsedPlayers)) {
                throw new TypeError("Expected an array of leaderboard players.");
            }

            let skippedInvalidPlayer = false;
            const seenIds = new Set();
            leaderboardPlayers = parsedPlayers.map(function (player) {
                if (
                    !player ||
                    typeof player !== "object" ||
                    typeof player.name !== "string" ||
                    !player.name.trim() ||
                    player.name.trim().length > 40 ||
                    !player.quizStars ||
                    typeof player.quizStars !== "object" ||
                    Array.isArray(player.quizStars)
                ) {
                    skippedInvalidPlayer = true;
                    return null;
                }

                const name = player.name.trim().replace(/\s+/g, " ");
                const id = name.toLocaleLowerCase();
                if (seenIds.has(id)) {
                    skippedInvalidPlayer = true;
                    return null;
                }
                seenIds.add(id);

                const quizStars = {};
                Object.keys(player.quizStars).forEach(function (quizKey) {
                    const stars = player.quizStars[quizKey];
                    if (Number.isInteger(stars) && stars >= 0 && stars <= 100) {
                        quizStars[quizKey] = stars;
                    } else {
                        skippedInvalidPlayer = true;
                    }
                });
                return { id: id, name: name, quizStars: quizStars };
            }).filter(Boolean);

            if (skippedInvalidPlayer) {
                showStorageStatus("Some saved leaderboard entries were invalid and skipped. Other scores are preserved.");
            }
        } catch (error) {
            console.error("Saved leaderboard data could not be read.", error);
            showStorageStatus("Saved leaderboard data is invalid. The original data was kept.");
            leaderboardPlayers = [];
        }
    }

    const savedActivePlayerId = readStoredValue(activePlayerStorageKey);
    if (leaderboardPlayers.length === 0) {
        activeLeaderboardPlayerId = null;
    } else if (leaderboardPlayers.some(function (player) { return player.id === savedActivePlayerId; })) {
        activeLeaderboardPlayerId = savedActivePlayerId;
    } else {
        activeLeaderboardPlayerId = leaderboardPlayers[0].id;
    }
    writeStoredValue(activePlayerStorageKey, activeLeaderboardPlayerId || "");
}

leaderboardPlayerForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = leaderboardPlayerName.value.trim().replace(/\s+/g, " ");
    if (!name || name.length > 40) {
        leaderboardPlayerName.focus();
        return;
    }

    const playerId = name.toLocaleLowerCase();
    let player = leaderboardPlayers.find(function (entry) {
        return entry.id === playerId;
    });
    if (!player) {
        player = { id: playerId, name: name, quizStars: {} };
        leaderboardPlayers.push(player);
    } else {
        player.name = name;
    }

    activeLeaderboardPlayerId = player.id;
    writeStoredValue(activePlayerStorageKey, activeLeaderboardPlayerId);
    saveLeaderboardPlayers();
    renderLeaderboard();
});

function saveChapters() {
    const savedChapters = [];

    quizSubjects.forEach(function (subject) {
        getChaptersForSubject(subject.id).forEach(function (chapter) {
            savedChapters.push({
                subjectId: subject.id,
                id: chapter.id,
                name: chapter.name
            });
        });
    });

    writeStoredValue("quizChapters", JSON.stringify(savedChapters));
}

function loadChapters() {
    const savedChapters = readStoredValue("quizChapters");

    if (!savedChapters) {
        return;
    }

    let chapters;
    try {
        chapters = JSON.parse(savedChapters);
    } catch (error) {
        console.error("Saved quiz chapters are invalid JSON.", error);
        showStorageStatus("Saved quiz chapters could not be read. The original saved data was kept.");
        return;
    }

    if (!Array.isArray(chapters)) {
        console.error("Saved quiz chapters have an invalid format.", new TypeError("Expected an array of chapters."));
        showStorageStatus("Saved quiz chapters have an invalid format. The original saved data was kept.");
        return;
    }

    const validatedChapters = {};
    quizSubjects.forEach(function (subject) {
        validatedChapters[subject.id] = [];
    });

    let skippedInvalidChapter = false;
    chapters.forEach(function (chapter) {
        if (
            !chapter ||
            typeof chapter !== "object" ||
            !Object.prototype.hasOwnProperty.call(validatedChapters, chapter.subjectId) ||
            typeof chapter.id !== "string" ||
            typeof chapter.name !== "string" ||
            chapter.name.trim() === "" ||
            validatedChapters[chapter.subjectId].some(function (savedChapter) {
                return savedChapter.id === chapter.id || savedChapter.name.toLowerCase() === chapter.name.trim().toLowerCase();
            })
        ) {
            skippedInvalidChapter = true;
            return;
        }

        validatedChapters[chapter.subjectId].push({
            id: chapter.id,
            name: chapter.name.trim()
        });
    });

    chaptersBySubject = validatedChapters;
    if (skippedInvalidChapter) {
        console.error("Some saved quiz chapters had invalid or duplicate data.", new TypeError("A chapter must have a unique ID and name within a valid subject."));
        showStorageStatus("Some saved quiz chapters were invalid and skipped. The original saved data was kept.");
    }
}

function getQuizContent(subjectId, chapterId, quizNumber) {
    const chapterQuizzes = quizContent[subjectId] && quizContent[subjectId][chapterId];
    if (!Array.isArray(chapterQuizzes)) {
        return null;
    }

    const quiz = chapterQuizzes[quizNumber - 1];
    if (!quiz) {
        return null;
    }

    const isValidQuiz = typeof quiz.title === "string" &&
        Array.isArray(quiz.questions) &&
        quiz.questions.length > 0 &&
        quiz.questions.every(function (question) {
            return question &&
                typeof question.prompt === "string" &&
                question.prompt.trim() !== "" &&
                Array.isArray(question.options) &&
                question.options.length >= 2 &&
                question.options.every(function (option) {
                    return typeof option === "string" && option.trim() !== "";
                }) &&
                Number.isInteger(question.answer) &&
                question.answer >= 0 &&
                question.answer < question.options.length;
        });

    if (!isValidQuiz) {
        console.error("Quiz " + quizNumber + " has invalid content for chapter " + chapterId + ".");
        return null;
    }

    return quiz;
}

function createQuizGroupButton(group) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiz-subject-button quiz-group-button";
    button.textContent = group.name;
    button.setAttribute("aria-pressed", String(group.id === selectedGroupId));
    button.classList.toggle("is-selected", group.id === selectedGroupId);
    button.addEventListener("click", function () {
        selectedGroupId = group.id;
        selectedSubjectId = null;
        selectedChapterId = null;
        renderQuizLibrary();
    });

    return button;
}

function createQuizSubjectButton(subject) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiz-subject-button";
    button.textContent = subject.name;
    button.setAttribute("aria-pressed", String(subject.id === selectedSubjectId));
    button.classList.toggle("is-selected", subject.id === selectedSubjectId);
    button.addEventListener("click", function () {
        selectedSubjectId = subject.id;
        selectedChapterId = null;
        renderQuizLibrary();
    });

    return button;
}

function renderQuizLibrary() {
    quizGroupList.replaceChildren();
    quizGroups.forEach(function (group) {
        quizGroupList.appendChild(createQuizGroupButton(group));
    });

    const selectedGroup = quizGroups.find(function (group) {
        return group.id === selectedGroupId;
    });
    quizGroupPlaceholder.hidden = Boolean(selectedGroup);
    quizGroupSubjectPage.hidden = !selectedGroup || Boolean(selectedSubjectId);
    quizSubjectWorkspace.hidden = !selectedSubjectId;

    if (!selectedGroup) {
        return;
    }

    quizGroupSubjectList.replaceChildren();
    if (selectedGroup.subjects.length === 0) {
        quizGroupSubjectDescription.textContent = "No subjects are available in this group yet.";
    } else {
        quizGroupSubjectDescription.textContent = "Choose a subject to open its quiz library.";
        selectedGroup.subjects.forEach(function (subject) {
            quizGroupSubjectList.appendChild(createQuizSubjectButton(subject));
        });
    }

    if (!selectedSubjectId) {
        return;
    }

    const subject = selectedGroup.subjects.find(function (item) {
        return item.id === selectedSubjectId;
    });
    if (!subject) {
        console.error("The selected quiz subject does not belong to the selected group.");
        selectedSubjectId = null;
        renderQuizLibrary();
        return;
    }

    selectedSubjectLabel.textContent = "Selected subject";
    selectedSubjectTitle.textContent = subject.name;
    selectedSubjectDescription.textContent = subject.description;

    quizChapterList.replaceChildren();
    const chapters = getChaptersForSubject(subject.id);
    if (chapters.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "quiz-muted chapter-empty";
        emptyMessage.textContent = "No chapters yet. Add the chapter names when you are ready.";
        quizChapterList.appendChild(emptyMessage);
        selectedChapterId = null;
        renderQuizSlots(null);
        return;
    }

    if (!chapters.some(function (chapter) { return chapter.id === selectedChapterId; })) {
        selectedChapterId = chapters[0].id;
    }

    chapters.forEach(function (chapter) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chapter-button";
        button.textContent = chapter.name;
        button.setAttribute("aria-pressed", String(chapter.id === selectedChapterId));
        button.classList.toggle("is-selected", chapter.id === selectedChapterId);
        button.addEventListener("click", function () {
            selectedChapterId = chapter.id;
            renderQuizLibrary();
        });
        quizChapterList.appendChild(button);
    });

    const selectedChapter = chapters.find(function (chapter) {
        return chapter.id === selectedChapterId;
    });
    renderQuizSlots(selectedChapter);
}

backToGroupSubjectsButton.addEventListener("click", function () {
    selectedSubjectId = null;
    renderQuizLibrary();
});

function renderQuizSlots(chapter, pageNumber) {
    quizListPanel.replaceChildren();
    if (!chapter) {
        const emptyState = document.createElement("div");
        emptyState.className = "quiz-empty-state";
        const heading = document.createElement("h4");
        heading.textContent = "Select or add a chapter";
        const description = document.createElement("p");
        description.textContent = "Each chapter has space for 100 quizzes. Quiz content can be added when it is ready.";
        emptyState.appendChild(heading);
        emptyState.appendChild(description);
        quizListPanel.appendChild(emptyState);
        return;
    }

    const currentPage = pageNumber || 1;
    const startQuiz = (currentPage - 1) * quizzesPerPage + 1;
    const endQuiz = Math.min(startQuiz + quizzesPerPage - 1, quizzesPerChapter);
    const heading = document.createElement("h4");
    heading.textContent = chapter.name;
    const description = document.createElement("p");
    description.className = "quiz-muted";
    description.textContent = "100 quizzes in this chapter";
    const list = document.createElement("div");
    list.className = "quiz-slot-list";

    for (let quizNumber = startQuiz; quizNumber <= endQuiz; quizNumber += 1) {
        const quiz = getQuizContent(selectedSubjectId, chapter.id, quizNumber);
        const isCompleted = completedQuizKeys.has(createQuizKey(selectedSubjectId, chapter.id, quizNumber));
        const card = document.createElement("article");
        card.className = "quiz-slot";
        card.dataset.quizNumber = String(quizNumber);
        const details = document.createElement("div");
        const title = document.createElement("h5");
        title.textContent = quiz ? quiz.title : "Quiz " + quizNumber;
        const status = document.createElement("p");
        status.className = "quiz-muted";
        status.textContent = quiz ? (isCompleted ? "Completed" : "Ready to attempt") : "Content coming soon";
        details.appendChild(title);
        details.appendChild(status);

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = quiz ? (isCompleted ? "Try again" : "Start quiz") : "Unavailable";
        button.disabled = !quiz;
        if (quiz) {
            button.addEventListener("click", function () {
                openQuiz(selectedSubjectId, chapter, quizNumber, quiz);
            });
        }

        card.appendChild(details);
        card.appendChild(button);
        list.appendChild(card);
    }

    const pagination = document.createElement("div");
    pagination.className = "quiz-pagination";
    const pageStatus = document.createElement("span");
    pageStatus.textContent = "Quizzes " + startQuiz + "-" + endQuiz + " of " + quizzesPerChapter;
    const pageButtons = document.createElement("div");
    pageButtons.className = "quiz-pagination-buttons";
    const previousButton = document.createElement("button");
    previousButton.type = "button";
    previousButton.textContent = "Previous";
    previousButton.disabled = currentPage === 1;
    previousButton.addEventListener("click", function () {
        renderQuizSlots(chapter, currentPage - 1);
    });
    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.textContent = "Next";
    nextButton.disabled = endQuiz === quizzesPerChapter;
    nextButton.addEventListener("click", function () {
        renderQuizSlots(chapter, currentPage + 1);
    });
    pageButtons.appendChild(previousButton);
    pageButtons.appendChild(nextButton);
    pagination.appendChild(pageStatus);
    pagination.appendChild(pageButtons);

    quizListPanel.appendChild(heading);
    quizListPanel.appendChild(description);
    quizListPanel.appendChild(list);
    quizListPanel.appendChild(pagination);
}

function openQuiz(subjectId, chapter, quizNumber, quiz) {
    currentQuiz = quiz;
    currentQuizKey = createQuizKey(subjectId, chapter.id, quizNumber);
    quizDialogContext.textContent = chapter.name + " · Quiz " + quizNumber;
    quizDialogTitle.textContent = quiz.title;
    quizQuestionList.replaceChildren();
    quizResult.textContent = "";
    const activePlayer = getActiveLeaderboardPlayer();
    submitQuizButton.disabled = !activePlayer;
    if (!activePlayer) {
        quizResult.textContent = "Add your name in the Stars Leaderboard before submitting this quiz.";
    }

    quiz.questions.forEach(function (question, questionIndex) {
        const fieldset = document.createElement("fieldset");
        fieldset.className = "quiz-question";
        const legend = document.createElement("legend");
        legend.textContent = (questionIndex + 1) + ". " + question.prompt;
        fieldset.appendChild(legend);

        question.options.forEach(function (option, optionIndex) {
            const label = document.createElement("label");
            label.className = "quiz-answer";
            const input = document.createElement("input");
            input.type = "radio";
            input.name = "question-" + questionIndex;
            input.value = String(optionIndex);
            input.required = true;
            const text = document.createElement("span");
            text.textContent = option;
            label.appendChild(input);
            label.appendChild(text);
            fieldset.appendChild(label);
        });

        quizQuestionList.appendChild(fieldset);
    });

    quizDialog.showModal();
}

chapterForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const chapterName = chapterNameInput.value.trim();
    if (!chapterName) {
        chapterNameInput.focus();
        return;
    }

    const chapters = getChaptersForSubject(selectedSubjectId);
    if (chapters.some(function (chapter) { return chapter.name.toLowerCase() === chapterName.toLowerCase(); })) {
        showStorageStatus("That chapter already exists for this subject.");
        chapterNameInput.focus();
        return;
    }

    let chapterId = chapterName.toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    if (!chapterId) {
        chapterId = "chapter";
    }
    const baseId = chapterId;
    let suffix = 2;
    while (chapters.some(function (chapter) { return chapter.id === chapterId; })) {
        chapterId = baseId + "-" + suffix;
        suffix += 1;
    }

    chapters.push({ id: chapterId, name: chapterName });
    selectedChapterId = chapterId;
    chapterNameInput.value = "";
    showStorageStatus("");
    saveChapters();
    renderQuizLibrary();
});

quizAttemptForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!currentQuiz || !quizAttemptForm.reportValidity()) {
        return;
    }

    const player = getActiveLeaderboardPlayer();
    if (!player) {
        quizResult.textContent = "Add your name in the Stars Leaderboard before submitting this quiz.";
        submitQuizButton.disabled = true;
        quizDialog.close();
        leaderboardPlayerName.focus();
        document.getElementById("leaderboard").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
        return;
    }

    let correctAnswers = 0;
    currentQuiz.questions.forEach(function (question, questionIndex) {
        const selectedAnswer = quizAttemptForm.querySelector('input[name="question-' + questionIndex + '"]:checked');
        if (selectedAnswer && Number(selectedAnswer.value) === question.answer) {
            correctAnswers += 1;
        }
    });

    const starsForAttempt = Math.round(correctAnswers * 100 / currentQuiz.questions.length);
    const previousBest = player.quizStars[currentQuizKey] || 0;
    const updatedBest = Math.max(previousBest, starsForAttempt);
    player.quizStars[currentQuizKey] = updatedBest;
    const newStars = updatedBest - previousBest;
    const totalStars = getPlayerTotalStars(player);
    quizResult.textContent = "You scored " + correctAnswers + " out of " + currentQuiz.questions.length +
        " and earned " + starsForAttempt + " stars. " +
        (newStars > 0
            ? newStars + " new stars added to your total."
            : "Your best score for this quiz is unchanged.") +
        " Total stars: " + totalStars + ".";
    submitQuizButton.disabled = true;
    completedQuizKeys.add(currentQuizKey);
    saveCompletedQuizzes();
    saveLeaderboardPlayers();
    renderLeaderboard();
    updateCompletedQuizCount();

    const completedSlot = quizListPanel.querySelector('.quiz-slot[data-quiz-number="' + currentQuizKey.split(":")[2] + '"]');
    if (completedSlot) {
        completedSlot.querySelector(".quiz-muted").textContent = "Completed";
        completedSlot.querySelector("button").textContent = "Try again";
    }
});

document.getElementById("closeQuizButton").addEventListener("click", function () {
    quizDialog.close();
});

quizDialog.addEventListener("click", function (event) {
    if (event.target === quizDialog) {
        quizDialog.close();
    }
});

loadChapters();
loadCompletedQuizzes();
loadLeaderboard();
renderLeaderboard();
renderQuizLibrary();

function applyDesignSettings(settings) {
    const validatedSettings = {};
    const savedSettings = settings && typeof settings === "object" ? settings : {};

    Object.keys(designOptions).forEach(function (setting) {
        validatedSettings[setting] = designOptions[setting].includes(savedSettings[setting])
            ? savedSettings[setting]
            : defaultDesignSettings[setting];
        document.body.dataset[setting] = validatedSettings[setting];
        designDialog.querySelectorAll('input[name="' + setting + '"]').forEach(function (input) {
            input.checked = input.value === validatedSettings[setting];
            input.closest("label").classList.toggle("is-selected", input.checked);
        });
    });

    return validatedSettings;
}

function saveDesignSettings(settings) {
    const validatedSettings = applyDesignSettings(settings);
    writeStoredValue("designSettings", JSON.stringify(validatedSettings));
}

function loadDesignSettings() {
    const savedSettings = readStoredValue("designSettings");
    let settings = defaultDesignSettings;

    if (savedSettings) {
        try {
            settings = JSON.parse(savedSettings);
        } catch (error) {
            console.error("Saved design settings are invalid JSON.", error);
            showStorageStatus("Saved design settings could not be read. Defaults are being used; the saved data was kept.");
        }
    }

    return applyDesignSettings(settings || defaultDesignSettings);
}

let currentDesignSettings;

designSettingsButton.addEventListener("click", function () {
    designDialog.showModal();
    designSettingsButton.setAttribute("aria-expanded", "true");
});

designDialog.addEventListener("close", function () {
    designSettingsButton.setAttribute("aria-expanded", "false");
});

designDialog.querySelectorAll('input[type="radio"]').forEach(function (input) {
    input.addEventListener("change", function () {
        currentDesignSettings[input.name] = input.value;
        saveDesignSettings(currentDesignSettings);
    });
});

designDialog.addEventListener("click", function (event) {
    if (event.target === designDialog) {
        designDialog.close();
    }
});

document.getElementById("resetDesignButton").addEventListener("click", function () {
    currentDesignSettings = Object.assign({}, defaultDesignSettings);
    saveDesignSettings(currentDesignSettings);
});

currentDesignSettings = loadDesignSettings();

function updateProgress() {
    const completedTasks = taskList.querySelectorAll(".complete-button:disabled").length;
    const pendingTasks = taskList.querySelectorAll("li").length - completedTasks;
    progressText.textContent = "Completed tasks: " + completedTasks;
    pendingTasksCount.textContent = pendingTasks;
}

function setupTaskButtons(taskItem) {
    const taskText = taskItem.querySelector("span");
    const completeButton = taskItem.querySelector(".complete-button");
    const removeButton = taskItem.querySelector(".remove-button");

    completeButton.addEventListener("click", function () {
        taskItem.classList.add("is-complete");
        completeButton.textContent = "Completed";
        completeButton.disabled = true;
        updateProgress();
        saveTasks();
    });

    removeButton.addEventListener("click", function () {
        taskItem.remove();
        updateProgress();
        saveTasks();
    });
}

function saveTasks() {
    const tasks = Array.from(taskList.querySelectorAll("li")).map(function (taskItem) {
        return {
            text: taskItem.querySelector("span").textContent,
            completed: taskItem.querySelector(".complete-button").disabled
        };
    });

    writeStoredValue("studyTasks", JSON.stringify(tasks));
}

function readLegacyTasks(savedTasks) {
    const savedDocument = new DOMParser().parseFromString(savedTasks, "text/html");
    const savedItems = Array.from(savedDocument.querySelectorAll("li"));

    if (savedItems.length === 0) {
        return null;
    }

    const tasks = savedItems.map(function (item) {
        const text = item.querySelector("span");
        const completeButton = item.querySelector(".complete-button");

        if (!text) {
            return null;
        }

        return {
            text: text.textContent,
            completed: Boolean(completeButton && (completeButton.disabled || completeButton.textContent.trim() === "Completed"))
        };
    }).filter(Boolean);

    return tasks.length > 0 ? tasks : null;
}

function reportInvalidTasks(message, error) {
    console.error(message, error);
    showStorageStatus(message + " The original saved data was kept.");
}

function loadTasks() {
    const savedTasks = readStoredValue("studyTasks");

    if (!savedTasks) {
        updateProgress();
        return;
    }

    let tasks;
    let shouldMigrate = false;

    try {
        tasks = JSON.parse(savedTasks);
    } catch (error) {
        tasks = readLegacyTasks(savedTasks);
        shouldMigrate = tasks !== null;

        if (!shouldMigrate) {
            reportInvalidTasks("Saved tasks could not be read.", error);
            updateProgress();
            return;
        }
    }

    if (!Array.isArray(tasks)) {
        reportInvalidTasks("Saved tasks have an invalid format.", new TypeError("Expected an array of tasks."));
        updateProgress();
        return;
    }

    let skippedInvalidTask = false;
    tasks.forEach(function (task) {
        if (
            !task ||
            typeof task !== "object" ||
            typeof task.text !== "string" ||
            task.text.trim() === "" ||
            typeof task.completed !== "boolean"
        ) {
            skippedInvalidTask = true;
            return;
        }

        taskList.appendChild(createTaskItem(task.text.trim(), task.completed));
    });

    if (skippedInvalidTask) {
        reportInvalidTasks(
            "Some saved tasks had invalid data and were skipped.",
            new TypeError("A task must have non-empty text and a boolean completion state.")
        );
    }

    if (shouldMigrate) {
        saveTasks();
    }

    updateProgress();
}

function createTaskItem(taskName, completed) {
    const taskItem = document.createElement("li");

    const taskText = document.createElement("span");
    taskText.textContent = taskName;

    const completeButton = document.createElement("button");
    completeButton.className = "complete-button";
    completeButton.textContent = completed ? "Completed" : "Complete";
    completeButton.disabled = completed;
    taskItem.classList.toggle("is-complete", completed);

    const removeButton = document.createElement("button");
    removeButton.className = "remove-button";
    removeButton.textContent = "Remove";

    taskItem.appendChild(taskText);
    taskItem.appendChild(completeButton);
    taskItem.appendChild(removeButton);
    setupTaskButtons(taskItem);

    return taskItem;
}

function addTask() {
    const taskName = taskInput.value.trim();

    if (taskName === "") {
        alert("Please enter a study task first!");
        return;
    }

    const taskItem = createTaskItem(taskName);
    taskList.appendChild(taskItem);

    taskInput.value = "";
    updateProgress();
    saveTasks();
}

addTaskButton.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        addTask();
    }
});

loadTasks();