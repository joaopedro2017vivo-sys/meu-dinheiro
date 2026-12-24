/* ---------- motor: em que mês cada coisa conta ---------- */
function mesConta(l){
  if(l.mes)return l.mes;const ym=ymOf(l.data);
  if(l.tipo!=="entrada"&&CARD(l.forma)){const f=+cfg().fech[CK(l.forma)]||0;if(!f)return addM(ym,1);return+l.data.slice(8,10)>=f?addM(ym,1):ym}
  /* gasto de Pix/débito feito antes do início do controle sai do primeiro mês controlado */
  let m=ciclo(l.data);const i=inicioControle();
  /* salário marcado como recebido antes do dia: o que você gasta depois disso já é do mês novo */
  {const r=recebidoEm(addM(m,1));if(r&&l.data>=r)m=addM(m,1)}
  /* mês pela fatura: gasto à toa no Pix conta no mês da fatura que você está enchendo (a do próximo salário) */
  if(mesFatura()&&l.tipo!=="entrada"&&!l.fixo&&l.cat!=="Dívidas"&&l.cat!=="Investimento"&&l.cat!=="Gasolina")m=addM(m,1);
  return i&&m<i&&(+l.parc||1)<=1?i:m;
}
function ocorr(ym){
  const out=[];
  for(const l of Object.values(S.l)){
    if(!l||!l.data)continue;if(l.fixo&&l.cat==="Gasolina"&&GAS().valor)continue;const ini=mesConta(l);const d=diffM(ini,ym);if(d<0)continue;
    let k=0,n=Math.max(1,+l.parc||1);
    if(l.fixo){if(l.ate&&ym>l.ate)continue}else if(d>=n)continue;else k=d+1;
    const dia=Math.min(+l.data.slice(8,10),dim(ym));const card=l.tipo!=="entrada"&&CARD(l.forma);
    const data=card?ym+"-"+pad(Math.min(+cfg().venc[CK(l.forma)]||10,dim(ym))):(l.fixo||d>0?ym+"-"+pad(dia):l.data);
    let st="";if(AGEND(l.forma)){const ov=l.pagos&&l.pagos[ym];st=ov===true?"Pago":ov===false?"Agendado":data<=hoje()?"Pago":"Agendado"}
    out.push({l,ym,data,valor:+l.valor||0,k,n:l.fixo?0:n,st,card});
  }
  return out.sort((a,b)=>a.data<b.data?1:a.data>b.data?-1:0);
}
const FAT=ym=>S.f["f_"+ym]||{};
const fatV=(t,k)=>t.card[k].ant+t.card[k].nov+(t.card[k].prev||0);
/* ajuda em casa: o valor que você definiu ou, se não definiu, a sugestão (15% do salário líquido, arredondado) */
function casaSug(ym,h){const c=cfg();h=h||holerite(ym);return Math.round(h.liqCheio*(+c.casaPctSug||15)/100/10)*10}
function casaMes(ym,h){const c=cfg();const v=+c.casaV||0;if(v)return c.casaTipo==="%"?r2((h||holerite(ym)).recebo*v/100):v;return c.casaAuto===false?0:casaSug(ym,h)}
const casaEhSug=()=>!(+cfg().casaV)&&cfg().casaAuto!==false;
function tot(ym){
  const h=holerite(ym),oc=ocorr(ym),fa=FAT(ym);
  const t={h,oc,entExtra:0,ent:0,card:{itau:{ant:+fa.itau||0,nov:0},nubank:{ant:+fa.nubank||0,nov:0},outro:{ant:+fa.outro||0,nov:0}},fixos:0,cardLivre:0,cardOutros:0,pix:0,varPix:0,gasPix:0,gasRes:0,inv:0,divPg:0,porCat:{},novasCartao:0};
  for(const o of oc){
    if(o.l.tipo==="entrada"){t.entExtra+=o.valor;continue}
    const cat=o.l.cat||"Outros";
    if(cat==="Investimento"){t.inv+=o.valor;continue}
    t.porCat[cat]=(t.porCat[cat]||0)+o.valor;
    if(o.card){t.card[CK(o.l.forma)].nov+=o.valor;(t.card[CK(o.l.forma)].ids||(t.card[CK(o.l.forma)].ids=[])).push([o.l.id,o.valor]);if(o.l.fixo||cat==="Gasolina"||cat==="Dívidas")t.cardOutros+=o.valor;else t.cardLivre+=o.valor}else if(o.l.fixo)t.fixos+=o.valor;else{t.pix+=o.valor;if(cat==="Dívidas")t.divPg+=o.valor;else if(cat==="Gasolina")t.gasPix+=o.valor;else t.varPix+=o.valor}
  }
  /* fatura total real lançada: o total fica fixo; compras lançadas depois só trocam o "restante" por compra conhecida */
  /* fatura total real: vale o total informado; compras lançadas DEPOIS de informar (ainda antes do fechamento) somam por cima */
  for(const k of["itau","nubank","outro"])if(+fa[k+"Total"]){const ct=t.card[k],inc=fa[k+"Ids"];
    const depois=Array.isArray(inc)?(ct.ids||[]).filter(([id])=>!inc.includes(id)).reduce((s,x)=>s+x[1],0):0;
    ct.depois=r2(depois);ct.ant=r2(Math.max(0,+fa[k+"Total"]-(ct.nov-depois)))}
  const ant=t.card.itau.ant+t.card.nubank.ant+t.card.outro.ant;if(ant)t.porCat["Faturas antigas (já devia)"]=ant;
  /* gasolina é um fixo do mês (2 abastecimentos); o que você lança só acompanha, e só o que passar disso pesa a mais */
  t.gas=gasMes(ym);t.gasFixo=GAS().valor*2;t.gasCard=t.oc.filter(o=>o.card&&o.l.cat==="Gasolina"&&o.l.tipo!=="entrada").reduce((s,o)=>s+o.valor,0);
  t.gasRes=Math.max(0,t.gasFixo-t.gasPix-t.gasCard);
  /* abastecendo no cartão, o que falta abastecer fica como "gasolina prevista" dentro da fatura (some quando você lança o total real) */
  if(gasNoCartao()&&t.gasRes){const k=CK(GAS().forma);/* com o total do banco lançado, o que falta abastecer continua previsto até a fatura fechar */if(!+fa[k+"Total"]||hoje()<fechaEm(ym,k))t.card[k].prev=t.gasRes;t.gasRes=0}t.gasExtra=Math.max(0,t.gasPix+t.gasCard-t.gasFixo);
  t.cartoes=["itau","nubank","outro"].reduce((s,k)=>s+fatV(t,k),0);
  t.gasPrev=["itau","nubank","outro"].reduce((s,k)=>s+(t.card[k].prev||0),0);if(t.gasPrev)t.porCat.Gasolina=(t.porCat.Gasolina||0)+t.gasPrev;
  if(t.gasRes)t.porCat.Gasolina=(t.porCat.Gasolina||0)+t.gasRes;
  /* o 13º que cai pouco antes do início do controle (ex.: 1ª parcela em 30/11) entra no primeiro mês controlado */
  const ini=inicioControle();t.ent13Antes=0;
  if(ini&&ym===ini){const hp=holerite(addM(ym,-1));if(hp.t13>0)t.ent13Antes=hp.t13}
  const h13fora=ini&&addM(ym,1)===ini?h.t13:0;
  /* 2ª parcela do 13º (20/12) chega depois das contas de dezembro: fica para janeiro */
  const segProx=cfg().t13SegProx!==false;t.t13ParaJan=0;t.ent13Dez=0;
  if(segProx&&+ym.slice(5)===12&&h.t13>0)t.t13ParaJan=h.t13;
  if(segProx&&+ym.slice(5)===1&&(!ini||addM(ym,-1)>=ini)){const hd=holerite(addM(ym,-1));if(hd.t13>0)t.ent13Dez=hd.t13}
  /* "Recebi o salário" com valor diferente do previsto: a diferença entra no mês */
  t.ajusteSal=+((cfg().mesAj||{})[ym]||{}).ajusteSal||0;
  t.ent=h.recebo-h13fora-t.t13ParaJan+t.entExtra+t.ent13Antes+t.ent13Dez+t.ajusteSal;
  /* dinheiro que você separou de um mês para cobrir o que falta em outro */
  {const sf=sepFalta(ym);t.sepEntra=sf.entra;t.sepSai=sf.sai;t.ent=r2(t.ent+sf.entra-sf.sai)}
  t.casa=casaMes(ym,h);t.casaSugCheia=0;
  if(casaEhSug()){const pre=t.ent-(t.card.itau.ant+t.card.nubank.ant+t.card.outro.ant)-t.cardOutros-(t.gasPrev||0)-t.fixos-t.gasPix-t.gasRes;const cabe=Math.max(0,Math.floor(pre/10)*10);if(t.casa>cabe){t.casaSugCheia=t.casa;t.casa=cabe}}
  if(t.casa)t.porCat["Ajuda em casa"]=t.casa;
  t.gasto=t.cartoes+t.fixos+t.casa+t.pix+t.gasRes;t.saldo=t.ent-t.gasto-t.inv;
  for(const o of ocorr(addM(ym,1)))if(o.card&&mesConta(o.l)===addM(ym,1)&&ymOf(o.l.data)===ym)t.novasCartao+=o.valor;
  return t;
}
const divAbertas=()=>Object.values(S.d).filter(d=>d&&!d.pago&&+d.saldo>0).sort((a,b)=>(a.ordem||99)-(b.ordem||99)||(+b.juros||0)-(+a.juros||0));
const totDiv=()=>divAbertas().reduce((s,d)=>s+(+d.saldo||0),0);
function plano(ym,semLim,semCarry,semMeta){
  const c=cfg(),t=tot(ym);
  /* se o mês anterior (já controlado) passou do livre, a diferença sai deste mês */
  t.faltouAnt=0;{const ant=addM(ym,-1),i0=inicioControle();if(!semCarry&&i0&&ant>=i0){const pa=plano(ant,true,true,true);if(pa.disp<-0.004)t.faltouAnt=r2(-pa.disp)}}
  t.antigas=t.card.itau.ant+t.card.nubank.ant+t.card.outro.ant;
  /* sobra depois de tudo que não dá para escolher; compras livres no cartão saem do livre do mês da fatura */
  const base=t.ent-t.antigas-t.cardOutros-(t.gasPrev||0)-t.fixos-t.casa-t.gasPix-t.gasRes;
  /* sugestão: a meta (% do que entra), sem passar da metade do que ainda está livre (não dá para guardar o que já gastou) */
  const usado=t.varPix+t.cardLivre;
  /* guardar não depende do que você gasta: aperto sai sempre do à toa */
  const guardarSug=Math.max(0,Math.min(t.ent*c.pctG/100,base*c.pctMax/100));
  /* valor que você mesmo escolheu para este mês (só dá para mudar depois que o salário cai) */
  const ov=(c.guardarMes||{})[ym];
  let guardar=+c.guardarFixo>0?Math.max(0,Math.min(+c.guardarFixo,base)):guardarSug;
  let div=totDiv()>0?r2(guardar*c.pctDiv/100):0,inv=guardar-div;
  if(ov){div=totDiv()>0?Math.max(0,+ov.div||0):0;inv=Math.max(0,+ov.inv||0);guardar=r2(div+inv)}
  let livreTot=base-guardar-t.faltouAnt;let disp=livreTot-usado;
  /* gastou além do à toa: sai primeiro da reserva, depois do que ia para as dívidas; só o que passar disso vai para o mês seguinte */
  const guardarPlan=guardar,divPlan=div,invPlan=inv;let comeuInv=0,comeuDiv=0;
  if(disp<-0.004){const over=-disp;comeuInv=r2(Math.min(inv,over));comeuDiv=r2(Math.min(div,over-comeuInv));inv=Math.max(0,r2(inv-comeuInv));div=Math.max(0,r2(div-comeuDiv));guardar=r2(div+inv);livreTot=r2(livreTot+comeuInv+comeuDiv);disp=r2(disp+comeuInv+comeuDiv);if(Math.abs(disp)<0.02)disp=0}
  /* metas de compra: só do à toa que sobrou, nunca das contas, dívidas ou reserva */
  let meta=0;if(!semMeta){meta=r2(Math.min(metaMes(ym),Math.max(0,disp)));livreTot=r2(livreTot-meta);disp=r2(disp-meta)}
  const hj=hoje(),cur=mesAtual();const diasCompra=mesFatura()&&ym===addM(cur,1)&&salLiberado(cur)?Math.max(1,Math.round((new Date(diaSalDe(ym)+"T12:00")-new Date(hj+"T12:00"))/864e5)):0;const dias=diasCompra||(ym===cur&&hj<diaSalDe(ym)?Math.round((new Date(diaSalDe(addM(ym,1))+"T12:00")-new Date(diaSalDe(ym)+"T12:00"))/864e5):ym===cur?Math.max(1,Math.round((new Date(diaSalDe(addM(ym,1))+"T12:00")-new Date(hj+"T12:00"))/864e5)):ym>cur?dim(ym):0);
  const lim={};if(!semLim)for(const cat of CATS){
    if(c.lim[cat]>0){lim[cat]={v:+c.lim[cat],auto:false};continue}
    const fx=Object.values(S.l).filter(l=>l&&l.fixo&&l.cat===cat&&l.tipo!=="entrada").reduce((s,l)=>s+(+l.valor||0),0);
    if(cat==="Gasolina"&&GAS().valor){lim[cat]={v:GAS().valor*2,auto:true};continue}
    const h=hist(ym,cat);lim[cat]={v:Math.max(fx,h?Math.round(h*.9):0),auto:true};
  }
  return{t,base,guardar,guardarPlan,divPlan,invPlan,comeuInv,comeuDiv,meta,guardarSug,ov:!!ov,div,inv,livreTot,usado,disp,dias,porDia:dias?Math.max(0,disp)/dias:0,lim};
}
function hist(ym,cat){let s=0,n=0;for(let k=1;k<=3;k++){const t=tot(addM(ym,-k));const v=t.porCat[cat]||0;if(t.oc.length){s+=v;n++}}return n?s/n:0}

