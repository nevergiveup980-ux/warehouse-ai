/* Preview controller; no automatic writes. */
(function(root){
'use strict';
root.RUNLU_CREATE_RETURN_SAVE=function(client,newId=()=>crypto.randomUUID()){
 let draft=null,busy=false,confirmed=false,uncertain=false;
 return Object.freeze({
  async save(header,items){
   if(busy)throw Error('Save in progress');
   if(confirmed)throw Error('Start a new return before saving again');
   if(uncertain)throw Error('Previous save outcome uncertain; check cloud record before retry');
   const payload=JSON.stringify({header,items});
   if(draft&&draft.payload!==payload)throw Error('Existing draft differs; resolve it first');
   if(!draft)draft={id:newId(),payload};
   busy=true;
   try{const data=JSON.parse(draft.payload);await client.save(draft.id,data.header,data.items);confirmed=true;return draft.id}
   catch(e){uncertain=true;throw e}
   finally{busy=false}
  },
  async inspect(){if(!draft||busy)throw Error('No available draft');return client.lookup(draft.id)},
  async recover(){
   if(!draft||busy||!uncertain)throw Error('No uncertain draft');
   busy=true;
   try{
    const record=await client.lookup(draft.id);
    if(!record)return false;
    const expected=JSON.parse(draft.payload);
    const norm=v=>String(v??'').trim();
    const keys=['job_name','job_number','po_number','installer_name','sales_rep','received_date','warehouse','return_location','notes'];
    if(keys.some(k=>norm(record.header[k])!==norm(expected.header[k])))throw Error('Header mismatch');
    const lines=xs=>xs.map(x=>JSON.stringify([norm(x.description),Number(x.quantity),norm(x.unit),norm(x.condition)])).sort();
    if(JSON.stringify(lines(record.items))!==JSON.stringify(lines(expected.items)))throw Error('Material mismatch');
    confirmed=true;uncertain=false;return true;
   }finally{busy=false}
  },
  labelURL(origin){if(!confirmed||!draft)throw Error('Save not confirmed');const url=new URL('/',origin);if(url.protocol!=='https:')throw Error('HTTPS required');url.searchParams.set('return',draft.id);return url.href},
  state(){return {id:draft?.id||null,busy,confirmed,uncertain}},
  next(){if(busy||uncertain||!confirmed)throw Error('Resolve current return first');draft=null;confirmed=false}
 });
};
})(globalThis);
