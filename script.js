
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("highScore");
const message = document.getElementById("gameMessage");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

const box = 20;
const totalBoxes = canvas.width / box;

let snake;
let food;
let direction;
let nextDirection;
let score;
let gameInterval;
let isRunning = false;
let isPaused = false;

let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;

highScoreDisplay.textContent = highScore;

// Initialize game
function initializeGame() {
    snake = [
        { x: 200, y: 200 },
        { x: 180, y: 200 },
        { x: 160, y: 200 }
    ];

    direction = "RIGHT";
    nextDirection = "RIGHT";
    score = 0;

    scoreDisplay.textContent = score;

    generateFood();
    drawGame();

    isRunning = false;
    isPaused = false;

    clearInterval(gameInterval);

    message.innerHTML = `
        <h2>Ready to Play?</h2>
        <p>Press Start to begin!</p>
    `;
}

// Generate food
function generateFood() {
    do {
        food = {
            x: Math.floor(Math.random() * totalBoxes) * box,
            y: Math.floor(Math.random() * totalBoxes) * box
        };
    } while (
        snake.some(part => part.x === food.x && part.y === food.y)
    );
}

// Draw game
function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw food
    ctx.fillStyle = "#ff5252";
    ctx.fillRect(food.x, food.y, box, box);

    // Draw snake
    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? "#65e572" : "#38b94b";

        ctx.fillRect(part.x, part.y, box, box);

        ctx.strokeStyle = "#101820";
        ctx.strokeRect(part.x, part.y, box, box);
    });
}

// Move snake
function moveSnake() {
    direction = nextDirection;

    const head = { ...snake[0] };

    if (direction === "UP") head.y -= box;
    if (direction === "DOWN") head.y += box;
    if (direction === "LEFT") head.x -= box;
    if (direction === "RIGHT") head.x += box;

    const eatingFood = head.x === food.x && head.y === food.y;

    const bodyToCheck = eatingFood
        ? snake
        : snake.slice(0, -1);

    // Collision detection
    const hitWall =
        head.x < 0 ||
        head.x >= canvas.width ||
        head.y < 0 ||
        head.y >= canvas.height;

    const hitBody = bodyToCheck.some(
        part => part.x === head.x && part.y === head.y
    );

    if (hitWall || hitBody) {
        endGame();
        return;
    }

    snake.unshift(head);

    if (eatingFood) {
        score += 10;
        scoreDisplay.textContent = score;

        generateFood();
        updateHighScore();
    } else {
        snake.pop();
    }

    drawGame();
}

// Update high score
function updateHighScore() {
    if (score > highScore) {
        highScore = score;

        highScoreDisplay.textContent = highScore;

        localStorage.setItem("snakeHighScore", highScore);
    }
}

// Start game
function startGame() {
    if (isRunning) return;

    if (!isPaused) {
        initializeGame();
    }

    isRunning = true;
    isPaused = false;

    message.innerHTML = "<h2>Game Started!</h2>";

    gameInterval = setInterval(moveSnake, 120);
}

// Pause game
function pauseGame() {
    if (!isRunning) return;

    clearInterval(gameInterval);

    isRunning = false;
    isPaused = true;

    message.innerHTML = "<h2>Game Paused</h2>";
}

// End game
function endGame() {
    clearInterval(gameInterval);

    isRunning = false;
    isPaused = false;

    updateHighScore();

    message.innerHTML = `
        <h2>Game Over!</h2>
        <p>Final Score: ${score}</p>
    `;
}

// Restart game
function restartGame() {
    clearInterval(gameInterval);

    initializeGame();
    startGame();
}

// Keyboard controls
document.addEventListener("keydown", function(event) {
    const key = event.key.toUpperCase();

    const directions = {
        ARROWUP: "UP",
        W: "UP",
        ARROWDOWN: "DOWN",
        S: "DOWN",
        ARROWLEFT: "LEFT",
        A: "LEFT",
        ARROWRIGHT: "RIGHT",
        D: "RIGHT"
    };

    const newDirection = directions[key];

    if (!newDirection) return;

    event.preventDefault();

    const opposite = {
        UP: "DOWN",
        DOWN: "UP",
        LEFT: "RIGHT",
        RIGHT: "LEFT"
    };

    if (newDirection !== opposite[direction]) {
        nextDirection = newDirection;
    }
});

// Button events
startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", pauseGame);
restartBtn.addEventListener("click", restartGame);

// Initial setup
initializeGame();
