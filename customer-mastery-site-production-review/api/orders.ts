import {cleanCustomer,createReference,json,linesFor,notice,productFor} from './_shared.js';
const BANK={bank:'FCMB',name:'THEC PRINTS & PUBLISHING LTD',number:'2003222200'};
export default async function handler(req:any,res:any){
 if(req.method!=='POST')return json(res,405,{error:'Method not allowed.'});
 try{
  const b=req.body??{},ids:any={single:'s',bundle:'b',ebook:'e'},code=ids[String(b.productId)],p=code?productFor(code):null,m=String(b.method??'');
  if(!p||!['card','transfer'].includes(m))return json(res,400,{error:'Choose a valid product and payment method.'});
  const c=cleanCustomer(b.customer,p.physical);if(!c)return json(res,400,{error:'Please provide valid customer and delivery details.'});
  const ref=await createReference(code),lines=linesFor(p,ref,c,m==='card'?'Payment initiated — awaiting confirmation':'Bank transfer pending — manual confirmation required');
  await notice('New AxonBooks order — '+ref,lines,'order-'+ref);
  if(m==='transfer')return json(res,200,{reference:ref,total:p.amount,bank:BANK});
  const host=process.env.VERCEL_URL||req.headers.host;if(!host)return json(res,500,{error:'Preview URL is unavailable.'});
  const r=await fetch('https://api.flutterwave.com/v3/payments',{method:'POST',headers:{Authorization:'Bearer '+(process.env.FLW_SECRET_KEY||''),'Content-Type':'application/json'},body:JSON.stringify({tx_ref:ref,amount:p.amount,currency:'NGN',redirect_url:'https://'+host+'/',payment_options:'card',customer:{email:c.email,name:c.firstName+' '+c.lastName,phonenumber:c.phone},meta:{order_reference:ref,product_id:p.id,product_name:p.name,quantity:p.quantity,customer_first_name:c.firstName,customer_last_name:c.lastName,customer_email:c.email,customer_phone:c.phone,customer_state:c.state||'',customer_city:c.city||'',customer_address:c.address||''},customizations:{title:'AxonBooks',description:'CUSTOMER MASTERY UNLEASHED by Dr. Oluwakemi Abudu'}})});
  const out:any=await r.json().catch(()=>({}));if(!r.ok||out.status!=='success'||!out.data?.link){console.error('[AxonBooks Flutterwave checkout rejected]',{httpStatus:r.status,providerStatus:out.status||'unknown',providerMessage:String(out.message||'No provider message returned').slice(0,300),providerCode:out.data?.code||null});await notice('AxonBooks payment initiation failed — '+ref,linesFor(p,ref,c,'Payment session could not be created'),'failed-init-'+ref);return json(res,502,{error:'Flutterwave could not start checkout. No payment was taken. Please contact the publisher with order reference '+ref+'.'});}
  return json(res,200,{reference:ref,total:p.amount,authorizationUrl:out.data.link});
 }catch(e){return json(res,503,{error:e instanceof Error?e.message:'Order service is temporarily unavailable.'});}
}