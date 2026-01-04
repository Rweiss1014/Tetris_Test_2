import { useState, useCallback, useEffect, useRef } from 'react';
import {
  GameState,
  Piece,
  PieceType,
  Board,
  BOARD_WIDTH,
  BOARD_HEIGHT,
  PIECES,
} from '../types/tetris';

const DEBUG_MODE = true; // Toggle debug logging

function log(...args: any[]) {
  if (DEBUG_MODE) {
    console.log('[Tetris Debug]', ...args);
  }
}

// Create empty board
function createEmptyBoard(): Board {
  return Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(null));
}

// Get random piece type
function getRandomPieceType(): PieceType {
  const types: PieceType[] = ['I', 'O', 'T', 'L', 'J', 'S', 'Z'];
  return types[Math.floor(Math.random() * types.length)];
}

// Create new piece at spawn position (y: -1 for smooth entry)
function createPiece(type: PieceType): Piece {
  return {
    type,
    rotation: 0,
    position: { x: 3, y: -1 }, // Spawn slightly above visible board
  };
}

// Get shape matrix for current piece rotation
function getShape(piece: Piece): number[][] {
  return PIECES[piece.type][piece.rotation];
}

// Check if move is valid
function isValidMove(piece: Piece, board: Board): boolean {
  const shape = getShape(piece);
  
  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        const boardX = piece.position.x + col;
        const boardY = piece.position.y + row;
        
        // Check left and right boundaries
        if (boardX < 0 || boardX >= BOARD_WIDTH) {
          return false;
        }
        
        // Check bottom boundary
        if (boardY >= BOARD_HEIGHT) {
          return false;
        }
        
        // Only check collision with board if piece is in visible area
        // Cells above row 0 (negative y) should not collide with board array
        if (boardY >= 0) {
          if (board[boardY][boardX] !== null) {
            return false;
          }
        }
      }
    }
  }
  
  return true;
}

// Lock piece into board
function lockPiece(piece: Piece, board: Board): Board {
  const newBoard = board.map(row => [...row]);
  const shape = getShape(piece);
  
  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        const boardX = piece.position.x + col;
        const boardY = piece.position.y + row;
        
        // Only lock cells within visible board bounds
        if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
          newBoard[boardY][boardX] = piece.type;
        }
      }
    }
  }
  
  return newBoard;
}

// Clear completed lines and return new board + lines cleared
function clearLines(board: Board): { board: Board; linesCleared: number } {
  const newBoard: Board = [];
  let linesCleared = 0;
  const clearedRows: number[] = [];
  
  for (let row = 0; row < board.length; row++) {
    if (board[row].every(cell => cell !== null)) {
      linesCleared++;
      clearedRows.push(row);
    } else {
      newBoard.push([...board[row]]);
    }
  }
  
  // Add empty rows at top
  while (newBoard.length < BOARD_HEIGHT) {
    newBoard.unshift(Array(BOARD_WIDTH).fill(null));
  }
  
  if (DEBUG_MODE && linesCleared > 0) {
    log(`Cleared ${linesCleared} lines at rows:`, clearedRows);
  }
  
  return { board: newBoard, linesCleared };
}

// Calculate score based on lines cleared
function calculateScore(linesCleared: number, level: number): number {
  const baseScores = [0, 40, 100, 300, 1200];
  return baseScores[linesCleared] * level;
}

// Check if newly spawned piece overlaps with existing blocks
function checkGameOver(piece: Piece, board: Board): boolean {
  const shape = getShape(piece);
  
  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col]) {
        const boardX = piece.position.x + col;
        const boardY = piece.position.y + row;
        
        // Check overlap only in visible rows
        if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
          if (board[boardY][boardX] !== null) {
            log('Game Over: Spawn overlap detected at', { x: boardX, y: boardY });
            return true;
          }
        }
      }
    }
  }
  
  return false;
}

export function useGameLogic() {
  // All hooks must be called in consistent order every render
  const [gameState, setGameState] = useState<GameState>({
    board: createEmptyBoard(),
    currentPiece: null,
    nextPiece: getRandomPieceType(),
    score: 0,
    level: 1,
    linesCleared: 0,
    status: 'playing',
  });
  
  const dropIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastDropTimeRef = useRef<number>(Date.now());

  // Get drop interval based on level
  const getDropInterval = useCallback((level: number) => {
    return Math.max(100, 1000 - (level - 1) * 100);
  }, []);

  // Spawn new piece
  const spawnNewPiece = useCallback(() => {
    setGameState(prev => {
      const newPiece = createPiece(prev.nextPiece);
      const nextPieceType = getRandomPieceType();
      
      log('Spawning piece:', newPiece.type, 'at position:', newPiece.position);
      
      // Check for game over
      if (checkGameOver(newPiece, prev.board)) {
        log('Game Over triggered');
        return {
          ...prev,
          currentPiece: newPiece,
          nextPiece: nextPieceType,
          status: 'gameover' as const,
        };
      }
      
      return {
        ...prev,
        currentPiece: newPiece,
        nextPiece: nextPieceType,
      };
    });
  }, []);

  // Move piece
  const movePiece = useCallback((dx: number, dy: number) => {
    setGameState(prev => {
      if (!prev.currentPiece || prev.status !== 'playing') return prev;
      
      const newPiece: Piece = {
        ...prev.currentPiece,
        position: {
          x: prev.currentPiece.position.x + dx,
          y: prev.currentPiece.position.y + dy,
        },
      };
      
      if (isValidMove(newPiece, prev.board)) {
        return { ...prev, currentPiece: newPiece };
      }
      
      // If moving down failed, lock the piece immediately
      if (dy > 0) {
        log('Piece cannot move down, locking immediately');
        const lockedBoard = lockPiece(prev.currentPiece, prev.board);
        const { board: clearedBoard, linesCleared } = clearLines(lockedBoard);
        const points = calculateScore(linesCleared, prev.level);
        const totalLines = prev.linesCleared + linesCleared;
        const newLevel = Math.floor(totalLines / 10) + 1;
        
        if (linesCleared > 0) {
          log(`Cleared ${linesCleared} lines, awarded ${points} points, new score: ${prev.score + points}`);
        }
        
        return {
          ...prev,
          board: clearedBoard,
          currentPiece: null,
          score: prev.score + points,
          linesCleared: totalLines,
          level: newLevel,
        };
      }
      
      return prev;
    });
  }, []);

  // Rotate piece
  const rotatePiece = useCallback(() => {
    setGameState(prev => {
      if (!prev.currentPiece || prev.status !== 'playing') return prev;
      
      const newRotation = (prev.currentPiece.rotation + 1) % 4;
      let newPiece: Piece = {
        ...prev.currentPiece,
        rotation: newRotation,
      };
      
      // Try rotation at current position
      if (isValidMove(newPiece, prev.board)) {
        log('Rotation successful at current position');
        return { ...prev, currentPiece: newPiece };
      }
      
      // Wall kick: try offsets
      const offsets = [
        { x: -1, y: 0 },
        { x: 1, y: 0 },
        { x: -2, y: 0 },
        { x: 2, y: 0 },
        { x: 0, y: -1 },
      ];
      
      for (const offset of offsets) {
        const kickedPiece: Piece = {
          ...newPiece,
          position: {
            x: newPiece.position.x + offset.x,
            y: newPiece.position.y + offset.y,
          },
        };
        
        if (isValidMove(kickedPiece, prev.board)) {
          log('Rotation successful with wall kick:', offset);
          return { ...prev, currentPiece: kickedPiece };
        }
      }
      
      log('Rotation failed, no valid position found');
      return prev;
    });
  }, []);

  // Hard drop
  const hardDrop = useCallback(() => {
    setGameState(prev => {
      if (!prev.currentPiece || prev.status !== 'playing') return prev;
      
      let dropY = prev.currentPiece.position.y;
      
      // Find final valid position
      while (true) {
        const testPiece: Piece = {
          ...prev.currentPiece,
          position: { ...prev.currentPiece.position, y: dropY + 1 },
        };
        
        if (!isValidMove(testPiece, prev.board)) {
          break;
        }
        dropY++;
      }
      
      log('Hard drop from y:', prev.currentPiece.position.y, 'to y:', dropY);
      
      // Lock at final position
      const finalPiece: Piece = {
        ...prev.currentPiece,
        position: { ...prev.currentPiece.position, y: dropY },
      };
      
      const lockedBoard = lockPiece(finalPiece, prev.board);
      const { board: clearedBoard, linesCleared } = clearLines(lockedBoard);
      const points = calculateScore(linesCleared, prev.level);
      const totalLines = prev.linesCleared + linesCleared;
      const newLevel = Math.floor(totalLines / 10) + 1;
      
      if (linesCleared > 0) {
        log(`Hard drop: Cleared ${linesCleared} lines, awarded ${points} points`);
      }
      
      return {
        ...prev,
        board: clearedBoard,
        currentPiece: null,
        score: prev.score + points,
        linesCleared: totalLines,
        level: newLevel,
      };
    });
  }, []);

  // Calculate ghost piece position
  const getGhostPosition = useCallback((): number | null => {
    if (!gameState.currentPiece || gameState.status !== 'playing') return null;
    
    let ghostY = gameState.currentPiece.position.y;
    
    while (true) {
      const testPiece: Piece = {
        ...gameState.currentPiece,
        position: { ...gameState.currentPiece.position, y: ghostY + 1 },
      };
      
      if (!isValidMove(testPiece, gameState.board)) {
        break;
      }
      ghostY++;
    }
    
    // Only return ghost position if it's different from current
    return ghostY !== gameState.currentPiece.position.y ? ghostY : null;
  }, [gameState.currentPiece, gameState.board, gameState.status]);

  // Toggle pause
  const togglePause = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      status: prev.status === 'playing' ? 'paused' : prev.status === 'paused' ? 'playing' : prev.status,
    }));
  }, []);

  // Reset game
  const resetGame = useCallback(() => {
    log('Game reset');
    setGameState({
      board: createEmptyBoard(),
      currentPiece: null,
      nextPiece: getRandomPieceType(),
      score: 0,
      level: 1,
      linesCleared: 0,
      status: 'playing',
    });
  }, []);

  // Automatic drop effect
  useEffect(() => {
    if (gameState.status !== 'playing') {
      if (dropIntervalRef.current) {
        clearInterval(dropIntervalRef.current);
        dropIntervalRef.current = null;
        log('Drop interval stopped (paused or game over)');
      }
      return;
    }
    
    const interval = getDropInterval(gameState.level);
    
    if (dropIntervalRef.current) {
      clearInterval(dropIntervalRef.current);
    }
    
    log('Starting drop interval:', interval, 'ms');
    
    dropIntervalRef.current = setInterval(() => {
      const now = Date.now();
      if (now - lastDropTimeRef.current >= interval) {
        lastDropTimeRef.current = now;
        movePiece(0, 1);
      }
    }, interval / 2);
    
    return () => {
      if (dropIntervalRef.current) {
        clearInterval(dropIntervalRef.current);
        dropIntervalRef.current = null;
      }
    };
  }, [gameState.status, gameState.level, getDropInterval, movePiece]);

  // Spawn piece when current piece is null
  useEffect(() => {
    if (!gameState.currentPiece && gameState.status === 'playing') {
      const timer = setTimeout(() => {
        spawnNewPiece();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [gameState.currentPiece, gameState.status, spawnNewPiece]);

  return {
    gameState,
    movePiece,
    rotatePiece,
    hardDrop,
    togglePause,
    resetGame,
    getGhostPosition,
  };
}
