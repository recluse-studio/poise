import assert from 'node:assert/strict';import fs from 'node:fs';
import {FIXTURES,start,transition,status} from './controller.mjs';
let reports=[];
for(const f of FIXTURES){let s=start(f.id);const pass=[];const run=(type,extra={})=>{const r=transition(s,{type,...extra});s=r.state;return r;};
 const baseline=JSON.stringify(s.save);run('PREVIEW');assert.equal(run('CANCEL').focus,'preview');assert.equal(JSON.stringify(s.save),baseline);assert.equal(s.actions,0);pass.push('Cancel preview restores opener without mutation');
 run('PREVIEW');assert.equal(run('BACK').focus,'preview');assert.equal(JSON.stringify(s.save),baseline);pass.push('Back in preview cancels preview only');
 run('PREVIEW');assert.equal(run('COMMIT').focus,'state');let working=JSON.stringify(s.save.working);assert.equal(s.actions,1);assert.equal(s.save.phase,'pending');
 const inFlight=JSON.stringify(s.save);run('CANCEL');assert.equal(JSON.stringify(s.save),inFlight);run('COMMIT');assert.equal(s.actions,1);pass.push('Commit requires preview; repeated commit cannot replay action');
 assert.equal(run('FAIL',{activeFocus:'state'}).focus,'recovery');assert.equal(JSON.stringify(s.save.working),working);const retained=JSON.stringify(s.save.retained);pass.push('Failure preserves work and repairs focus from status region');
 assert.equal(run('RETRY').focus,'state');assert.equal(s.actions,1);assert.equal(s.save.attempt.id,2);run('RETRY');assert.equal(s.save.attempt.id,2);assert.equal(s.actions,1);pass.push('Retry starts one attempt without replay; repeated retry blocked');
 run('STALE_ACK',{id:1});assert.equal(JSON.stringify(s.save.retained),retained);assert.equal(s.save.phase,'pending');pass.push('Stale attempt acknowledgement does not advance retained revision');
 run('PREVIEW');run('COMMIT');assert.equal(s.save.working.revision,2);assert.equal(s.save.attempt.revision,1);run('ACK',{id:2});assert.equal(s.save.retained.revision,1);assert.equal(s.save.phase,'unsaved');pass.push('Late active acknowledgement does not certify newer working revision');
 run('RETRY');const beforeBack=JSON.stringify(s.save);assert.equal(run('BACK').focus,'return');assert.equal(s.screen,'overview');assert.equal(JSON.stringify(s.save),beforeBack);run('ACK');assert.equal(s.screen,'overview');assert.equal(run('RETURN').focus,'state');assert.equal(s.save.retained.revision,2);pass.push('Back does not cancel persistence; return exposes outcome');
 run('HELP',{opener:'help'});let helpSave=JSON.stringify(s.save);run('PREVIEW');run('RETRY');run('COMMIT');assert.equal(JSON.stringify(s.save),helpSave);assert.equal(s.preview,null);assert.equal(run('CLOSE_HELP').focus,'help');pass.push('Help blocks background mutation and restores opener');
 run('PREVIEW');run('COMMIT');run('HELP');assert.equal(run('FAIL',{activeFocus:'state'}).focus,null);assert.equal(s.modal,'help');assert.match(status(s),/failed/);run('CLOSE_HELP');pass.push('Outcome under modal does not steal modal focus');
 run('RETRY');assert.equal(run('FAIL',{activeFocus:'fail'}).focus,null);pass.push('Failure does not steal focus from another control');
 run('PREVIEW');run('HELP',{opener:'preview-help'});assert.equal(run('CLOSE_HELP').focus,'preview-help');assert.equal(run('CANCEL').focus,'preview');pass.push('Nested help preserves the distinct preview opener');
 reports.push({fixture:f.name,status:'PASS',obligations:pass});}
fs.writeFileSync(new URL('EVENT_CHECKS.json',import.meta.url),JSON.stringify({status:'PASS_DETERMINISTIC_EVENTS',fixtures:reports,scope:'Controller events and requested focus effects; DOM/native focus requires separate verification.'},null,2)+'\n');console.log(`PASS ${reports.length} fixtures × ${reports[0].obligations.length} event obligations`);
