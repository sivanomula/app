import React from 'react';
import { Sparkles } from 'lucide-react';

const MemoryJar = ({ memoryCount = 0 }) => {
  // Calculate fill percentage (max out at 100)
  const fillPercentage = Math.min((memoryCount / 100) * 100, 100);
  
  // Generate memory bubbles based on count
  const bubbles = [];
  const bubbleCount = Math.min(memoryCount, 15); // Max 15 visible bubbles
  
  for (let i = 0; i < bubbleCount; i++) {
    const size = Math.random() * 20 + 10; // 10-30px
    const left = Math.random() * 70 + 15; // 15-85%
    const bottom = Math.random() * 60 + 10; // 10-70%
    const delay = Math.random() * 5;
    
    bubbles.push({
      id: i,
      size,
      left,
      bottom,
      delay
    });
  }

  return (
    <div className="memory-jar" data-testid="memory-jar">
      {/* Jar Lid */}
      <div className="jar-lid">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
      </div>
      
      {/* Jar Container */}
      <div className="jar-container">
        {/* Memory Bubbles */}
        {bubbles.map((bubble) => (
          <div
            key={bubble.id}
            className="memory-bubble"
            style={{
              width: `${bubble.size}px`,
              height: `${bubble.size}px`,
              left: `${bubble.left}%`,
              bottom: `${bubble.bottom}%`,
              animationDelay: `${bubble.delay}s`
            }}
          />
        ))}
        
        {/* Fill Level Indicator */}
        <div 
          className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-pink-200/50 to-transparent transition-all duration-1000 ease-out"
          style={{ height: `${fillPercentage}%` }}
        />
        
        {/* Sparkle Effects */}
        {memoryCount > 0 && (
          <div className="absolute inset-0">
            {[...Array(Math.min(memoryCount, 10))].map((_, i) => (
              <Sparkles
                key={i}
                className="absolute text-yellow-300 opacity-60 animate-pulse"
                style={{
                  left: `${Math.random() * 80 + 10}%`,
                  top: `${Math.random() * 80 + 10}%`,
                  fontSize: `${Math.random() * 8 + 8}px`,
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${Math.random() * 2 + 2}s`
                }}
              />
            ))}
          </div>
        )}
        
        {/* Empty State Message */}
        {memoryCount === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-primary/40">
              <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm font-medium">Empty jar</p>
              <p className="text-xs">Add memories!</p>
            </div>
          </div>
        )}
      </div>
      
      {/* Magical Glow Effect */}
      {memoryCount > 10 && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-200/20 to-transparent animate-pulse"></div>
        </div>
      )}
    </div>
  );
};

export default MemoryJar;