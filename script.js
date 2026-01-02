const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Images
const birdImg = new Image();
const bgImg = new Image();
const pipeImg = new Image();

birdImg.src = "assets/bird.png";
bgImg.src = "assets/bg.png";
pipeImg.src = "assets/pipe.jpeg";

// Sounds
const flapSound = new Audio("assets/flap.mp3");
const hitSound = new Audio("assets/hit.mp3");
const scoreSound = new Audio("assets/score.wav");

//OverGame
const gameOverImg = new Image();
gameOverImg.src = "assets/GameOver.png";

const gameOverSound = new Audio("assets/gameover.wav");

// Game variables
let bird = {
  x: 60,
  y: 250,
  w: 40,
  h: 30,
  velocity: 0
};

let gravity = 0.28;     // was 0.35 → slower fall
let jump = -6.5;       // was -7 → softer jump
let gap = 190;         // was 150 → more space
let pipeSpeed = 1.6;   // was 2 → slower pipes
let pipes = [];
let score = 0;

let gameState = "start"; // start | play | over
let frame = 0;

// Controls
document.addEventListener("keydown", e => {
  if (e.code === "Space") handleInput();
});
document.addEventListener("click", handleInput);

function handleInput() {
  if (gameState === "start") {
    gameState = "play";
  } else if (gameState === "play") {
    bird.velocity = jump;
    flapSound.currentTime = 0;
    flapSound.play();
  } else if (gameState === "over") {
    location.reload();
  }
}

// Create pipes
function createPipe() {
  let topHeight = Math.random() * 200 + 50;

  pipes.push({
    x: canvas.width,
    top: topHeight,
    bottom: topHeight + gap,
    passed: false
  });
}

// Draw pipes (FIXED upper pipe)
function drawPipes() {
  pipes.forEach(p => {
    p.x -= pipeSpeed;

    // Upper pipe (rotated)
    ctx.save();
    ctx.translate(p.x + 60, p.top);
    ctx.rotate(Math.PI);
    ctx.drawImage(pipeImg, 0, 0, 60, p.top);
    ctx.restore();

    // Bottom pipe
    ctx.drawImage(pipeImg, p.x, p.bottom, 60, canvas.height);

    // Collision
    if (
      bird.x < p.x + 60 &&
      bird.x + bird.w > p.x &&
      (bird.y < p.top || bird.y + bird.h > p.bottom)
    ) {
      endGame();
    }

    // Score
    if (!p.passed && p.x + 60 < bird.x) {
      score++;
      p.passed = true;
      scoreSound.play();
    }
  });

  pipes = pipes.filter(p => p.x > -60);
}

// End game
function endGame() {
  if (gameState === "over") return;

  gameState = "over";
  hitSound.play();

  gameOverSound.currentTime = 0;
  gameOverSound.play();
}


// Main loop
function draw() {
  ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

  if (gameState === "over") {
  // Dark overlay
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Game over image (center)
  ctx.drawImage(
    gameOverImg,
    canvas.width / 2 - 120,
    35,
    240,
    340
  );

  drawText("Score: " + score, 150, 330, 22);
  drawText("Click to Restart", 110, 370, 20);
}


  if (gameState === "play") {
    // Bird physics
    bird.velocity += gravity;
    bird.y += bird.velocity;

    // Pipes
    if (frame % 100 === 0) createPipe();
    drawPipes();

    // Ground / ceiling
    if (bird.y + bird.h > canvas.height || bird.y < 0) {
      endGame();
    }

    frame++;
  }

  // Bird draw
  ctx.drawImage(birdImg, bird.x, bird.y, bird.w, bird.h);

  // Score
  drawText("Score: " + score, 15, 35, 24);

  if (gameState === "over") {
    drawText("Game Over", 130, 260, 36);
    drawText("Click to Restart", 115, 300, 20);
  }

  requestAnimationFrame(draw);
}

// Text helper
function drawText(text, x, y, size) {
  ctx.fillStyle = "#fff";
  ctx.font = size + "px Arial";
  ctx.fillText(text, x, y);
}

// Start after images load
let loaded = 0;
[birdImg, bgImg, pipeImg].forEach(img => {
  img.onload = () => {
    loaded++;
    if (loaded === 3) draw();
  };
});

function resizeCanvas() {
  let ratio = 400 / 600; // original game ratio
  let width = window.innerWidth;
  let height = window.innerHeight;

  if (width / height > ratio) {
    canvas.height = height;
    canvas.width = height * ratio;
  } else {
    canvas.width = width;
    canvas.height = width / ratio;
  }
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

canvas.addEventListener("touchstart", e => {
  e.preventDefault();
  handleInput();
}, { passive: false });
