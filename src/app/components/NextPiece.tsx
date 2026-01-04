import { PieceType, PIECES, PIECE_COLORS } from '../types/tetris';

interface NextPieceProps {
  pieceType: PieceType;
}

export function NextPiece({ pieceType }: NextPieceProps) {
  const shape = PIECES[pieceType][0]; // Always show first rotation
  const color = PIECE_COLORS[pieceType];
  const cellSize = 20;
  
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="text-[#0f0] tracking-wider" style={{ fontFamily: 'monospace' }}>NEXT</div>
      <div 
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(4, ${cellSize}px)`,
          gridTemplateRows: `repeat(4, ${cellSize}px)`,
          gap: '1px',
          backgroundColor: '#000',
          border: '3px solid #444',
          padding: '4px',
        }}
      >
        {shape.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              style={{
                width: `${cellSize}px`,
                height: `${cellSize}px`,
                backgroundColor: cell ? color : '#111',
                border: cell ? '2px solid rgba(255,255,255,0.3)' : 'none',
                borderRight: cell ? '2px solid rgba(0,0,0,0.3)' : 'none',
                borderBottom: cell ? '2px solid rgba(0,0,0,0.3)' : 'none',
                boxSizing: 'border-box',
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}
