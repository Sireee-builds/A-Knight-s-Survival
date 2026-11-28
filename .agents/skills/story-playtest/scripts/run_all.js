// Runs every story test in tests/ against the game in this repository and prints a short pass/fail summary.
// usage (from the repository root):  node .agents/skills/story-playtest/scripts/run_all.js [test name ...]
const {spawnSync}=require('child_process'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../../../..'),dir=path.join(__dirname,'tests');
const only=process.argv.slice(2);
const tests=fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&(!only.length||only.some(o=>f.startsWith(o))));
let failed=0;
for(const t of tests){
 const r=spawnSync(process.execPath,[path.join(dir,t),root],{encoding:'utf8',timeout:240000});
 const out=(r.stdout||'')+(r.stderr||'');
 // a test fails on a crash, a load error, an ERROR line, or an "ERRORS:" line that isn't "none"
 const bad=r.status!==0||/TEST ERROR|LOAD ERROR|^ERROR(?!S:)/m.test(out)||/ERRORS:(?! none)/.test(out)||r.error;
 if(bad){failed++;console.log('FAIL',t);console.log(out.split('\n').map(l=>'   '+l).join('\n'))}
 else console.log('pass',t);
}
console.log(`\n${tests.length-failed} of ${tests.length} passed`);
process.exit(failed?1:0);
