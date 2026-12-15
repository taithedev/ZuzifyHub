import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const code=readFileSync(new URL('../src/download-lifecycle.ts',import.meta.url),'utf8');
const {outputText}=ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});
const {trackedDownload,nativeErrorMessage}=await import('data:text/javascript;base64,'+Buffer.from(outputText).toString('base64'));

test('successful installer preserves result and clears finished progress', async () => {
 const seen=[];
 const file=await trackedDownload(async emit=>{emit(33);emit(100);return {filename:'app.msi'}},p=>seen.push(p),()=>seen.push('clear'));
 assert.deepEqual(file,{filename:'app.msi'});
 assert.deepEqual(seen,[33,100,'clear']);
});
test('interrupted download clears progress and ignores late native updates', async () => {
 let late;const seen=[];
 await assert.rejects(trackedDownload(async emit=>{late=emit;emit(42);throw 'Network disconnected'},p=>seen.push(p),()=>seen.push('clear')),error=>error==='Network disconnected');
 late(99);assert.deepEqual(seen,[42,'clear']);
});
test('native string errors retain actionable details',()=> {
 assert.equal(nativeErrorMessage('  Installer validation failed.  ','generic'),'Installer validation failed.');
 assert.equal(nativeErrorMessage(new Error('missing'),'generic'),'missing');
 assert.equal(nativeErrorMessage(undefined,'generic'),'generic');
});
