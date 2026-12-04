/* ---------- investir ---------- */
const cdiM=()=>(Math.pow(1+MKT.cdi/100,1/12)-1)*100;
function carteira(){const inv=Object.values(S.i).filter(Boolean);const res=inv.filter(x=>x.tipo==="reserva").reduce((s,x)=>s+(+x.valor||0),0);const lon=inv.filter(x=>x.tipo!=="reserva").reduce((s,x)=>s+(+x.valor||0),0);return{inv,res,lon,total:res+lon}}
function custoVida(){const c=cfg();if(+c.custoVida>0)return+c.custoVida;const cur=mesAtual();let s=0;for(let k=0;k<3;k++){const t=tot(addM(cur,k));s+=t.gasto-t.card.itau.ant-t.card.nubank.ant-t.card.outro.ant}return Math.round(s/3)}
function fase(){
  const pl=plano(mesAtual()),cart=carteira(),alvo=custoVida()*6,ds=divAbertas();
  const turbo=cart.res<MKT.turboLimite?`Caixinha Turbo Nubank (${MKT.turbo}% do CDI)`:"Tesouro Selic (saque em 1 dia útil)";
  if(ds.length)return{n:1,tit:"Fase 1 — Quitar as dívidas atrasadas",txt:`Dívida atrasada cobra juros bem mais altos que qualquer investimento rende (um investimento seguro rende uns ${br(cdiM().toFixed(2))}% ao mês). Enquanto existir, a maior parte do que você guarda vai para ela, e um pouco vai formando a reserva para não criar dívida nova.`,acao:[[pl.div,"Pagar "+ds[0].banco,"1ª da fila na aba Dívidas"],[pl.inv,turbo,"Reserva para imprevistos"]],dest:turbo};
  if(cart.res<alvo){const falta=alvo-cart.res,m=pl.guardar>0?Math.ceil(falta/pl.guardar):0;return{n:2,tit:"Fase 2 — Reserva de emergência",txt:`Alvo: ${R(alvo)} (6 meses de custo de vida). Faltam ${R(falta)}; guardando ${R(pl.guardar)} por mês, você completa em ${m||"—"} ${m===1?"mês":"meses"}. Reserva tem que ser segura e com saque no mesmo dia.`,acao:[[pl.guardar,turbo,cart.res<MKT.turboLimite?`Rende mais que a conta; precisa depositar ${R(MKT.turboMov)} na conta a cada 31 dias`:"Seguro, do governo, rende a Selic"]],dest:turbo};}
  return{n:3,tit:"Fase 3 — Longo prazo (viver de renda)",txt:"Reserva completa. O que você guarda vai para o longo prazo. Divisão de exemplo para quem está começando e não vende na queda; ajuste ao seu perfil.",acao:[[pl.guardar*.5,"Tesouro IPCA+ (vencimento longo)","Protege da inflação"],[pl.guardar*.3,"ETF de ações de índice amplo","Crescimento"],[pl.guardar*.2,"Fundos imobiliários (FIIs)","Renda mensal"]],dest:"Tesouro IPCA+"};
}
function fluxo(){
  const c=cfg(),hj=hoje();const ev=[];const fd=new Date();fd.setDate(fd.getDate()+35);const fim=fd.getFullYear()+"-"+pad(fd.getMonth()+1)+"-"+pad(fd.getDate());
  for(const ym of[ymOf(hj),addM(ymOf(hj),1),addM(ymOf(hj),2)]){
    const t=tot(ym);let sd=ym+"-"+pad(Math.min(c.diaSal,dim(ym)));const aj=(c.mesAj||{})[ym]||{},ajD=(c.mesAj||{})[ym.endsWith("-11")?addM(ym,1):ym]||{};
    /* vale ou 13º com valor real lançado já caiu na conta: não conta de novo */
    const rec=recebidoEm(ym);if(rec&&rec<sd)sd=rec<hj?hj:rec;
    if(!rec&&t.h.recebo>0&&sd>hj&&sd<=fim)ev.push({d:sd,v:t.h.recebo-t.h.t13-(+aj.vaReal>0?t.h.va:0)-(+aj.vtReal>0?t.h.vt:0),t:"Salário + vales"});
    if(t.h.t13>0){const m=+ym.slice(5),d13=m===11?ym+"-30":ym+"-20";const ja=m===11?+ajD.t13a>0:+aj.t13b>0;if(!ja&&d13>hj&&d13<=fim)ev.push({d:d13,v:t.h.t13,t:m===11?"13º — 1ª parcela":"13º — 2ª parcela"})}
    const pg=MAE().ativo?(MAE().pago[ym]||{}):{};const jaFoi=(id,v)=>pg[id]===true?v:Math.min(v,+pg[id]||0);
    for(const k of["itau","nubank","outro"]){const v=fatV(t,k)-jaFoi(k,fatV(t,k));const d=MAE().ativo?sd:ym+"-"+pad(Math.min(+c.venc[k]||10,dim(ym)));if(v>0&&(d>hj||(rec&&d===hj))&&d<=fim)ev.push({d,v:-v,t:"Fatura "+CNOME[k]})}
    if(!gasNoCartao())for(const q of t.gas.q)if(!q.ls.length&&!q.pulou&&q.fim>hj&&q.fim<=fim)ev.push({d:q.fim,v:-GAS().valor,t:"Gasolina (previsto)"});
    {const cd=rec&&MAE().ativo?sd:ym+"-"+pad(Math.min(+c.casaDia||5,dim(ym)));const vc=t.casa-jaFoi("casa",t.casa);if(vc>0&&(cd>hj||(rec&&cd===hj))&&cd<=fim)ev.push({d:cd,v:-vc,t:"Ajuda em casa"})}
    for(const o of t.oc){if(o.card)continue;if(o.data>hj&&o.data<=fim)ev.push({d:o.data,v:o.l.tipo==="entrada"?o.valor:-o.valor,t:o.l.desc})}
  }
  ev.sort((a,b)=>a.d<b.d?-1:1);let s=+c.saldoConta||0,min=s,minD=hj;
  for(const e of ev){s+=e.v;if(s<min){min=s;minD=e.d}}
  return{ev,min,minD,fim:s};
}
function conselho(){
  const c=cfg(),cart=carteira(),fx=fluxo(),f=fase();
  if(!c.saldoContaEm)return["a","Informe seu saldo em conta","Em Ajustes, coloque quanto tem na conta hoje. Com ele eu calculo se dá para aplicar ou se vai faltar para as faturas e os Pix agendados."];
  const col=+c.colchao||0;
  if(fx.min<0){const v=Math.ceil(-fx.min/10)*10;return["r",`Resgate ${R(v)} até ${dBR(fx.minD)}`,cart.res>0?`Se nada mudar, a conta fica em ${R(fx.min)} em ${dBR(fx.minD)}. Tire esse valor da reserva um dia antes.`:`Se nada mudar, a conta fica em ${R(fx.min)} em ${dBR(fx.minD)}. Corte gastos livres ou adie um Pix agendado.`]}
  const folga=fx.min-col-Math.max(0,plano(mesAtual()).disp);
  if(folga>=50)return["g",`Pode aplicar ${R(Math.floor(folga/10)*10)} hoje`,`Mesmo pagando faturas, fixos e agendados dos próximos 35 dias e deixando seu livre do mês e o colchão de ${R(col)}, sobra isso. Destino: ${f.n===1?"pagar "+divAbertas()[0].banco+" ou "+f.dest:f.dest}.`];
  return["","Não mexa hoje",`A conta cobre os compromissos dos próximos 35 dias (menor saldo previsto: ${R(fx.min)} em ${dBR(fx.minD)}), sem sobra para aplicar.`];
}

