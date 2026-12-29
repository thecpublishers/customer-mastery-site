import {cleanCustomer,createReference,json,linesFor,notice,customerNotice,quoteOrder,deliveryEstimate} from './_shared.js';
const BANK={bank:'FCMB',name:'THEC PRINTS & PUBLISHING LTD',number:'2003222200'};
export default async function handler(req:any,res:any){
 if(req.method!=='POST')return json(res,405,{error:'Method not allowed.'});
 try{
  const b=req.body??{},kind=String(b.productId??''),quantity=kind==='ebook'?1:Number(b.quantity),q=quoteOrder(kind,quantity),method=String(b.method??'');
  if(!q||!['card','transfer'].includes(method))return json(res,400,{error:'Choose a valid book format, quantity and payment method.'});
  const c=cleanCustomer(b.customer,q.physical);if(!c)return json(res,400,{error:'Please provide valid customer and delivery details.'});
  const ref=await createReference(q),lines=linesFor(q,ref,c,method==='card'?'Payment initiated — awaiting confirmation':'Bank transfer pending — manual confirmation required');
  await notice('New AxonBooks order — '+ref,lines,'order-'+ref);
  await customerNotice(c,'We received your AxonBooks order — '+ref,[ 'Thank you for ordering CUSTOMER MASTERY UNLEASHED.',...lines,'Paperback delivery is free nationwide. Estimated delivery: '+(q.physical?( ['FCT','ABUJA','FEDERAL CAPITAL TERRITORY','BENUE','KOGI','KWARA','NASARAWA','NIGER','PLATEAU'].includes(String(c.state||'').trim().toUpperCase())?'5 days':'10 days'):'Digital delivery details will be sent after payment is confirmed.')],'customer-order-'+ref);
  if(method==='transfer')return json(res,200,{reference:ref,total:q.total,bank:BANK});
  const host=process.env.VERCEL_URL||req.headers.host;if(!host)return json(res,500,{error:'Preview URL is unavailable.'});
  const r=await fetch('https://api.flutterwave.com/v3/payments',{method:'POST',headers:{Authorization:'Bearer '+(process.env.FLW_SECRET_KEY||''),'Content-Type':'application/json'},body:JSON.stringify({tx_ref:ref,amount:q.total,currency:'NGN',redirect_url:'https://'+host+'/',payment_options:'card',customer:{email:c.email,name:c.firstName+' '+c.lastName,phonenumber:c.phone},meta:{order_reference:ref,product_id:q.kind,product_name:q.name,quantity:q.quantity,subtotal:q.subtotal,vat:q.vat,delivery:q.delivery,total:q.total,customer_first_name:c.firstName,customer_last_name:c.lastName,customer_email:c.email,customer_phone:c.phone,customer_state:c.state||'',customer_city:c.city||'',customer_address:c.address||''},customizations:{title:'AxonBooks',description:'CUSTOMER MASTERY UNLEASHED by Dr. Oluwakemi Abudu'}})});
  const out:any=await r.json().catch(()=>({}));if(!r.ok||out.status!=='success'||!out.data?.link){console.error('[AxonBooks Flutterwave checkout rejected]',{httpStatus:r.status,providerStatus:out.status||'unknown',providerMessage:String(out.message||'No provider message returned').slice(0,300),providerCode:out.data?.code||null});await notice('AxonBooks payment initiation failed — '+ref,linesFor(q,ref,c,'Payment session could not be created'),'failed-init-'+ref);return json(res,502,{error:'Flutterwave could not start checkout. Please contact the publisher with order reference '+ref+'.'});}
  return json(res,200,{reference:ref,total:q.total,authorizationUrl:out.data.link});
 }catch(e){return json(res,503,{error:e instanceof Error?e.message:'Order service is temporarily unavailable.'});}
}