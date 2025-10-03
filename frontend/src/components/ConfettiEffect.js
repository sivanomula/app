import React, { useEffect, useState } from 'react';

const ConfettiEffect = () => {
  const [confettiPieces, setConfettiPieces] = useState([]);

  useEffect(() => {
    // Generate confetti pieces
    const pieces = [];
    for (let i = 0; i < 100; i++) {
      pieces.push({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 3,
        color: ['#ec4899', '#fbbf24', '#8b5cf6', '#06d6a0', '#f72585'][Math.floor(Math.random() * 5)],
        size: Math.random() * 8 + 4
      });
    }
    setConfettiPieces(pieces);

    // Remove confetti after animation
    const timer = setTimeout(() => {
      setConfettiPieces([]);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="confetti" data-testid="confetti-effect">
      {confettiPieces.map((piece) => (
        <div
          key={piece.id}
          className="confetti-piece"
          style={{
            left: `${piece.left}%`,
            backgroundColor: piece.color,
            width: `${piece.size}px`,
            height: `${piece.size}px`,
            animationDelay: `${piece.delay}s`
          }}
        />
      ))}
      
      {/* Birthday balloons */}
      <div className="fixed top-10 left-10 animate-float" style={{ animationDuration: '3s' }}>
        <span className="text-6xl">🎈</span>
      </div>
      <div className="fixed top-20 right-10 animate-float" style={{ animationDuration: '4s', animationDelay: '1s' }}>
        <span className="text-6xl">🎈</span>
      </div>
      <div className="fixed top-32 left-1/2 animate-float" style={{ animationDuration: '3.5s', animationDelay: '0.5s' }}>
        <span className="text-6xl">🎉</span>
      </div>
    </div>
  );
};

export default ConfettiEffect;