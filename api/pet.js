// API do Dudu: guarda o estado num banco Redis (Upstash / Vercel KV) e calcula o tempo no servidor,
// então os indicadores continuam diminuindo mesmo com o site fechado.
const C=require("../pet-core.js");
const U=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL,T=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
const db=async c=>{const r=await fetch(U,{method:"POST",headers:{Authorization:"Bearer "+T,"Content-Type":"application/json"},body:JSON.stringify(c)});if(!r.ok)throw new Error("banco "+r.status);return(await r.json()).result};
module.exports=async(req,res)=>{
 res.setHeader("Cache-Control","no-store");
 if(!U||!T)return res.status(503).json({nodb:true});
 try{const now=Date.now(),raw=await db(["GET","dudu"]);let s=raw?JSON.parse(raw):C.init(now);
  if(!raw)await db(["SET","dudu",JSON.stringify(s)]);
  if(req.method==="POST"){const q=typeof req.body==="string"?JSON.parse(req.body):(req.body||{});const r=C.act(s,q,now);if(r.ok)await db(["SET","dudu",JSON.stringify(s)]);return res.json({...r,s,now})}
  C.tick(s,now);res.json({ok:1,s,now});
 }catch(e){res.status(500).json({err:String(e.message||e)})}};
