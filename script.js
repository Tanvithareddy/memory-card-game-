const gameBoard = document.getElementById("gameBoard");

const timerElement = document.getElementById("timer");
const movesElement = document.getElementById("moves");
const scoreElement = document.getElementById("score");
const livesElement = document.getElementById("lives");
const comboElement = document.getElementById("combo");
const pairsElement = document.getElementById("pairs");
const coinsElement = document.getElementById("coins");
const levelElement = document.getElementById("level");
const bestScoreElement = document.getElementById("bestScore");

const messageElement = document.getElementById("message");

const restartBtn = document.getElementById("restartBtn");

const hintBtn = document.getElementById("hintBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const shieldBtn = document.getElementById("shieldBtn");
const pauseBtn = document.getElementById("pauseBtn");

const pauseScreen = document.getElementById("pauseScreen");
const resumeBtn = document.getElementById("resumeBtn");

const winModal = document.getElementById("winModal");
const gameOverModal = document.getElementById("gameOverModal");

const nextLevelBtn = document.getElementById("nextLevelBtn");
const tryAgainBtn = document.getElementById("tryAgainBtn");

const finalScore = document.getElementById("finalScore");
const finalMoves = document.getElementById("finalMoves");
const finalTime = document.getElementById("finalTime");

const symbols = [
    "🍎","🍌","🍇","🍉","🍓","🍒",
    "🥝","🍍","🥭","🍑","🍊","🍋"
];

let firstCard = null;
let secondCard = null;

let lockBoard = false;
let moves = 0;
let matches = 0;

let score = 1000;
let lives = 10;
let combo = 0;
let coins = 0;

let seconds = 0;
let timer = null;

let level = 1;
let gameStarted = false;
let paused = false;

let hintCount = 3;
let shuffleCount = 2;
let shieldCount = 2;

let shieldActive = false;

let bestScore =
    Number(localStorage.getItem("memoryBestScore")) || 0;

bestScoreElement.textContent = bestScore;

function getPairs() {

    if (level === 1) return 8;

    if (level === 2) return 10;

    return 12;
}

function shuffle(array) {

    let result = [...array];

    for (let i = result.length - 1; i > 0; i--) {

        let random =
            Math.floor(Math.random() * (i + 1));

        [result[i], result[random]] =
        [result[random], result[i]];
    }

    return result;
}

function createGame() {

    const pairCount = getPairs();

    const selected =
        symbols.slice(0, pairCount);

    const deck =
        shuffle([...selected, ...selected]);

    gameBoard.innerHTML = "";

    gameBoard.style.gridTemplateColumns =
        pairCount === 12
        ? "repeat(6,1fr)"
        : "repeat(4,1fr)";

    deck.forEach((symbol, index) => {

        const card =
            document.createElement("div");

        card.className = "card";

        card.dataset.symbol = symbol;
        card.dataset.index = index;

        card.innerHTML = `
            <div class="card-face front">?</div>
            <div class="card-face back">${symbol}</div>
        `;

        card.addEventListener(
            "click",
            flipCard
        );

        gameBoard.appendChild(card);
    });

    pairsElement.textContent =
        `0 / ${pairCount}`;

    levelElement.textContent = level;
}

function startTimer() {

    clearInterval(timer);

    timer = setInterval(() => {

        if (paused) return;

        seconds++;

        const minutes =
            Math.floor(seconds / 60);

        const sec =
            seconds % 60;

        timerElement.textContent =
            `${String(minutes).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;

        if (seconds % 10 === 0) {

            score =
                Math.max(0, score - 15);

            scoreElement.textContent =
                score;
        }

    },1000);
}

function flipCard() {

    if (lockBoard || paused) return;

    if (this === firstCard) return;

    if (this.classList.contains("matched")) return;

    if (!gameStarted) {

        gameStarted = true;

        startTimer();
    }

    this.classList.add("flipped");

    if (!firstCard) {

        firstCard = this;

        return;
    }

    secondCard = this;

    moves++;

    movesElement.textContent =
        moves;

    checkMatch();
}

function checkMatch() {

    if (
        firstCard.dataset.symbol ===
        secondCard.dataset.symbol
    ) {

        handleMatch();

    } else {

        handleMismatch();
    }
}

function handleMatch() {

    firstCard.classList.add("matched");
    secondCard.classList.add("matched");

    matches++;

    combo++;

    coins += 10 + combo;

    score +=
        100 + combo * 25;

    scoreElement.textContent =
        score;

    comboElement.textContent =
        combo;

    coinsElement.textContent =
        coins;

    pairsElement.textContent =
        `${matches} / ${getPairs()}`;

    messageElement.textContent =
        `🔥 Match found! Combo x${combo}`;

    resetTurn();

    if (matches === getPairs()) {

        setTimeout(gameWon,700);
    }
}

function handleMismatch() {

    lockBoard = true;

    combo = 0;

    comboElement.textContent = 0;

    if (!shieldActive) {

        lives--;

        livesElement.textContent =
            lives;

    } else {

        shieldActive = false;

        messageElement.textContent =
            "🛡️ Shield protected your life!";
    }

    score =
        Math.max(0, score - 40);

    scoreElement.textContent =
        score;

    if (!shieldActive) {

        messageElement.textContent =
            "❌ Wrong pair!";
    }

    setTimeout(() => {

        firstCard.classList.remove("flipped");
        secondCard.classList.remove("flipped");

        resetTurn();

        if (lives <= 0) {

            gameOver();
        }

    },900);
}

function resetTurn() {

    firstCard = null;
    secondCard = null;
    lockBoard = false;
}

hintBtn.addEventListener("click", () => {

    if (hintCount <= 0) return;

    const cards =
        [...document.querySelectorAll(".card:not(.matched)")];

    if (cards.length < 2) return;

    hintCount--;

    document.getElementById("hintCount")
        .textContent = hintCount;

    const symbolsSeen = {};

    let found = null;

    for (const card of cards) {

        const symbol = card.dataset.symbol;

        if (symbolsSeen[symbol]) {

            found = [
                symbolsSeen[symbol],
                card
            ];

            break;
        }

        symbolsSeen[symbol] = card;
    }

    if (found) {

        found.forEach(card =>
            card.classList.add("flipped")
        );

        setTimeout(() => {

            found.forEach(card => {

                if (!card.classList.contains("matched")) {
                    card.classList.remove("flipped");
                }

            });

        },1200);
    }
});

shuffleBtn.addEventListener("click", () => {

    if (shuffleCount <= 0) return;

    if (lockBoard) return;

    shuffleCount--;

    document.getElementById("shuffleCount")
        .textContent = shuffleCount;

    const unmatched =
        [...document.querySelectorAll(".card:not(.matched)")];

    const symbolsArray =
        shuffle(
            unmatched.map(card =>
                card.dataset.symbol
            )
        );

    unmatched.forEach((card,index) => {

        card.dataset.symbol =
            symbolsArray[index];

        card.querySelector(".back")
            .textContent =
            symbolsArray[index];
    });

    messageElement.textContent =
        "🔀 Cards shuffled!";
});

shieldBtn.addEventListener("click", () => {

    if (shieldCount <= 0) return;

    if (shieldActive) return;

    shieldCount--;

    shieldActive = true;

    document.getElementById("shieldCount")
        .textContent = shieldCount;

    messageElement.textContent =
        "🛡️ Shield activated!";
});

pauseBtn.addEventListener("click", () => {

    paused = true;

    pauseScreen.classList.add("show");
});

resumeBtn.addEventListener("click", () => {

    paused = false;

    pauseScreen.classList.remove("show");
});

function gameWon() {

    clearInterval(timer);

    finalScore.textContent =
        score;

    finalMoves.textContent =
        moves;

    finalTime.textContent =
        timerElement.textContent;

    if (score > bestScore) {

        bestScore = score;

        localStorage.setItem(
            "memoryBestScore",
            bestScore
        );

        bestScoreElement.textContent =
            bestScore;
    }

    winModal.classList.add("show");
}

function gameOver() {

    clearInterval(timer);

    gameOverModal.classList.add("show");
}

function resetGame() {

    clearInterval(timer);

    firstCard = null;
    secondCard = null;

    lockBoard = false;
    paused = false;

    moves = 0;
    matches = 0;
    score = 1000;
    lives = 10;
    combo = 0;
    coins = 0;
    seconds = 0;

    gameStarted = false;

    hintCount = 3;
    shuffleCount = 2;
    shieldCount = 2;

    shieldActive = false;

    timerElement.textContent = "00:00";
    movesElement.textContent = 0;
    scoreElement.textContent = 1000;
    livesElement.textContent = 10;
    comboElement.textContent = 0;
    coinsElement.textContent = 0;

    document.getElementById("hintCount").textContent = 3;
    document.getElementById("shuffleCount").textContent = 2;
    document.getElementById("shieldCount").textContent = 2;

    messageElement.textContent =
        "Find all matching pairs!";

    pauseScreen.classList.remove("show");
    winModal.classList.remove("show");
    gameOverModal.classList.remove("show");

    createGame();
}

document.querySelectorAll(".difficulty-btn")
.forEach(button => {

    button.addEventListener("click", () => {

        level =
            Number(button.dataset.level);

        document.querySelectorAll(".difficulty-btn")
            .forEach(btn =>
                btn.classList.remove("active")
            );

        button.classList.add("active");

        resetGame();
    });
});

restartBtn.addEventListener(
    "click",
    resetGame
);

tryAgainBtn.addEventListener(
    "click",
    resetGame
);

nextLevelBtn.addEventListener("click", () => {

    if (level < 3) {

        level++;

        document.querySelectorAll(".difficulty-btn")
            .forEach(btn => {

                btn.classList.toggle(
                    "active",
                    Number(btn.dataset.level) === level
                );
            });
    }

    resetGame();
});

createGame();