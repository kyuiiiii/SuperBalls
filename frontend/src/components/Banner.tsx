import React from "react";
import banner from "../assets/balls2.png";

const Banner: React.FC = () => {
  return (
    <div className="pt-20 max-w-screen-2xl container mx-auto px-4 md:px-20 flex flex-col md:flex-row items-center gap-10">
      
      {/* Text Section */}
      <div className="w-full md:w-1/2 text-center md:text-left">
        <div className="space-y-6 md:space-y-10">
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold">
            Bonjour, bienvenue sur SuperBalls!
          </h1>

          <p className="text-base sm:text-lg md:text-xl font-semibold">
            Vous pouvez ici jouer à SuperBalls! Votre but? Finir 4 jeux le plus
            rapidement possible! Pourrez-vous surmonter le challenge et battre
            des records? Créez-vous un compte maintenant ou connectez-vous!
          </p>

        </div>
      </div>

      {/* Image Section */}
      <div className="w-full md:w-1/2 flex justify-center">
        <img
          src={banner}
          alt="SuperBalls Banner"
          className="w-52 sm:w-64 md:w-80 lg:w-96 h-auto"
        />
      </div>

    </div>
  );
};

export default Banner;