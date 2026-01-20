/**
 * Debug: Why does depth 4 prefer f6 fxg5 over Bxh3 (winning rook)?
 * Let's trace the search to understand what it thinks white can do after Bxh3
 */

import {
  GameState,
  WHITE,
  BLACK,
  generateLegalMoves,
  makeMove,
  undoMove,
  algebraicToSquare,
  squareToAlgebraic,
  findBestTurn,
  turnToString,
  evaluate,
  isInCheck,
  setEngineDebug
} from './src/workers/marseillais-engine-v2.js';

setEngineDebug(true);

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

// Set up the exact position from the game before black's move 2
const state = new GameState();
state.loadFen('rnbqkbnr/pp2pppp/2n5/3p2N1/7P/7R/PPPPPPP1/RNBQKB2 b Qkq - 0 3');

console.log('Position: Black to move');
printBoard(state);

// Find Bxh3 move
const legalMoves = generateLegalMoves(state, BLACK);
let bxh3Move = null;
for (const move of legalMoves) {
  const from = move & 0x7F;
  const to = (move >> 7) & 0x7F;
  if (squareToAlgebraic(from) === 'c8' && squareToAlgebraic(to) === 'h3') {
    bxh3Move = move;
    break;
  }
}

// Find Bg4 move (after Bxh3)
function findBg4(state) {
  const moves = generateLegalMoves(state, BLACK);
  for (const move of moves) {
    const to = (move >> 7) & 0x7F;
    if (squareToAlgebraic(to) === 'g4') {
      return move;
    }
  }
  return null;
}

console.log('\n=== Playing Bxh3 Bg4 and checking white responses ===');

const undo1 = makeMove(state, bxh3Move);
const bg4Move = findBg4(state);
const undo2 = makeMove(state, bg4Move);

console.log('\nAfter Bxh3 Bg4:');
printBoard(state);
console.log('Eval:', evaluate(state));

// Now it's white's turn - what does white play?
console.log('\n=== White response at depth 3 ===');
const whiteTurn = findBestTurn(state, 3, WHITE);
console.log('White plays:', turnToString(state, whiteTurn));

// Apply white's response
const whiteUndo1 = makeMove(state, whiteTurn[0]);
if (whiteTurn.length > 1) {
  const whiteUndo2 = makeMove(state, whiteTurn[1]);
}

console.log('\nAfter white response:');
printBoard(state);
console.log('Eval:', evaluate(state));

// Then black response
console.log('\n=== Black response ===');
const blackTurn2 = findBestTurn(state, 2, BLACK);
console.log('Black plays:', turnToString(state, blackTurn2));
