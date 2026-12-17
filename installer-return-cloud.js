/* WO2 pilot adapter. No automatic initialization or production writes. */
(function(root){
'use strict';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function createReturnCloud({ensureSession,request,headers}){
 if([ensureSession,request,headers].some(f=>typeof f!=='function'))throw new Error('Cloud dependencies required');
 const confirmed=new Set();
 async function rpc(name,args){
  const session=await ensureSession();
  if(!session?.access_token)throw new Error('Authorized session required');
  return request('/rest/v1/rpc/'+name,{method:'POST',headers:headers(session.access_token),body:JSON.stringify(args)});
 }
 function checkId(id){if(typeof id!=='string'||!uuid.test(id))throw new Error('Invalid return ID');return id}
 async function lookup(id){
  checkId(id);
  const record=await rpc('wo2_lookup_return',{p_id:id});
  if(record===null)return null;
  if(record?.header?.id!==id||!Array.isArray(record.items))throw new Error('Unexpected cloud response');
  return record;
 }
 async function save(id,header,items){
  checkId(id);
  if(!header||!Array.isArray(items)||!items.length)throw new Error('Return header and items required');
  const result=await rpc('wo2_register_return',{p_id:id,p_header:header,p_items:items});
  if(result!==id)throw new Error('Save not confirmed; retain draft and check cloud record before retry');
  confirmed.add(id);
  return id;
 }
 function labelURL(id,origin){
  checkId(id);
  if(!confirmed.has(id))throw new Error('Cloud save not confirmed in this session');
  const url=new URL('/',origin);
  if(url.protocol!=='https:')throw new Error('HTTPS required');
  url.searchParams.set('return',id);
  return url.href;
 }
 return Object.freeze({lookup,save,labelURL});
}
root.RUNLU_CREATE_RETURN_CLOUD=createReturnCloud;
})(globalThis);
