import { GameState, evaluate, isSquareAttacked } from './src/workers/marseillais-engine-v2.js';

const WHITE = 1;
const BLACK = -1;

function createState(fen) {
    const state = new GameState();
    state.loadFen(fen);
    return state;
}

console.log('=== Testing knight jump + capture detection ===\n');

// After Black plays Nc6 d5
const state = createState('r1bqkbnr/ppp1pppp/2n5/3p4/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq d6 0 2');
console.log('Position: Black just played Nc6 d5');
console.log('FEN: r1bqkbnr/ppp1pppp/2n5/3p4/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq d6 0 2\n');

const c6Square = 21 + 2 + 3*10; // c6
const d4Square = 21 + 3 + 4*10; // d4
const f3Square = 21 + 5 + 6*10; // f3

console.log('Squares:');
console.log('  c6 (Black knight):', c6Square, '-> piece:', state.board[c6Square]);
console.log('  d4 (empty):', d4Square, '-> piece:', state.board[d4Square]);
console.log('  f3 (White knight):', f3Square, '-> piece:', state.board[f3Square]);
console.log('');

console.log('Analysis:');
console.log('  c6 currently attacked by White:', isSquareAttacked(state, c6Square, WHITE));
console.log('  c6 defended by Black:', isSquareAttacked(state, c6Square, BLACK));
console.log('  White knight on f3 can jump to d4');
console.log('  From d4, White knight would attack c6');
console.log('  So c6 knight is vulnerable to: Nd4 (jump) + Nxc6 (capture)');
console.log('');

const eval1 = evaluate(state);
console.log('Evaluation (White perspective):', eval1);
console.log('');

console.log('Expected: The evaluation should detect that the Black c6 knight');
console.log('is vulnerable to a knight jump + capture combo (Nd4 Nxc6)');
console.log('This should give a significant penalty to Black\'s position.');
