/**
 * Debug test: Why can't the bishop capture the rook on h3?
 */

import {
  GameState,
  WHITE,
  BLACK,
  findBestTurn,
  generateLegalMoves,
  generatePseudoLegalMoves,
  makeMove,
  undoMove,
  turnToString,
  algebraicToSquare,
  squareToAlgebraic,
  evaluate,
  isInCheck,
  setEngineDebug,
  W_BISHOP,
  B_BISHOP,
  W_ROOK,
  B_ROOK,
  EMPTY,
  OFF_BOARD
} from './src/workers/marseillais-engine-v2.js';

setEngineDebug(true);

// Mailbox constants (copy from engine)
const MAILBOX_64 = new Int8Array([
  21, 22, 23, 24, 25, 26, 27, 28,
  31, 32, 33, 34, 35, 36, 37, 38,
  41, 42, 43, 44, 45, 46, 47, 48,
  51, 52, 53, 54, 55, 56, 57, 58,
  61, 62, 63, 64, 65, 66, 67, 68,
  71, 72, 73, 74, 75, 76, 77, 78,
  81, 82, 83, 84, 85, 86, 87, 88,
  91, 92, 93, 94, 95, 96, 97, 98,
]);

const MAILBOX_120 = new Int8Array(120).fill(-1);
for (let i = 0; i < 64; i++) {
  MAILBOX_120[MAILBOX_64[i]] = i;
}

// Helper to play moves on state
function playSan(state, sanMoves) {
  for (const san of sanMoves) {
    const legalMoves = generateLegalMoves(state, state.sideToMove);
    let found = false;
    
    // Handle castling
    if (san === 'O-O' || san === 'O-O-O') {
      for (const move of legalMoves) {
        const flags = (move >> 22) & 0x3;
        if (flags === 2) { // FLAG_CASTLE
          const to = (move >> 7) & 0x7F;
          if ((san === 'O-O' && (to === 97 || to === 27)) ||
              (san === 'O-O-O' && (to === 93 || to === 23))) {
            makeMove(state, move);
            found = true;
            break;
          }
        }
      }
    } else {
      // Try to match by destination square
      let destStr = san.replace(/[+#]$/, '');
      let promotion = 0;
      if (destStr.includes('=')) {
        const parts = destStr.split('=');
        destStr = parts[0];
        const promoPiece = parts[1];
        promotion = { 'N': 2, 'B': 3, 'R': 4, 'Q': 5 }[promoPiece] || 0;
      }
      
      const dest = destStr.slice(-2);
      const destSq = algebraicToSquare(dest);
      
      for (const move of legalMoves) {
        const mTo = (move >> 7) & 0x7F;
        const mPromo = (move >> 18) & 0xF;
        if (mTo === destSq) {
          if (promotion === 0 || mPromo === promotion) {
            makeMove(state, move);
            found = true;
            break;
          }
        }
      }
    }
    
    if (!found) {
      console.log(`Could not play SAN: ${san}, side: ${state.sideToMove === WHITE ? 'White' : 'Black'}`);
      return false;
    }
  }
  return true;
}

function switchSide(state) {
  state.sideToMove = -state.sideToMove;
}

function printBoard(state) {
  console.log('  a b c d e f g h');
  for (let rank = 0; rank < 8; rank++) {
    let row = (8 - rank) + ' ';
    for (let file = 0; file < 8; file++) {
      const sq64 = rank * 8 + file;
      const sq = MAILBOX_64[sq64];
      const piece = state.board[sq];
      const pieceChar = {
        0: '.',
        1: 'P', 2: 'N', 3: 'B', 4: 'R', 5: 'Q', 6: 'K',
        [-1]: 'p', [-2]: 'n', [-3]: 'b', [-4]: 'r', [-5]: 'q', [-6]: 'k'
      }[piece] || '?';
      row += pieceChar + ' ';
    }
    console.log(row);
  }
}

const state = new GameState();

// White's move 1: h4 Rh3
playSan(state, ['h4', 'Rh3']);
switchSide(state);

// Black's move 1: Nc6 d5
playSan(state, ['Nc6', 'd5']);
switchSide(state);

// White's move 2: Nf3 Ng5
playSan(state, ['Nf3', 'Ng5']);
switchSide(state);

console.log('\nPosition before Black move 2:');
printBoard(state);
console.log('Side to move:', state.sideToMove === BLACK ? 'Black' : 'White');

// Find the black bishop on c8
const c8_sq64 = 2; // c8 is square 2 (rank 0, file 2)
const c8_sq120 = MAILBOX_64[c8_sq64];
console.log('\nc8 square (64-index):', c8_sq64);
console.log('c8 square (120-index):', c8_sq120);
console.log('Piece on c8:', state.board[c8_sq120], '(B_BISHOP =', B_BISHOP, ')');

// Find the white rook on h3
const h3_sq64 = 5 * 8 + 7; // rank 5 (0-indexed from top = rank 3), file 7
const h3_sq120 = MAILBOX_64[h3_sq64];
console.log('\nh3 square (64-index):', h3_sq64);
console.log('h3 square (120-index):', h3_sq120);
console.log('Piece on h3:', state.board[h3_sq120], '(W_ROOK =', W_ROOK, ')');

// Check the diagonal from c8 to h3
// c8 is at rank 8, file c (index 0, 2)
// h3 is at rank 3, file h (index 5, 7)
// Direction: +1 rank DOWN, +1 file RIGHT per step (diagonal going down-right)
console.log('\nDiagonal from c8 to h3:');
console.log('c8 -> d7 -> e6 -> f5 -> g4 -> h3');

// In 120 mailbox, diagonal offset is +11 (down-right from white's perspective)
const BISHOP_OFFSETS = [-11, -9, 9, 11];
console.log('\nBishop diagonal offset +11 from c8:');
let currentSq = c8_sq120;
for (let i = 0; i < 6; i++) {
  currentSq += 11; // Down-right diagonal
  const piece = state.board[currentSq];
  const sq64 = MAILBOX_120[currentSq];
  const algSq = sq64 >= 0 ? squareToAlgebraic(currentSq) : 'OFF';
  console.log(`  Step ${i + 1}: sq120=${currentSq}, sq64=${sq64}, piece=${piece}, alg=${algSq}`);
  if (piece === OFF_BOARD) break;
}

console.log('\nChecking all legal moves for black:');
const legalMoves = generateLegalMoves(state, BLACK);
for (const move of legalMoves) {
  const from = move & 0x7F;
  const to = (move >> 7) & 0x7F;
  const piece = state.board[from];
  const captured = ((move >> 14) & 0xF) - 6;
  
  // Only show bishop moves
  if (Math.abs(piece) === 3) {
    console.log(`Bishop move: ${squareToAlgebraic(from)} -> ${squareToAlgebraic(to)}, captures: ${captured}`);
  }
}

console.log('\nChecking pseudo-legal moves for bishop:');
const pseudoMoves = generatePseudoLegalMoves(state, BLACK);
for (const move of pseudoMoves) {
  const from = move & 0x7F;
  const to = (move >> 7) & 0x7F;
  const piece = state.board[from];
  const captured = ((move >> 14) & 0xF) - 6;
  
  if (Math.abs(piece) === 3) {
    console.log(`Bishop pseudo-move: ${squareToAlgebraic(from)} -> ${squareToAlgebraic(to)}, captures: ${captured}`);
  }
}

console.log('\n\n=== ANALYSIS ===');
// Check if the path from c8 to h3 is clear
const d7_sq = algebraicToSquare('d7');
const e6_sq = algebraicToSquare('e6');
const f5_sq = algebraicToSquare('f5');
const g4_sq = algebraicToSquare('g4');
console.log('Path c8-h3:');
console.log('  d7:', state.board[d7_sq], '(should be 0 = empty)');
console.log('  e6:', state.board[e6_sq], '(should be 0 = empty)');
console.log('  f5:', state.board[f5_sq], '(should be 0 = empty)');
console.log('  g4:', state.board[g4_sq], '(should be 0 = empty)');
console.log('  h3:', state.board[h3_sq120], '(should be 4 = W_ROOK)');
