const fs = require('fs');
const path = require('path');
console.log('Simple read start...');
const content = fs.readFileSync(path.join(__dirname, 'data', 'users.json'), 'utf-8');
console.log('Content read successfully:', content.length, 'bytes');
