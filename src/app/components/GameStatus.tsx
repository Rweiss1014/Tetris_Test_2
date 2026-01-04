interface GameStatusProps {
  status: 'playing' | 'paused' | 'gameover';
}

export function GameStatus({ status }: GameStatusProps) {
  if (status === 'playing') return null;
  
  return (
    <div 
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', zIndex: 10 }}
    >
      <div 
        className="px-8 py-4 text-center"
        style={{ 
          border: '4px solid #444',
          backgroundColor: '#000',
          fontFamily: 'monospace',
        }}
      >
        {status === 'paused' && (
          <div className="text-[#0f0] tracking-widest text-2xl">PAUSED</div>
        )}
        {status === 'gameover' && (
          <>
            <div className="text-[#f00] tracking-widest text-2xl mb-2">GAME OVER</div>
            <div className="text-[#888] tracking-wider text-sm">Press RESET to play again</div>
          </>
        )}
      </div>
    </div>
  );
}
