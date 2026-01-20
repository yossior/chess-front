import { GameState, findBestTurn, makeMove, isSquareAttacked, generateLegalMoves, evaluate, evalForColor, moveToSan, getMoveFrom, getMoveTo } from './src/workers/marseillais-engine-v2.js';

function createState(fen) {
    const state = new GameState();
    state.loadFen(fen);
    return state;
}

function addSanToMoves(state, moves) {
    return moves.map(move => {
        const clone = state.clone();
        const san = moveToSan(clone, move);
        return { move, san };
    });
}

const WHITE = 1, BLACK = -1;

console.log('=== Testing d5 move after Nc3 Nf3 ===\n');

// After Black plays Nc6 d5
const state = createState('r1bqkbnr/ppp1pppp/2n5/3p4/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq d6 0 2');
console.log('Position after Black: Nc6 d5');
console.log('FEN: r1bqkbnr/ppp1pppp/2n5/3p4/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq d6 0 2\n');

// White best response
const result = findBestTurn(state, 2);
console.log('White best at depth 2:', result.san, 'eval:', result.score);

// Check Nxd5 with various second moves
console.log('\nChecking Nxd5 + retreat options:\n');

const moves1 = addSanToMoves(state, generateLegalMoves(state, WHITE));
const nxd5Obj = moves1.find(m => m.san === 'Nxd5');
if (!nxd5Obj) {
    console.log('ERROR: Nxd5 not found!');
} else {
    const stateAfterNxd5 = state.clone();
    makeMove(stateAfterNxd5, nxd5Obj.move);

    const moves2 = addSanToMoves(stateAfterNxd5, generateLegalMoves(stateAfterNxd5, WHITE));
    const retreats = ['Nc3', 'Ne3', 'Nf4', 'Nb4', 'Nb6', 'Nc7', 'Nf6', 'Ne7', 'Nxe7', 'Nxc7'];

    for (const ret of retreats) {
        const move2Obj = moves2.find(m => m.san === ret);
        if (!move2Obj) continue;
        
        const stateAfter = stateAfterNxd5.clone();
        makeMove(stateAfter, move2Obj.move);
        
        const blackReply = findBestTurn(stateAfter, 1, BLACK);
        const blackMoves = blackReply ? blackReply.san : 'none';
        
        // Check d5 square after knight retreat
        const d5Square = 21 + 3 + 4*10; // d5 in mailbox
        const pieceOnD5 = stateAfter.board[d5Square];
        
        console.log(`Nxd5 ${ret}: (knight on d5: ${pieceOnD5 === 3 ? 'yes' : 'no'})`);
        console.log(`  Black replies: ${blackMoves}`);
        console.log(`  Eval: ${blackReply ? blackReply.score : 'n/a'}`);
        
        // Does Black recapture the knight?
        if (blackReply && blackReply.san.includes('xd5')) {
            console.log('  ✓ Black captures knight!');
        } else if (pieceOnD5 === 3) {
            const d5Attacked = isSquareAttacked(stateAfter, d5Square, BLACK);
            console.log(`  Knight on d5 attacked: ${d5Attacked}`);
        }
        console.log('');
    }
}

// What if White plays Nxd5 and the knight stays on d5?
console.log('\n=== Critical check: Can knight stay safely on d5? ===\n');

if (nxd5Obj) {
    const stateAfterNxd5 = state.clone();
    makeMove(stateAfterNxd5, nxd5Obj.move);
    const moves2 = addSanToMoves(stateAfterNxd5, generateLegalMoves(stateAfterNxd5, WHITE));
    
    // Try some non-knight moves that keep knight on d5
    const testMoves = ['d3', 'd4', 'e3', 'e4', 'a3', 'a4', 'b3', 'b4', 'g3', 'h3', 'h4'];
    console.log('Testing Nxd5 + pawn moves (knight stays on d5):');
    for (const mv of testMoves) {
        const move2Obj = moves2.find(m => m.san === mv);
        if (!move2Obj) continue;
        
        const stateAfter = stateAfterNxd5.clone();
        makeMove(stateAfter, move2Obj.move);
        
        const d5Square = 21 + 3 + 4*10;
        const d5Attacked = isSquareAttacked(stateAfter, d5Square, BLACK);
        
        const blackReply = findBestTurn(stateAfter, 1, BLACK);
        const blackMoves = blackReply ? blackReply.san : 'none';
        
        console.log(`Nxd5 ${mv}: d5 attacked=${d5Attacked}, Black: ${blackMoves}, eval: ${blackReply ? blackReply.score : 'n/a'}`);
    }
}

// Final comparison: Is d5 a bad move?
console.log('\n=== Comparing Black opening moves after Nc3 Nf3 ===\n');

const stateStart = createState('rnbqkbnr/pppppppp/8/8/8/2N2N2/PPPPPPPP/R1BQKB1R b KQkq - 1 1');
const blackOpenings = ['Nc6 d5', 'Nc6 e6', 'Nf6 Nc6', 'd6 e6', 'e6 d5', 'e5 d5', 'd5 Nc6'];

for (const bm of blackOpenings) {
    const [m1, m2] = bm.split(' ');
    let testState = stateStart.clone();
    
    const moves1b = addSanToMoves(testState, generateLegalMoves(testState, BLACK));
    const move1Obj = moves1b.find(m => m.san === m1);
    if (!move1Obj) { console.log(`${bm}: move1 not found`); continue; }
    makeMove(testState, move1Obj.move);
    
    const moves2b = addSanToMoves(testState, generateLegalMoves(testState, BLACK));
    const move2Obj = moves2b.find(m => m.san === m2);
    if (!move2Obj) { console.log(`${bm}: move2 not found`); continue; }
    makeMove(testState, move2Obj.move);
    
    // Now White responds
    const whiteResult = findBestTurn(testState, 2, WHITE);
    const whiteMoves = whiteResult ? whiteResult.san : 'none';
    
    console.log(`Black: ${bm} -> White: ${whiteMoves} -> eval: ${whiteResult ? whiteResult.score : 'n/a'}`);
}

console.log('\n=== Checking hanging piece detection for d5 pawn ===\n');
// After Black plays just d5 (not the full turn)
const stateD5Only = createState('rnbqkbnr/ppp1pppp/8/3p4/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq d6 0 2');
const d5Square = 21 + 3 + 4*10;
console.log('d5 square:', d5Square);
console.log('Piece on d5:', stateD5Only.board[d5Square], '(-1 = Black pawn)');
console.log('d5 attacked by White:', isSquareAttacked(stateD5Only, d5Square, WHITE));
console.log('d5 defended by Black:', isSquareAttacked(stateD5Only, d5Square, BLACK));

const evalD5 = evaluate(stateD5Only);
console.log('Evaluation after d5 (White perspective):', evalD5);
