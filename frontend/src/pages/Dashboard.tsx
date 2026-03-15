import React from "react";
import { useNavigate } from "react-router-dom";

import attrapeBalls from "../assets/attrapeballsbis.png";
import bizarreBall from "../assets/bizarreballbis.png";
import flappyBall from "../assets/flappyballbis.png";
import casseBricks from "../assets/cassebricksbis.png";

const games = [
  { id: 1, name: "Attrape Ball", image: attrapeBalls },
  { id: 2, name: "Bizarre Ball", image: bizarreBall },
  { id: 3, name: "Flappy Ball", image: flappyBall },
  { id: 4, name: "Casse Bricks", image: casseBricks },
];

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <h1 className="text-3xl font-bold mb-8">Game Hub</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl">
        {games.map((game) => (
          <div
            key={game.id}
            className="bg-white shadow-lg rounded-lg flex flex-col items-center cursor-pointer hover:scale-105 transform transition"
            onClick={() => navigate(`/jeu/${game.id}`)}
          >
            <img
              src={game.image}
              alt={game.name}
              className="w-full h-56 object-cover rounded-t-lg"
            />

            <button className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-b-lg">
              {game.name}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;