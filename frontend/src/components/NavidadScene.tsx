import React from 'react';

/**
 * Escena navideña animada:
 * - Estrella de Belén animada arriba a la izquierda
 * - Nieve continua en todo el pie de página
 * - Regalos navideños en la nieve (izquierda y junto al árbol)
 * - Cabaña con chimenea humeante y árbol con luces azules abajo a la derecha
 */
export const NavidadScene: React.FC = () => {
    return (
        <>
            <style>{`
                @keyframes blueLightBlink1 {
                    0%, 100% { opacity: 1; filter: drop-shadow(0 0 5px #38bdf8); }
                    50% { opacity: 0.25; filter: none; }
                }
                @keyframes blueLightBlink2 {
                    0%, 100% { opacity: 0.3; filter: none; }
                    50% { opacity: 1; filter: drop-shadow(0 0 6px #60a5fa); }
                }
                @keyframes chimneySmoke {
                    0% { transform: translateY(0) scale(0.8); opacity: 0.65; }
                    100% { transform: translateY(-24px) translateX(6px) scale(1.6); opacity: 0; }
                }
                @keyframes cabinWindowGlow {
                    0%, 100% { opacity: 0.95; }
                    50% { opacity: 0.72; }
                }
                @keyframes starPulse {
                    0%, 100% { transform: scale(1); opacity: 0.92; }
                    50% { transform: scale(1.12); opacity: 1; }
                }
                @keyframes bethlehemGlow {
                    0%, 100% { transform: scale(1) rotate(0deg); filter: drop-shadow(0 0 12px rgba(250, 204, 21, 0.85)); }
                    50% { transform: scale(1.08) rotate(3deg); filter: drop-shadow(0 0 22px rgba(253, 224, 71, 1)); }
                }
                @keyframes bethlehemRays {
                    0%, 100% { opacity: 0.55; transform: scale(0.95); }
                    50% { opacity: 1; transform: scale(1.1); }
                }
                @keyframes skyStarTwinkle {
                    0%, 100% { opacity: 0.25; transform: scale(0.85); }
                    50% { opacity: 0.95; transform: scale(1.2); }
                }
            `}</style>

            {/* Estrellitas parpadeantes en la parte superior negra del cielo */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                height: '45vh',
                pointerEvents: 'none',
                zIndex: 1
            }}>
                {Array.from({ length: 28 }).map((_, i) => {
                    const left = (i * 41 + 7) % 98;
                    const top = (i * 29 + 5) % 90;
                    const size = 1.5 + (i % 3);
                    const dur = 2.2 + (i % 5) * 0.7;
                    const delay = -((i * 0.8) % 4);
                    return (
                        <div
                            key={i}
                            style={{
                                position: 'absolute',
                                left: `${left}%`,
                                top: `${top}%`,
                                width: `${size}px`,
                                height: `${size}px`,
                                borderRadius: '50%',
                                backgroundColor: i % 4 === 0 ? '#bae6fd' : '#fef9c3',
                                animation: `skyStarTwinkle ${dur}s ease-in-out ${delay}s infinite`
                            }}
                        />
                    );
                })}
            </div>

            {/* Estrella de Belén animada arriba a la izquierda */}
            <div
                style={{
                    position: 'fixed',
                    top: '20px',
                    left: '26px',
                    width: '88px',
                    height: '88px',
                    pointerEvents: 'none',
                    zIndex: 2
                }}
            >
                <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <radialGradient id="bethlehemHalo" cx="50%" cy="45%" r="50%">
                            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.65" />
                            <stop offset="55%" stopColor="#facc15" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
                        </radialGradient>
                        <linearGradient id="bethlehemGold" x1="20" y1="10" x2="90" y2="100" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#fef9c3" />
                            <stop offset="50%" stopColor="#fde047" />
                            <stop offset="100%" stopColor="#eab308" />
                        </linearGradient>
                    </defs>

                    {/* Halo luminoso */}
                    <circle
                        cx="54"
                        cy="50"
                        r="48"
                        fill="url(#bethlehemHalo)"
                        style={{ transformOrigin: '54px 50px', animation: 'bethlehemRays 2.6s ease-in-out infinite' }}
                    />

                    {/* Destello de 4 puntas (Estrella de Belén) */}
                    <g style={{ transformOrigin: '54px 50px', animation: 'bethlehemGlow 3s ease-in-out infinite' }}>
                        {/* Rayos diagonales suaves */}
                        <path d="M54 24 L60 44 L80 50 L60 56 L54 76 L48 56 L28 50 L48 44 Z" fill="#fef08a" opacity="0.7" />
                        {/* Cruz principal alargada (clásica de Belén, cola larga hacia abajo) */}
                        <path
                            d="M54 8 L58 44 L94 50 L58 56 L54 110 L50 56 L14 50 L50 44 Z"
                            fill="url(#bethlehemGold)"
                        />
                        {/* Núcleo brillante */}
                        <circle cx="54" cy="50" r="6" fill="#ffffff" />
                    </g>
                </svg>
            </div>

            {/* Nieve continua en todo el pie de página */}
            <div
                style={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '44px',
                    pointerEvents: 'none',
                    zIndex: 2
                }}
            >
                <svg
                    viewBox="0 0 1440 60"
                    preserveAspectRatio="none"
                    width="100%"
                    height="100%"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <defs>
                        <linearGradient id="footerSnowGrad" x1="0" y1="0" x2="0" y2="60" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#f8fafc" />
                            <stop offset="100%" stopColor="#cbd5e1" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M0 24 Q180 6 360 22 Q540 36 720 18 Q900 4 1080 22 Q1260 36 1440 16 L1440 60 L0 60 Z"
                        fill="url(#footerSnowGrad)"
                    />
                </svg>
            </div>

            {/* Regalos en la esquina inferior izquierda sobre la nieve */}
            <div
                style={{
                    position: 'fixed',
                    bottom: '12px',
                    left: '22px',
                    width: '105px',
                    height: '70px',
                    pointerEvents: 'none',
                    zIndex: 3,
                    filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.45))'
                }}
            >
                <svg viewBox="0 0 110 75" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Regalo rojo grande */}
                    <rect x="8" y="28" width="38" height="36" rx="3" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
                    <rect x="5" y="22" width="44" height="9" rx="2" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
                    <rect x="24" y="22" width="6" height="42" fill="#fde047" />
                    <rect x="8" y="42" width="38" height="6" fill="#fde047" />
                    {/* Moño */}
                    <path d="M27 22 C20 12, 13 18, 22 22 Z" fill="#fde047" />
                    <path d="M27 22 C34 12, 41 18, 32 22 Z" fill="#fde047" />

                    {/* Regalo azul mediano */}
                    <rect x="54" y="38" width="30" height="28" rx="3" fill="#2563eb" stroke="#1e40af" strokeWidth="1.5" />
                    <rect x="52" y="33" width="34" height="8" rx="2" fill="#3b82f6" stroke="#1e40af" strokeWidth="1.5" />
                    <rect x="66" y="33" width="5" height="33" fill="#f8fafc" />
                    <rect x="54" y="49" width="30" height="5" fill="#f8fafc" />
                    <path d="M68 33 C63 25, 57 30, 65 33 Z" fill="#f8fafc" />
                    <path d="M69 33 C74 25, 80 30, 72 33 Z" fill="#f8fafc" />
                </svg>
            </div>

            {/* Cabaña + Árbol con luces azules + Regalos en la esquina inferior derecha */}
            <div
                style={{
                    position: 'fixed',
                    bottom: '10px',
                    right: '16px',
                    width: '250px',
                    height: '150px',
                    pointerEvents: 'none',
                    zIndex: 3,
                    opacity: 0.94,
                    filter: 'drop-shadow(0 6px 16px rgba(0, 0, 0, 0.45))'
                }}
            >
                <svg viewBox="0 0 265 160" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Humo animado de la chimenea */}
                    <circle cx="88" cy="58" r="4" fill="#cbd5e1" style={{ animation: 'chimneySmoke 2.8s ease-out infinite' }} />
                    <circle cx="91" cy="52" r="5" fill="#e2e8f0" style={{ animation: 'chimneySmoke 2.8s ease-out 0.9s infinite' }} />
                    <circle cx="89" cy="48" r="4.5" fill="#f1f5f9" style={{ animation: 'chimneySmoke 2.8s ease-out 1.8s infinite' }} />

                    {/* Chimenea */}
                    <rect x="82" y="64" width="11" height="22" rx="1.5" fill="#475569" />
                    <rect x="80" y="62" width="15" height="4" rx="1.5" fill="#f8fafc" />

                    {/* Cabaña (cuerpo) */}
                    <rect x="34" y="92" width="68" height="48" rx="3" fill="#5c3a21" stroke="#3e2715" strokeWidth="1.5" />
                    <line x1="34" y1="104" x2="102" y2="104" stroke="#3e2715" strokeWidth="1" opacity="0.5" />
                    <line x1="34" y1="116" x2="102" y2="116" stroke="#3e2715" strokeWidth="1" opacity="0.5" />
                    <line x1="34" y1="128" x2="102" y2="128" stroke="#3e2715" strokeWidth="1" opacity="0.5" />

                    {/* Puerta */}
                    <rect x="44" y="114" width="15" height="26" rx="2" fill="#3e2715" />
                    <circle cx="56" cy="127" r="1.4" fill="#fbbf24" />

                    {/* Ventana cálida */}
                    <rect
                        x="69"
                        y="105"
                        width="22"
                        height="18"
                        rx="2"
                        fill="#fde047"
                        stroke="#3e2715"
                        strokeWidth="2"
                        style={{ animation: 'cabinWindowGlow 3s ease-in-out infinite' }}
                    />
                    <line x1="80" y1="105" x2="80" y2="123" stroke="#3e2715" strokeWidth="1.5" />
                    <line x1="69" y1="114" x2="91" y2="114" stroke="#3e2715" strokeWidth="1.5" />

                    {/* Techo de la cabaña con nieve */}
                    <path d="M24 96 L68 62 L112 96 Z" fill="#334155" stroke="#1e293b" strokeWidth="1.5" />
                    <path d="M22 96 Q45 86 68 60 Q91 86 114 96 Q104 100 94 94 Q80 84 68 68 Q56 84 42 94 Q32 100 22 96 Z" fill="#f8fafc" />

                    {/* Tronco del árbol */}
                    <rect x="164" y="124" width="14" height="20" rx="2" fill="#4a2e16" />

                    {/* Árbol de Navidad */}
                    <path d="M126 126 L171 78 L216 126 Z" fill="#0f5132" stroke="#0b3b24" strokeWidth="1.2" />
                    <path d="M134 102 L171 58 L208 102 Z" fill="#146c43" stroke="#0f5132" strokeWidth="1.2" />
                    <path d="M144 78 L171 40 L198 78 Z" fill="#198754" stroke="#146c43" strokeWidth="1.2" />
                    <path d="M161 52 Q171 42 181 52 Q175 56 171 50 Q167 56 161 52 Z" fill="#e2e8f0" opacity="0.85" />

                    {/* Estrella en la punta */}
                    <polygon
                        points="171,26 174,33 181,33 175,37 177,44 171,40 165,44 167,37 161,33 168,33"
                        fill="#93c5fd"
                        stroke="#e0f2fe"
                        strokeWidth="1"
                        style={{ transformOrigin: '171px 35px', animation: 'starPulse 2s ease-in-out infinite' }}
                    />

                    {/* Luces azules parpadeando */}
                    <circle cx="163" cy="64" r="3" fill="#38bdf8" style={{ animation: 'blueLightBlink1 1.6s ease-in-out infinite' }} />
                    <circle cx="179" cy="68" r="2.8" fill="#60a5fa" style={{ animation: 'blueLightBlink2 1.6s ease-in-out infinite' }} />
                    <circle cx="154" cy="86" r="3.2" fill="#60a5fa" style={{ animation: 'blueLightBlink2 1.8s ease-in-out 0.3s infinite' }} />
                    <circle cx="172" cy="82" r="3" fill="#93c5fd" style={{ animation: 'blueLightBlink1 1.5s ease-in-out 0.2s infinite' }} />
                    <circle cx="189" cy="90" r="3" fill="#38bdf8" style={{ animation: 'blueLightBlink1 1.7s ease-in-out 0.6s infinite' }} />
                    <circle cx="145" cy="110" r="3.2" fill="#38bdf8" style={{ animation: 'blueLightBlink1 1.9s ease-in-out 0.4s infinite' }} />
                    <circle cx="164" cy="106" r="3" fill="#60a5fa" style={{ animation: 'blueLightBlink2 1.6s ease-in-out 0.5s infinite' }} />
                    <circle cx="182" cy="112" r="3.2" fill="#93c5fd" style={{ animation: 'blueLightBlink1 1.8s ease-in-out 0.1s infinite' }} />
                    <circle cx="198" cy="116" r="2.8" fill="#38bdf8" style={{ animation: 'blueLightBlink2 1.5s ease-in-out 0.7s infinite' }} />
                    <circle cx="155" cy="120" r="2.8" fill="#93c5fd" style={{ animation: 'blueLightBlink2 1.7s ease-in-out 0.2s infinite' }} />
                    <circle cx="176" cy="121" r="3" fill="#60a5fa" style={{ animation: 'blueLightBlink1 1.6s ease-in-out 0.8s infinite' }} />

                    {/* Regalos junto al árbol (lado inferior derecho) */}
                    <rect x="200" y="132" width="22" height="19" rx="2" fill="#dc2626" stroke="#991b1b" strokeWidth="1.2" />
                    <rect x="198" y="128" width="26" height="6" rx="1.5" fill="#ef4444" stroke="#991b1b" strokeWidth="1.2" />
                    <rect x="209" y="128" width="4" height="23" fill="#fde047" />
                    <rect x="200" y="140" width="22" height="3.5" fill="#fde047" />

                    <rect x="225" y="136" width="18" height="16" rx="2" fill="#0284c7" stroke="#075985" strokeWidth="1.2" />
                    <rect x="224" y="133" width="20" height="5" rx="1.5" fill="#38bdf8" stroke="#075985" strokeWidth="1.2" />
                    <rect x="232" y="133" width="3.5" height="19" fill="#f8fafc" />
                </svg>
            </div>
        </>
    );
};
