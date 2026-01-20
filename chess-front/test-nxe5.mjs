import { GameState, findBestTurn, makeMove, turnToString, isSquareAttacked } from './src/workers/marseillais-engine-v2.js';

const WHITE = 1;
const BLACK = -1;

console.log('=== Testing Nf6 e5 -> Nxe5 ===\n');

// After Nc3 Nf3, Black plays Nf6 e5
const state = new GameState();
state.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');

console.log('Position after Black plays Nf6 e5');
console.log('FEN: rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2\n');

// Check e5 square
const e5Square = 21 + 4 + 3*10; // e5
console.log('e5 square:', e5Square);
console.log('Piece on e5:', state.board[e5Square], '(-1 = Black pawn)');
console.log('e5 attacked by White:', isSquareAttacked(state, e5Square, WHITE));
console.log('e5 defended by Black:', isSquareAttacked(state, e5Square, BLACK));
console.log('');

// What's White's best response?
console.log('White\'s best response at depth 2:');
const whiteReply = findBestTurn(state, 2, WHITE);
if (whiteReply) {
    const whiteMove = turnToString(state, whiteReply);
    console.log('  Move:', whiteMove);
    
    // Apply White's move
    const stateAfter = state.clone();
    for (const move of whiteReply) {
        makeMove(stateAfter, move);
    }
    
    // Check material
    let whiteMat = 0, blackMat = 0;
    const vals = [0, 1, 3, 3, 5, 9, 0];
    for (let sq = 21; sq < 99; sq++) {
        const p = stateAfter.board[sq];
        if (p > 0 && p < 7) whiteMat += vals[p];
        if (p < 0 && p > -7) blackMat += vals[-p];
    }
    console.log('  Material after White move: White=' + whiteMat + ', Black=' + blackMat + ', diff=' + (whiteMat - blackMat));
    
    // What's Black's best response?
    console.log('\nBlack\'s best response:');
    const blackReply = findBestTurn(stateAfter, 1, BLACK);
    if (blackReply) {
        const blackMove = turnToString(stateAfter, blackReply);
        console.log('  Move:', blackMove);
        
        // Apply Black's move
        for (const move of blackReply) {
            makeMove(stateAfter, move);
        }
        
        whiteMat = 0;
        blackMat = 0;
        for (let sq = 21; sq < 99; sq++) {
            const p = stateAfter.board[sq];
            if (p > 0 && p < 7) whiteMat += vals[p];
            if (p < 0 && p > -7) blackMat += vals[-p];
        }
        console.log('  Material after Black response: White=' + whiteMat + ', Black=' + blackMat + ', diff=' + (whiteMat - blackMat));
    }
}

// Test Nxe5 specifically
console.log('\n=== Testing Nxe5 Nc4 (or other moves) ===\n');

const state2 = new GameState();
state2.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');

// After Nxe5, what happens?
state2.loadFen('rnbqkb1r/pppp1ppp/5n2/4N3/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
console.log('After White plays just Nxe5 (first move only):');
console.log('FEN: rnbqkb1r/pppp1ppp/5n2/4N3/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

const e5SquareNow = 21 + 4 + 3*10;
console.log('Piece on e5:', state2.board[e5SquareNow], '(2 = White knight)');
console.log('e5 attacked by Black:', isSquareAttacked(state2, e5SquareNow, BLACK));

// The knight on e5 is attacking f7 (weak square) and d7
const f7Square = 21 + 5 + 1*10;
const d7Square = 21 + 3 + 1*10;
console.log('f7 attacked by White knight:', isSquareAttacked(state2, f7Square, WHITE));
console.log('d7 attacked by White knight:', isSquareAttacked(state2, d7Square, WHITE));

console.log('\nThe issue: After Nxe5, White has knight on e5 attacking f7 and d7.');
console.log('Black lost the e5 pawn and White has a strong outpost.');
