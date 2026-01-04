import { Board as BoardType, Piece, BOARD_WIDTH, BOARD_HEIGHT, CELL_SIZE, PIECE_COLORS, PIECES } from '../types/tetris';

interface BoardProps {
  board: BoardType;
  currentPiece: Piece | null;
  ghostY: number | null;
}

export function Board({ board, currentPiece, ghostY }: BoardProps) {
  // Create a display board that merges the locked pieces with the current piece
  const displayBoard: (string | null)[][] = board.map(row => row.map(cell => cell ? PIECE_COLORS[cell] : null));
  
  // Render ghost piece
  if (currentPiece && ghostY !== null) {
    const shape = PIECES[currentPiece.type][currentPiece.rotation];
    const ghostColor = PIECE_COLORS[currentPiece.type];
    
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const boardX = currentPiece.position.x + col;
          const boardY = ghostY + row;
          
          // Only render within visible bounds
          if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
            // Only show ghost if cell is empty
            if (!displayBoard[boardY][boardX]) {
              displayBoard[boardY][boardX] = ghostColor + '40'; // Semi-transparent
            }
          }
        }
      }
    }
  }
  
  // Render current piece
  if (currentPiece) {
    const shape = PIECES[currentPiece.type][currentPiece.rotation];
    const color = PIECE_COLORS[currentPiece.type];
    
    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const boardX = currentPiece.position.x + col;
          const boardY = currentPiece.position.y + row;
          
          // Only render cells within visible board bounds (allow negative y during spawn)
          if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
            displayBoard[boardY][boardX] = color;
          }
        }
      }
    }
  }
  
  return (
    <div 
      className="relative"
      style={{
        width: `${BOARD_WIDTH * CELL_SIZE}px`,
        height: `${BOARD_HEIGHT * CELL_SIZE}px`,
        backgroundColor: '#000',
        border: '4px solid #444',
        boxShadow: 'inset 0 0 0 2px #222',
        boxSizing: 'content-box',
      }}
    >
      {displayBoard.map((row, rowIndex) =>
        row.map((cell, colIndex) => (
          <div
            key={`${rowIndex}-${colIndex}`}
            style={{
              position: 'absolute',
              left: `${colIndex * CELL_SIZE}px`,
              top: `${rowIndex * CELL_SIZE}px`,
              width: `${CELL_SIZE}px`,
              height: `${CELL_SIZE}px`,
              backgroundColor: cell || '#111',
              border: cell ? '2px solid rgba(255,255,255,0.3)' : 'none',
              borderRight: cell ? '2px solid rgba(0,0,0,0.3)' : 'none',
              borderBottom: cell ? '2px solid rgba(0,0,0,0.3)' : 'none',
              boxSizing: 'border-box',
            }}
          />
        ))
      )}
    </div>
  );
}