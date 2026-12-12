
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

const designDialog = document.getElementById("designDialog");
const designSettingsButton = document.getElementById("designSettingsButton");
const storageStatus = document.getElementById("storageStatus");
const defaultDesignSettings = {
    theme: "light",
    accent: "coral",
    layout: "comfortable",
    font: "system",
    background: "plain",
    corners: "rounded",
    buttonStyle: "solid",
    spacing: "balanced",
    colors: null
};
const designOptions = {
    theme: ["light", "dark"],
    accent: ["coral", "amber", "blue", "green", "violet", "rose"],
    layout: ["comfortable", "compact", "wide"],
    font: ["system", "serif", "rounded"],
    background: ["plain", "gradient", "glow"],
    corners: ["rounded", "soft", "sharp"],
    buttonStyle: ["solid", "outline", "pill"],
    spacing: ["balanced", "compact", "relaxed"]
};
const designColorCssProperties = {
    pageBg: "--page-bg",
    surface: "--surface",
    text: "--text",
    muted: "--muted",
    heading: "--heading",
    navBg: "--nav-bg",
    navText: "--nav-text",
    border: "--border",
    softBorder: "--soft-border",
    accent: "--accent"
};
const designAccentColors = {
    coral: "#e45d42",
    amber: "#a85e00",
    blue: "#2867a7",
    green: "#28735a",
    violet: "#7654c8",
    rose: "#c94b68"
};
const designThemeColors = {
    light: {
        pageBg: "#f7f2e8",
        surface: "#fffdf8",
        text: "#292722",
        muted: "#6f6b63",
        heading: "#24231f",
        navBg: "#24231f",
        navText: "#fffaf1",
        border: "#d9d0c3",
        softBorder: "#e9e1d5"
    },
    dark: {
        pageBg: "#1f201f",
        surface: "#292a28",
        text: "#f0ede5",
        muted: "#c2bdb2",
        heading: "#fffaf1",
        navBg: "#171817",
        navText: "#fffaf1",
        border: "#4a4944",
        softBorder: "#3d3d39"
    }
};
const storageReadFailureNotice = "Your browser blocked saved data. Changes will only last for this visit.";
const storageWriteFailureNotice = "Your browser could not save changes. They will only last for this visit.";

function getDefaultDesignColor(colorName, settings) {
    if (colorName === "accent") {
        return designAccentColors[settings.accent] || designAccentColors.coral;
    }
    return designThemeColors[settings.theme][colorName];
}

function isValidDesignColor(value) {
    return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}

function getAccentForeground(hexColor) {
    const channels = [1, 3, 5].map(function (offset) {
        const channel = parseInt(hexColor.slice(offset, offset + 2), 16) / 255;
        return channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
    });
    const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    return luminance > 0.179 ? "#24231f" : "#fffaf1";
}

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

// Quiz answers are checked by the server; the browser receives questions only.
const realNumbersChapterId = "chapter-1-real-numbers";
const realNumbersQuiz = {
    title: "Chapter 1: Real Numbers — 100 MCQs",
    questions: [
        { prompt: "Which of the following best describes natural numbers as defined in Chapter 1?", options: ["All integers including negatives", "Positive whole numbers 1, 2, 3, ...", "All fractions", "All real numbers"] },
        { prompt: "Which of the following is an integer?", options: ["2/3", "√2", "-7", "0.25"] },
        { prompt: "A number expressible in the form p/q, where p and q are integers and q ≠ 0, is called:", options: ["Irrational", "Rational", "Natural", "Prime"] },
        { prompt: "Which number is irrational?", options: ["3/5", "-4", "0.125", "√3"] },
        { prompt: "Which of these is a rational number?", options: ["√5", "π", "7/11", "√7"] },
        { prompt: "Which statement about irrational numbers is correct?", options: ["They can always be written as p/q", "Their decimal expansions terminate", "They cannot be expressed as a ratio of two integers", "They are all negative"] },
        { prompt: "Which of the following is a real number?", options: ["Only rational numbers", "Only irrational numbers", "Both rational and irrational numbers", "Neither rational nor irrational numbers"] },
        { prompt: "Which number is non-negative?", options: ["-3", "-1/2", "0", "-√2"] },
        { prompt: "A real number greater than zero is called:", options: ["Negative", "Positive", "Non-positive", "Irrational"] },
        { prompt: "Which of the following is a negative number?", options: ["0", "2/3", "√4", "-0.415"] },
        { prompt: "Which of the following is a finite decimal fraction?", options: ["1/3", "0.52", "√2", "1.4142135..."] },
        { prompt: "A decimal fraction with infinitely many digits in which a digit or group repeats is:", options: ["Finite decimal", "Non-repeating infinite decimal", "Repeated decimal", "Integer"] },
        { prompt: "Which is an example of an infinite decimal without repetition?", options: ["0.5", "0.333...", "1.4142135...", "2.75"] },
        { prompt: "Every finite decimal fraction is:", options: ["Irrational", "Rational", "A natural number", "A prime number"] },
        { prompt: "Every infinite repeated decimal fraction is:", options: ["Rational", "Irrational", "Negative", "An integer"] },
        { prompt: "Which decimal is a pure repeated decimal fraction?", options: ["1.2333...", "0.666...", "2.14555...", "3.1242424..."] },
        { prompt: "A repeated decimal with a non-repeating part before the repeating digits is called:", options: ["Pure repeated", "Mixed repeated", "Finite", "Irrational"] },
        { prompt: "In the decimal 2.555..., which digit repeats?", options: ["2", "5", "5 and 2", "No digit"] },
        { prompt: "The repeating part of a repeated decimal is the part that:", options: ["Appears only once", "Appears over and over again", "Comes before the decimal point", "Is always zero"] },
        { prompt: "Which fraction has a terminating decimal expansion?", options: ["1/3", "1/6", "3/8", "2/7"] },
        { prompt: "A fraction in lowest terms has a terminating decimal when its denominator has only which prime factors?", options: ["2 and/or 5", "3 and/or 7", "2 and 3", "5 and 7"] },
        { prompt: "What is 0.333... as a common fraction?", options: ["1/2", "1/3", "2/3", "3/10"] },
        { prompt: "What is 0.666... as a common fraction?", options: ["1/3", "2/3", "3/5", "6/10"] },
        { prompt: "What is 0.121212... as a common fraction?", options: ["12/100", "12/99", "12/90", "1/12"] },
        { prompt: "What is 0.272727... as a common fraction?", options: ["27/100", "27/90", "3/11", "27/9"] },
        { prompt: "Which fraction is equivalent to 0.25?", options: ["1/2", "1/3", "1/4", "2/5"] },
        { prompt: "Which of the following is an improper fraction?", options: ["1/3", "2/5", "5/3", "3/4"] },
        { prompt: "If p < q for positive integers p and q, then p/q is a:", options: ["Proper fraction", "Improper fraction", "Mixed number", "Integer"] },
        { prompt: "If p > q for positive integers p and q, then p/q is a:", options: ["Proper fraction", "Improper fraction", "Unit fraction", "Decimal"] },
        { prompt: "Which pair consists of mutually prime numbers?", options: ["6 and 35", "6 and 9", "8 and 12", "10 and 15"] },
        { prompt: "Two integers are mutually prime when their GCD is:", options: ["0", "1", "Their product", "Their sum"] },
        { prompt: "Which of the following is a prime number?", options: ["1", "9", "11", "15"] },
        { prompt: "How many prime numbers are there from 1 to 10?", options: ["3", "4", "5", "6"] },
        { prompt: "Which of the following is a composite number?", options: ["2", "3", "5", "9"] },
        { prompt: "Which statement about 1 is correct?", options: ["1 is prime", "1 is composite", "1 is neither prime nor composite", "1 is irrational"] },
        { prompt: "Which set contains only integers?", options: ["{-3, -1, 0, 2}", "{1/2, 1, 2}", "{√2, 0, 1}", "{0.5, 1.5, 2}"] },
        { prompt: "Which number is both rational and real?", options: ["√2", "5/8", "√7", "π"] },
        { prompt: "Which number is not rational?", options: ["-8", "0", "2.75", "√10"] },
        { prompt: "The square root of a natural number that is not a perfect square is:", options: ["Always an integer", "Always rational", "Irrational", "Always prime"] },
        { prompt: "Which of the following is irrational?", options: ["√9", "√16", "√25", "√6"] },
        { prompt: "What is √16?", options: ["2", "4", "8", "16"] },
        { prompt: "Which number lies between √3 and 4?", options: ["√3 + 1", "5", "1", "√3 - 2"] },
        { prompt: "If a and b are real numbers, which is the commutative law of addition?", options: ["a + b = ab", "a + b = b + a", "(a+b)+c = a+(b+c)", "a(b+c)=ab+ac"] },
        { prompt: "Which is the associative law of multiplication?", options: ["ab = ba", "(ab)c = a(bc)", "a(b+c)=ab+ac", "a+0=a"] },
        { prompt: "Which property is shown by a(b + c) = ab + ac?", options: ["Commutative", "Associative", "Distributive", "Identity"] },
        { prompt: "The additive identity for real numbers is:", options: ["1", "-1", "0", "a"] },
        { prompt: "The multiplicative identity for real numbers is:", options: ["0", "1", "-1", "10"] },
        { prompt: "The additive inverse of a is:", options: ["1/a", "a", "-a", "a²"] },
        { prompt: "For a ≠ 0, the multiplicative inverse of a is:", options: ["-a", "a²", "1/a", "0"] },
        { prompt: "Which equality shows the additive inverse property?", options: ["a + 0 = a", "a + (-a) = 0", "a × 1 = a", "a × 0 = 0"] },
        { prompt: "If a < b, adding the same real number c to both sides gives:", options: ["a+c > b+c", "a+c = b+c", "a+c < b+c", "No relation"] },
        { prompt: "If a < b and c > 0, then:", options: ["ac < bc", "ac > bc", "ac = bc", "a/c > b/c"] },
        { prompt: "If a < b and c < 0, then:", options: ["ac < bc", "ac > bc", "ac = bc", "No relation"] },
        { prompt: "Which expression is always a real number if a and b are real?", options: ["a + b", "Only a/b", "Only √a", "None"] },
        { prompt: "Which of the following is a finite decimal?", options: ["0.125", "0.121212...", "1.414213...", "π"] },
        { prompt: "Which statement is true about √2?", options: ["It is rational", "It is irrational", "It is an integer", "It is a natural number"] },
        { prompt: "The decimal expansion of a rational number is:", options: ["Always finite", "Always non-repeating", "Finite or infinite repeating", "Always infinite non-repeating"] },
        { prompt: "The decimal expansion of an irrational number is:", options: ["Finite", "Infinite and non-repeating", "Infinite and repeating", "Always zero"] },
        { prompt: "Which of these is a positive real number?", options: ["-√3", "-2", "0", "0.415"] },
        { prompt: "Which of these is a non-negative real number?", options: ["-0.1", "-5", "0.62", "-√7"] },
        { prompt: "Which number is the smallest?", options: ["-1", "0", "1/2", "√2"] },
        { prompt: "Which number is the greatest?", options: ["-2", "0", "1", "3/2"] },
        { prompt: "Which is the correct order from smallest to largest?", options: ["-2, -1, 0, 1", "1, 0, -1, -2", "0, -1, 1, -2", "-1, -2, 0, 1"] },
        { prompt: "What is the approximate value of √2 to three decimal places?", options: ["1.414", "1.415", "1.412", "1.400"] },
        { prompt: "What is the approximate value of √13 to three decimal places?", options: ["3.605", "3.606", "3.607", "3.600"] },
        { prompt: "When rounding 4.4623845 to two decimal places, the approximate value is:", options: ["4.46", "4.47", "4.462", "4.5"] },
        { prompt: "When rounding 4.4623845 to three decimal places, the approximate value is:", options: ["4.46", "4.462", "4.463", "4.4624"] },
        { prompt: "When rounding 4.4623845 to four decimal places, the approximate value is:", options: ["4.4623", "4.4624", "4.462", "4.4630"] },
        { prompt: "To round a number to a given decimal place, inspect:", options: ["The first digit", "The digit immediately to the right of the last retained digit", "The digit before the decimal point", "The last digit of the whole number"] },
        { prompt: "If the next digit after the required decimal place is 5 or more, the last retained digit is:", options: ["Reduced by 1", "Kept unchanged", "Increased by 1", "Removed"] },
        { prompt: "If the next digit after the required decimal place is less than 5, the last retained digit is:", options: ["Kept intact", "Increased by 1", "Doubled", "Changed to zero"] },
        { prompt: "The value of 5.4325893 up to four decimal places is:", options: ["5.4325", "5.4326", "5.43258", "5.4330"] },
        { prompt: "The approximate value of 5.4325893 up to four decimal places is:", options: ["5.4325", "5.4326", "5.43258", "5.4320"] },
        { prompt: "Which statement distinguishes value from approximate value?", options: ["They are always different", "Value keeps digits exactly; approximation uses rounding", "Approximation has more digits", "Value is always an integer"] },
        { prompt: "Which of these is an infinite decimal fraction?", options: ["0.52", "7.832", "1.4142135...", "2.0"] },
        { prompt: "Which of these is a rational number written as a decimal?", options: ["0.333...", "√3", "π", "√11"] },
        { prompt: "Which of the following fractions equals 0.5?", options: ["1/4", "1/2", "2/3", "3/4"] },
        { prompt: "What is 3/8 as a decimal?", options: ["0.375", "0.38", "0.35", "0.625"] },
        { prompt: "What is 1/6 as a decimal?", options: ["0.16", "0.1666...", "0.6", "0.116"] },
        { prompt: "In a repeated decimal fraction, the overdot is used to indicate:", options: ["The decimal point", "The repeating digit(s)", "The integer part", "The denominator"] },
        { prompt: "If one digit repeats in a decimal, the dot is placed:", options: ["Under the digit", "Above that digit", "Before the decimal point", "At the end"] },
        { prompt: "If a group of digits repeats, the dots are placed:", options: ["Above the first and last repeating digits", "Above every non-repeating digit", "Below the decimal point", "Only over the integer part"] },
        { prompt: "To convert a pure one-digit repeating decimal 0.777... into a fraction, the denominator is:", options: ["2", "9", "10", "99"] },
        { prompt: "To convert 0.242424... into a fraction, a suitable denominator before simplification is:", options: ["9", "90", "99", "100"] },
        { prompt: "For a repeating decimal with two repeating digits and no non-repeating digits, the denominator before simplification is:", options: ["9", "90", "99", "999"] },
        { prompt: "When converting a mixed repeated decimal to a common fraction, the denominator uses:", options: ["Only 2s", "Only 5s", "9s for repeating digits followed by 0s for non-repeating digits", "Only 10s"] },
        { prompt: "In converting a repeated decimal to a fraction, the numerator is obtained by:", options: ["Adding all digits", "Subtracting the integer formed without the repeating part from the integer formed after removing the decimal point and repeating point", "Multiplying by 10 only", "Taking the denominator"] },
        { prompt: "Two or more repeated decimals are similar when:", options: ["Their integer parts are equal", "Their repeating and non-repeating parts have the same number of digits", "Their values are different", "They have no repeating digits"] },
        { prompt: "To make dissimilar repeated decimals similar, the number of non-repeating digits is made equal to:", options: ["The smallest number present", "The largest number of non-repeating digits among them", "Zero", "The number of decimal places in an integer"] },
        { prompt: "When making repeating parts have equal length, use the:", options: ["HCF of the repeating lengths", "LCM of the repeating lengths", "Sum of the repeating lengths", "Product of the integer parts"] },
        { prompt: "Before adding or subtracting repeated decimals, they should first be converted into:", options: ["Integers", "Similar repeated decimals", "Irrational numbers", "Prime numbers"] },
        { prompt: "The sum or difference of repeated decimal fractions is:", options: ["Always irrational", "Also a repeated decimal fraction", "Always an integer", "Never rational"] },
        { prompt: "To multiply or divide repeated decimals conveniently, the chapter recommends first converting them into:", options: ["Common fractions", "Percentages", "Integers only", "Mixed sets"] },
        { prompt: "The product of two consecutive natural numbers is always:", options: ["Odd", "Even", "Prime", "Irrational"] },
        { prompt: "The product of three consecutive natural numbers is always divisible by:", options: ["2 only", "3 only", "6", "11"] },
        { prompt: "If a, b, c, d are four consecutive natural numbers, their product plus 1 is:", options: ["Always odd", "A perfect square", "Always prime", "Always irrational"] },
        { prompt: "For four consecutive integers x, x+1, x+2, x+3, adding 1 to their product gives:", options: ["(x² + 3x + 1)²", "(x+1)²", "x■ + 1", "x² + 1"] },
        { prompt: "Which of the following is a perfect square?", options: ["50", "64", "70", "90"] },
        { prompt: "Which of these is not a perfect square?", options: ["1", "16", "36", "45"] },
        { prompt: "If a and b are integers, what should be added to a² + b² to obtain a whole square?", options: ["ab", "2ab", "-ab", "a+b"] }
    ]
};
const quizContent = {
    mathematics: {
        [realNumbersChapterId]: [realNumbersQuiz]
    },
    "business-mathematics": {
        [realNumbersChapterId]: [realNumbersQuiz]
    },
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
const businessStudiesGroupSubjects = [
    { id: "business-finance-banking-insurance", name: "Finance, Banking and Insurance", description: "Explore finance, banking, and insurance." },
    { id: "business-mathematics", name: "Mathematics", description: "Practice business mathematics and problem solving." },
    { id: "business-studies", name: "Business Studies", description: "Learn about business principles and practice." },
    { id: "business-science", name: "Science", description: "Explore scientific ideas through chapter quizzes." },
    { id: "business-accounting", name: "Accounting", description: "Practice accounting concepts and skills." },
    { id: "business-agriculture-studies", name: "Agriculture Studies", description: "Explore agriculture and related studies." },
    { id: "business-bangla-1", name: "Bangla-1", description: "Practice Bangla language and literature." },
    { id: "business-bangla-2", name: "Bangla-2", description: "Practice Bangla language and literature." },
    { id: "business-english-1", name: "English-1", description: "Practice English language and literature." },
    { id: "business-english-2", name: "English-2", description: "Practice English language and literature." },
    { id: "business-ict", name: "ICT", description: "Explore information and communication technology." },
    { id: "business-islam", name: "Islam", description: "Study Islamic knowledge and values." }
];
const quizSubjects = scienceGroupSubjects.concat(businessStudiesGroupSubjects, [
    { id: "science", name: "Science", description: "Explore scientific ideas through chapter quizzes." },
    { id: "computerStudies", name: "Computer Studies", description: "Build digital knowledge with focused practice." }
]);
const quizGroups = [
    { id: "science", name: "Science", subjects: scienceGroupSubjects },
    { id: "businessStudies", name: "Business Studies", subjects: businessStudiesGroupSubjects }
];
const quizGroupList = document.getElementById("quizGroupList");
const quizGroupPlaceholder = document.getElementById("quizGroupPlaceholder");
const quizGroupSubjectPage = document.getElementById("quizGroupSubjectPage");
const quizGroupSubjectDescription = document.getElementById("quizGroupSubjectDescription");
const quizGroupSubjectList = document.getElementById("quizGroupSubjectList");
const backToGroupsButton = document.getElementById("backToGroupsButton");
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
const learningDashboardPlayerNotice = document.getElementById("learningDashboardPlayerNotice");
const continueLearningTitle = document.getElementById("continueLearningTitle");
const continueLearningDetail = document.getElementById("continueLearningDetail");
const continueLearningProgress = document.getElementById("continueLearningProgress");
const continueLearningProgressBar = document.getElementById("continueLearningProgressBar");
const continueLearningPercent = document.getElementById("continueLearningPercent");
const continueLearningButton = document.getElementById("continueLearningButton");
const studyStreakCount = document.getElementById("studyStreakCount");
const currentStudyStreak = document.getElementById("currentStudyStreak");
const studyStreakWeek = document.getElementById("studyStreakWeek");
const subjectProgressCards = document.getElementById("subjectProgressCards");
const recentActivityList = document.getElementById("recentActivityList");
const recentActivityEmpty = document.getElementById("recentActivityEmpty");
const quizzesPerChapter = 10;
const questionsPerQuiz = 100;
const leaderboardStorageKey = "starsLeaderboard";
const activePlayerStorageKey = "activeLeaderboardPlayer";
const learningDashboardStoragePrefix = "learningDashboard:";
const maxRecentActivities = 20;
const learningDashboardSubjects = [
    { id: "biology", name: "Biology" },
    { id: "chemistry", name: "Chemistry" },
    { id: "mathematics", name: "Maths" }
];
let chaptersBySubject = {};
let selectedGroupId = null;
let selectedSubjectId = null;
let selectedChapterId = null;
let currentQuiz = null;
let currentQuizKey = null;
let currentQuizSubmitted = false;
let currentQuizSubmitting = false;
let completedQuizKeys = new Set();
let leaderboardPlayers = [];
let activeLeaderboardPlayerId = null;
let learningDashboardData = {
    lastStudy: null,
    studyDates: [],
    recentActivities: []
};
let learningDashboardStorageBlocked = false;

quizSubjects.forEach(function (subject) {
    chaptersBySubject[subject.id] = [];
});
quizSubjectCount.textContent = String(quizSubjects.length);

function getChaptersForSubject(subjectId) {
    return chaptersBySubject[subjectId] || [];
}

function createQuizKey(subjectId, chapterId, quizNumber) {
    return subjectId + "\u001f" + chapterId + "\u001f" + quizNumber;
}

function parseQuizKey(quizKey) {
    if (typeof quizKey !== "string") {
        return null;
    }

    let parts;
    if (quizKey.includes("\u001f")) {
        parts = quizKey.split("\u001f");
    } else {
        const match = quizKey.match(/^([^:]+):(.*):([1-9][0-9]*)$/);
        if (!match) {
            return null;
        }
        parts = [match[1], match[2], match[3]];
    }

    if (parts.length !== 3) {
        return null;
    }

    const quizNumber = Number(parts[2]);
    const subject = quizSubjects.find(function (item) { return item.id === parts[0]; });
    if (!subject || !Number.isInteger(quizNumber) || quizNumber < 1 || quizNumber > quizzesPerChapter) {
        return null;
    }
    if (!getChaptersForSubject(subject.id).some(function (chapter) { return chapter.id === parts[1]; })) {
        return null;
    }

    return {
        subjectId: subject.id,
        chapterId: parts[1],
        quizNumber: quizNumber
    };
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
        const parts = key.split("\u001f");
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
    leaderboardList.replaceChildren();
    const activePlayer = getActiveLeaderboardPlayer();
    if (activePlayer) {
        leaderboardPlayerName.value = activePlayer.name;
        if (currentQuiz && !currentQuizSubmitted && quizDialog.open) {
            submitQuizButton.disabled = false;
        }
    }

    const sortedPlayers = leaderboardPlayers.slice().sort(function (first, second) {
        return getPlayerTotalStars(second) - getPlayerTotalStars(first) ||
            first.name.localeCompare(second.name);
    });

    sortedPlayers.forEach(function (player, index) {
        const row = document.createElement("tr");
        row.classList.toggle("is-current-player", activePlayer && player.id === activePlayer.id);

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

async function requestApi(url, options) {
    const response = await fetch(url, Object.assign({
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" }
    }, options || {}));
    let payload;
    try {
        payload = await response.json();
    } catch (error) {
        throw new Error("The server returned an invalid response.");
    }
    if (!response.ok) {
        throw new Error(payload.error && payload.error.message
            ? payload.error.message
            : "The request could not be completed.");
    }
    return payload;
}

function getLearningDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
}

function isValidLearningDateKey(dateKey) {
    if (typeof dateKey !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
        return false;
    }

    const parts = dateKey.split("-").map(Number);
    return getLearningDateKey(new Date(parts[0], parts[1] - 1, parts[2])) === dateKey;
}

function offsetLearningDateKey(dateKey, offset) {
    const parts = dateKey.split("-").map(Number);
    const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    date.setUTCDate(date.getUTCDate() + offset);
    return date.getUTCFullYear() + "-" +
        String(date.getUTCMonth() + 1).padStart(2, "0") + "-" +
        String(date.getUTCDate()).padStart(2, "0");
}

function createEmptyLearningDashboardData() {
    return {
        lastStudy: null,
        studyDates: [],
        recentActivities: []
    };
}

function getLearningDashboardStorageKey() {
    return activeLeaderboardPlayerId
        ? learningDashboardStoragePrefix + encodeURIComponent(activeLeaderboardPlayerId)
        : null;
}

function isValidLastStudy(lastStudy) {
    if (!lastStudy || typeof lastStudy !== "object") {
        return false;
    }

    const group = quizGroups.find(function (item) { return item.id === lastStudy.groupId; });
    const subject = group && group.subjects.find(function (item) { return item.id === lastStudy.subjectId; });
    return Boolean(subject) && (
        lastStudy.chapterId === null ||
        (typeof lastStudy.chapterId === "string" &&
            getChaptersForSubject(lastStudy.subjectId).some(function (chapter) {
                return chapter.id === lastStudy.chapterId;
            }))
    );
}

function loadLearningDashboardData() {
    learningDashboardStorageBlocked = false;
    const storageKey = getLearningDashboardStorageKey();
    if (!storageKey) {
        learningDashboardData = createEmptyLearningDashboardData();
        return;
    }

    const savedData = readStoredValue(storageKey);
    if (!savedData) {
        learningDashboardData = createEmptyLearningDashboardData();
        return;
    }

    let parsedData;
    try {
        parsedData = JSON.parse(savedData);
    } catch (error) {
        console.error("Saved learning dashboard data is invalid JSON.", error);
        showStorageStatus("Saved learning progress could not be read. The original data was kept.");
        learningDashboardStorageBlocked = true;
        learningDashboardData = createEmptyLearningDashboardData();
        return;
    }

    if (!parsedData || typeof parsedData !== "object" || Array.isArray(parsedData)) {
        console.error("Saved learning dashboard data has an invalid format.", new TypeError("Expected a learning dashboard record."));
        showStorageStatus("Saved learning progress has an invalid format. The original data was kept.");
        learningDashboardStorageBlocked = true;
        learningDashboardData = createEmptyLearningDashboardData();
        return;
    }

    let skippedInvalidData = false;
    let lastStudy = null;
    if (parsedData.lastStudy !== null && parsedData.lastStudy !== undefined) {
        if (isValidLastStudy(parsedData.lastStudy)) {
            lastStudy = {
                groupId: parsedData.lastStudy.groupId,
                subjectId: parsedData.lastStudy.subjectId,
                chapterId: parsedData.lastStudy.chapterId
            };
        } else {
            skippedInvalidData = true;
        }
    }

    const studyDates = [];
    if (Array.isArray(parsedData.studyDates)) {
        parsedData.studyDates.forEach(function (dateKey) {
            if (isValidLearningDateKey(dateKey)) {
                if (!studyDates.includes(dateKey)) {
                    studyDates.push(dateKey);
                }
            } else {
                skippedInvalidData = true;
            }
        });
    } else {
        skippedInvalidData = true;
    }

    const recentActivities = [];
    if (Array.isArray(parsedData.recentActivities)) {
        parsedData.recentActivities.forEach(function (activity) {
            if (
                !activity ||
                typeof activity !== "object" ||
                typeof activity.subjectName !== "string" ||
                typeof activity.chapterName !== "string" ||
                typeof activity.description !== "string" ||
                !isValidLearningDateKey(activity.dateKey) ||
                typeof activity.timestamp !== "string" ||
                Number.isNaN(Date.parse(activity.timestamp))
            ) {
                skippedInvalidData = true;
                return;
            }
            recentActivities.push({
                subjectName: activity.subjectName,
                chapterName: activity.chapterName,
                description: activity.description,
                dateKey: activity.dateKey,
                timestamp: activity.timestamp
            });
        });
    } else {
        skippedInvalidData = true;
    }

    learningDashboardData = {
        lastStudy: lastStudy,
        studyDates: studyDates.sort(),
        recentActivities: recentActivities.slice(0, maxRecentActivities)
    };

    if (skippedInvalidData) {
        console.error("Some saved learning dashboard data had invalid entries.", new TypeError("The dashboard record contains invalid learning activity."));
        showStorageStatus("Some saved learning progress was invalid and skipped. The original data was kept.");
        learningDashboardStorageBlocked = true;
    }
}

function saveLearningDashboardData() {
    const storageKey = getLearningDashboardStorageKey();
    if (!storageKey || learningDashboardStorageBlocked) {
        return false;
    }
    return writeStoredValue(storageKey, JSON.stringify(learningDashboardData));
}

function recordLearningActivity(groupId, subjectId, chapterId, description) {
    if (!getActiveLeaderboardPlayer()) {
        return;
    }

    const group = quizGroups.find(function (item) { return item.id === groupId; });
    const subject = group && group.subjects.find(function (item) { return item.id === subjectId; });
    const chapter = chapterId
        ? getChaptersForSubject(subjectId).find(function (item) { return item.id === chapterId; })
        : null;
    if (!subject || (chapterId && !chapter)) {
        console.error("Could not save learning activity for an unknown subject or chapter.");
        return;
    }

    learningDashboardData.lastStudy = {
        groupId: group.id,
        subjectId: subject.id,
        chapterId: chapter ? chapter.id : null
    };

    if (description) {
        const now = new Date();
        const dateKey = getLearningDateKey(now);
        if (!learningDashboardData.studyDates.includes(dateKey)) {
            learningDashboardData.studyDates.push(dateKey);
            learningDashboardData.studyDates.sort();
            learningDashboardData.studyDates = learningDashboardData.studyDates.slice(-400);
        }

        const activity = {
            subjectName: subject.name,
            chapterName: chapter ? chapter.name : subject.name,
            description: description,
            dateKey: dateKey,
            timestamp: now.toISOString()
        };
        const existingActivityIndex = learningDashboardData.recentActivities.findIndex(function (item) {
            return item.dateKey === dateKey &&
                item.subjectName === activity.subjectName &&
                item.chapterName === activity.chapterName &&
                item.description === activity.description;
        });
        if (existingActivityIndex !== -1) {
            learningDashboardData.recentActivities.splice(existingActivityIndex, 1);
        }
        learningDashboardData.recentActivities.unshift(activity);
        learningDashboardData.recentActivities = learningDashboardData.recentActivities.slice(0, maxRecentActivities);
    }

    saveLearningDashboardData();
    renderLearningDashboard();
}

function getConfiguredQuizNumbers(subjectId, chapterId) {
    const chapterQuizzes = quizContent[subjectId] && quizContent[subjectId][chapterId];
    if (!Array.isArray(chapterQuizzes)) {
        return [];
    }

    return chapterQuizzes.reduce(function (quizNumbers, quiz, index) {
        if (quiz && index < quizzesPerChapter) {
            quizNumbers.push(index + 1);
        }
        return quizNumbers;
    }, []);
}

function getChapterProgressPercent(subjectId, chapterId) {
    const quizNumbers = getConfiguredQuizNumbers(subjectId, chapterId);
    if (quizNumbers.length === 0) {
        return 0;
    }

    const completedCount = quizNumbers.filter(function (quizNumber) {
        return completedQuizKeys.has(createQuizKey(subjectId, chapterId, quizNumber));
    }).length;
    return Math.round(completedCount * 100 / quizNumbers.length);
}

function isChapterCompleted(subjectId, chapterId) {
    const quizNumbers = getConfiguredQuizNumbers(subjectId, chapterId);
    return quizNumbers.length > 0 && quizNumbers.every(function (quizNumber) {
        return completedQuizKeys.has(createQuizKey(subjectId, chapterId, quizNumber));
    });
}

function getSubjectProgressPercent(subjectId) {
    const chapters = getChaptersForSubject(subjectId);
    if (chapters.length === 0) {
        return 0;
    }

    const completedChapters = chapters.filter(function (chapter) {
        return isChapterCompleted(subjectId, chapter.id);
    }).length;
    return Math.round(completedChapters * 100 / chapters.length);
}

function getCurrentStudyStreak(studyDates, today) {
    const activeDates = new Set(studyDates);
    const todayKey = getLearningDateKey(today);
    let referenceDateKey = activeDates.has(todayKey) ? todayKey : offsetLearningDateKey(todayKey, -1);
    if (!activeDates.has(referenceDateKey)) {
        return 0;
    }

    let streak = 0;
    while (activeDates.has(referenceDateKey)) {
        streak += 1;
        referenceDateKey = offsetLearningDateKey(referenceDateKey, -1);
    }
    return streak;
}

function renderContinueLearning() {
    const lastStudy = learningDashboardData.lastStudy;
    const group = lastStudy && quizGroups.find(function (item) { return item.id === lastStudy.groupId; });
    const subject = group && group.subjects.find(function (item) { return item.id === lastStudy.subjectId; });
    const chapter = subject && lastStudy.chapterId
        ? getChaptersForSubject(subject.id).find(function (item) { return item.id === lastStudy.chapterId; })
        : null;

    if (!subject) {
        continueLearningTitle.textContent = "Choose a subject and chapter in the Quiz Library to get started.";
        continueLearningDetail.textContent = "";
        continueLearningButton.textContent = "Explore the Quiz Library";
        continueLearningButton.disabled = false;
        continueLearningProgressBar.style.width = "0%";
        continueLearningProgress.setAttribute("aria-valuenow", "0");
        continueLearningPercent.textContent = "0% progress";
        return;
    }

    const percent = chapter ? getChapterProgressPercent(subject.id, chapter.id) : 0;
    continueLearningTitle.textContent = chapter
        ? subject.name + " — " + chapter.name
        : subject.name;
    continueLearningDetail.textContent = chapter
        ? (getConfiguredQuizNumbers(subject.id, chapter.id).length > 0
            ? percent + "% of this chapter's available quizzes completed."
            : "No quiz content is available for this chapter yet.")
        : "Choose a chapter in the Quiz Library to start learning.";
    continueLearningButton.textContent = "Continue Learning";
    continueLearningButton.disabled = false;
    continueLearningProgressBar.style.width = percent + "%";
    continueLearningProgress.setAttribute("aria-valuenow", String(percent));
    continueLearningPercent.textContent = percent + "% progress";
}

function renderStudyStreak() {
    const today = new Date();
    const streak = getCurrentStudyStreak(learningDashboardData.studyDates, today);
    studyStreakCount.textContent = String(streak);
    currentStudyStreak.textContent = streak + " day streak";
    studyStreakWeek.replaceChildren();

    const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7));
    const studyDateSet = new Set(learningDashboardData.studyDates);
    for (let dayOffset = 0; dayOffset < 7; dayOffset += 1) {
        const date = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + dayOffset);
        const dateKey = getLearningDateKey(date);
        const isComplete = studyDateSet.has(dateKey);
        const day = document.createElement("div");
        day.className = "study-streak-day";
        day.setAttribute("role", "listitem");

        const indicator = document.createElement("span");
        indicator.className = "study-streak-dot";
        indicator.classList.toggle("is-complete", isComplete);
        indicator.setAttribute("aria-hidden", "true");
        const label = document.createElement("span");
        label.className = "study-streak-day-label";
        label.textContent = new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(date);
        day.setAttribute("aria-label", date.toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric"
        }) + (isComplete ? ", studied" : ", no study recorded"));
        day.appendChild(indicator);
        day.appendChild(label);
        studyStreakWeek.appendChild(day);
    }
}

function renderSubjectProgress() {
    subjectProgressCards.replaceChildren();
    learningDashboardSubjects.forEach(function (subject) {
        const percent = getSubjectProgressPercent(subject.id);
        const card = document.createElement("article");
        card.className = "subject-progress-item subject-progress-" + subject.id;

        const ring = document.createElement("div");
        ring.className = "subject-progress-ring";
        ring.setAttribute("role", "progressbar");
        ring.setAttribute("aria-label", subject.name + " completed chapter progress");
        ring.setAttribute("aria-valuemin", "0");
        ring.setAttribute("aria-valuemax", "100");
        ring.setAttribute("aria-valuenow", String(percent));
        ring.style.setProperty("--progress", percent + "%");
        const value = document.createElement("span");
        value.textContent = percent + "%";
        ring.appendChild(value);

        const name = document.createElement("h4");
        name.textContent = subject.name;
        card.appendChild(ring);
        card.appendChild(name);
        subjectProgressCards.appendChild(card);
    });
}

function renderRecentActivity() {
    recentActivityList.replaceChildren();
    recentActivityEmpty.hidden = learningDashboardData.recentActivities.length > 0;

    learningDashboardData.recentActivities.forEach(function (activity) {
        const item = document.createElement("li");
        item.className = "recent-activity-item";
        const details = document.createElement("div");
        details.className = "recent-activity-details";
        const subject = document.createElement("strong");
        subject.textContent = activity.subjectName;
        const separator = document.createElement("span");
        separator.className = "recent-activity-separator";
        separator.setAttribute("aria-hidden", "true");
        separator.textContent = "—";
        const description = document.createElement("span");
        description.textContent = activity.description;
        details.appendChild(subject);
        details.appendChild(separator);
        details.appendChild(description);

        const time = document.createElement("time");
        time.dateTime = activity.timestamp;
        time.textContent = new Intl.DateTimeFormat(undefined, {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit"
        }).format(new Date(activity.timestamp));
        item.appendChild(details);
        item.appendChild(time);
        recentActivityList.appendChild(item);
    });
}

function renderLearningDashboard() {
    const activePlayer = getActiveLeaderboardPlayer();
    learningDashboardPlayerNotice.hidden = Boolean(activePlayer);
    learningDashboardPlayerNotice.textContent = "Join or switch player in the Stars Leaderboard to save your learning progress and study streak.";
    renderContinueLearning();
    renderStudyStreak();
    renderSubjectProgress();
    renderRecentActivity();
}

continueLearningButton.addEventListener("click", function () {
    const lastStudy = learningDashboardData.lastStudy;
    if (lastStudy) {
        const group = quizGroups.find(function (item) { return item.id === lastStudy.groupId; });
        const subject = group && group.subjects.find(function (item) { return item.id === lastStudy.subjectId; });
        if (!subject) {
            console.error("The saved learning location does not match a Quiz Library subject.");
            showStorageStatus("The saved learning location is no longer available.");
            return;
        }
        selectedGroupId = group.id;
        selectedSubjectId = subject.id;
        selectedChapterId = lastStudy.chapterId;
        renderQuizLibrary();
    }

    const scrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    document.getElementById("quizzes").scrollIntoView({ behavior: scrollBehavior, block: "start" });
});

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
                    const parsedKey = parseQuizKey(quizKey);
                    if (parsedKey && Number.isInteger(stars) && stars >= 0 && stars <= 100) {
                        const normalizedKey = createQuizKey(parsedKey.subjectId, parsedKey.chapterId, parsedKey.quizNumber);
                        quizStars[normalizedKey] = Math.max(quizStars[normalizedKey] || 0, stars);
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
    loadLearningDashboardData();
    renderLeaderboard();
    const activeGroup = quizGroups.find(function (group) { return group.id === selectedGroupId; });
    const activeSubject = activeGroup && activeGroup.subjects.find(function (subject) { return subject.id === selectedSubjectId; });
    if (activeGroup && activeSubject) {
        recordLearningActivity(activeGroup.id, activeSubject.id, selectedChapterId, "");
    }
    renderLearningDashboard();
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

    const isServerGraded = isServerGradedQuiz(subjectId, chapterId, quizNumber);
    const isValidQuiz = typeof quiz.title === "string" &&
        Array.isArray(quiz.questions) &&
        (isServerGraded ? quiz.questions.length === questionsPerQuiz : quiz.questions.length > 0) &&
        quiz.questions.every(function (question) {
            return question &&
                typeof question.prompt === "string" &&
                question.prompt.trim() !== "" &&
                Array.isArray(question.options) &&
                (isServerGraded ? question.options.length === 4 : question.options.length >= 2) &&
                question.options.every(function (option) {
                    return typeof option === "string" && option.trim() !== "";
                }) &&
                (isServerGraded
                    ? !Object.prototype.hasOwnProperty.call(question, "answer")
                    :
                    (Number.isInteger(question.answer) &&
                        question.answer >= 0 &&
                        question.answer < question.options.length));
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
        recordLearningActivity(selectedGroupId, subject.id, selectedChapterId, "");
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
            recordLearningActivity(selectedGroup.id, subject.id, chapter.id, "Started " + chapter.name);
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

backToGroupsButton.addEventListener("click", function () {
    selectedGroupId = null;
    selectedSubjectId = null;
    selectedChapterId = null;
    renderQuizLibrary();
});

function renderQuizSlots(chapter) {
    quizListPanel.replaceChildren();
    if (!chapter) {
        const emptyState = document.createElement("div");
        emptyState.className = "quiz-empty-state";
        const heading = document.createElement("h4");
        heading.textContent = "Select or add a chapter";
        const description = document.createElement("p");
        description.textContent = "Each chapter has 10 quizzes, with 100 questions each. Quiz content can be added when it is ready.";
        emptyState.appendChild(heading);
        emptyState.appendChild(description);
        quizListPanel.appendChild(emptyState);
        return;
    }

    const heading = document.createElement("h4");
    heading.textContent = chapter.name;
    const description = document.createElement("p");
    description.className = "quiz-muted";
    description.textContent = chapter.id === realNumbersChapterId
        ? "1 quiz • 100 multiple-choice questions"
        : "10 quizzes in this chapter • 100 questions each";
    const list = document.createElement("div");
    list.className = "quiz-slot-list";

    for (let quizNumber = 1; quizNumber <= quizzesPerChapter; quizNumber += 1) {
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
        status.textContent = questionsPerQuiz + " questions • " +
            (quiz ? (isCompleted ? "Completed" : "Ready to attempt") : "Content coming soon");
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

    const note = document.createElement("p");
    note.className = "quiz-list-note";
    note.textContent = chapter.id === realNumbersChapterId
        ? "Quiz 1 contains the complete set of 100 questions."
        : "Quizzes 1-" + quizzesPerChapter + " of " + quizzesPerChapter +
            " • " + (quizzesPerChapter * questionsPerQuiz).toLocaleString() + " total questions";

    quizListPanel.appendChild(heading);
    quizListPanel.appendChild(description);
    quizListPanel.appendChild(list);
    quizListPanel.appendChild(note);
}

function openQuiz(subjectId, chapter, quizNumber, quiz) {
    currentQuiz = quiz;
    currentQuizKey = createQuizKey(subjectId, chapter.id, quizNumber);
    currentQuizSubmitted = false;
    currentQuizSubmitting = false;
    submitQuizButton.textContent = "Submit Quiz";
    quizDialogContext.textContent = chapter.name + " · Quiz " + quizNumber;
    quizDialogTitle.textContent = quiz.title;
    quizQuestionList.replaceChildren();
    const activePlayer = getActiveLeaderboardPlayer();
    submitQuizButton.disabled = !activePlayer;
    quizResult.textContent = activePlayer
        ? ""
        : "Add your name in the Stars Leaderboard before submitting this quiz.";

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
            const text = document.createElement("span");
            text.textContent = String.fromCharCode(65 + optionIndex) + ") " + option;
            label.appendChild(input);
            label.appendChild(text);
            fieldset.appendChild(label);
        });

        quizQuestionList.appendChild(fieldset);
    });

    quizDialog.showModal();
    const group = quizGroups.find(function (item) {
        return item.subjects.some(function (subject) { return subject.id === subjectId; });
    });
    if (group) {
        recordLearningActivity(group.id, subjectId, chapter.id, "Started " + quiz.title);
    }
}

function isServerGradedQuiz(subjectId, chapterId, quizNumber) {
    return (subjectId === "mathematics" || subjectId === "business-mathematics") &&
        chapterId === realNumbersChapterId &&
        quizNumber === 1;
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
    recordLearningActivity(selectedGroupId, selectedSubjectId, chapterId, "Started " + chapterName);
});

quizAttemptForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!currentQuiz || currentQuizSubmitted || currentQuizSubmitting || !quizAttemptForm.reportValidity()) {
        return;
    }

    const player = getActiveLeaderboardPlayer();
    if (!player) {
        quizResult.textContent = "Add your name in the Stars Leaderboard before submitting this quiz.";
        submitQuizButton.disabled = true;
        leaderboardPlayerName.focus();
        return;
    }

    const parsedQuizKey = parseQuizKey(currentQuizKey);
    if (parsedQuizKey && isServerGradedQuiz(
        parsedQuizKey.subjectId,
        parsedQuizKey.chapterId,
        parsedQuizKey.quizNumber
    )) {
        const group = quizGroups.find(function (item) {
            return item.subjects.some(function (subject) { return subject.id === parsedQuizKey.subjectId; });
        });
        if (!group || !["science", "businessStudies"].includes(group.id)) {
            quizResult.textContent = "This Mathematics group could not be identified. No result was submitted.";
            return;
        }

        const answers = currentQuiz.questions.map(function (_, questionIndex) {
            const selectedAnswer = quizAttemptForm.querySelector(
                'input[name="question-' + questionIndex + '"]:checked'
            );
            return selectedAnswer ? Number(selectedAnswer.value) : null;
        });
        currentQuizSubmitting = true;
        submitQuizButton.disabled = true;
        quizResult.textContent = "Checking your answers…";
        try {
            const response = await requestApi("/api/quiz-check/chapter-1-real-numbers", {
                method: "POST",
                body: JSON.stringify({ groupId: group.id, answers: answers })
            });
            const attempt = response.attempt;
            const answerKey = response.answerKey;
            if (!attempt || !Array.isArray(answerKey) || answerKey.length !== currentQuiz.questions.length) {
                throw new Error("The quiz checker returned an incomplete result.");
            }

            currentQuiz.questions.forEach(function (question, questionIndex) {
                const fieldset = quizQuestionList.children[questionIndex];
                const selectedAnswer = answers[questionIndex];
                const correctAnswer = answerKey[questionIndex];
                const correctLabel = fieldset.querySelector('input[value="' + correctAnswer + '"]').closest(".quiz-answer");
                correctLabel.classList.add("is-correct");
                if (selectedAnswer !== null && selectedAnswer !== correctAnswer) {
                    const selectedLabel = fieldset.querySelector(
                        'input[value="' + selectedAnswer + '"]'
                    ).closest(".quiz-answer");
                    selectedLabel.classList.add("is-incorrect");
                    const reviewNote = document.createElement("p");
                    reviewNote.className = "quiz-review-note";
                    reviewNote.textContent = "Correct answer: " +
                        String.fromCharCode(65 + correctAnswer) + ") " + question.options[correctAnswer];
                    fieldset.appendChild(reviewNote);
                } else if (selectedAnswer === null) {
                    fieldset.classList.add("is-unanswered");
                    const unansweredNote = document.createElement("p");
                    unansweredNote.className = "quiz-review-note";
                    unansweredNote.textContent = "Unanswered";
                    fieldset.appendChild(unansweredNote);
                }
                fieldset.querySelectorAll('input[type="radio"]').forEach(function (input) {
                    input.disabled = true;
                });
            });

            const percentage = Number(attempt.percentage);
            const starsForAttempt = attempt.score;
            const previousBest = player.quizStars[currentQuizKey] || 0;
            const updatedBest = Math.max(previousBest, starsForAttempt);
            player.quizStars[currentQuizKey] = updatedBest;
            const newStars = updatedBest - previousBest;
            const starsMessage = " " + (newStars > 0
                ? newStars + " new stars added to your total."
                : "Your best score for this quiz is unchanged.") +
                " Total stars: " + getPlayerTotalStars(player) + ".";

            quizResult.textContent = "Total questions: " + attempt.totalQuestions +
                ". Correct answers: " + attempt.correctAnswers +
                ". Incorrect answers: " + attempt.incorrectAnswers +
                ". Unanswered questions: " + attempt.unansweredQuestions +
                ". Final score: " + attempt.score + " out of " + attempt.totalQuestions +
                ". Overall percentage: " + percentage.toFixed(2).replace(/\.00$/, "") + "%." +
                " You earned " + starsForAttempt + " stars." + starsMessage;
            currentQuizSubmitted = true;
            currentQuizSubmitting = false;
            submitQuizButton.disabled = true;
            completedQuizKeys.add(currentQuizKey);
            saveCompletedQuizzes();
            saveLeaderboardPlayers();
            renderLeaderboard();
            updateCompletedQuizCount();
            const activityChapter = getChaptersForSubject(parsedQuizKey.subjectId).find(function (chapter) {
                return chapter.id === parsedQuizKey.chapterId;
            });
            if (activityChapter) {
                recordLearningActivity(group.id, parsedQuizKey.subjectId, activityChapter.id, "Completed " + currentQuiz.title);
            }
            const completedSlot = quizListPanel.querySelector(
                '.quiz-slot[data-quiz-number="' + parsedQuizKey.quizNumber + '"]'
            );
            if (completedSlot) {
                completedSlot.querySelector(".quiz-muted").textContent = "Completed";
                completedSlot.querySelector("button").textContent = "Try again";
            }
        } catch (error) {
            currentQuizSubmitting = false;
            quizResult.textContent = "The quiz could not be checked: " + error.message;
            submitQuizButton.disabled = false;
        }
        return;
    }

    let correctAnswers = 0;
    let answeredQuestions = 0;
    currentQuiz.questions.forEach(function (question, questionIndex) {
        const selectedAnswer = quizAttemptForm.querySelector('input[name="question-' + questionIndex + '"]:checked');
        const fieldset = quizQuestionList.children[questionIndex];
        const correctLabel = fieldset.querySelector('input[value="' + question.answer + '"]').closest(".quiz-answer");
        correctLabel.classList.add("is-correct");
        if (selectedAnswer) {
            answeredQuestions += 1;
            const selectedLabel = selectedAnswer.closest(".quiz-answer");
            if (Number(selectedAnswer.value) === question.answer) {
                correctAnswers += 1;
            } else {
                selectedLabel.classList.add("is-incorrect");
                const reviewNote = document.createElement("p");
                reviewNote.className = "quiz-review-note";
                reviewNote.textContent = "Correct answer: " +
                    String.fromCharCode(65 + question.answer) + ") " + question.options[question.answer];
                fieldset.appendChild(reviewNote);
            }
        } else {
            fieldset.classList.add("is-unanswered");
            const unansweredNote = document.createElement("p");
            unansweredNote.className = "quiz-review-note";
            unansweredNote.textContent = "Unanswered";
            fieldset.appendChild(unansweredNote);
        }
        fieldset.querySelectorAll('input[type="radio"]').forEach(function (input) {
            input.disabled = true;
        });
    });

    const incorrectAnswers = answeredQuestions - correctAnswers;
    const unansweredQuestions = currentQuiz.questions.length - answeredQuestions;
    const percentage = correctAnswers / currentQuiz.questions.length * 100;
    const starsForAttempt = Math.round(percentage);
    const previousBest = player.quizStars[currentQuizKey] || 0;
    const updatedBest = Math.max(previousBest, starsForAttempt);
    player.quizStars[currentQuizKey] = updatedBest;
    const newStars = updatedBest - previousBest;
    const starsMessage = " " + (newStars > 0
        ? newStars + " new stars added to your total."
        : "Your best score for this quiz is unchanged.") +
        " Total stars: " + getPlayerTotalStars(player) + ".";

    quizResult.textContent = "Total questions: " + currentQuiz.questions.length +
        ". Correct answers: " + correctAnswers +
        ". Incorrect answers: " + incorrectAnswers +
        ". Unanswered questions: " + unansweredQuestions +
        ". Final score: " + correctAnswers + " out of " + currentQuiz.questions.length +
        ". Overall percentage: " + percentage.toFixed(2).replace(/\.00$/, "") + "%." +
        " You earned " + starsForAttempt + " stars." + starsMessage;
    currentQuizSubmitted = true;
    submitQuizButton.disabled = true;
    completedQuizKeys.add(currentQuizKey);
    saveCompletedQuizzes();
    saveLeaderboardPlayers();
    renderLeaderboard();
    updateCompletedQuizCount();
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
[ "mathematics", "business-mathematics" ].forEach(function (subjectId) {
    const chapters = getChaptersForSubject(subjectId);
    if (!chapters.some(function (chapter) { return chapter.id === realNumbersChapterId; })) {
        chapters.push({ id: realNumbersChapterId, name: "Chapter 1: Real Numbers" });
    }
});
loadCompletedQuizzes();
loadLeaderboard();
loadLearningDashboardData();
renderLeaderboard();
renderLearningDashboard();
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

    const savedColors = savedSettings.colors &&
        typeof savedSettings.colors === "object" &&
        !Array.isArray(savedSettings.colors)
        ? savedSettings.colors
        : {};
    const validatedColors = {};
    Object.keys(designColorCssProperties).forEach(function (colorName) {
        const color = savedColors[colorName];
        if (color !== undefined && color !== null) {
            if (isValidDesignColor(color)) {
                validatedColors[colorName] = color.toLowerCase();
            } else {
                console.error("Saved design color is invalid.", new TypeError("Expected a six-digit hexadecimal color."));
                showStorageStatus("Some saved design colors were invalid and were ignored.");
            }
        }

        const cssProperty = designColorCssProperties[colorName];
        if (validatedColors[colorName]) {
            document.body.style.setProperty(cssProperty, validatedColors[colorName]);
        } else {
            document.body.style.removeProperty(cssProperty);
        }
    });
    validatedSettings.colors = Object.keys(validatedColors).length ? validatedColors : null;
    document.body.dataset.customAccent = String(Boolean(validatedColors.accent));

    designDialog.querySelectorAll('input[type="color"][data-color-setting]').forEach(function (input) {
        const colorName = input.dataset.colorSetting;
        input.value = validatedColors[colorName] || getDefaultDesignColor(colorName, validatedSettings);
    });

    const activeAccent = validatedColors.accent || getDefaultDesignColor("accent", validatedSettings);
    document.body.style.setProperty("--accent-foreground", getAccentForeground(activeAccent));
    designDialog.querySelectorAll(".color-palette-swatch").forEach(function (button) {
        const color = button.dataset.colorChoice;
        button.setAttribute("aria-pressed", String(isValidDesignColor(color) && color.toLowerCase() === activeAccent));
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
        if (input.name === "accent" && currentDesignSettings.colors) {
            delete currentDesignSettings.colors.accent;
            if (Object.keys(currentDesignSettings.colors).length === 0) {
                currentDesignSettings.colors = null;
            }
        }
        currentDesignSettings[input.name] = input.value;
        saveDesignSettings(currentDesignSettings);
    });
});

designDialog.querySelectorAll('input[type="color"][data-color-setting]').forEach(function (input) {
    input.addEventListener("input", function () {
        const colorName = input.dataset.colorSetting;
        if (!Object.prototype.hasOwnProperty.call(designColorCssProperties, colorName)) {
            console.error("Could not save an unknown design color.");
            return;
        }
        currentDesignSettings.colors = currentDesignSettings.colors || {};
        currentDesignSettings.colors[colorName] = input.value.toLowerCase();
        saveDesignSettings(currentDesignSettings);
    });
});

designDialog.querySelectorAll(".color-palette-swatch").forEach(function (button) {
    button.addEventListener("click", function () {
        const color = button.dataset.colorChoice;
        if (!isValidDesignColor(color)) {
            console.error("Could not save an invalid color palette choice.");
            showStorageStatus("That color choice could not be applied.");
            return;
        }
        currentDesignSettings.colors = currentDesignSettings.colors || {};
        currentDesignSettings.colors.accent = color.toLowerCase();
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

document.getElementById("themeColorsButton").addEventListener("click", function () {
    currentDesignSettings.colors = null;
    saveDesignSettings(currentDesignSettings);
});

currentDesignSettings = loadDesignSettings();