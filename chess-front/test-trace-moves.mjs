/**
 * Debug: Trace moves step by step
 */

import {
  GameState,
  WHITE,
  BLACK,
  generateLegalMoves,
  makeMove,
  algebraicToSquare,
  squareToAlgebraic,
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

function playAndPrint(state, san, expectedDest) {
  const legalMoves = generateLegalMoves(state, state.sideToMove);
  
  console.log(`\nPlaying ${san} for ${state.sideToMove === WHITE ? 'White' : 'Black'}`);
  
  let destStr = san.replace(/[+#]$/, '');
  const dest = destStr.slice(-2);
  const destSq = algebraicToSquare(dest);
  
  console.log(`Looking for moves to ${dest} (sq120=${destSq})`);
  
  let foundMove = null;
  for (const move of legalMoves) {
    const from = move & 0x7F;
    const to = (move >> 7) & 0x7F;
    if (to === destSq) {
      console.log(`  Found: ${squareToAlgebraic(from)} -> ${squareToAlgebraic(to)}, piece=${state.board[from]}`);
      foundMove = move;
    }
  }
  
  if (foundMove) {
    makeMove(state, foundMove);
    console.log('After move:');
    printBoard(state);
  } else {
    console.log('  NO MOVE FOUND!');
  }
}

const state = new GameState();

console.log('Starting position:');
printBoard(state);

// White move 1: h4 Rh3
console.log('\n=== WHITE MOVE 1 ===');
playAndPrint(state, 'h4', 'h4');
playAndPrint(state, 'Rh3', 'h3');

// Switch to black
state.sideToMove = BLACK;

console.log('\n=== BLACK MOVE 1 ===');
playAndPrint(state, 'Nc6', 'c6');
playAndPrint(state, 'd5', 'd5');

// Switch to white
state.sideToMove = WHITE;

console.log('\n=== WHITE MOVE 2 ===');
playAndPrint(state, 'Nf3', 'f3');
playAndPrint(state, 'Ng5', 'g5');

state.sideToMove = BLACK;

console.log('\n=== FINAL POSITION (Black to move) ===');
printBoard(state);

// Now check for Bxh3
console.log('\nLooking for captures...');
const legalMoves = generateLegalMoves(state, BLACK);
for (const move of legalMoves) {
  const captured = ((move >> 14) & 0xF) - 6;
  if (captured !== 0) {
    const from = move & 0x7F;
    const to = (move >> 7) & 0x7F;
    console.log(`Capture: ${squareToAlgebraic(from)} x ${squareToAlgebraic(to)}, captured=${captured}`);
  }
}
