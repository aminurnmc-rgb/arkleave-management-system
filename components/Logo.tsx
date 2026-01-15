
import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

const Logo: React.FC<LogoProps> = ({ className = "", size = 80 }) => {
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <svg 
        width={size} 
        height={size * 0.8} 
        viewBox="0 0 240 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg" 
        className="drop-shadow-md transition-transform hover:scale-105"
      >
        {/* ARK Main Text - Forest Green */}
        <g filter="drop-shadow(0px 2px 2px rgba(0,0,0,0.2))">
          {/* Letter A */}
          <path d="M40 85L65 25L90 85H78L72 70H58L52 85H40ZM65 40L61 60H69L65 40Z" fill="#3D7A51" stroke="#1A3C25" strokeWidth="1.5"/>
          {/* Question Mark on A */}
          <text x="35" y="35" fill="#A5D6A7" fontFamily="Arial" fontSize="24" fontWeight="black" stroke="#1A3C25" strokeWidth="0.5">?</text>
          
          {/* Letter R */}
          <path d="M100 85V25H130C140 25 145 30 145 40C145 50 140 55 130 55L145 85H132L118 55H112V85H100ZM112 45H125C130 45 133 43 133 40C133 37 130 35 125 35H112V45Z" fill="#3D7A51" stroke="#1A3C25" strokeWidth="1.5"/>
          {/* Percentage Sign in R loop */}
          <rect x="115" y="32" width="18" height="15" rx="2" fill="white" fillOpacity="0.8" />
          <text x="117" y="44" fill="#1A3C25" fontFamily="Arial" fontSize="12" fontWeight="black">%</text>

          {/* Letter K */}
          <path d="M160 85V25H172V50L195 25H210L185 55L210 85H195L172 60V85H160Z" fill="#3D7A51" stroke="#1A3C25" strokeWidth="1.5"/>
          {/* Calculator Icon on K */}
          <rect x="155" y="55" width="22" height="28" rx="3" fill="#E8F5E9" stroke="#1A3C25" strokeWidth="1.5" />
          <rect x="159" y="59" width="14" height="6" rx="1" fill="#3D7A51" />
          <text x="160" y="78" fill="#3D7A51" fontFamily="Arial" fontSize="10" fontWeight="black">+ =</text>
        </g>
      </svg>
    </div>
  );
};

export default Logo;
