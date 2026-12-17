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
  labelURL(origin){if(!confirmed||!draft)throw Error('Save not confirmed');return client.labelURL(draft.id,origin)},
  state(){return {id:draft?.id||null,busy,confirmed,uncertain}},
  next(){if(busy||uncertain||!confirmed)throw Error('Resolve current return first');draft=null;confirmed=false}
 });
};
})(globalThis);
