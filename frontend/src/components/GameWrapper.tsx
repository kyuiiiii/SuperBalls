import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Jeu1 from "./Jeu1";
import Jeu2 from "./Jeu2";
import Jeu3 from "./Jeu3";
import Jeu4 from "./Jeu4";

type GameType = "jeu1" | "jeu2" | "jeu3" | "jeu4";

const GameWrapper: React.FC = () => {
  const [activeGame, setActiveGame] = useState<GameType>("jeu1");
  const [isRunning, setIsRunning] = useState(true);
  const [hasWon, setHasWon] = useState(false);

  const navigate = useNavigate();

  const handleGameEnd = () => {
    switch (activeGame) {
      case "jeu1":
        setActiveGame("jeu2");
        break;
      case "jeu2":
        setActiveGame("jeu3");
        break;
      case "jeu3":
        setActiveGame("jeu4");
        break;
      case "jeu4":
        // Last game ended: show victory modal
        setIsRunning(false);
        setHasWon(true);
        break;
    }
  };

  return (
    <div className="flex flex-col items-center min-h-screen justify-center relative">
      {/* Render current game */}
      {activeGame === "jeu1" && <Jeu1 onGameEnd={handleGameEnd} />}
      {activeGame === "jeu2" && <Jeu2 onGameEnd={handleGameEnd} />}
      {activeGame === "jeu3" && <Jeu3 onGameEnd={handleGameEnd} />}
      {activeGame === "jeu4" && <Jeu4 onGameEnd={handleGameEnd} />}

      {/* Victory modal */}
      {!isRunning && hasWon && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-20">
          <div className="bg-white rounded-lg p-6 text-center shadow-xl">
            <h2 className="text-xl font-bold mb-4 text-gray-600">Victoire !</h2>
            <p className="mb-4 text-gray-600">Tu as fini le jeu!</p>
            <button
              onClick={() => navigate("/")}
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              Quitter
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameWrapper;