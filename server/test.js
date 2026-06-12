const { seedIfEmpty } = require('./utils/seedData');
console.log('Starting seedIfEmpty test...');
const start = Date.now();
const seeded = seedIfEmpty();
console.log(`Finished seedIfEmpty test in ${Date.now() - start}ms. Seeded: ${seeded}`);
