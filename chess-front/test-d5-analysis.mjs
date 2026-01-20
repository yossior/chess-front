import { GameState, findBestTurn, makeMove, turnToString, evaluate } from './src/workers/marseillais-engine-v2.js';

const WHITE = 1;
const BLACK = -1;

function createState(fen) {
    const state = new GameState();
    state.loadFen(fen);
    return state;
}

console.log('=== DETAILED ANALYSIS: Why d5 loses material ===\n');

const state = createState('r1bqkbnr/ppp1pppp/2n5/3p4/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq d6 0 2');
console.log('Position: Black just played Nc6 d5');
console.log('FEN: r1bqkbnr/ppp1pppp/2n5/3p4/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq d6 0 2\n');

// Squares
const c6Square = 21 + 2 + 3*10; // c6
const d5Square = 21 + 3 + 3*10; // d5
const c3Square = 21 + 2 + 6*10; // c3
const f3Square = 21 + 5 + 6*10; // f3
const d4Square = 21 + 3 + 4*10; // d4

console.log('Key squares:');
console.log('  c6 (Black knight):', c6Square, '-> piece:', state.board[c6Square]);
console.log('  d5 (Black pawn):', d5Square, '-> piece:', state.board[d5Square]);
console.log('  c3 (White knight):', c3Square, '-> piece:', state.board[c3Square]);
console.log('  f3 (White knight):', f3Square, '-> piece:', state.board[f3Square]);
console.log('  d4 (empty):', d4Square, '-> piece:', state.board[d4Square]);
console.log('');

console.log('Question: Can White knight on c3 or f3 jump to d4 and fork c6+something?');
console.log('From c3: Can reach d1, e2, d5, e4, a4, b5, a2, b1');
console.log('  d5 would capture the pawn');
console.log('  None of these fork the c6 knight');
console.log('');
console.log('From f3: Can reach d2, e1, g1, h2, h4, g5, e5, d4');
console.log('  d4 attacks c6! And also e2, f5, other squares');
console.log('  So Nf3-d4 threatens the c6 knight!');
console.log('');

console.log('White plays: Nd4 (attacking c6)');
const stateAfterNd4 = createState('r1bqkbnr/ppp1pppp/2n5/3p4/3N4/2N5/PPPPPPPP/R1BQKB1R b KQkq - 2 2');
console.log('After Nd4, the knight on c6 is attacked by the knight on d4');
console.log('');

console.log('Black\'s options:');
console.log('1. Move the c6 knight away - but White gets second move Nxd5 (takes the d5 pawn!)');
console.log('2. Defend c6 with something - but what?');
console.log('3. Ignore and make other moves - but then White plays Nxc6 on second move');
console.log('');

console.log('White\'s best turn from the position:');
const whiteMove = findBestTurn(state, 2, WHITE);
if (whiteMove) {
    console.log('  ' + turnToString(state, whiteMove));
    
    // Apply the moves to see what happens
    const testState = state.clone();
    for (const move of whiteMove) {
        makeMove(testState, move);
    }
    
    console.log('\nAfter White\'s turn:');
    console.log('  c6:', testState.board[c6Square], '(0=empty, -2=Black knight)');
    console.log('  d5:', testState.board[d5Square], '(0=empty, -1=Black pawn)');
    console.log('  d4:', testState.board[d4Square], '(0=empty, 2=White knight)');
    
    let whiteMat = 0, blackMat = 0;
    const vals = [0, 1, 3, 3, 5, 9, 0];
    for (let sq = 21; sq < 99; sq++) {
        const p = testState.board[sq];
        if (p > 0 && p < 7) whiteMat += vals[p];
        if (p < 0 && p > -7) blackMat += vals[-p];
    }
    console.log('  Material: White=' + whiteMat + ', Black=' + blackMat);
    console.log('');
    
    if (whiteMat > blackMat) {
        console.log('⚠️  WHITE WON MATERIAL!');
        console.log('⚠️  The issue: Nd4 forks/attacks c6, and Black cannot save both c6 and d5');
        console.log('⚠️  Black\'s Nc6 d5 leaves the knight on c6 vulnerable to Nd4 attack!');
    }
}

console.log('\n=== CONCLUSION ===');
console.log('The problem is NOT that d5 hangs directly.');
console.log('The problem is that after Nc6 d5, White plays Nd4 (knight to d4).');
console.log('This attacks the c6 knight, and if Black moves it, White takes d5 pawn.');
console.log('Or White just takes the c6 knight immediately with Nxc6.');
console.log('');
console.log('FIX NEEDED: The engine should recognize that the c6 knight is');
console.log('vulnerable to this knight fork/attack pattern!');
