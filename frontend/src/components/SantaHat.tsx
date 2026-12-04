import React from 'react';

interface SantaHatProps {
    size?: number;
    top?: string;
    left?: string;
    rotate?: number;
}

/**
 * Gorrito rojo navideño SVG para colocar sobre la cabeza de Smarty.
 */
export const SantaHat: React.FC<SantaHatProps> = ({
    size = 56,
    top = '-22px',
    left = '50%',
    rotate = -12
}) => {
    return (
        <svg
            width={size}
            height={size * 0.85}
            viewBox="0 0 80 68"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{
                position: 'absolute',
                top,
                left,
                transform: `translateX(-50%) rotate(${rotate}deg)`,
                pointerEvents: 'none',
                zIndex: 5,
                filter: 'drop-shadow(0 3px 6px rgba(0, 0, 0, 0.35))'
            }}
        >
            {/* Cuerpo rojo del gorro */}
            <path
                d="M16 46 C18 22, 34 8, 56 10 C64 11, 68 18, 66 26 C57 22, 50 28, 52 46 Z"
                fill="url(#santaRed)"
            />
            {/* Sombra sutil del pliegue */}
            <path
                d="M42 14 C50 18, 52 28, 50 44"
                stroke="#991b1b"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.35"
            />
            {/* Borde blanco peludito */}
            <rect
                x="11"
                y="42"
                width="46"
                height="13"
                rx="6.5"
                fill="#f8fafc"
                stroke="#e2e8f0"
                strokeWidth="1"
            />
            {/* Pompón blanco */}
            <circle cx="67" cy="24" r="7.5" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
            <defs>
                <linearGradient id="santaRed" x1="16" y1="10" x2="66" y2="46" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ef4444" />
                    <stop offset="60%" stopColor="#dc2626" />
                    <stop offset="100%" stopColor="#991b1b" />
                </linearGradient>
            </defs>
        </svg>
    );
};
