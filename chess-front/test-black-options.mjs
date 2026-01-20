/**
 * What should Black do after Nxe5 Nxf7?
 * 
 * Knight on f7 threatens:
 * - Nxh8 (capturing the rook)
 * - Nxd8 (capturing the queen!)
 * 
 * Black options:
 * 1. Kxf7 - capture knight, lose castling
 * 2. Qe7 - defend knight approach to queen... wait knight is on f7, queen on d8
 * 3. Move rook h8 to safety
 * 4. Some other defense?
 */

import { GameState, findBestTurn, turnToString, evaluate, WHITE, BLACK, clearSearchTables, setEngineDebug, generateAllTurns, makeMove } from './src/workers/marseillais-engine-v2.js';

setEngineDebug(false);

console.log('=== What should Black do after Nxe5 Nxf7? ===\n');

const pos = new GameState();
pos.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

// Print threats
console.log('Position: Knight on f7');
console.log('Knight threatens:');
console.log('  - Nxd8 (queen!) - knight attacks d8: f7 to d8 = jump of -21 or -19');
console.log('  - Nxh8 (rook) - knight attacks h8: f7 to h8 = jump of +21 or +12');
console.log('');

// Generate Black's turns
const blackTurns = generateAllTurns(pos, BLACK, 2);
console.log('Black has', blackTurns.length, 'possible turns');

// Find best turn at different depths
for (let depth = 1; depth <= 3; depth++) {
    clearSearchTables();
    const best = findBestTurn(pos, depth, BLACK);
    console.log(`Black best at depth ${depth}:`, turnToString(pos, best));
    
    // What's the resulting position?
    const testPos = new GameState();
    testPos.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
    if (best) {
        for (const m of best) makeMove(testPos, m);
    }
    console.log('  Resulting eval:', evaluate(testPos));
}

// Let's manually check Kxf7
console.log('\n=== Manual check: Kxf7 + another move ===');
// After Kxf7, Black needs a second move. What's best?
const posAfterKxf7 = new GameState();
posAfterKxf7.loadFen('rnbq1b1r/pppp1kpp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQ - 0 3'); // Wrong - Black already moved!

// Actually after Kxf7, it's still Black's turn to complete the double-move
// Let me set up correctly:
console.log('After Black plays Kxf7 (first move), what\'s the best second move?');
const posKxf7_half = new GameState();
posKxf7_half.loadFen('rnbq1b1r/pppp1kpp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQ - 0 2');
// Actually this needs moveNumber set to show it's mid-turn...
// Let me just look at the raw turn generation

console.log('\n=== Turns that start with Kxf7 ===');
const kxf7Turns = blackTurns.filter(turn => {
    const str = turnToString(pos, turn);
    return str.startsWith('Kxf7') || str.includes(' Kxf7');
});
console.log('Found', kxf7Turns.length, 'turns with Kxf7');
for (let i = 0; i < Math.min(10, kxf7Turns.length); i++) {
    const turn = kxf7Turns[i];
    const testPos = new GameState();
    testPos.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
    for (const m of turn) makeMove(testPos, m);
    console.log(' ', turnToString(pos, turn), '-> eval:', evaluate(testPos));
}
