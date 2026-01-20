import { GameState, findBestTurn, makeMove, isSquareAttacked, generateLegalMoves, evaluate, turnToString } from './src/workers/marseillais-engine-v2.js';

const WHITE = 1;
const BLACK = -1;

function createState(fen) {
    const state = new GameState();
    state.loadFen(fen);
    return state;
}

console.log('=== After Nc3 Nf3, Black plays Nc6 d5 ===\n');

// Position after Black plays Nc6 d5
const state = createState('r1bqkbnr/ppp1pppp/2n5/3p4/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq d6 0 2');
console.log('FEN: r1bqkbnr/ppp1pppp/2n5/3p4/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq d6 0 2');
console.log('Black just played Nc6 d5, putting pawn on d5');
console.log('');

// Check if d5 pawn is attacked
const d5Square = 21 + 3 + 3*10; // d5 = rank 5 (0-indexed from bottom: rank1=9, rank5=5), file d (3)
console.log('d5 square (mailbox):', d5Square, '(should be 54)');
console.log('Piece on d5:', state.board[d5Square], '(should be -1 = Black pawn)');
console.log('d5 attacked by White:', isSquareAttacked(state, d5Square, WHITE));
console.log('d5 defended by Black:', isSquareAttacked(state, d5Square, BLACK));
console.log('');

// What's White's best response?
console.log('White\'s best response at depth 2:');
const whiteReply = findBestTurn(state, 2, WHITE);
if (whiteReply) {
    const whiteMove = turnToString(state, whiteReply);
    console.log('  Move:', whiteMove);
    console.log('  Score:', whiteReply.score || 'undefined');
    
    // Apply White's best move
    console.log('\nAfter White plays', whiteMove + ':');
    for (const move of whiteReply) {
        makeMove(state, move);
    }
    
    // Check if d5 pawn is still there
    console.log('Piece on d5:', state.board[d5Square], '(0 = empty, -1 = Black pawn, 3 = White knight)');
    
    // Check material balance
    let whiteMaterial = 0, blackMaterial = 0;
    const pieceValues = [0, 1, 3, 3, 5, 9, 0];
    for (let sq = 21; sq < 99; sq++) {
        const piece = state.board[sq];
        if (piece > 0 && piece < 7) whiteMaterial += pieceValues[piece];
        if (piece < 0 && piece > -7) blackMaterial += pieceValues[-piece];
    }
    console.log('Material: White=' + whiteMaterial + ', Black=' + blackMaterial + ', difference=' + (whiteMaterial - blackMaterial));
    
    // What's Black's best response?
    console.log('\nBlack\'s best response at depth 1:');
    const blackReply = findBestTurn(state, 1, BLACK);
    if (blackReply) {
        const blackMove = turnToString(state, blackReply);
        console.log('  Move:', blackMove);
        console.log('  Score:', blackReply.score || 'undefined');
        
        // Apply Black's response
        for (const move of blackReply) {
            makeMove(state, move);
        }
        
        // Final material check
        whiteMaterial = 0;
        blackMaterial = 0;
        for (let sq = 21; sq < 99; sq++) {
            const piece = state.board[sq];
            if (piece > 0 && piece < 7) whiteMaterial += pieceValues[piece];
            if (piece < 0 && piece > -7) blackMaterial += pieceValues[-piece];
        }
        console.log('\nFinal material: White=' + whiteMaterial + ', Black=' + blackMaterial + ', difference=' + (whiteMaterial - blackMaterial));
        
        if (whiteMaterial > blackMaterial) {
            console.log('⚠️  WHITE IS UP ' + (whiteMaterial - blackMaterial) + ' points of material!');
            console.log('⚠️  Black lost material by playing d5!');
        } else if (blackMaterial > whiteMaterial) {
            console.log('✓ Black is OK, material is equal or better');
        } else {
            console.log('✓ Material is equal');
        }
    } else {
        console.log('  No best move found');
    }
} else {
    console.log('  No best move found');
}

// Let's also check what happens if White plays Nxd5 immediately
console.log('\n\n=== Testing if White can win the pawn with Nxd5 ===\n');
const state2 = createState('r1bqkbnr/ppp1pppp/2n5/3p4/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq d6 0 2');

// Find Nxd5 move
const whiteMoves = generateLegalMoves(state2, WHITE);
let nxd5Move = null;
for (const move of whiteMoves) {
    const from = move & 0x7F;
    const to = (move >> 7) & 0x7F;
    const captured = ((move >> 14) & 0xF) - 6;
    
    // Check if this is a knight capturing on d5
    if (to === d5Square && captured === -1) { // captured Black pawn
        nxd5Move = move;
        break;
    }
}

if (nxd5Move) {
    console.log('Found Nxd5 move!');
    makeMove(state2, nxd5Move);
    console.log('After Nxd5 (only first move):');
    console.log('Piece on d5:', state2.board[d5Square], '(should be 3 = White knight)');
    console.log('d5 attacked by Black:', isSquareAttacked(state2, d5Square, BLACK));
    
    // What's Black's response?
    console.log('\nBlack\'s best response at depth 1:');
    const blackResponse = findBestTurn(state2, 1, BLACK);
    if (blackResponse) {
        const blackMove = turnToString(state2, blackResponse);
        console.log('  Move:', blackMove);
        
        // Check if Black recaptures
        if (blackMove.includes('xd5')) {
            console.log('  ✓ Black can recapture the knight!');
        } else {
            console.log('  ⚠️  Black does NOT recapture - knight stays on d5');
        }
    }
} else {
    console.log('ERROR: Nxd5 move not found!');
}
