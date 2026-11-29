
// 1. Welcome Button
const welcomeButton = document.getElementById("welcomeButton");

welcomeButton.addEventListener("click", function () {
    alert("Welcome to your Student Learning Hub! Let's start learning.");
});

// 2. Course Buttons
const courseButtons = document.querySelectorAll(".course-card button");

courseButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const courseName = button.parentElement.querySelector("h3").textContent;
        alert("You selected: " + courseName);
    });
});

// 3. Study Task Manager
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
    accent: "blue",
    layout: "comfortable"
};
const designOptions = {
    theme: ["light", "dark"],
    accent: ["blue", "violet", "green", "rose"],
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