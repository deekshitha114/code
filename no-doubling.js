const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

let lines = [];

rl.on('line', (line) => {
    lines.push(line);
});

rl.on('close', () => {
    let idx = 0;
    const T = parseInt(lines[idx++]);
    
    for (let t = 0; t < T; t++) {
        const N = parseInt(lines[idx++]);
        const A = lines[idx++].split(' ').map(Number);
        
        // Sort in ascending order to maximize happiness
        A.sort((a, b) => a - b);
        
        console.log(A.join(' '));
    }
});
