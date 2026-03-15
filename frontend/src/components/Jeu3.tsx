"use client";
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const gravity = 0.5;
const djump = -8;
const pipe_width = 60;
const gap = 150;
const pipe_speed = 2;

type Pipe = {
  x: number;
  top: number;
};

type TestProps = {
  onGameEnd: () => void;
  winningScore?: number;
  difficulty?: number;
};

const Jeu3: React.FC<TestProps> = ({ onGameEnd, difficulty = 3, winningScore = difficulty*4 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);

  const birdY = useRef(200);
  const velocity = useRef(0);
  const pipes = useRef<Pipe[]>([]);
  const scoreRef = useRef(0);

  const widthRef = useRef(400);
  const heightRef = useRef(500);

  const [score, setScore] = useState(0);
  const [isRunning, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const [lives, setLives] = useState(1);
  const [hasWon, setWon] = useState(false);

  const navigate = useNavigate();

  const birdX = () => widthRef.current * 0.2;
  const birdRadius = () => Math.max(10, widthRef.current * 0.03);

  const spawnPipe = () => {
    const top =
      Math.random() * (heightRef.current - gap - 100) + 50;
    pipes.current.push({ x: widthRef.current, top });
  };

  const jump = () => {
    if (!started) {
      startGame();
      setStarted(true);
      return;
    }
    if (!isRunning) return;
    velocity.current = djump;
  };

  const startGame = () => {
    birdY.current = heightRef.current / 2;
    velocity.current = 0;
    pipes.current = [];
    scoreRef.current = 0;

    setScore(0);
    setRunning(true);
    setWon(false);
  };

  useEffect(() => {
    if (!isRunning) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const w = parent.clientWidth;
      const h = w * 1.25; // vertical gameplay ratio

      canvas.width = w;
      canvas.height = h;

      widthRef.current = w;
      heightRef.current = h;
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    spawnPipe();

    const loop = () => {
      ctx.clearRect(0, 0, widthRef.current, heightRef.current);

      // Bird physics
      velocity.current += gravity;
      birdY.current += velocity.current;

      // Move pipes
      pipes.current.forEach((pipe) => (pipe.x -= pipe_speed));

      // Remove offscreen pipes
      if (pipes.current[0]?.x < -pipe_width) {
        pipes.current.shift();
        spawnPipe();
        scoreRef.current++;
        setScore(scoreRef.current);

        if (scoreRef.current >= winningScore) {
          cancelAnimationFrame(animationRef.current!);
          setRunning(false);
          setWon(true);
          onGameEnd();
          return;
        }
      }

      // Draw pipes
      ctx.fillStyle = "green";
      pipes.current.forEach((pipe) => {
        ctx.fillRect(pipe.x, 0, pipe_width, pipe.top);
        ctx.fillRect(pipe.x, pipe.top + gap, pipe_width, heightRef.current);
      });

      // Draw bird
      ctx.beginPath();
      ctx.arc(birdX(), birdY.current, birdRadius(), 0, Math.PI * 2);
      ctx.fillStyle = "yellow";
      ctx.fill();
      ctx.closePath();

      // Collision detection
      for (const pipe of pipes.current) {
        if (
          birdX() + birdRadius() > pipe.x &&
          birdX() - birdRadius() < pipe.x + pipe_width
        ) {
          if (
            birdY.current - birdRadius() < pipe.top ||
            birdY.current + birdRadius() > pipe.top + gap
          ) {
            cancelAnimationFrame(animationRef.current!);
            setLives((prev) => {
              const newLives = prev - 1;
              if (newLives <= 0) setRunning(false);
              return newLives;
            });
            return;
          }
        }
      }

      // Check boundaries
      if (birdY.current > heightRef.current || birdY.current < 0) {
        cancelAnimationFrame(animationRef.current!);
        setLives((prev) => {
          const newLives = prev - 1;
          if (newLives <= 0) setRunning(false);
          return newLives;
        });
        return;
      }

      animationRef.current = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [isRunning, winningScore]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === "Space") jump();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="bg-white shadow-xl rounded-2xl p-6 w-full max-w-md text-center">
        <h1 className="text-2xl font-bold mb-4 text-gray-600">Flappy Ball</h1>

        {!isRunning && score === 0 && (
          <div className="mb-4 text-gray-600">
            <p>Appuie sur Espace pour voler</p>
            <p>Passe à travers les tuyaux</p>
            <p>Tu n'as qu'1 seule vie</p>
            <p>Score pour gagner: {winningScore}</p>
          </div>
        )}

        {!isRunning && lives <= 0 && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-20">
            <div className="bg-white rounded-lg p-6 text-center shadow-xl">
              <h2 className="text-xl font-bold mb-4 text-gray-600">
                Game Over
              </h2>
              <button
                onClick={() => navigate("/")}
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

        
        <canvas ref={canvasRef} className="bg-gray-200 rounded-lg mx-auto w-full" />

        <div className="flex justify-between mt-4 text-sm font-medium">
          <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded">
            Score: {score}/{winningScore}
          </div>
        </div>

        {!started && !isRunning && (
          <div className="mt-4">
            <p className="mb-2 text-gray-500">Press SPACE to start the game</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Jeu3;