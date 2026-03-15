"use client";
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

type Ball = {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  isTarget: boolean;
};

type TestProps = {
  onGameEnd: () => void;
  difficulty?: number;
};

const Jeu2: React.FC<TestProps> = ({ onGameEnd, difficulty = 3 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [hasWon, setHasWon] = useState(false);
  const [lives, setLives] = useState(3);

  const navigate = useNavigate();

  useEffect(() => {
    if (!isRunning) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const width = parent.clientWidth;
      const height = width * 0.66; // keep 3:2 ratio

      canvas.width = width;
      canvas.height = height;
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const ballRadius = 20;
    const ballCount = 120;
    const maxSpeed = 0.75 * (0.4*difficulty);

    let hitTarget = false;
    let nextId = 0;

    // Pick one random index to be the target
    const targetIndex = Math.floor(Math.random() * ballCount);

    const balls: Ball[] = Array.from({ length: ballCount }, (_, index) => ({
      id: nextId++,
      x: Math.random() * (canvas.width - ballRadius * 2) + ballRadius,
      y: Math.random() * (canvas.height - ballRadius * 2) + ballRadius,
      dx: Math.random() * maxSpeed * 2 - maxSpeed,
      dy: Math.random() * maxSpeed * 2 - maxSpeed,
      isTarget: index === targetIndex,
    }));

    const drawBall = (ball: Ball) => {
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ballRadius, 0, Math.PI * 2);
      ctx.fillStyle = ball.isTarget ? "#a33f3f" : "#dd0000"; // Target is green
      ctx.fill();
      ctx.closePath();
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      balls.forEach((ball) => {
        drawBall(ball);

        ball.x += ball.dx;
        ball.y += ball.dy;

        // Wrap horizontally
        if (ball.x - ballRadius > canvas.width) {
          ball.x = -ballRadius;
        } else if (ball.x + ballRadius < 0) {
          ball.x = canvas.width + ballRadius;
        }

        // Wrap vertically
        if (ball.y - ballRadius > canvas.height) {
          ball.y = -ballRadius;
        } else if (ball.y + ballRadius < 0) {
          ball.y = canvas.height + ballRadius;
        }

        ball.x += ball.dx;
        ball.y += ball.dy;
      });

      animationRef.current = requestAnimationFrame(draw);
    };

    const handleClick = (e: MouseEvent) => {
      if (hasWon) return;

      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      balls.forEach((ball) => {
        const distance = Math.sqrt(
          (clickX - ball.x) ** 2 + (clickY - ball.y) ** 2
        );

        if (distance <= ballRadius && ball.isTarget) {
          // 🎯 Target ball clicked
          hitTarget=true;
          setHasWon(true);
          setIsRunning(false);
          onGameEnd();
          if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
          }
        }
      });
      if(!hitTarget){
        setLives((prev) => {
            const newLives = prev - 1;
            if (newLives <= 0) {
              setIsRunning(false);
            }
            return newLives;
          });
      }
    };

    canvas.addEventListener("click", handleClick);

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      canvas.removeEventListener("click", handleClick);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [isRunning, hasWon]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="bg-white shadow-xl rounded-2xl p-6 w-full max-w-xl text-center">

        <h1 className="text-2xl font-bold mb-4 text-gray-600">
          Trouve La Bizarre Ball
        </h1>

        {!isRunning && (
          <div className="mb-4 text-gray-600">
            <p>Clique sur la ball différente</p>
            <p>Tu as 3 vies</p>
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

        {!isRunning && hasWon && (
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
          className="bg-gray-200 rounded-lg mx-auto w-full"
        />

        <div className="flex justify-between mt-4 text-sm font-medium">
          <div className="bg-red-100 text-red-700 px-3 py-1 rounded">
            Lives: {lives}
          </div>
        </div>

        <button
          onClick={() => {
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

export default Jeu2;