import fs from 'node:fs';
const css=fs.readFileSync(new URL('../src/styles.css',import.meta.url),'utf8');
const failures=[];
for(const token of [
 '/* MID v0.9.84.48 · mobiler Kopfbereich',
  'overflow:hidden'
]) if(!css.includes(token)) failures.push(token);
if(failures.length){console.error('Mobile current hero contract missing:',failures);process.exit(1)}
console.log('Mobile current hero contract: OK');
