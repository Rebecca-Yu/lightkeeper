// ===============================
// GAME STATE
// ===============================
const gameduration = 20; //min
const maxScore = 500;
// const maxIncorrect = 8;

let questions = [];
let currentIndex = 0;
let gameData = null;
let answer = "";
let revealed = [];
let incorrectGuesses = 0;
let score = 0;
let deltaScore = 0;
let gameTimerInterval;
let gameSeconds = gameduration * 60;

// ===============================
// DOM ELEMENTS
// ===============================
const scoreEl = document.getElementById("score");
const questionIndexEl = document.getElementById("questionIndex");
const incorrectBar = document.getElementById("incorrectBar");
const clueBox = document.getElementById("clueBox");
const wordBox = document.getElementById("wordBox");
const message = document.getElementById("message");
const letters = document.getElementById("letters");
const restartBtn = document.getElementById("restartBtn");
const nextBtn = document.getElementById("nextBtn");

const startScreen = document.getElementById("startScreen");
const gameScreen = document.getElementById("gameScreen");
// const startBtn = document.getElementById("startBtn");
const gameTimerEl = document.getElementById("gameTimer");
const closeModal = document.getElementById("closeModal");
const timeModalHeader = document.getElementById("timeModalHeader");

const oneBtn = document.getElementById("one");
const twoBtn = document.getElementById("two");
const threeBtn = document.getElementById("three");
const fourBtn = document.getElementById("four");
const fiveBtn = document.getElementById("five");

// enable tooltips
const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]')
const tooltipList = [...tooltipTriggerList].map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl))

// ===============================
// UTILITY FUNCTIONS
// ===============================
function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function restartGame() {
    logEvent("RESTART");

    deltaScore = 0;
    score = 0;
    currentIndex = 0;
    questions = shuffle(questions);

    // Reset timers
    clearInterval(gameTimerInterval);
    gameSeconds = gameduration * 60;
    gameTimerEl.textContent = `${gameduration}:00`;

    startGame();

    // return to start screen
    startScreen.hidden = false;
    gameScreen.hidden = true;
}

// ===============================
// RENDER FUNCTIONS
// ===============================
function renderWordBoxes() {
    wordBox.innerHTML = "";
    revealed.forEach(letter => {
        const box = document.createElement("input");
        box.type = "text";
        box.className = "form-control box bell-font text-center p-0";
        box.readOnly = true;
        box.value = letter;
        if (letter === " ") {
            box.classList.remove("box");
            box.classList.add("space");
        }
        wordBox.appendChild(box);
    });
}

function renderLetters() {
    letters.innerHTML = "";
    for (let i = 0; i < 26; i++) {
        const letter = String.fromCharCode(97 + i);
        const btn = document.createElement("button");
        btn.textContent = letter.toUpperCase();
        btn.className = "btn btn-light fs-1 square-btn";
        btn.onclick = () => guessLetter(letter, btn);
        letters.appendChild(btn);
    }
}

function renderIncorrectTracker(maxIncorrect) {
    incorrectBar.innerHTML = "";
    for (let i = 0; i < maxIncorrect; i++) {
        const dot = document.createElement("i");
        dot.className = "bi bi-suit-heart-fill p-1 fs-2";
        if (i < incorrectGuesses) {
            dot.classList.add("text-secondary");
        }
        else {
            dot.classList.add("text-danger");
        }
        incorrectBar.appendChild(dot);
    }
}

function disableAllLetters() {
    letters.querySelectorAll("button").forEach(btn => btn.disabled = true);
}

// ===============================
// GAME LOGIC
// =============================== 
function startGame() {
    gameData = questions[currentIndex];
    answer = gameData.answer.toLowerCase();
    revealed = Array(answer.length).fill("");
    incorrectGuesses = 0;

    // Reveal spaces in the answer
    for (let i = 0; i < answer.length; i++) {
        const letter = answer[i];
        if (letter === " ") {
            revealed[i] = " ";
        }
    }

    scoreEl.textContent = score;
    questionIndexEl.textContent = `${currentIndex + 1}`;
    message.textContent = "";
    nextBtn.disabled = true;

    clueBox.innerHTML = `<p class="fs-5">${gameData.clue1}</p>`;
    if (gameData.clue2Datatype === "text") {
        clueBox.innerHTML += `<p class="fs-2 fs-sm-4">${gameData.clue2}</p>`;
    }
    
    renderWordBoxes();
    renderLetters();
    renderIncorrectTracker(gameData.limit);
}

function guessLetter(letter, btn) {
    
    let correct = false;
    const q = questions[currentIndex];

    if (incorrectGuesses >= q.limit) return;

    for (let i = 0; i < answer.length; i++) {
        if (answer[i] === letter) {
            revealed[i] = letter.toUpperCase();
            correct = true;
        }
    }

    renderWordBoxes();

    if (correct) {
        btn.classList.remove("btn-light");
        btn.classList.add("btn-success");
        btn.disabled = true;

        if (!revealed.includes("")) {
            message.classList.remove("text-danger");
            message.classList.add("text-success");
            deltaScore = (maxScore / Number(q.limit || 8)) * (Number(q.limit || 8) - incorrectGuesses);
            deltaScore = Math.round(deltaScore / 5) * 5;
            message.innerHTML = `<p>Correct! +${deltaScore} points!</p><p class="text-muted fs-6">Select "Next Question" <i class="bi bi-arrow-right"></i></p>`;
            disableAllLetters();
            score += deltaScore;
            scoreEl.textContent = score;
            nextBtn.disabled = false;
        }
    } 
    else {
        btn.classList.remove("btn-light");
        btn.classList.add("btn-danger");
        btn.disabled = true;

        incorrectGuesses++;
        renderIncorrectTracker(q.limit);

        if (incorrectGuesses >= q.limit) {
            message.classList.remove("text-success");
            message.classList.add("text-danger");
            message.innerHTML = `<p>Out of guesses! -100 points!<br><span class="text-primary">The answer was: ${answer.toUpperCase()}.</span></p><p class="text-muted fs-6">Select "Next Question" <i class="bi bi-arrow-right"></i></p>`;
            disableAllLetters();
            score -= 100;
            scoreEl.textContent = score;
            nextBtn.disabled = false;
        }
    }
}

function nextRound() {
    currentIndex++;
    if (currentIndex >= questions.length) {
        message.classList.remove("text-danger");
        message.classList.add("text-success");
        message.textContent = "No more questions available!";
        disableAllLetters();
        nextBtn.disabled = true;
        timeModalHeader.textContent = "No more questions available!";
        endGame();
        return;
    }
    startGame();
}

// ===============================
// LOADING
// ===============================
function loadQuestions(level) {
    questions = QUESTIONS.filter(q =>
        q.level &&
        q.level.trim().toUpperCase() === level.toUpperCase() &&
        q.answer
    )
    .map(q => ({
        score: Number(q.score || 0),
        clue1: q.clue1 || "",
        clue2: q.clue2 || "",
        clue2Datatype: q["clue2-datatype"] || "",
        answer: q.answer,
        limit: Number(q["guess-limit"] || 8)
    }));

    questions = shuffle(questions);
    currentIndex = 0;
    startGame();
}

function loadGame(level) {
    startScreen.hidden = true;
    gameScreen.hidden = false;
    startGameTimer();
    loadQuestions(level)
}

// ===============================
// TIMER FUNCTIONS
// ===============================
function updateGameTimerDisplay() {
    const mins = Math.floor(gameSeconds / 60);
    const secs = gameSeconds % 60;
    gameTimerEl.textContent =`${String(mins).padStart(2,"0")}:${String(secs).padStart(2,"0")}`;
}

function startGameTimer() {
    clearInterval(gameTimerInterval);
    gameSeconds = gameduration * 60;
    updateGameTimerDisplay();
    gameTimerInterval = setInterval(() => {
        gameSeconds--;
        updateGameTimerDisplay();
        if (gameSeconds <= 0) {
            timeModalHeader.textContent = "Time's Up!";
            endGame();
        }
    }, 1000); // 1 sec interval
}

function endGame() {
    logEvent("TIMES UP");

    clearInterval(gameTimerInterval);
    nextBtn.disabled = true;
    document.getElementById("finalScore").textContent = score;

    const modal = new bootstrap.Modal(document.getElementById("timeUpModal"));
    modal.show();
}

// ===============================
// WRITING SCORE LOGS
// ===============================
function logEvent(event) {
    let current = localStorage.getItem("enlightenMeLog");
    if (!current) {
        current = "Timestamp,Score,Event\n";
    }
    current += `${new Date().toISOString()},${score},${event}\n`;
    localStorage.setItem("enlightenMeLog", current);
}

function exportLog() {
    const text = localStorage.getItem("enlightenMeLog") || "";
    const blob = new Blob([text], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "enlighten_me_log.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
}

function clearLog() {
    if (confirm("Delete all saved logs?")) {
        localStorage.removeItem("enlightenMeLog");
        alert("Logs cleared.");
    }
}


// ===============================
// BUTTON EVENTS
// ===============================
nextBtn.onclick = nextRound;
restartBtn.addEventListener("click", restartGame);
closeModal.addEventListener("click", restartGame);

// startBtn.addEventListener("click", () => loadGame());

oneBtn.addEventListener("click", () => loadGame("EASY"));
twoBtn.addEventListener("click", () => loadGame("EASY"));
threeBtn.addEventListener("click", () => loadGame("EASY"));
fourBtn.addEventListener("click", () => loadGame("NORMAL"));
fiveBtn.addEventListener("click", () => loadGame("NORMAL"));


