// Lógica do Dudu, compartilhada entre o site (navegador) e a API (servidor).
(function(r){if(typeof module!=="undefined")module.exports=r;else window.PetCore=r})((function(){
const H=36e5,cl=v=>Math.max(0,Math.min(100,v));
const STAGES=["Filhotinho","Adolescente","Adulto"];
const CATS=[["bow","Laços"],["tie","Gravatinhas"],["shirt","Roupinhas"],["collar","Coleiras"],["hat","Chapéus"],["toy","Brinquedos"],["bed","Caminhas"],["rug","Tapetinhos"],["deco","Decorações"]];
// [id, categoria, nome, preço, fase mínima (0/1/2), emoji, cor]
const ITEMS=[["bow_pink","bow","Laço rosa",10,0,"🎀","#ff7aa8"],["bow_blue","bow","Laço azul",10,0,"🎀","#5aa0ff"],
["tie_red","tie","Gravatinha vermelha",15,0,"👔","#e0334f"],["tie_blue","tie","Gravatinha azul",15,0,"👔","#3b6fd8"],
["shirt_pink","shirt","Roupinha rosa",25,1,"👕","#ffb3c8"],["shirt_blue","shirt","Roupinha azul",30,1,"👕","#7ec8e3"],
["col_heart","collar","Coleira de coração",12,0,"📿","#e0558a"],["col_gold","collar","Coleira dourada",30,1,"📿","#e8b83a"],
["hat_party","hat","Chapéu de festa",20,0,"🎉","#b06cff"],["hat_crown","hat","Coroa real",60,2,"👑","#f2c230"],
["toy_ball","toy","Bolinha",0,0,"🎾","#7ec850"],["toy_bone","toy","Ossinho",15,0,"🦴","#f5e6c8"],["toy_duck","toy","Patinho",25,1,"🦆","#ffd84a"],
["bed_basic","bed","Caminha simples",0,0,"🛏️","#ffb3c8"],["bed_cozy","bed","Caminha fofinha",30,0,"🛌","#c8a6ff"],["bed_heart","bed","Caminha de coração",50,1,"💗","#ff7aa8"],
["rug_pink","rug","Tapete rosa",0,0,"","#ffb3c8"],["rug_blue","rug","Tapete azul",20,0,"","#9ccbff"],["rug_gold","rug","Tapete dourado",35,1,"","#f2d47a"],
["deco_plant","deco","Plantinha",20,0,"🪴",""],["deco_frame","deco","Quadrinho",25,0,"🖼️",""],["deco_lights","deco","Luzinhas",40,1,"✨",""],["deco_star","deco","Estrelinha",45,2,"⭐",""]];
const ACH=[["pet1","Primeiro carinho","💞",(s)=>s.cnt.pet>=1],["bath1","Primeiro banho","🛁",(s)=>s.cnt.bath>=1],["feed10","10 refeições","🍖",(s)=>s.cnt.feed>=10],
["play50","50 brincadeiras","🎾",(s)=>s.cnt.play>=50],["week","Uma semana cuidando do Dudu","📅",(s,d)=>d>=7],["d30","30 dias como papais do Dudu","👑",(s,d)=>d>=30]];
const stage=s=>s.xp>=120?2:s.xp>=40?1:0;
function init(now){return{v:1,t:now,f:80,h:80,c:80,e:80,coins:10,xp:0,born:now,sl:0,own:["toy_ball","bed_basic","rug_pink"],eq:{},room:{toy:"toy_ball",bed:"bed_basic",rug:"rug_pink"},cnt:{feed:0,bath:0,play:0,pet:0,sleep:0},ach:[],log:[]}}
function step(s,x){if(s.sl){s.e+=12*x;s.f-=2*x;s.h-=1.5*x;s.c-=x}else{s.e-=3.5*x;s.f-=4*x;s.c-=2*x;s.h-=(3+(s.f<20?2:0))*x}}
function chk(s,now){const d=Math.floor((now-s.born)/864e5);ACH.forEach(a=>{if(!s.ach.includes(a[0])&&a[3](s,d)){s.ach.push(a[0]);s.coins+=10;s.log.unshift({t:now,w:"sys",a:"🏅 Conquista: "+a[1]+" (+10 🪙)"});s.log.length=Math.min(s.log.length,40)}})}
function tick(s,now){let m=(now-s.t)/H;if(m<=0)return s;
 if(s.sl){const a=Math.min(m,Math.max(0,(100-s.e)/12));step(s,a);m-=a;if(s.e>=99.99||m>0)s.sl=0}
 if(!s.sl&&m>0)step(s,m);
 ["f","h","c","e"].forEach(k=>s[k]=cl(s[k]));s.t=now;chk(s,now);return s}
function act(s,q,now){tick(s,now);const a=q.a,no=m=>({ok:0,msg:m});
 const log=t=>{s.log.unshift({t:now,a:t});s.log.length=Math.min(s.log.length,40)},gain=k=>{if(s[k]<85){s.coins+=2;s.xp+=1}};
 if(s.sl&&a!=="sleep"&&a!=="pet")return no("Shhh... o Dudu está dormindo 💤");
 if(a==="feed"){if(s.f>=95)return no("O Dudu está de barriguinha cheia!");gain("f");s.f=cl(s.f+30);s.h=cl(s.h+3);s.cnt.feed++;log("Vocês alimentaram o Dudu 🍖")}
 else if(a==="bath"){if(s.c>=95)return no("O Dudu já está limpinho!");gain("c");s.c=cl(s.c+50);s.h=cl(s.h-4);s.cnt.bath++;log("Vocês deram banho no Dudu 🛁")}
 else if(a==="play"){if(s.e<15)return no("O Dudu está cansado demais para brincar...");gain("h");s.h=cl(s.h+22);s.e=cl(s.e-14);s.f=cl(s.f-6);s.c=cl(s.c-8);s.cnt.play++;log("Vocês brincaram com o Dudu 🎾")}
 else if(a==="pet"){gain("h");s.h=cl(s.h+14);s.cnt.pet++;log("Vocês fizeram carinho no Dudu 💗")}
 else if(a==="sleep"){if(s.sl){s.sl=0;log("Vocês acordaram o Dudu ☀️")}else{if(s.e>=85)return no("O Dudu ainda não está com sono.");s.sl=1;s.coins+=1;s.cnt.sleep++;log("Vocês colocaram o Dudu para dormir 🌙")}}
 else if(a==="buy"||a==="use"){const it=ITEMS.find(i=>i[0]===q.id);if(!it)return no("Item não encontrado");
  const tg=()=>{const h=["bow","tie","shirt","collar","hat"].includes(it[1])?s.eq:s.room;h[it[1]]=h[it[1]]===it[0]?null:it[0]};
  if(a==="buy"){if(s.own.includes(it[0]))return no("Já está no quartinho!");if(stage(s)<it[4])return no("Desbloqueia quando o Dudu crescer 🌱");if(s.coins<it[3])return no("Faltam moedas 🪙");
   s.coins-=it[3];s.own.push(it[0]);tg();log("Vocês compraram "+it[2]+" "+it[5])}
  else{if(!s.own.includes(it[0]))return no("Compre primeiro 🪙");tg();log("Vocês "+(((s.eq[it[1]]||s.room[it[1]])===it[0])?"colocaram ":"tiraram ")+it[2])}}
 else return no("Ação inválida");
 chk(s,now);return{ok:1}}
return{init,tick,act,stage,STAGES,CATS,ITEMS,ACH}})());
