// Verify the solution for test case 2 with [2, 3, 1]
const A = [2, 3, 1];

let S = 0;
let H = 0;

console.log(`Array: [${A.join(', ')}]`);
console.log(`Initial: S=${S}, H=${H}`);

for (let i = 0; i < A.length; i++) {
    const newSum = S + A[i];
    const doubles = (newSum === 2 * S);
    
    if (!doubles) {
        H++;
    }
    
    console.log(`i=${i+1}: A[${i+1}]=${A[i]}, S+A[${i+1}]=${newSum}, 2S=${2*S}, doubles=${doubles}, H=${H}`);
    
    S = newSum;
}

console.log(`\nFinal f(A) = ${H}`);
