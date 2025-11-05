// Simple solution for "No Doubling" problem

function solve(n, arr) {
    // Sort array in ascending order
    // This minimizes chances of A[i] = S (current sum)
    arr.sort((a, b) => a - b);
    return arr;
}

function main() {
    const readline = require('readline');
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        terminal: false
    });

    let lines = [];
    rl.on('line', (line) => {
        lines.push(line.trim());
    });

    rl.on('close', () => {
        let idx = 0;
        const t = parseInt(lines[idx++]);
        
        for (let tc = 0; tc < t; tc++) {
            const n = parseInt(lines[idx++]);
            const arr = lines[idx++].split(' ').map(Number);
            
            const result = solve(n, arr);
            console.log(result.join(' '));
        }
    });
}

main();
