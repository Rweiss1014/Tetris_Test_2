import { useEffect } from 'react';
import { useGameLogic } from './hooks/useGameLogic';
import { Board } from './components/Board';
import { NextPiece } from './components/NextPiece';
import { ScorePanel } from './components/ScorePanel';
import { Controls } from './components/Controls';
import { GameStatus } from './components/GameStatus';
import { DebugChecklist } from './components/DebugChecklist';
import { validatePieceDefinitions } from './types/tetris';

// Validate piece definitions on load
validatePieceDefinitions();

export default function App() {
  const {
    gameState,
    movePiece,
    rotatePiece,
    hardDrop,
    togglePause,
    resetGame,
    getGhostPosition,
  } = useGameLogic();

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState.status !== 'playing') {
        if (e.key === 'p' || e.key === 'P') {
          togglePause();
        }
        return;
      }

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          movePiece(-1, 0);
          break;
        case 'ArrowRight':
          e.preventDefault();
          movePiece(1, 0);
          break;
        case 'ArrowDown':
          e.preventDefault();
          movePiece(0, 1);
          break;
        case 'ArrowUp':
          e.preventDefault();
          rotatePiece();
          break;
        case ' ':
          e.preventDefault();
          hardDrop();
          break;
        case 'p':
        case 'P':
          e.preventDefault();
          togglePause();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.status, movePiece, rotatePiece, hardDrop, togglePause]);

  const ghostY = getGhostPosition();

  return (
    <div 
      className="min-h-screen flex items-center justify-center"
      style={{ 
        backgroundColor: '#0a0a0a',
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,0,0.03) 2px, rgba(0,255,0,0.03) 4px)',
      }}
    >
      <div className="flex flex-col items-center gap-6 p-8">
        {/* Title */}
        <div 
          className="text-[#0f0] tracking-widest mb-4"
          style={{ 
            fontFamily: 'monospace', 
            fontSize: '32px',
            textShadow: '0 0 10px rgba(0, 255, 0, 0.5)',
          }}
        >
          TETRIS
        </div>

        {/* Game Layout */}
        <div className="flex gap-8 items-start">
          {/* Left Panel */}
          <div className="flex flex-col gap-6">
            <ScorePanel 
              score={gameState.score} 
              level={gameState.level} 
              lines={gameState.linesCleared} 
            />
            <NextPiece pieceType={gameState.nextPiece} />
          </div>

          {/* Main Board */}
          <div className="relative">
            <Board 
              board={gameState.board} 
              currentPiece={gameState.currentPiece}
              ghostY={ghostY}
            />
            <GameStatus status={gameState.status} />
          </div>

          {/* Right Panel */}
          <div className="flex flex-col gap-6">
            <Controls 
              status={gameState.status}
              onPause={togglePause}
              onReset={resetGame}
            />
          </div>
        </div>

        {/* Footer Info */}
        <div 
          className="text-[#444] text-center mt-4"
          style={{ fontFamily: 'monospace', fontSize: '10px' }}
        >
          PIXEL-PERFECT RETRO TETRIS • PRESS P TO PAUSE
        </div>
      </div>

      {/* Debug Checklist */}
      <DebugChecklist />
    </div>
  );
}
