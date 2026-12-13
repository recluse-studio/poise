import assert from 'node:assert/strict';
import fs from 'node:fs';
import {initial,edit,begin,settle,semantics} from './model.mjs';
import {PEGWELL_START,applyPegMove,DIMLOOM_START,pressDimloom} from '../../reference/reference-core.mjs';
const fixtures=[['Pegwell',String(PEGWELL_START),String(applyPegMove(PEGWELL_START,{from:11,over:10,to:9}))],['Dimloom',DIMLOOM_START,pressDimloom(DIMLOOM_START,12)],['Task move',[true,false],[false,true]],['Task copy',[true,false],[true,true]]];
const checks=[];
for(const [name,before,after] of fixtures){
 const accepted=edit(initial(before),after),pending=begin(accepted),failed=settle(pending,pending.attempt.id,'failed');
 assert.deepEqual(failed.working,accepted.working);assert.deepEqual(failed.retained,{revision:0,snapshot:before});
 assert.equal(begin(pending),pending);
 const retry=begin(failed);assert.equal(retry.attempt.id,2);assert.deepEqual(retry.working,failed.working);assert.equal(retry.working.revision,1);
 assert.equal(settle(retry,1,'acknowledged'),retry);
 const saved=settle(retry,2,'acknowledged');assert.equal(saved.phase,'retained');assert.deepEqual(saved.retained,accepted.working);
 const newer=edit(pending,before),oldAck=settle(newer,1,'acknowledged');assert.equal(oldAck.phase,'unsaved');assert.equal(oldAck.retained.revision,1);assert.equal(oldAck.working.revision,2);
 const retryNew=begin(edit(failed,before));assert.equal(retryNew.attempt.revision,2);assert.deepEqual(retryNew.attempt.snapshot,before);
 assert.match(semantics(failed,name),/failed/);assert.match(semantics(pending,name),/Saving revision 1/);
 checks.push({fixture:name,status:'PASS',assertions:['Failure preserves working and retained snapshots','Duplicate begin is idempotent','Retry has new attempt ID without replaying edit','Stale attempt acknowledgement ignored','Current acknowledgement retains attempted revision','Late current-attempt acknowledgement does not certify newer work','Retry after another edit targets current revision','Distinct exact semantics'],states:{pending,failed,retry,saved}});
}
fs.writeFileSync(new URL('MODEL_CHECKS.json',import.meta.url),JSON.stringify({status:'PASS_MODEL_ONLY',fixtures:checks,limits:['No storage I/O','No user interaction','No assistive client or participant test']},null,2)+'\n');
console.log('PASS: four fixtures, eight state/recovery assertions each; no runtime or comprehension claim.');
