/* ---------- gasolina por quinzena ----------
   Previsto: um abastecimento de cfg.gas.valor em cada quinzena (dias 1-15 e 16-fim).
   Se a quinzena não tem abastecimento lançado, o plano reserva o valor previsto.
   Se tem, conta o que foi lançado (e avisa quando passou do previsto). */
const GAS=()=>{const g=cfg().gas||{};return{valor:+g.valor||0,forma:g.forma||"Pix",desde:g.desde||"2026-11-16",skip:g.skip||{}}};
const qKey=(ym,q)=>ym+"-q"+q;
function qRange(ym,q){return q===1?[ym+"-01",ym+"-15"]:[ym+"-16",ym+"-"+pad(dim(ym))]}
const ehGas=l=>l&&l.tipo!=="entrada"&&l.cat==="Gasolina"&&!l.fixo;
function abastecimentos(ym,q){const[a,b]=qRange(ym,q);return Object.values(S.l).filter(l=>ehGas(l)&&l.data>=a&&l.data<=b).sort((x,y)=>x.data<y.data?-1:1)}
function gasMes(ym){
  const g=GAS();const out={previsto:0,lancado:0,reserva:0,q:[]};if(!g.valor)return out;
  for(const q of[1,2]){const ls=abastecimentos(ym,q),v=ls.reduce((s,l)=>s+(+l.valor||0)*Math.max(1,+l.parc||1),0),[ini,fim]=qRange(ym,q);
    const pulou=!!g.skip[qKey(ym,q)];const st=ls.length?"ok":pulou?"pulou":fim<hoje()?"pendente":ini<=hoje()?"agora":"futura";
    out.previsto+=g.valor;out.lancado+=v;if(!ls.length&&!pulou)out.reserva+=g.valor;
    out.q.push({q,ls,v,st,ini,fim,pulou,extra:Math.max(0,v-g.valor)});}
  return out;
}
/* quinzenas que já acabaram (ou acabam hoje) sem abastecimento lançado: o app pergunta */
function gasPerguntas(){
  const g=GAS();if(!g.valor)return[];const hj=hoje(),cur=ymOf(hj),out=[];
  for(const ym of[addM(cur,-1),cur])for(const q of[1,2]){const[ini,fim]=qRange(ym,q);if(ini<g.desde||fim>hj)continue;
    if(g.skip[qKey(ym,q)]||abastecimentos(ym,q).length)continue;out.push({ym,q,ini,fim})}
  return out;
}
const qNome=(ym,q)=>`${q}ª quinzena de ${MESES[+ym.slice(5)-1].toLowerCase()}`;
