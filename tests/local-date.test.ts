import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
test('local date follows civil midnight across timezones and DST',()=>{
 for(const [tz,at,want] of [['America/Los_Angeles','2026-12-12T04:00:00Z','2026-12-11'],['Asia/Tokyo','2026-12-12T23:00:00Z','2026-12-13'],['America/New_York','2026-03-08T07:00:00Z','2026-03-08']]){
 const out=execFileSync(process.execPath,['--experimental-strip-types','--input-type=module','-e',`import {localDate} from './src/lib/local-date.ts';console.log(localDate(new Date('${at}')))`],{env:{...process.env,TZ:tz},encoding:'utf8'});assert.equal(out.trim(),want);
 }
});
