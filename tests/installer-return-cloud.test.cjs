const test=require('node:test');
const assert=require('node:assert/strict');
require('../installer-return-cloud.js');
require('../installer-return-save-controller.js');
const id='12345678-1234-4234-8234-123456789abc';
const header={job_name:'Synthetic test'};
const items=[{description:'Test',quantity:1,unit:'box'}];
function setup(handler,session={access_token:'mock'}){
 const calls=[];
 const client=globalThis.RUNLU_CREATE_RETURN_CLOUD({ensureSession:async()=>session,headers:()=>({}),request:async(path,options)=>{calls.push({path,body:JSON.parse(options.body)});return handler(path,options)}});
 return {client,calls,controller:globalThis.RUNLU_CREATE_RETURN_SAVE(client,()=>id)};
}
test('confirmed save enables exact HTTPS label',async()=>{const {controller,calls}=setup(()=>id);assert.throws(()=>controller.labelURL('https://example.test'));await controller.save(header,items);assert.equal(controller.labelURL('https://example.test'),'https://example.test/?return='+id);assert.equal(calls.length,1);assert.equal(calls[0].body.p_id,id);await assert.rejects(controller.save(header,items));});
test('lookup exact ID and reject mismatched record',async()=>{const {client}=setup(()=>({header:{id:'wrong'},items:[]}));await assert.rejects(client.lookup(id));});
test('no session means no request',async()=>{const {client,calls}=setup(()=>id,null);await assert.rejects(client.lookup(id));assert.equal(calls.length,0);});
test('invalid ID never reaches network',async()=>{const {client,calls}=setup(()=>id);await assert.rejects(client.lookup('invalid'));assert.equal(calls.length,0);});
test('missing record stays distinct',async()=>{const {client}=setup(()=>null);assert.equal(await client.lookup(id),null);});
test('uncertain save blocks duplicate and label',async()=>{const {controller,calls}=setup(()=>{throw Error('network')});await assert.rejects(controller.save(header,items));assert.equal(controller.state().uncertain,true);await assert.rejects(controller.save(header,items));assert.throws(()=>controller.labelURL('https://example.test'));assert.equal(calls.length,1);});
test('concurrent click cannot create second write',async()=>{let release;const {controller,calls}=setup(()=>new Promise(r=>{release=r}));const first=controller.save(header,items);await assert.rejects(controller.save(header,items));release(id);await first;assert.equal(calls.length,1);});

test('recover after lost response verifies full payload',async()=>{const {controller}=setup(path=>{if(path.endsWith('wo2_register_return'))throw Error('lost response');return {header:{...header,id},items};});await assert.rejects(controller.save(header,items));assert.equal(await controller.recover(),true);assert.equal(controller.labelURL('https://example.test'),'https://example.test/?return='+id);});
test('recovery rejects different materials',async()=>{const {controller}=setup(path=>{if(path.endsWith('wo2_register_return'))throw Error('lost response');return {header:{...header,id},items:[{...items[0],quantity:2}]};});await assert.rejects(controller.save(header,items));await assert.rejects(controller.recover());assert.throws(()=>controller.labelURL('https://example.test'));});
test('missing cloud record keeps label locked',async()=>{const {controller}=setup(path=>{if(path.endsWith('wo2_register_return'))throw Error('lost response');return null;});await assert.rejects(controller.save(header,items));assert.equal(await controller.recover(),false);assert.throws(()=>controller.labelURL('https://example.test'));});
