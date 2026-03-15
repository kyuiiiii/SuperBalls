"use client";
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

type Brick = { 
  x: number; 
  y: number; 
  status: number 
};

type TestProps = { 
  onGameEnd: () => void;
  difficulty?: number;
};

type Ball = { 
  x: number; 
  y: number; 
  dx: number; 
  dy: number; 
  radius: number 
};

const Jeu4: React.FC<TestProps> = ({ onGameEnd, difficulty = 3 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);

  const [isRunning, setIsRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(1);
  const [hasWon, setHasWon] = useState(false);

  const navigate = useNavigate();

  // Responsive canvas dimensions
  const widthRef = useRef(320);
  const heightRef = useRef(480);

  useEffect(() => {
    if (!isRunning) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Responsive sizing
    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = w * 1.5; // vertical ratio
      canvas.width = w;
      canvas.height = h;
      widthRef.current = w;
      heightRef.current = h;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Paddle
    let paddleWidth = widthRef.current * 0.25;
    const paddleHeight = Math.max(10, widthRef.current * 0.03);
    let paddleX = (widthRef.current - paddleWidth) / 2;
    let rightPressed = false;
    let leftPressed = false;

    const ball_speed_mult = difficulty*1.15;

    // Bricks
    const brickRowCount = 5;
    const brickColumnCount = 6;
    const brickWidth = widthRef.current / brickColumnCount - 10;
    const brickHeight = Math.max(15, widthRef.current * 0.04);
    const brickPadding = Math.max(8, widthRef.current * 0.02);
    const brickOffsetTop = Math.max(40, widthRef.current * 0.1);
    const brickOffsetLeft = Math.max(15, widthRef.current * 0.03);

    const bricks: Brick[][] = [];
    for (let c = 0; c < brickColumnCount; c++) {
      bricks[c] = [];
      for (let r = 0; r < brickRowCount; r++) {
        bricks[c][r] = { x: 0, y: 0, status: 1 };
      }
    }

    const balls: Ball[] = [
      {
        x: widthRef.current / 2,
        y: heightRef.current - paddleHeight - 8,
        radius: Math.max(8, widthRef.current * 0.025),
        // Random direction
        dx: (Math.random() * 4 - 2) * ball_speed_mult, // random between -2 and 2, scaled by difficulty
        dy: -Math.sqrt(4 * ball_speed_mult * ball_speed_mult - ((Math.random() * 4 - 2) * ball_speed_mult) ** 2), // maintain speed magnitude
      },
    ];

    const keyDownHandler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") rightPressed = true;
      if (e.key === "ArrowLeft") leftPressed = true;
    };
    const keyUpHandler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") rightPressed = false;
      if (e.key === "ArrowLeft") leftPressed = false;
    };
    document.addEventListener("keydown", keyDownHandler);
    document.addEventListener("keyup", keyUpHandler);

    const drawPaddle = () => {
      ctx.beginPath();
      ctx.rect(paddleX, heightRef.current - paddleHeight, paddleWidth, paddleHeight);
      ctx.fillStyle = "#0095DD";
      ctx.fill();
      ctx.closePath();
    };

    const drawBricks = () => {
      for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
          const b = bricks[c][r];
          if (b.status === 1) {
            const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
            const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
            b.x = brickX;
            b.y = brickY;
            ctx.beginPath();
            ctx.rect(brickX, brickY, brickWidth, brickHeight);
            ctx.fillStyle = "#0095DD";
            ctx.fill();
            ctx.closePath();
          }
        }
      }
    };

    const collisionDetection = (ball: Ball) => {
      for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
          const b = bricks[c][r];
          if (b.status === 1) {
            const closestX = Math.max(b.x, Math.min(ball.x, b.x + brickWidth));
            const closestY = Math.max(b.y, Math.min(ball.y, b.y + brickHeight));
            const distX = ball.x - closestX;
            const distY = ball.y - closestY;
            if (Math.sqrt(distX * distX + distY * distY) < ball.radius) {
              ball.dy = -ball.dy;
              b.status = 0;
              setScore((prev) => {
                const newScore = prev + 1;
                if (newScore === brickRowCount * brickColumnCount) {
                  setIsRunning(false);
                  setHasWon(true);
                  onGameEnd();
                }
                return newScore;
              });
            }
          }
        }
      }
    };

    // Spawn a new ball every 4s
    const spawnInterval = setInterval(() => {
      if (!isRunning) return;
      balls.push({
        x: paddleX + paddleWidth / 2,
        y: heightRef.current - paddleHeight - 8,
        dx: (Math.random() * 4 - 2) * ball_speed_mult,
        dy: -2 * ball_speed_mult,
        radius: Math.max(8, widthRef.current * 0.025),
      });
    }, 4000);

    const draw = () => {
      ctx.clearRect(0, 0, widthRef.current, heightRef.current);
      drawBricks();
      drawPaddle();

      for (let i = 0; i < balls.length; i++) {
        const ball = balls[i];
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#dd0000";
        ctx.fill();
        ctx.closePath();

        collisionDetection(ball);

        // Wall collision
        if (ball.x + ball.dx > widthRef.current - ball.radius || ball.x + ball.dx < ball.radius) ball.dx = -ball.dx;
        if (ball.y + ball.dy < ball.radius) ball.dy = -ball.dy;
        else if (ball.y + ball.dy > heightRef.current - paddleHeight - ball.radius) {
          if (ball.x + ball.radius > paddleX && ball.x - ball.radius < paddleX + paddleWidth) {
            ball.dy = -Math.abs(ball.dy);
          } else {
            balls.splice(i, 1);
            if (balls.length > 0) balls.splice(Math.floor(Math.random() * balls.length), 1);
            i--;
            if (balls.length === 0) {
              setLives((prev) => {
                const newLives = prev - 1;
                if (newLives > 0) {
                  balls.push({
                    x: paddleX + paddleWidth / 2,
                    y: heightRef.current - paddleHeight - 8,
                    dx: 2,
                    dy: -2,
                    radius: Math.max(8, widthRef.current * 0.025),
                  });
                } else setIsRunning(false);
                return newLives;
              });
            }
            continue;
          }
        }

        ball.x += ball.dx;
        ball.y += ball.dy;
      }

      if (rightPressed && paddleX < widthRef.current - paddleWidth) paddleX += 6;
      if (leftPressed && paddleX > 0) paddleX -= 6;

      if (isRunning) animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      document.removeEventListener("keydown", keyDownHandler);
      document.removeEventListener("keyup", keyUpHandler);
      window.removeEventListener("resize", resizeCanvas);
      clearInterval(spawnInterval);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isRunning]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="bg-white shadow-xl rounded-2xl p-6 w-full max-w-md text-center">
        <h1 className="text-2xl font-bold mb-4 text-gray-600">Casse les Bricks</h1>

        {!isRunning && score === 0 && (
          <div className="mb-4 text-gray-600">
            <p>Utilise les touches ← →</p>
            <p>Ne fait pas tomber tes balls dans le vide</p>
            <p>Si une ball tombe, une autre ball disparait aussi</p>
          </div>
        )}

        {!isRunning && lives <= 0 && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-20">
            <div className="bg-white rounded-lg p-6 text-center shadow-xl">
              <h2 className="text-xl font-bold mb-4 text-gray-600">Game Over</h2>
              <button onClick={() => navigate("/")} className="bg-blue-500 text-white px-4 py-2 rounded">Quitter</button>
            </div>
          </div>
        )}

        {!isRunning && hasWon && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-20">
            <div className="bg-white rounded-lg p-6 text-center shadow-xl">
              <h2 className="text-xl font-bold mb-4 text-gray-600">Bien joué !</h2>
              <p className="mb-4 text-gray-600">Hésite pas à tester les autres jeux!</p>
              <button onClick={() => navigate("/")} className="bg-blue-500 text-white px-4 py-2 rounded">Quitter</button>
            </div>
          </div>
        )}

        <canvas ref={canvasRef} className="bg-gray-200 rounded-lg mx-auto w-full" />

        <div className="flex justify-between mt-4 text-sm font-medium">
          <div className="bg-red-100 text-red-700 px-3 py-1 rounded">Lives: {lives}</div>
        </div>

        <button
          onClick={() => {
            setScore(0);
            setLives(1);
            setHasWon(false);
            setIsRunning(true);
          }}
          disabled={isRunning}
          className="mt-4 w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded-lg disabled:opacity-50"
        >
          Start Game
        </button>
      </div>
    </div>
  );
};

export default Jeu4;