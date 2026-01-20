import { GameState, findBestTurn, makeMove, turnToString } from './src/workers/marseillais-engine-v2.js';

const WHITE = 1;
const BLACK = -1;

console.log('=== Testing Nf6 e5 response ===\n');

// After Nc3 Nf3, Black plays Nf6 e5
const state = new GameState();
state.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');

console.log('Position after Black plays Nf6 e5');
console.log('FEN: rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2\n');

// What's White's best response?
console.log('White\'s best response at depth 2:');
const whiteReply = findBestTurn(state, 2, WHITE);
if (whiteReply) {
    const whiteMove = turnToString(state, whiteReply);
    console.log('  Move:', whiteMove);
    
    // Apply White's move
    for (const move of whiteReply) {
        makeMove(state, move);
    }
    
    // Check material
    let whiteMat = 0, blackMat = 0;
    const vals = [0, 1, 3, 3, 5, 9, 0];
    for (let sq = 21; sq < 99; sq++) {
        const p = state.board[sq];
        if (p > 0 && p < 7) whiteMat += vals[p];
        if (p < 0 && p > -7) blackMat += vals[-p];
    }
    console.log('  Material after: White=' + whiteMat + ', Black=' + blackMat + ', diff=' + (whiteMat - blackMat));
    
    if (whiteMat > blackMat) {
        console.log('  ⚠️  WHITE WINS MATERIAL!');
    } else if (whiteMat === blackMat) {
        console.log('  ✓ Material is equal');
    }
}
