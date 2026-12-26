import {json,linesFor,notice,parseReference,verifyFlw,type Customer} from './_shared.js';
function customer(tx:any):Customer{const m=tx.meta||{},c=tx.customer||{},parts=String(c.name||'').trim().split(/\s+/);return{firstName:String(m.customer_first_name||parts.shift()||''),lastName:String(m.customer_last_name||parts.join(' ')||''),email:String(m.customer_email||c.email||''),phone:String(m.customer_phone||c.phone_number||''),state:String(m.customer_state||''),city:String(m.customer_city||''),address:String(m.customer_address||'')};}
export default async function handler(req:any,res:any){
 if(req.method!=='POST')return json(res,405,{error:'Method not allowed.'});
 if(!process.env.FLW_WEBHOOK_SECRET_HASH||req.headers['verif-hash']!==process.env.FLW_WEBHOOK_SECRET_HASH)return json(res,401,{error:'Invalid webhook signature.'});
 try{const id=String(req.body?.data?.id||'');if(!id)return json(res,200,{received:true});const tx:any=await verifyFlw(id),ref=String(tx.tx_ref||''),parsed=await parseReference(ref);if(!parsed||String(tx.id)!==id)return json(res,200,{received:true,ignored:true});
 const c=customer(tx),s=String(tx.status||'').toLowerCase();if(s==='successful'&&String(tx.currency).toUpperCase()==='NGN'&&Number(tx.amount)>=parsed.product.amount)await notice('PAID AxonBooks order — '+ref,linesFor(parsed.product,ref,c,'PAID — Flutterwave webhook verified',id),'payment-'+id+'-paid');
 else if(s==='failed'||s==='cancelled')await notice('AxonBooks payment failed — '+ref,linesFor(parsed.product,ref,c,'Payment failed',id),'payment-'+id+'-failed');
 return json(res,200,{received:true});
 }catch(e){return json(res,500,{error:e instanceof Error?e.message:'Webhook processing failed.'});}
}