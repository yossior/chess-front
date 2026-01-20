/**
 * Test script to analyze Game 1 blunders:
 * https://double-chess.onrender.com/game/bot_2ipkwx8df_mkl7jxuf
 * 
 * Game moves (Black is the bot):
 * 1. h4 Rh3 | Nc6 d5
 * 2. Nf3 Ng5 | f6 fxg5  <-- Why not Bxh3 Bc8 (capture rook for free)?
 * 3. hxg5 g4 | e5 Be6
 * 4. e4 exd5 | Bxg4 Bxd1
 * 5. Nc3 Kxd1 | Bd6 Nce7
 * 6. d4 dxe5 | Nxd5 Nxc3+
 * 7. bxc3 Rd3 | Ne7 O-O  <-- Why let the queen be captured next move?
 * ...
 * 
 * Let me reconstruct the positions and analyze.
 */

import {
  GameState,
  WHITE,
  BLACK,
  findBestTurn,
  generateLegalMoves,
  makeMove,
  undoMove,
  turnToString,
  algebraicToSquare,
  encodeMove,
  evaluate,
  isInCheck,
  setEngineDebug
} from './src/workers/marseillais-engine-v2.js';

setEngineDebug(true);

// Helper to play moves on state
function playMoves(state, ...moves) {
  for (const moveStr of moves) {
    const from = algebraicToSquare(moveStr.substring(0, 2));
    const to = algebraicToSquare(moveStr.substring(2, 4));
    const legalMoves = generateLegalMoves(state, state.sideToMove);
    let found = false;
    for (const move of legalMoves) {
      const mFrom = move & 0x7F;
      const mTo = (move >> 7) & 0x7F;
      if (mFrom === from && mTo === to) {
        makeMove(state, move);
        found = true;
        break;
      }
    }
    if (!found) {
      console.log(`Could not find move: ${moveStr}`);
    }
  }
}

// Parse SAN-like notation to find and play move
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
      // Extract destination from SAN (last 2 chars usually)
      let destStr = san.replace(/[+#]$/, ''); // Remove check marks
      let promotion = 0;
      if (destStr.includes('=')) {
        const parts = destStr.split('=');
        destStr = parts[0];
        const promoPiece = parts[1];
        promotion = { 'N': 2, 'B': 3, 'R': 4, 'Q': 5 }[promoPiece] || 0;
      }
      
      const dest = destStr.slice(-2);
      const isCapture = san.includes('x');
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

// Switch side to move (for simulating turn ends)
function switchSide(state) {
  state.sideToMove = -state.sideToMove;
}

console.log('='.repeat(70));
console.log('GAME 1 ANALYSIS - bot_2ipkwx8df_mkl7jxuf');
console.log('='.repeat(70));

// ========================================
// Question 1: Move 2 - Why not Bxh3 Bc8?
// ========================================
console.log('\n### MOVE 2 ANALYSIS - Why not Bxh3 Bc8? ###\n');

{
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
  
  console.log('Position before Black move 2:');
  console.log('White has a rook on h3 which is EN PRISE!');
  console.log('Eval:', evaluate(state));
  
  // What did the bot play? f6 fxg5
  // What should it play? Bxh3 (captures rook!) followed by any retreat
  
  // Let's ask the engine
  const bestTurn = findBestTurn(state, 3, BLACK);
  console.log('Engine recommends:', turnToString(state, bestTurn));
  
  // Let's manually check Bxh3
  const legalMoves = generateLegalMoves(state, BLACK);
  console.log('\nLooking for Bxh3...');
  for (const move of legalMoves) {
    const from = move & 0x7F;
    const to = (move >> 7) & 0x7F;
    const captured = ((move >> 14) & 0xF) - 6;
    const piece = state.board[from];
    if (Math.abs(captured) === 4) { // Rook capture
      console.log(`Found rook capture: piece ${piece} from ${from} to ${to}`);
    }
  }
}

// ========================================
// Question 2: Move 7 - Why let queen be captured?
// ========================================
console.log('\n\n### MOVE 7 ANALYSIS - Why let queen be captured? ###\n');

{
  // After move 6: bxc3 Rd3 | Ne7 O-O
  // This is the position where the queen gets captured
  // Need to reconstruct position
  
  const state = new GameState();
  
  // Replay the game up to move 6 end
  // Move 1: White h4 Rh3 | Black Nc6 d5
  playSan(state, ['h4', 'Rh3']);
  switchSide(state);
  playSan(state, ['Nc6', 'd5']);
  switchSide(state);
  
  // Move 2: White Nf3 Ng5 | Black f6 fxg5
  playSan(state, ['Nf3', 'Ng5']);
  switchSide(state);
  playSan(state, ['f6']);
  playSan(state, ['fxg5']); // fxg5
  switchSide(state);
  
  // Move 3: White hxg5 g4 | Black e5 Be6
  playSan(state, ['hxg5', 'g4']);
  switchSide(state);
  playSan(state, ['e5', 'Be6']);
  switchSide(state);
  
  // Move 4: White e4 exd5 | Black Bxg4 Bxd1
  playSan(state, ['e4', 'exd5']);
  switchSide(state);
  playSan(state, ['Bxg4', 'Bxd1']);
  switchSide(state);
  
  // Move 5: White Nc3 Kxd1 | Black Bd6 Nce7
  playSan(state, ['Nc3', 'Kxd1']);
  switchSide(state);
  playSan(state, ['Bd6', 'Nge7']);
  switchSide(state);
  
  // Move 6: White d4 dxe5 | Black Nxd5 Nxc3+
  playSan(state, ['d4', 'dxe5']);
  switchSide(state);
  playSan(state, ['Nxd5', 'Nxc3']);
  switchSide(state);
  
  // Move 7: White bxc3 Rd3 | Black Ne7 O-O
  playSan(state, ['bxc3', 'Rd3']);
  switchSide(state);
  
  console.log('Position before Black move 7:');
  console.log('Eval:', evaluate(state));
  
  // What did the bot play? Ne7 O-O  
  // Problem: This allows Rxd6 (winning the queen on d6... wait d6 has bishop)
  
  const bestTurn = findBestTurn(state, 3, BLACK);
  console.log('Engine recommends:', turnToString(state, bestTurn));
}

console.log('\n\n### Testing complete ###\n');
