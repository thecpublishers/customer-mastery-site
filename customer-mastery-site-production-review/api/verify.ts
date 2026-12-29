import {json,linesFor,notice,customerNotice,parseReference,verifyFlw,type Customer} from './_shared.js';
function customer(tx:any):Customer{const m=tx.meta||{},c=tx.customer||{},parts=String(c.name||'').trim().split(/\\s+/);return{firstName:String(m.customer_first_name||parts.shift()||''),lastName:String(m.customer_last_name||parts.join(' ')||''),email:String(m.customer_email||c.email||''),phone:String(m.customer_phone||c.phone_number||''),state:String(m.customer_state||''),city:String(m.customer_city||''),address:String(m.customer_address||'')};}
export default async function handler(req:any,res:any){
 if(req.method!=='GET')return json(res,405,{error:'Method not allowed.'});
 try{const ref=String(req.query?.reference||''),parsed=await parseReference(ref);if(!parsed)return json(res,400,{error:'Invalid order reference.'});
 const id=String(req.query?.transaction_id||''),gw=String(req.query?.gateway_status||'');
 if(!id&&gw==='cancelled'){const c={firstName:'Customer',lastName:'',email:'',phone:''};await notice('AxonBooks checkout not completed — '+ref,linesFor(parsed.quote,ref,c,'Checkout cancelled or not completed'),'cancelled-'+ref);return json(res,200,{status:'failed'});}
 if(!id)return json(res,200,{status:'pending'});
 const tx:any=await verifyFlw(id),amount=Number(tx.amount),valid=String(tx.id)===id&&tx.tx_ref===ref&&String(tx.currency).toUpperCase()==='NGN'&&Number.isFinite(amount)&&amount===parsed.quote.total,c=customer(tx),s=String(tx.status||'').toLowerCase();
 if(valid&&s==='successful'){const lines=linesFor(parsed.quote,ref,c,'PAID — Flutterwave verified',id);await notice('PAID AxonBooks order — '+ref,lines,'payment-'+id+'-paid');if(c.email)await customerNotice(c,'Payment confirmed — '+ref,['Your payment for CUSTOMER MASTERY UNLEASHED has been confirmed.',...lines],'customer-payment-'+id+'-paid');return json(res,200,{status:'paid'});}
 if(s==='failed'||s==='cancelled'||!valid){const lines=linesFor(parsed.quote,ref,c,'Payment failed or verification details did not match',id);await notice('AxonBooks payment failed — '+ref,lines,'payment-'+id+'-failed');return json(res,200,{status:'failed'});}
 return json(res,200,{status:'pending'});
 }catch(e){return json(res,503,{error:e instanceof Error?e.message:'Payment verification is temporarily unavailable.'});}
}