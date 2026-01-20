import { GameState, findBestTurn, makeMove, turnToString, evaluate, WHITE, BLACK } from './src/workers/marseillais-engine-v2.js';

function countMaterial(state) {
    let wm = 0, bm = 0;
    const vals = [0, 1, 3, 3, 5, 9, 0];
    for (let sq = 21; sq < 99; sq++) {
        const p = state.board[sq];
        if (p > 0 && p < 7) wm += vals[p];
        if (p < 0 && p > -7) bm += vals[-p];
    }
    return { white: wm, black: bm, diff: wm - bm };
}

console.log('=== Tracing material through moves ===\n');

// Starting position after Nf6 e5
const start = new GameState();
start.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');
console.log('Starting: FEN: rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R');
console.log('Material:', countMaterial(start));
console.log('');

// PATH 1: d4 e4 -> Black: exd4 b5
console.log('--- PATH 1: White plays d4 e4 ---');
const path1 = new GameState();
path1.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');
console.log('After d4 e4:');
console.log('  Material:', countMaterial(path1));

// Black plays exd4 b5
path1.loadFen('rnbqkb1r/pppp1ppp/5n2/8/3pP3/2N2N2/PPP2PPP/R1BQKB1R w KQkq - 0 3');
console.log('After Black: exd4 ...:');
console.log('  Material:', countMaterial(path1));

// Black's second move b5
path1.loadFen('rnbqkb1r/p1pp1ppp/5n2/1p6/3pP3/2N2N2/PPP2PPP/R1BQKB1R w KQkq b6 0 3');
console.log('After Black: exd4 b5:');
console.log('  Material:', countMaterial(path1));
console.log('  Eval:', evaluate(path1));

// PATH 2: Nxe5 d4 -> Black: Nc6 Nxd4
console.log('\n--- PATH 2: White plays Nxe5 d4 ---');
const path2 = new GameState();
path2.loadFen('rnbqkb1r/pppp1ppp/5n2/4N3/3P4/2N5/PPP1PPPP/R1BQKB1R b KQkq d3 0 2');
console.log('After Nxe5 d4:');
console.log('  Material:', countMaterial(path2));

// Black plays Nc6 Nxd4
path2.loadFen('r1bqkb1r/pppp1ppp/2n2n2/4N3/3P4/2N5/PPP1PPPP/R1BQKB1R w KQkq - 1 3');
console.log('After Black: Nc6 ...:');
console.log('  Material:', countMaterial(path2));

path2.loadFen('r1bqkb1r/pppp1ppp/5n2/4N3/3n4/2N5/PPP1PPPP/R1BQKB1R w KQkq - 2 3');
console.log('After Black: Nc6 Nxd4:');
console.log('  Material:', countMaterial(path2));
console.log('  Eval:', evaluate(path2));

console.log('\n=== COMPARISON ===');
console.log('PATH 1 (d4 e4 -> exd4 b5): Material diff = 0, Eval = ' + evaluate(new GameState().loadFen('rnbqkb1r/p1pp1ppp/5n2/1p6/3pP3/2N2N2/PPP2PPP/R1BQKB1R w KQkq b6 0 3') || evaluate(path1)));
console.log('PATH 2 (Nxe5 d4 -> Nc6 Nxd4): Material diff = 0, but White had e5 pawn, Black has d4 pawn');
console.log('');
console.log('WAIT - in both paths, each side lost 1 pawn. Material is equal!');
console.log('The issue must be POSITIONAL, not material.');
