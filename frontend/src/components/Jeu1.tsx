"use client";
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

type Ball = {
  x: number;
  y: number;
  dy: number;
};

type TestProps = {
  onGameEnd: () => void;
  winningScore?: number;
  difficulty?: number;
};

const Jeu1: React.FC<TestProps> = ({ onGameEnd, winningScore = 20, difficulty = 3}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);

  const leftPressed = useRef(false);
  const rightPressed = useRef(false);

  const [isRunning, setIsRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);

  const navigate = useNavigate();

  useEffect(() => {
    if (!isRunning) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 320;
    canvas.height = 480;

    const ballRadius = 10;
    const paddleHeight = 10;
    const paddleWidth = 75;

    let paddleX = (canvas.width - paddleWidth) / 2;

    let balls: Ball[] = [];
    let spawnTimer = 0;
    let spawnRate = 60;

    const keyDownHandler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") rightPressed.current = true;
      if (e.key === "ArrowLeft") leftPressed.current = true;
    };

    const keyUpHandler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") rightPressed.current = false;
      if (e.key === "ArrowLeft") leftPressed.current = false;
    };

    document.addEventListener("keydown", keyDownHandler);
    document.addEventListener("keyup", keyUpHandler);

    const spawnBall = () => {
      balls.push({
        x: Math.random() * (canvas.width - ballRadius * 2) + ballRadius,
        y: -ballRadius,
        dy: 2 + Math.random() * (0.75 * difficulty)
      });
    };

    const drawBall = (ball: Ball) => {
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ballRadius, 0, Math.PI * 2);
      ctx.fillStyle = "#ef4444";
      ctx.fill();
      ctx.closePath();
    };

    const drawPaddle = () => {
      ctx.beginPath();
      ctx.rect(
        paddleX,
        canvas.height - paddleHeight,
        paddleWidth,
        paddleHeight
      );
      ctx.fillStyle = "#3b82f6";
      ctx.fill();
      ctx.closePath();
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      spawnTimer++;
      if (spawnTimer > spawnRate) {
        spawnBall();
        spawnTimer = 0;

        if (spawnRate > 2) spawnRate -= 1;
      }

      // Paddle movement
      if (rightPressed.current && paddleX < canvas.width - paddleWidth) {
        paddleX += 6;
      } else if (leftPressed.current && paddleX > 0) {
        paddleX -= 6;
      }

      drawPaddle();

      balls = balls.filter((ball) => {
        ball.y += ball.dy;

        // Catch ball
        if (
          ball.y + ballRadius >= canvas.height - paddleHeight &&
          ball.x > paddleX &&
          ball.x < paddleX + paddleWidth
        ) {
          setScore((prev) => {
            const newScore = prev + 1;

            if (newScore >= winningScore) {
              setIsRunning(false);
              onGameEnd();
            }

            return newScore;
          });

          return false;
        }

        // Miss ball
        if (ball.y - ballRadius > canvas.height) {
          setLives((prev) => {
            const newLives = prev - 1;

            if (newLives <= 0) {
              setIsRunning(false);

            }

            return newLives;
          });

          return false;
        }

        drawBall(ball);
        return true;
      });

      if (isRunning) {
        animationRef.current = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      document.removeEventListener("keydown", keyDownHandler);
      document.removeEventListener("keyup", keyUpHandler);

      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isRunning, navigate, onGameEnd]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen  p-4">

      <div className="bg-white shadow-xl rounded-2xl p-6 w-[360px] text-center">

        <h1 className="text-2xl font-bold mb-4 text-gray-600">Attrape Les Balls</h1>

        {!isRunning && score === 0 && (
          <div className="mb-4 text-gray-600">
            <p>Utilise les touches ← →</p>
            <p>Attrape {winningScore} Balls</p>
            <p>Tu as {lives} vies</p>
          </div>
        )}
        {!isRunning && lives <= 0 && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-20">
            <div className="bg-white rounded-lg p-6 text-center shadow-xl">
              <h2 className="text-xl font-bold mb-4 text-gray-600">Game Over</h2>
              <button
                onClick={() => {
                  navigate("/");
                }}
                className="bg-blue-500 text-white px-4 py-2 rounded"
              >
                Quitter
              </button>
            </div>
          </div>
        )}

        {!isRunning && score==winningScore && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-20">
            <div className="bg-white rounded-lg p-6 text-center shadow-xl">
              <h2 className="text-xl font-bold mb-4 text-gray-600">Bien joué !</h2>
              <p className="mb-4 text-gray-600">Hésite pas à tester les autres jeux!</p>
              <button onClick={() => navigate("/")} className="bg-blue-500 text-white px-4 py-2 rounded">Quitter</button>
            </div>
          </div>
        )}

        <canvas
          ref={canvasRef}
          className="bg-gray-200 rounded-lg mx-auto"
        />

        <div className="flex justify-between mt-4 text-sm font-medium">
          <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded">
            Score: {score}/{winningScore}
          </div>
          <div className="bg-red-100 text-red-700 px-3 py-1 rounded">
            Lives: {lives}
          </div>
        </div>

        <button
          onClick={() => {
            setScore(0);
            setLives(3);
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


export default Jeu1;