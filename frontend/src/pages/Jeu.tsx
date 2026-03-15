import React, { useState } from "react";
import { useParams } from "react-router-dom";

import Jeu1 from "../components/Jeu1";
import Jeu2 from "../components/Jeu2";
import Jeu3 from "../components/Jeu3";
import Jeu4 from "../components/Jeu4";

const TestJeu: React.FC = () => {
  const { id } = useParams();
  const [isRunning, setIsRunning] = useState(false);

  const renderGame = () => {
    const gameProps = {
      onGameEnd: () => setIsRunning(false),
    };

    switch (id) {
      case "1":
        return <Jeu1 {...gameProps} />;
      case "2":
        return <Jeu2 {...gameProps} />;
      case "3":
        return <Jeu3 {...gameProps} />;
      case "4":
        return <Jeu4 {...gameProps} />;
      default:
        return <div>Game not found</div>;
    }
  };

  return (
    <div className="flex flex-col items-center justify-start min-h-screen pt-8">
        {renderGame()}
    </div>
  );
};

export default TestJeu;