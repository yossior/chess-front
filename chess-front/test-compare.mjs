import { GameState, findBestTurn, makeMove, turnToString, evaluate, WHITE, BLACK } from './src/workers/marseillais-engine-v2.js';

console.log('Position: After Black plays Nf6 e5');
console.log('');

// After Nxe5 (first move only)
const stateNxe5 = new GameState();
stateNxe5.loadFen('rnbqkb1r/pppp1ppp/5n2/4N3/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
console.log('After Nxe5 (first move only):');
console.log('Evaluation (White perspective):', evaluate(stateNxe5));

// After Nxe5 Nf3 (knight back to f3)
const stateNxe5Nf3 = new GameState();
stateNxe5Nf3.loadFen('rnbqkb1r/pppp1ppp/5n2/4N3/8/2N2N2/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
console.log('After Nxe5 Nf3 (wait, this is invalid - knight moved FROM f3):');

// Actually after Nxe5, White plays another move with c3 knight or something
const stateNxe5d4 = new GameState();
stateNxe5d4.loadFen('rnbqkb1r/pppp1ppp/5n2/4N3/3P4/2N5/PPP1PPPP/R1BQKB1R b KQkq d3 0 2');
console.log('After Nxe5 d4:');
console.log('Evaluation (White perspective):', evaluate(stateNxe5d4));

// After d4 e4
const stateD4e4 = new GameState();
stateD4e4.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');
console.log('After d4 e4:');
console.log('Evaluation (White perspective):', evaluate(stateD4e4));

// Testing what Black responds with after each
console.log('\n--- Black responses ---');

console.log('\nAfter Nxe5 d4, Black responds:');
const blackAfterNxe5d4 = findBestTurn(stateNxe5d4, 1, BLACK);
if (blackAfterNxe5d4) {
    console.log('  Black:', turnToString(stateNxe5d4, blackAfterNxe5d4));
    for (const move of blackAfterNxe5d4) {
        makeMove(stateNxe5d4, move);
    }
    console.log('  Eval after:', evaluate(stateNxe5d4));
}

console.log('\nAfter d4 e4, Black responds:');
const blackAfterD4e4 = findBestTurn(stateD4e4, 1, BLACK);
if (blackAfterD4e4) {
    console.log('  Black:', turnToString(stateD4e4, blackAfterD4e4));
    for (const move of blackAfterD4e4) {
        makeMove(stateD4e4, move);
    }
    console.log('  Eval after:', evaluate(stateD4e4));
}

// The key question: WHY does engine prefer d4 e4 over Nxe5?
console.log('\n--- Full depth 2 search ---');
const state = new GameState();
state.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');
const turn = findBestTurn(state, 2, WHITE);
console.log('White best at depth 2:', turnToString(state, turn));

// Material check
let wm = 0, bm = 0;
const vals = [0, 1, 3, 3, 5, 9, 0];
for (let sq = 21; sq < 99; sq++) {
    const p = state.board[sq];
    if (p > 0 && p < 7) wm += vals[p];
    if (p < 0 && p > -7) bm += vals[-p];
}
console.log('Starting material: W=' + wm + ', B=' + bm);
