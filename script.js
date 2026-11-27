
// ---------- QUESTIONS ----------
// NEW: each question now has a category and an explanation.
// Your 4 original questions are included (marked "original").
const question = [
    // ----- Nature -----
    {
        category: "Nature",
        question: "Which is the largest animal in the world?", // original
        explanation: "The blue whale can reach about 30 metres, bigger than any dinosaur.",
        answers: [
            { text: "Shark", correct: false },
            { text: "Blue whale", correct: true },
            { text: "Elephant", correct: false },
            { text: "Giraffe", correct: false },
        ]
    },
    {
        category: "Nature",
        question: "Which is the fastest land animal?",
        explanation: "A cheetah can sprint at over 100 km/h in short bursts.",
        answers: [
            { text: "Lion", correct: false },
            { text: "Horse", correct: false },
            { text: "Cheetah", correct: true },
            { text: "Leopard", correct: false },
        ]
    },
    {
        category: "Nature",
        question: "How many hearts does an octopus have?",
        explanation: "Two hearts pump blood through the gills and one pumps it to the body.",
        answers: [
            { text: "1", correct: false },
            { text: "2", correct: false },
            { text: "3", correct: true },
            { text: "8", correct: false },
        ]
    },
    {
        category: "Nature",
        question: "Which mammal can truly fly?",
        explanation: "Bats are the only mammals capable of powered flight.",
        answers: [
            { text: "Flying squirrel", correct: false },
            { text: "Bat", correct: true },
            { text: "Sugar glider", correct: false },
            { text: "Flying fish", correct: false },
        ]
    },

    // ----- Geography -----
    {
        category: "Geography",
        question: "Which is the smallest country in the world?", // original
        explanation: "Vatican City covers only about 0.44 square km.",
        answers: [
            { text: "Vatican City", correct: true },
            { text: "Bhutan", correct: false },
            { text: "Nepal", correct: false },
            { text: "Sri Lanka", correct: false },
        ]
    },
    {
        category: "Geography",
        question: "Which is the largest desert in the world?", // original
        explanation: "A desert is defined by low rainfall, not heat. Antarctica is a cold desert and the biggest.",
        answers: [
            { text: "Kalahari", correct: false },
            { text: "Gobi", correct: false },
            { text: "Sahara", correct: false },
            { text: "Antarctica", correct: true },
        ]
    },
    {
        category: "Geography",
        question: "Which is the smallest continent in the world?", // original
        explanation: "Australia (Oceania) is the smallest continent by land area.",
        answers: [
            { text: "Asia", correct: false },
            { text: "Australia", correct: true },
            { text: "Arctic", correct: false },
            { text: "Africa", correct: false },
        ]
    },
    {
        category: "Geography",
        question: "Which is the largest ocean?",
        explanation: "The Pacific Ocean covers about one third of Earth's surface.",
        answers: [
            { text: "Atlantic", correct: false },
            { text: "Indian", correct: false },
            { text: "Arctic", correct: false },
            { text: "Pacific", correct: true },
        ]
    },

    // ----- Science -----
    {
        category: "Science",
        question: "Which planet is closest to the Sun?",
        explanation: "Mercury orbits the Sun at an average distance of about 58 million km.",
        answers: [
            { text: "Venus", correct: false },
            { text: "Mercury", correct: true },
            { text: "Mars", correct: false },
            { text: "Earth", correct: false },
        ]
    },
    {
        category: "Science",
        question: "What is the chemical formula of water?",
        explanation: "Each water molecule has 2 hydrogen atoms and 1 oxygen atom.",
        answers: [
            { text: "CO2", correct: false },
            { text: "H2O", correct: true },
            { text: "O2", correct: false },
            { text: "NaCl", correct: false },
        ]
    },
    {
        category: "Science",
        question: "Which gas do plants absorb for photosynthesis?",
        explanation: "Plants take in carbon dioxide and release oxygen.",
        answers: [
            { text: "Oxygen", correct: false },
            { text: "Nitrogen", correct: false },
            { text: "Carbon dioxide", correct: true },
            { text: "Hydrogen", correct: false },
        ]
    },
    {
        category: "Science",
        question: "What is the hardest natural substance?",
        explanation: "Diamond ranks 10 on the Mohs hardness scale.",
        answers: [
            { text: "Gold", correct: false },
            { text: "Iron", correct: false },
            { text: "Quartz", correct: false },
            { text: "Diamond", correct: true },
        ]
    }
];

// ---------- SETTINGS ----------
const TIME_PER_QUESTION = 15;   // NEW: seconds allowed per question
const QUESTIONS_PER_ROUND = 8;  // NEW: used for the "Mixed" category
const CATEGORIES = ["Mixed", "Nature", "Geography", "Science"];

// ---------- ELEMENTS ----------
// original ones
const questionElement = document.getElementById("question");
const answerButtons = document.getElementById("answer-buttons");
const nextButton = document.getElementById("next-btn");
// NEW ones
const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const categoryButtons = document.getElementById("category-buttons");
const bestScoreText = document.getElementById("best-score");
const progressText = document.getElementById("progress-text");
const progressFill = document.getElementById("progress-fill");
const scoreText = document.getElementById("score-text");
const timerElement = document.getElementById("timer");
const explanationElement = document.getElementById("explanation");
const resultTitle = document.getElementById("result-title");
const resultMessage = document.getElementById("result-message");
const resultBest = document.getElementById("result-best");
const reviewList = document.getElementById("review-list");
const restartButton = document.getElementById("restart-btn");
const themeButton = document.getElementById("theme-btn");

// ---------- STATE ----------
let currentQuestionIndex = 0;
let score = 0;
// NEW state
let activeQuestions = [];     // the shuffled questions for this round
let currentCategory = "Mixed";
let timeLeft = TIME_PER_QUESTION;
let timerId = null;           // id of the running setInterval so we can stop it
let answered = false;         // true once the player picked (or time ran out)
let review = [];              // saves every answer for the review screen

// ---------- HELPERS ----------

// NEW: Fisher-Yates shuffle. Returns a new shuffled copy of an array.
function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

// NEW: switch which screen is visible
function showScreen(screen) {
    [startScreen, quizScreen, resultScreen].forEach(s => s.classList.add("hidden"));
    screen.classList.remove("hidden");
}

// NEW: high scores are saved in the browser as { Mixed: 75, Nature: 100, ... }
// try/catch because localStorage can be blocked in private mode
function loadHighScores() {
    try {
        return JSON.parse(localStorage.getItem("quizHighScores")) || {};
    } catch (err) {
        return {};
    }
}

function saveHighScore(category, percent) {
    const scores = loadHighScores();
    const isNewBest = percent > (scores[category] || 0);
    if (isNewBest) {
        scores[category] = percent;
        try {
            localStorage.setItem("quizHighScores", JSON.stringify(scores));
        } catch (err) { /* ignore: storage unavailable */ }
    }
    return isNewBest;
}

// ---------- START SCREEN ----------

// NEW: builds one button per category
function buildStartScreen() {
    const scores = loadHighScores();
    categoryButtons.innerHTML = "";

    CATEGORIES.forEach(cat => {
        const count = cat === "Mixed"
            ? Math.min(QUESTIONS_PER_ROUND, question.length)
            : question.filter(q => q.category === cat).length;

        const btn = document.createElement("button");
        btn.classList.add("btn");

        const name = document.createElement("span");
        name.textContent = cat;
        const info = document.createElement("small");
        info.textContent = count + " questions" + (scores[cat] !== undefined ? " · best " + scores[cat] + "%" : "");

        btn.append(name, info);
        btn.addEventListener("click", () => startQuiz(cat));
        categoryButtons.appendChild(btn);
    });

    bestScoreText.textContent = "Each question has " + TIME_PER_QUESTION + " seconds. Use keys 1-4 to answer and Enter for next.";
    showScreen(startScreen);
}

// ---------- QUIZ ----------

function startQuiz(category) {
    currentCategory = category || currentCategory;
    currentQuestionIndex = 0;
    score = 0;
    review = [];

    // NEW: pick questions for the chosen category, shuffle them
    let pool = currentCategory === "Mixed"
        ? question
        : question.filter(q => q.category === currentCategory);
    activeQuestions = shuffle(pool);
    if (currentCategory === "Mixed") {
        activeQuestions = activeQuestions.slice(0, QUESTIONS_PER_ROUND);
    }

    nextButton.innerHTML = "Next";
    showScreen(quizScreen);
    showQuestion();
}

function showQuestion() {
    resetState();

    let currentQuestion = activeQuestions[currentQuestionIndex];
    let questionNo = currentQuestionIndex + 1;

    questionElement.textContent = questionNo + ". " + currentQuestion.question;

    // NEW: update status row and progress bar
    progressText.textContent = "Question " + questionNo + " of " + activeQuestions.length;
    scoreText.textContent = "Score: " + score;
    progressFill.style.width = (currentQuestionIndex / activeQuestions.length * 100) + "%";

    // NEW: answers are shuffled too, so the correct one isn't always in the same place
    shuffle(currentQuestion.answers).forEach(element => {
        const button = document.createElement("button");
        button.textContent = element.text;
        button.classList.add("btn");
        answerButtons.appendChild(button);

        if (element.correct) {
            button.dataset.correct = element.correct;
        }

        button.addEventListener("click", selectAnswer);
    });

    startTimer();
}

function resetState() {
    nextButton.style.display = "none";
    explanationElement.classList.add("hidden");
    answered = false;
    stopTimer();

    while (answerButtons.firstChild) {
        answerButtons.removeChild(answerButtons.firstChild);
    }
}

// NEW: countdown timer
function startTimer() {
    timeLeft = TIME_PER_QUESTION;
    updateTimerText();
    timerId = setInterval(() => {
        timeLeft--;
        updateTimerText();
        if (timeLeft <= 0) {
            handleTimeUp();
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(timerId);
    timerId = null;
}

function updateTimerText() {
    timerElement.textContent = timeLeft + "s";
    timerElement.classList.toggle("low", timeLeft <= 5);
}

// NEW: runs when the time reaches 0 without an answer
function handleTimeUp() {
    stopTimer();
    revealAnswers(null);
}

function selectAnswer(e) {
    if (answered) return;
    stopTimer();
    revealAnswers(e.target);
}

// NEW: shared by selectAnswer and handleTimeUp. selectedBtn is null if time ran out.
function revealAnswers(selectedBtn) {
    answered = true;
    const currentQuestion = activeQuestions[currentQuestionIndex];
    const correctAnswer = currentQuestion.answers.find(a => a.correct).text;
    const isCorrect = selectedBtn !== null && selectedBtn.dataset.correct === "true";

    if (isCorrect) {
        selectedBtn.classList.add("correct");
        score++;
    } else if (selectedBtn) {
        selectedBtn.classList.add("incorrect");
    }

    Array.from(answerButtons.children).forEach(button => {
        if (button.dataset.correct === "true") {
            button.classList.add("correct");
        }

        button.disabled = true;
    });

    // NEW: save this answer for the review screen
    review.push({
        question: currentQuestion.question,
        yourAnswer: selectedBtn ? selectedBtn.textContent : "No answer (time up)",
        correctAnswer: correctAnswer,
        isCorrect: isCorrect
    });

    scoreText.textContent = "Score: " + score;
    explanationElement.textContent = currentQuestion.explanation;
    explanationElement.classList.remove("hidden");

    // NEW: last question says "See results" instead of "Next"
    nextButton.innerHTML = currentQuestionIndex === activeQuestions.length - 1 ? "See results" : "Next";
    nextButton.style.display = "block";
    nextButton.focus();
}

// ---------- RESULTS ----------

function showScore() {
    stopTimer();
    progressFill.style.width = "100%";
    showScreen(resultScreen);

    const percent = Math.round(score / activeQuestions.length * 100);
    resultTitle.textContent = `You scored ${score} out of ${activeQuestions.length}! (${percent}%)`;

    // NEW: message based on score range
    if (percent === 100) {
        resultMessage.textContent = "Perfect score. Nothing got past you.";
    } else if (percent >= 75) {
        resultMessage.textContent = "Great job. You know your stuff.";
    } else if (percent >= 50) {
        resultMessage.textContent = "Good effort. Review the answers below and try again.";
    } else {
        resultMessage.textContent = "Keep practising. Check the review below to learn from it.";
    }

    // NEW: high score check
    const isNewBest = saveHighScore(currentCategory, percent);
    const best = loadHighScores()[currentCategory];
    resultBest.textContent = isNewBest
        ? "New high score for " + currentCategory + "!"
        : "Best for " + currentCategory + ": " + best + "%";

    // NEW: review list
    reviewList.innerHTML = "";
    review.forEach((item, i) => {
        const li = document.createElement("li");
        li.classList.add(item.isCorrect ? "right" : "wrong");

        const q = document.createElement("div");
        q.className = "q";
        q.textContent = (i + 1) + ". " + item.question;

        const a = document.createElement("div");
        a.className = "a";
        a.textContent = item.isCorrect
            ? "Your answer: " + item.yourAnswer
            : "Your answer: " + item.yourAnswer + " | Correct: " + item.correctAnswer;

        li.append(q, a);
        reviewList.appendChild(li);
    });

    restartButton.focus();
}

function handleNextButton() {
    currentQuestionIndex++;

    if (currentQuestionIndex < activeQuestions.length) {
        showQuestion();
    } else {
        showScore();
    }
}

// ---------- EVENTS ----------

nextButton.addEventListener("click", handleNextButton);

// "Play again" goes back to the category screen
restartButton.addEventListener("click", buildStartScreen);

// NEW: keyboard support. 1-4 picks an answer. Enter goes to the next question.
document.addEventListener("keydown", (e) => {
    if (quizScreen.classList.contains("hidden")) return;

    if (["1", "2", "3", "4"].includes(e.key) && !answered) {
        const btn = answerButtons.children[Number(e.key) - 1];
        if (btn) btn.click();
    } else if (e.key === "Enter" && answered && document.activeElement !== nextButton) {
        nextButton.click();
    }
});

// NEW: dark / light mode. Remembers your choice, and uses your device setting the first time.
function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeButton.textContent = theme === "dark" ? "Light" : "Dark";
}

function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem("quizTheme"); } catch (err) { /* ignore */ }
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
}

themeButton.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("quizTheme", next); } catch (err) { /* ignore */ }
});

// ---------- START ----------
initTheme();
buildStartScreen();
