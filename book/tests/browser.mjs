/* Run the book checks in one Node process so they can share the test libraries.
   Each check still owns a fresh offline browser and writes a separate receipt. */
import {digest, root, work} from './harness.mjs';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const engine=process.env.BOOK_BROWSER||'chrome';
if(!['chrome','webkit'].includes(engine))throw new Error('Choose chrome or webkit for publication checks.');
const cases='general bench turns stories controls shelf drawings proof sheets poise portable audit contrast'.split(' ');
if(engine==='chrome')cases.push('press');
const chosen=process.argv.length>2?process.argv.slice(2):cases;
if(new Set(chosen).size!==chosen.length||!chosen.every(name=>cases.includes(name)))throw new Error('Choose distinct checks for this browser.');
fs.mkdirSync(work,{recursive:true});
for(const name of chosen){
 const actual=createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex');
 assert.equal(actual,digest,'The reader changed during the checks.');
 console.log('Starting',engine,name);
 await import('./'+name+'.mjs');
 const result=JSON.parse(fs.readFileSync(path.join(work,name+'.json'),'utf8'));
 assert.equal(result.sha256,digest,name+' saved a stale report');
 assert.equal(result.browser.split(' ')[0],engine);
}
console.log('Passed',engine,chosen.length,'checks',digest);
