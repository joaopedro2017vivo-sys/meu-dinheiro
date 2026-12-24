/* ---------- telas ---------- */
const V={};
V.inicio=()=>{
  if(!S.cfg)return modo==="carregando"?'<p class="note">Carregando seus dados…</p>':boasVindas();
  const pl=plano(mes),t=pl.t,cur=mesVer();const cs=conselho();
  const topo=`<div class="lbl">${mes<cur?"Sobrou do livre":mes===cur&&antesDoInicio()?`Livre para gastar de ${dBR(diaSalDe(mes)).slice(0,5)} em diante`:mes===cur&&mesFatura()&&mes!==mesAtual()?`À toa da fatura de ${MESES[+mes.slice(5)-1].toLowerCase()} · gastos até ${dBR(somaDias(diaSalDe(mes),-1)).slice(0,5)}`:"Ainda posso gastar este mês"}</div><div class="big">${R(Math.max(0,pl.disp))}</div>
    <div class="note">${pl.dias?`<b style="color:#fff">${R(pl.porDia)} por dia</b> · `:""}de ${R(pl.livreTot)} livres; já usou ${R(pl.usado)}${pl.disp<0?` · <b style="color:#ffd0d0">passou ${R(-pl.disp)}: sai do à toa de ${nomeM(addM(mes,1)).toLowerCase().split(" ")[0]}</b>`:""}${t.faltouAnt?` · já tira ${R(t.faltouAnt)} que faltaram em ${nomeM(addM(mes,-1)).toLowerCase().split(" ")[0]}`:""}</div>
    <div class="bar" style="margin-top:10px;background:rgba(255,255,255,.22)"><i style="width:${pl.livreTot?Math.min(100,pl.usado/pl.livreTot*100):0}%;background:${pl.disp<0?"#ff8a8a":"#fff"}"></i></div>
    ${mes>=cur&&pl.guardar>0.004?(()=>{let quem="";try{const cr=cronograma(),m=cr.meses.find(x=>x.ym===mes);if(m){const it=m.pg.map((v,i)=>[cr.ds[i].d.banco,v]).filter(x=>x[1]>0.004);if(it.length)it[it.length-1][1]=r2(pl.div-it.slice(0,-1).reduce((s,x)=>s+x[1],0));quem=it.map(([n,v])=>`${esc(n)} ${R(v)}`).join(", ")}}catch(e){}
      return`<div class="sep"><div class="lbl" style="color:#dfe8ff">Separar quando o salário cair</div><div class="row" style="margin-top:4px"><span>Para as dívidas${quem?` <span class="note" style="color:#dfe8ff">(${quem})</span>`:""}</span><b class="num">${R(pl.div)}</b></div><div class="row"><span>Para a reserva / investir</span><b class="num">${R(pl.inv)}</b></div>${pl.comeuInv+pl.comeuDiv>0.004?`<div class="row" style="color:#ffd0d0"><span>Gasto além do à toa (saiu ${pl.comeuInv>0.004?`da reserva${pl.comeuDiv>0.004?" e ":""}`:""}${pl.comeuDiv>0.004?"das dívidas":""})</span><b class="num">− ${R(pl.comeuInv+pl.comeuDiv)}</b></div><div class="note" style="color:#ffd0d0">Planejado: ${R(pl.guardarPlan)} (dívidas ${R(pl.divPlan)} + reserva ${R(pl.invPlan)}).</div>`:""}<div class="row" style="border-top:1px solid rgba(255,255,255,.25);padding-top:4px;margin-top:4px"><span>Total para separar</span><b class="num">${R(pl.guardar)}</b></div><div class="note" style="color:#dfe8ff;margin-top:4px">${pl.ov?"Valor escolhido por você para este mês. ":""}O valor grande lá em cima já é o que sobra para gastar, depois de separar isso.</div>
      ${!salLiberado(mes)?`<button class="lk" disabled style="color:#dfe8ff;opacity:.85;margin-top:6px;cursor:not-allowed">🔒 Mudar quanto separar · libera em ${dBR(diaSalDe(mes)).slice(0,5)}, quando o salário cair</button>`:`<button class="lk" data-act="sepEd" style="color:#fff;margin-top:6px">Mudar quanto separar</button>`}<div id="sepBox"></div></div>`})():""}`;
  const top=Object.entries(t.porCat).filter(([k])=>k!=="Gasolina").sort((a,b)=>b[1]-a[1]).slice(0,6);if(GAS().valor||t.porCat.Gasolina)top.unshift(["Gasolina",(t.gasPix||0)+(t.gasCard||0)]);const perg=gasPerguntas();
  return`${faltaBox()}${ondeEstou()}${salCaiu()}${fecharMes()}${perg.length?gasPergunta(perg[0],perg.length):""}
  <div class="hero"><section class="p blue">${topo}
    <div class="chips"><div class="chip"><div class="lbl">Pix / débito</div><div class="num">${R(t.varPix)}</div></div><div class="chip"><div class="lbl">Cartão (fatura ${curtoM(mes)})</div><div class="num">${R(t.cardLivre)}</div></div><div class="chip"><div class="lbl">Entrou</div><div class="num">${R(t.ent)}</div></div></div>
    <div class="acts"><a href="#lancar"><svg class="i"><use href="#i-plus"/></svg>Lançar gasto</a><button data-act="gasRapido"><svg class="i"><use href="#i-fuel"/></svg>Abasteci ${R(GAS().valor||200)}</button><a href="#ajustes" class="ghost">Atualizar saldo</a></div></section>
    <section class="p"><div class="lbl">Hoje com o seu dinheiro</div><div class="do ${cs[0]==="r"?"neg":cs[0]==="g"?"pos":cs[0]==="a"?"warn":""}">${esc(cs[1])}</div><p class="note" style="margin:0">${cs[2]}</p>
      <h3>Avisos</h3>${alertHTML(alertas())||'<div class="alert g"><b>Tudo em ordem</b>Nenhum alerta.</div>'}</section></div>
  ${contaDoMes()}${maeBox()}${passoAPasso(pl)}
  <div class="grid" style="margin-bottom:14px">${orcamento(pl)}${cartaoBox()}</div>
  <section class="p" style="margin-bottom:14px"><div class="row"><h2 style="margin:0">Mapa de ${nomeM(mes)}</h2><span class="note">para onde vai cada real que entra</span></div>${mapa(pl)}</section>
  <div class="grid">
    ${GAS().valor?`<section class="p"><div class="row"><h2>Gasolina</h2><a class="lk" href="#gasolina">Detalhes →</a></div>${gasResumo(mes)}</section>`:""}
    <section class="p"><h2>Para onde foi o dinheiro</h2>${top.length?top.map(([k,v])=>catBar(k,v,pl.lim[k]?pl.lim[k].v:0)).join(""):'<p class="note">Nada em '+nomeM(mes)+'.</p>'}<button class="lk" data-go="plano">Todas as categorias e limites →</button></section>
    <section class="p"><h2>Dívidas e reserva em ${MESES[+mesDiv().slice(5)-1].toLowerCase()}</h2>${divMini()}<button class="lk" data-go="dividas">Ver dívidas →</button></section>
    ${metasAbertas().length?`<section class="p"><h2>Metas de compra</h2>${metasMini()}<button class="lk" data-go="metas">Ver metas →</button></section>`:""}
  </div>`;
};
/* destaque: quanto precisa tirar a mais para as contas fecharem */
function faltaBox(){
  if(mes!==mesVer())return"";const f=faltaDinheiro(),sf=Object.entries(cfg().sepFalta||{}).filter(([k])=>k>=mes).map(([k,o])=>[k,r2(Object.values(o).reduce((s,x)=>s+(+x||0),0))]).filter(x=>x[1]>0);
  const ok=sf.map(([k,v])=>`<div class="alert g" style="margin:0 0 14px"><b>${R(v)} separados para ${nomeM(k).toLowerCase()} ✔</b>Não gaste nem invista esse valor. <button class="lk" data-act="faltaDes" data-ym="${k}">Desfazer</button></div>`).join("");
  if(!f)return ok;
  return`${ok}<section role="alert" style="margin-bottom:14px;padding:18px 20px;border-radius:18px;background:#b3261e;color:#fff"><div style="font-weight:700;letter-spacing:.02em">⚠ Você precisa tirar a mais</div><div class="num" style="font-size:40px;font-weight:700;line-height:1.15;margin:4px 0">${R(f.falta)}</div><div>para fechar as contas de <b>${nomeM(f.ym).toLowerCase()}</b>.</div>
  <ul style="margin:10px 0 0;padding-left:20px;line-height:1.5">${f.op.map(x=>`<li>${x}</li>`).join("")}</ul>${f.podeSeparar?`<button class="btn" style="margin-top:12px;background:#fff;color:#8c1d18" data-act="faltaSep" data-ym="${f.ym}" data-de="${f.de}" data-v="${f.falta}">Já separei ${R(f.falta)}</button>`:""}</section>`;
}
/* em que mês você está e por quê */
/* "o salário caiu?": aparece 3 dias antes do dia do salário (ele pode cair antes, se o dia cair no fim de semana) */
function salProximo(){const cur=mesAtual();return salLiberado(cur)?addM(cur,1):cur}
function salEsperado(ym){const h=holerite(ym),aj=(cfg().mesAj||{})[ym]||{};return r2(h.recebo-h.t13-(+aj.vaReal>0?h.va:0)-(+aj.vtReal>0?h.vt:0))}
function salCaiu(){
  if(mes!==mesVer()&&mes!==mesAtual())return"";const hj=hoje(),cur=mesAtual(),px=salProximo();
  let ym="",txt="";
  if(px!==cur||!salLiberado(cur)){if(hj>=somaDias(diaSalDe(px),-3)){ym=px;txt=`O salário de ${dBR(diaSalDe(px)).slice(0,5)} já caiu? Quando o dia cai no fim de semana ou feriado, ele costuma cair antes.`}}
  if(!ym&&!recebidoEm(cur)&&hj>=diaSalDe(cur)&&hj<=somaDias(diaSalDe(cur),3)){ym=cur;txt="Confirme quanto caiu, para o app acertar as contas com o valor real."}
  if(!ym)return"";
  return`<section class="p ask" style="margin-bottom:14px"><div class="row"><div><div class="lbl">Salário</div><h2 style="margin:4px 0 4px">💰 O salário caiu?</h2><p class="note" style="margin:0">${txt}</p></div></div>
  <div class="btns" style="margin-top:10px"><button class="btn g" data-act="salRec" data-ym="${ym}">Recebi o salário</button></div><div id="salBox"></div></section>`;
}
/* fechar o mês: nos 3 últimos dias do mês, ou nos 10 primeiros do seguinte se ainda não fechou */
function mesParaFechar(){
  const cur=mesVer(),hj=hoje(),ini=inicioControle(),f=cfg().fechados||{};
  const fimCur=somaDias(diaSalDe(cur===mesAtual()?addM(cur,1):cur),-1);
  if(hj>=somaDias(fimCur,-2)&&hj>=diaSalDe(cur)&&!f[cur])return cur;
  const ant=addM(cur,-1),iniCur=cur===mesAtual()?diaSalDe(cur):diaSalDe(ant);if((!ini||ant>=ini)&&!f[ant]&&hj<=somaDias(iniCur,9)&&hj>=iniCur)return ant;
  return"";
}
function fecharMes(){
  const ym=mesParaFechar();if(!ym||mes!==ym)return"";const pl=plano(ym),sobra=r2(Math.max(0,pl.disp));
  return`<section class="p" style="margin-bottom:14px;border-left:4px solid var(--m-res)"><div class="lbl">Fechar o mês</div><h2 style="margin:4px 0 8px">Como foi ${nomeM(ym).toLowerCase()}</h2>
  <div class="row"><span>Gastou à toa</span><b class="num">${R(pl.usado)}</b></div>
  <div class="row"><span>Separou (dívidas + reserva)</span><b class="num">${R(pl.guardar)}</b></div>
  <div class="row"><span>${pl.disp<0?"Passou do livre":"Sobrou do à toa"}</span><b class="num ${pl.disp<0?"neg":""}">${R(Math.abs(pl.disp))}</b></div>
  <div class="btns">${sobra>0.004?`<button class="btn g" data-act="fecharRes" data-ym="${ym}" data-v="${sobra}">Mandar ${R(sobra)} para a reserva</button>`:""}<button class="btn s" data-act="fecharSem" data-ym="${ym}">${sobra>0.004?"Fechar sem mandar":"Fechar o mês"}</button></div></section>`;
}
/* dinheiro na conta: o que ainda entra e sai até o fim do mês do salário, com o saldo a cada passo */
function contaDoMes(){
  const cur=mesAtual();if(mes!==cur)return"";const fim=somaDias(diaSalDe(addM(cur,1)),-1),c=cfg(),rec=recebidoEm(cur),rv=((c.recebido||{})[cur]||{}).valor;
  const ev=fluxo().ev.filter(e=>e.d<=fim);if(!ev.length&&!rec)return"";let s=+c.saldoConta||0;
  const rows=ev.map(e=>{s=r2(s+e.v);const j=/2ª parcela/.test(e.t)&&c.t13SegProx!==false;return`<tr><td class="num">${dBR(e.d).slice(0,5)}</td><td>${esc(e.t.replace("Fatura Cartão ","Passar para "+(MAE().ativo?MAE().quem:"pagar")+": fatura "))}${j?' <span class="note">(guardar para janeiro)</span>':""}</td><td class="r num ${e.v<0?"neg":""}">${e.v<0?"− ":"+ "}${R(Math.abs(e.v))}</td><td class="r num"><b>${R(s)}</b></td></tr>`}).join("");
  return`<section class="p" style="margin-bottom:14px"><div class="row" style="flex-wrap:wrap"><h2>Na sua conta até ${dBR(fim).slice(0,5)}</h2><span class="note">saldo informado: ${R(+c.saldoConta||0)}</span></div>
  ${rec?`<div class="row" style="margin:0 0 8px;align-items:center"><span class="note">💰 Salário de ${MESES[+cur.slice(5)-1].toLowerCase()} caiu em ${dBR(rec).slice(0,5)}${rv?`: ${R(rv)}`:""}</span><button class="lk" data-act="salRecDes">Desfazer "recebi"</button></div>`:""}
  ${ev.length?`<table class="stack"><thead><tr><th>Dia</th><th>O quê</th><th class="r">Valor</th><th class="r">Fica na conta</th></tr></thead><tbody>${rows}</tbody></table>`:'<p class="note" style="margin:0">Nada mais para entrar ou sair até o fim do mês.</p>'}
  <p class="note" style="margin:6px 0 0">Cartões pagos por ${MAE().ativo?MAE().quem:"você"} no dia do salário. Faltou algo ou já pagou? Ajuste no "Passar para ${MAE().ativo?MAE().quem:"..."}" ou em Atualizar saldo.</p></section>`;
}
function ondeEstou(){
  if(mesFatura()&&mes===mesVer()&&mes!==mesAtual()){const sa=mesAtual(),ini=hoje()>diaSalDe(sa)?diaSalDe(sa):(recebidoEm(sa)||diaSalDe(sa)),fim=somaDias(diaSalDe(mes),-1);
    return`<section class="p soft" style="margin-bottom:14px"><b>Hoje é ${dBR(hoje())}: você está enchendo a fatura de ${MESES[+mes.slice(5)-1].toLowerCase()}.</b> <span class="note" style="font-size:14px">O salário de ${MESES[+sa.slice(5)-1].toLowerCase()} já pagou as contas de ${MESES[+sa.slice(5)-1].toLowerCase()}. Tudo o que você gastar à toa de ${dBR(ini).slice(0,5)} a ${dBR(fim).slice(0,5)}, no cartão ou no Pix, sai do à toa de ${MESES[+mes.slice(5)-1].toLowerCase()}, e a fatura é paga com o salário de ${dBR(diaSalDe(mes)).slice(0,5)}.</span> <button class="lk" data-act="verSal">Ver ${MESES[+sa.slice(5)-1].toLowerCase()} (salário e contas) →</button></section>`}
  const cur=mesAtual(),hj=hoje(),c=cfg(),ini=diaSalDe(mes),fimD=new Date(diaSalDe(addM(mes,1))+"T12:00");fimD.setDate(fimD.getDate()-1);
  const fim=fimD.getFullYear()+"-"+pad(fimD.getMonth()+1)+"-"+pad(fimD.getDate());
  const fat=k=>mesConta({tipo:"gasto",forma:k,data:hj});
  if(mes===cur&&hj<ini)return`<section class="p soft" style="margin-bottom:14px"><b>Seu controle começa no salário de ${dBR(ini)}.</b> <span class="note" style="font-size:14px">O mês de ${MESES[+mes.slice(5)-1].toLowerCase()} vai de ${dBR(ini)} a ${dBR(fim)}: o salário desse dia paga as faturas do que você gastou no cartão até agora. O que comprar no cartão hoje cai na fatura de ${MESES[+fat("Cartão Itaú").slice(5)-1].toLowerCase()} (Itaú) e de ${MESES[+fat("Cartão Nubank").slice(5)-1].toLowerCase()} (Nubank).</span></section>`;
  if(mes===cur)return`<section class="p soft" style="margin-bottom:14px"><b>Hoje é ${dBR(hj)}: você está no mês de ${MESES[+mes.slice(5)-1]}.</b> <span class="note" style="font-size:14px">${+c.diaSal>1?`Seu salário cai dia ${c.diaSal}, então o dinheiro deste mês vai de ${dBR(ini)} a ${dBR(fim)}.`:""} Compras no cartão hoje caem na fatura de ${MESES[+fat("Cartão Itaú").slice(5)-1].toLowerCase()} (Itaú) e de ${MESES[+fat("Cartão Nubank").slice(5)-1].toLowerCase()} (Nubank). Os meses seguintes são só previsão.</span></section>`;
  return`<section class="p soft" style="margin-bottom:14px;border-color:var(--amb)"><b>Você está vendo ${nomeM(mes)}, que ${mes>cur?"ainda não começou: é só previsão":"já terminou"}.</b> <span class="note" style="font-size:14px">O mês de hoje é ${MESES[+cur.slice(5)-1]}.</span> <button class="lk" data-act="irHoje">Voltar para hoje →</button></section>`;
}
/* sugestão do app: o que fazer com o dinheiro do mês, passo a passo */
/* linha do tempo do mês: o salário que cai no dia do pagamento paga as faturas do que você gastou no mês anterior */
/* para cada cartão: a fatura em que caem as compras de hoje e a seguinte, com período, fechamento e pagamento */
function periodosCartao(){
  const hj=hoje(),out=[];
  for(const k of["itau","nubank"]){const m=mesConta({tipo:"gasto",forma:CNOME[k],data:hj});
    out.push({k,fats:[m,addM(m,1)].map(ym=>{const[a,b]=janelaFatura(ym,k),t=tot(ym);return{ym,a,b,fecha:fechaEm(ym,k),vence:venceEm(ym,k),total:fatV(t,k),aberta:hj>=a&&hj<=b}})})}
  return out;
}
function linhaDoTempo(ym){
  const pl=plano(ym),t=pl.t,c=cfg(),G=GAS(),ev=[];const ini=diaSalDe(ym),fimD=new Date(diaSalDe(addM(ym,1))+"T12:00");fimD.setDate(fimD.getDate()-1);
  const fim=fimD.getFullYear()+"-"+pad(fimD.getMonth()+1)+"-"+pad(fimD.getDate());const noCiclo=d=>d<ini?ini:d>fim?fim:d;
  const h=t.h;ev.push({d:ini,v:h.liq,t:"Salário",x:"cai na conta"});
  if(h.vt+h.va-h.dvt>0)ev.push({d:ini,v:h.vt+h.va-h.dvt,t:"Vales",x:`transporte: ${h.diasVT} dias (${dBR(h.pVT[0]).slice(0,5)} a ${dBR(h.pVT[1]).slice(0,5)}) · alimentação: ${h.diasVA} dias (${dBR(h.pVA[0]).slice(0,5)} a ${dBR(h.pVA[1]).slice(0,5)})`});
  if(t.ent13Antes){const p=addM(ym,-1);ev.push({d:ini,v:t.ent13Antes,t:"13º — 1ª parcela",x:`cai até ${dim(p)}/${p.slice(5)} e fica na conta para as contas de ${MESES[+ym.slice(5)-1].toLowerCase()}`})}
  if(h.t13){const m=+ym.slice(5),d13=m===11?ym+"-30":ym+"-20";ev.push({d:d13,v:h.t13,t:m===11?"13º — 1ª parcela":"13º — 2ª parcela",x:m===11?"até 30/11":"até 20/12"});
    if(t.t13ParaJan)ev.push({d:d13,v:-t.t13ParaJan,t:"Guardar para janeiro",x:"a 2ª parcela fica na conta para as faturas de janeiro"})}
  if(t.ent13Dez)ev.push({d:ini,v:t.ent13Dez,t:"13º — 2ª parcela (guardada desde 20/12)",x:"ajuda a pagar as contas de janeiro"});
  if(t.faltouAnt)ev.push({d:ini,v:-t.faltouAnt,t:`Faltou em ${MESES[+addM(ym,-1).slice(5)-1].toLowerCase()}`,x:"o que passou do à toa no mês anterior"});
  if(t.sepEntra)ev.push({d:ini,v:t.sepEntra,t:"Dinheiro separado de outro mês",x:"cobre o que falta neste mês"});
  if(t.sepSai)ev.push({d:ini,v:-t.sepSai,t:"Separar para cobrir outro mês",x:"não gaste nem invista este valor"});
  for(const o of t.oc)if(o.l.tipo==="entrada")ev.push({d:noCiclo(o.data),v:o.valor,t:o.l.desc,x:"entrada extra"});
  if(t.casa)ev.push({d:noCiclo(ym+"-"+pad(Math.min(+c.casaDia||+c.diaSal||5,dim(ym)))),v:-t.casa,t:MAE().ativo?`Passar para ${MAE().quem}: casa`:"Ajuda em casa",x:casaEhSug()?"sugestão do app":""});
  for(const k of["itau","nubank","outro"]){const ct=t.card[k],v=fatV(t,k);if(v<=0)continue;const[a,b]=janelaFatura(ym,k);
    const venc=ym+"-"+pad(Math.min(+c.venc[k]||10,dim(ym)));ev.push({d:MAE().ativo?ini:noCiclo(venc),v:-v,t:(MAE().ativo?`Passar para ${MAE().quem}: fatura `:"Pagar fatura ")+CNOME[k].replace("Cartão ",""),x:`${MAE().ativo?`ela paga até ${dBR(venc).slice(0,5)} · `:""}fecha ${dBR(fechaEm(ym,k)).slice(0,5)} · compras de ${dBR(a).slice(0,5)} a ${dBR(b).slice(0,5)}: ${R(ct.nov)}${ct.prev?` + ${R(ct.prev)} gasolina prevista`:""}${ct.ant?` + ${R(ct.ant)} que já devia`:""}${ct.depois?` · inclui ${R(ct.depois)} lançados depois do total do banco`:""}`})}
  for(const o of t.oc)if(o.l.tipo!=="entrada"&&!o.card&&o.l.cat!=="Gasolina"&&(o.l.fixo||AGEND(o.l.forma)))ev.push({d:noCiclo(o.data),v:-o.valor,t:o.l.desc,x:o.l.fixo?"fixo":"Pix agendado"});
  {const gv=t.gasPix+t.gasRes;if(gv>0)ev.push({d:ini,v:-gv,t:"Gasolina do mês (fixo)",x:`${R(t.gasFixo)} = 2 × ${R(G.valor)}${t.gasCard?` · ${R(t.gasCard)} foi no cartão e está na fatura`:""}${t.gasExtra?` · <span class="warn">+ ${R(t.gasExtra)} a mais</span>`:""}`})}
  /* guardar só depois da última entrada do mês (ex.: 13º no dia 20), para não faltar antes */
  const ultEnt=ev.filter(e=>e.v>0).reduce((m,e)=>e.d>m?e.d:m,ini);const dG=new Date(ultEnt+"T12:00");dG.setDate(dG.getDate()+1);const diaG=noCiclo(dG.getFullYear()+"-"+pad(dG.getMonth()+1)+"-"+pad(dG.getDate()));
  if(t.varPix>0)ev.push({d:noCiclo(hoje()),v:-t.varPix,t:"Já gastou no Pix / débito",x:"gastos do dia a dia lançados"});
  if(pl.div>=5)ev.push({d:diaG,v:-pl.div,t:"Pagar dívidas",x:(()=>{let r=pl.div;const o=[];for(const d of divAbertas()){if(r<=0.5)break;const p=Math.min(r,+d.saldo);o.push(`${esc(d.banco)} ${R(p)}${p>=+d.saldo-0.005?" (quita)":""}`);r-=p}return o.join(" · ")})()});
  if(pl.inv>=5)ev.push({d:diaG,v:-pl.inv,t:"Guardar na reserva",x:esc(fase().dest||"")});
  if(pl.meta>=5)ev.push({d:diaG,v:-pl.meta,t:"Guardar para as metas de compra",x:esc(metasAbertas().map(m=>m.nome).join(", "))});
  ev.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:b.v-a.v);let s=0,min=0,minE=null;for(const e of ev){s+=e.v;e.s=s;if(s<min){min=s;minE=e}}
  return{ev,ini,fim,pl,min,minE};
}
function passoAPasso(pl){
  const lt=linhaDoTempo(mes),hj=hoje();
  return`<section class="p" style="margin-bottom:14px"><div class="row" style="flex-wrap:wrap"><h2 style="margin:0">Linha do tempo de ${MESES[+mes.slice(5)-1].toLowerCase()}</h2><span class="note">${dBR(lt.ini)} a ${dBR(lt.fim)}</span></div>
  <p class="note" style="margin:6px 0 10px">O salário do dia ${+lt.ini.slice(8)} paga as faturas do que você gastou no cartão no mês anterior. A última coluna mostra quanto sobra depois de cada coisa.</p>
  <table class="stack"><thead><tr><th>Dia</th><th>O quê</th><th class="r">Valor</th><th class="r">Sobra</th></tr></thead><tbody>${lt.ev.map(e=>`<tr style="${e.d<hj?"opacity:.55":""}"><td>${dBR(e.d).slice(0,5)}</td><td><b style="font-weight:600">${esc(e.t)}</b>${e.x?`<div class="note">${e.x}</div>`:""}</td><td class="r ${e.v>0?"pos":""}">${e.v>0?"+":"−"} ${R(Math.abs(e.v))}</td><td class="r ${e.s<0?"neg":""}">${R(e.s)}</td></tr>`).join("")}</tbody></table>
  ${lt.min<0?(()=>{const prox=lt.ev.find(e=>e.d>lt.minE.d&&e.v>0);return`<div class="alert r" style="margin-top:12px"><b>Dia ${dBR(lt.minE.d).slice(0,5)} falta ${R(-lt.min)} na conta</b>${prox?`O dinheiro só volta a cobrir no dia ${dBR(prox.d).slice(0,5)} (${esc(prox.t)}). `:""}Para não entrar no cheque especial: combine de dar a ajuda em casa depois desse dia, ou deixe o dinheiro do mês anterior na conta até lá.</div>`})():""}
  <div class="alert ${lt.pl.disp>=5?"g":"a"}" style="margin-top:12px"><b>${lt.pl.disp>=5?`Livre para o dia a dia: ${R(lt.pl.disp)} (${R(lt.pl.porDia)} por dia)`:"Não sobra para gastos livres"}</b>${lt.pl.disp>=5?"Pix, débito e compras novas no cartão saem daqui. O que comprar no cartão agora vai para a fatura do mês que vem.":"Segure Pix e cartão até o próximo salário."}</div></section>`;
}
/* orçamento do mês: o app sugere, você pode mudar */
function orcamento(pl){
  const c=cfg(),t=pl.t,ed=V.edOrc;const linha=(k,nome,valor,sug,sub)=>`<div style="padding:10px 0;border-bottom:1px solid var(--line)"><div class="row"><span><b>${nome}</b> <span class="tag ${sug?"":"pg"}">${sug?"sugestão do app":"você definiu"}</span><div class="note">${sub}</div></span><span class="num" style="font-size:18px">${R(valor)}</span></div>
    ${ed===k?`<form id="fOrc" data-k="${k}" class="row" style="gap:8px;margin-top:8px;align-items:center"><input id="orcV" inputmode="decimal" placeholder="valor por mês (R$)" value="${br(r2(valor))}" style="max-width:180px"><button class="btn">Salvar</button><button type="button" class="btn s" data-act="orcSug" data-k="${k}">Usar sugestão</button>${k==="casa"?'<button type="button" class="btn s" data-act="orcZero">Não ajudo</button>':""}</form>`:`<button class="lk" data-act="orcEd" data-k="${k}">Alterar</button>`}</div>`;
  return`<section class="p"><h2>Orçamento de ${nomeM(mes)}</h2>
    ${linha("casa","Ajuda em casa",t.casa,casaEhSug(),casaEhSug()?(t.casaSugCheia?`seria ${R(t.casaSugCheia)} (${c.casaPctSug||15}% do líquido), mas este mês só cabe isso`:`${c.casaPctSug||15}% do seu salário líquido (${R(t.h.liq)})`):c.casaAuto===false&&!+c.casaV?"você marcou que não ajuda":c.casaTipo==="%"?`${c.casaV}% do que recebe`:"todo mês")}
    ${linha("guardar","Guardar / investir",pl.guardar,!(+c.guardarFixo>0),`${pl.div?`${R(pl.div)} para dívidas + ${R(pl.inv)} para a reserva`:"vai para a reserva / investimentos"}${+c.guardarFixo>0?` · sugestão seria ${R(pl.guardarSug)}`:""}`)}
    <div class="row" style="padding-top:10px"><span><b>Livre para gastar</b><div class="note">o que sobra depois de contas, casa e guardar${pl.meta?` · já tirou ${R(pl.meta)} das metas de compra`:""}</div></span><span class="num" style="font-size:18px">${R(pl.livreTot)}</span></div></section>`;
}
/* cartão: o que já comprou que vai para a próxima fatura, e quanto ainda cabe */
function maeBox(){
  const M=MAE();if(!M.ativo)return"";const it=maeItens(mes),tot_=it.reduce((s,i)=>s+i.v,0),falta=it.reduce((s,i)=>s+i.falta,0);
  return`<section class="p" style="margin-bottom:14px;border-color:var(--m-casa)"><div class="row" style="flex-wrap:wrap"><h2 style="margin:0">Passar para ${esc(M.quem)} em ${MESES[+mes.slice(5)-1].toLowerCase()}</h2><span class="num" style="font-size:22px">${R(tot_)}</span></div>
  <p class="note" style="margin:4px 0 8px">${falta>0.004?`Falta passar <b>${R(falta)}</b>. Dá para passar tudo no dia ${+cfg().diaSal||5}, quando o salário cai, ou cada fatura até o dia do vencimento.`:"Tudo passado este mês ✔"}</p>
  ${it.map(i=>`<div style="padding:8px 0;border-top:1px solid var(--line)"><div class="row" style="align-items:center;flex-wrap:wrap"><span>${i.ok?'<span class="tag pg">passei</span> ':i.pago>0?'<span class="tag ag">parte</span> ':""}<b style="font-weight:600">${esc(i.n)}</b><div class="note">${i.id==="casa"?"ajuda em casa":"ela paga até "+dBR(i.d).slice(0,5)}</div>
      ${i.id!=="casa"?`<div class="note" style="margin-top:2px">${i.real?(i.depois?`Total do banco ${R(i.v-i.depois)} + ${R(i.depois)} lançados depois = <b>${R(i.v)}</b>`:`Valor real do banco: <b>${R(i.v)}</b> (compras lançadas ${R(i.nov)} + ${R(i.ant)} do restante)`):`${i.ant?`${R(i.ant)} que já devia + `:""}${R(i.nov)} de compras novas${i.prev?` + ${R(i.prev)} de gasolina prevista`:""} = <b>${R(i.v)}</b>`}</div>`:""}
      ${i.pago>0&&!i.ok?`<div class="note" style="margin-top:2px">${R(i.v)} − ${R(i.pago)} já passados = <b class="warn">falta ${R(i.falta)}</b></div>`:""}</span><span class="num" style="${i.ok?"opacity:.55;text-decoration:line-through":""}">${R(i.v)}</span>
    <span style="display:flex;gap:6px">${i.ok?"":`<button class="btn g" style="min-height:38px;padding:0 12px" data-act="maePg" data-id="${i.id}">Passei ${i.pago>0?"o resto":"tudo"}: ${R(i.falta)}</button><button class="btn s" style="min-height:38px;padding:0 12px" data-act="maeParte" data-id="${i.id}">Parte</button>`}${i.pago>0?`<button class="btn s" style="min-height:38px;padding:0 12px" data-act="maeZero" data-id="${i.id}">Desfazer</button>`:""}</span></div>
    ${V.maeEd===i.id?`<form id="fMP" data-id="${i.id}" class="row" style="gap:8px;margin-top:8px;align-items:center"><input id="mpv" inputmode="decimal" placeholder="quanto passou agora (R$)" value="${br(i.falta)}" style="max-width:200px"><button class="btn">Salvar</button></form>`:""}</div>`).join("")}
  <p class="note" style="margin:8px 0 0">Não lance esse dinheiro como Pix: ele já está nas contas acima e contaria duas vezes.</p></section>`;
}
function cartaoBox(){
  const cur=mesAtual(),nx=mesConta({tipo:"gasto",forma:"Cartão Itaú",data:mes===cur?hoje():diaSalDe(mes)}),pn=plano(nx,true),t=pn.t;
  return`<section class="p"><h2>Cartão</h2><p class="note" style="margin:0 0 6px">Compras de agora caem na fatura de <b>${nomeM(nx)}</b> e saem do livre daquele mês.</p>
    <div class="row" style="margin:8px 0"><span>Já comprou (vai para ${curtoM(nx)})</span><span class="num">${R(t.cardLivre)}</span></div>
    <div class="row" style="margin:8px 0"><span>Livre de ${curtoM(nx)}</span><span class="num">${R(pn.livreTot)}</span></div>
    <div class="bar"><i style="width:${pn.livreTot?Math.min(100,t.cardLivre/pn.livreTot*100):0}%;background:${pn.disp<0?"var(--red)":"var(--nu)"}"></i></div>
    <div class="row" style="margin-top:10px"><span><b>Ainda pode passar no cartão</b></span><span class="num ${pn.disp<0?"neg":"pos"}" style="font-size:20px">${R(Math.max(0,pn.disp))}</span></div>
    <h3>Fatura aberta agora</h3>${periodosCartao().map(({k,fats})=>`<div style="margin:8px 0"><b style="color:var(--${k==="itau"?"itau":"nu"})">${CNOME[k].replace("Cartão ","")}</b>${fats.slice(0,1).map(f=>`<div class="row" style="font-size:14px;margin:4px 0"><span>${f.aberta?"<b>Aberta agora</b>: ":""}compras de ${dBR(f.a).slice(0,5)} a ${dBR(f.b).slice(0,5)}<div class="note">fecha ${dBR(f.fecha).slice(0,5)} · paga ${dBR(f.vence).slice(0,5)}</div></span><span class="num">${R(f.total)}${FAT(f.ym)[k+"Total"]?' <span class="tag pg">real</span>':""}<div><button class="lk" data-act="fatTot" data-ym="${f.ym}" data-k="${k}">Fatura total</button></div></span></div>`).join("")}</div>`).join("")}<div id="fatBox"></div>
    ${pn.disp<0?`<div class="alert r"><b>Passou ${R(-pn.disp)}</b>As compras no cartão já passaram do livre de ${nomeM(nx)}.</div>`:'<p class="note">Tudo que você gastar no cartão agora diminui o livre de '+nomeM(nx)+'.</p>'}</section>`;
}
/* o mapa do mês: uma régua com tudo que sai do que entrou */
function mapa(pl){
  const t=pl.t,E=Math.max(0,t.ent);const gasolina=t.gasPix+t.gasRes+t.gasCard+(t.gasPrev||0);
  const pixU=Math.min(t.varPix,Math.max(0,pl.livreTot-t.cardLivre)),cardU=Math.min(t.cardLivre,pl.livreTot),resto=Math.max(0,pl.disp),estouro=Math.max(0,-pl.disp);
  const seg=[["Ajuda em casa",t.casa,"--m-casa"],["Faturas (já devia + fixos no cartão)",t.antigas+t.cardOutros-t.gasCard,"--m-cont"],["Fixos",t.fixos,"--m-fixo"],["Gasolina",gasolina,"--m-gas"],["Guardar: dívidas",pl.div,"--m-div"],["Guardar: reserva / investir",pl.inv,"--m-res"],["Metas de compra",pl.meta,"--m-meta"],["Livre: cartão",cardU,"--nu"],["Livre: Pix / débito",pixU,"--m-uso"],["Livre: ainda tem",resto,"--m-livre"]].filter(x=>x[1]>0.004);
  const soma=seg.reduce((s,x)=>s+x[1],0);const falta=Math.max(0,soma+estouro-E);const tot_=Math.max(E,soma)||1;
  return`<div class="map" role="img" aria-label="Mapa do mês">${seg.map(([n,v,c])=>`<i title="${esc(n)}: ${R(v)}" style="width:${v/tot_*100}%;background:var(${c})"></i>`).join("")}</div>
  <div class="leg">${seg.map(([n,v,c])=>`<div><b style="background:var(${c})"></b><span>${esc(n)}</span><span class="num">${R(v)}</span><span class="note">${E?Math.round(v/E*100):0}%</span></div>`).join("")}</div>
  ${pl.base<0?`<div class="alert r"><b>Não cabe tudo: faltam ${R(-pl.base)}</b>O que entrou (${R(E)}) não cobre as contas deste mês.</div>`:estouro>0?`<div class="alert r"><b>Passou do livre em ${R(estouro)}</b>Pix, débito e cartão juntos já passaram do que estava livre.</div>`:""}`;
}
function gasResumo(ym){
  const t=tot(ym),g=t.gas,G=GAS(),lanc=t.gasPix+t.gasCard;
  const card=q=>`<div class="q ${q.ls.length?"ok":q.st==="pendente"?"pend":""}"><div class="lbl">${q.q}ª quinzena · ${dBR(q.q===1&&!gasNoCartao()?diaSalDe(ym):q.ini).slice(0,5)} a ${dBR(q.fim).slice(0,5)}</div><div class="num" style="font-size:17px">${q.ls.length?R(q.v):q.pulou?"não abasteceu":"—"}</div><div class="note">${q.ls.length?q.ls.length+" abastecimento"+(q.ls.length>1?"s":"")+" ✔":q.st==="pendente"?"não lançado":q.st==="agora"?"quinzena atual":q.pulou?"marcado":"ainda vai"}</div>${q.ls.length&&q.v<G.valor-0.004?(hoje()<=q.fim?`<div class="note" style="margin-top:4px">Faltam <b>${R(G.valor-q.v)}</b> nesta quinzena</div><button class="btn s" style="margin-top:6px;padding:6px 10px" data-act="gasMais" data-v="${r2(G.valor-q.v)}">Abasteci mais</button>`:`<div class="note" style="margin-top:4px">Abasteceu ${R(G.valor-q.v)} a menos</div>`):""}</div>`;
  const nc=gasNoCartao(),fn=CNOME[CK(G.forma)].replace("Cartão ",""),ls=g.q.flatMap(q=>q.ls);
  return`<div class="row" style="margin:2px 0 8px"><span><b>${R(t.gasFixo)} por mês</b> <span class="note">${nc?`no cartão ${fn}: abastecimentos de ${dBR(g.q[0].ini).slice(0,5)} a ${dBR(g.q[1].fim).slice(0,5)} vão na fatura de ${nomeM(ym).toLowerCase()}`:`já descontado como fixo (2 × ${R(G.valor)})`}</span></span></div>
  <div class="btns" style="margin:0 0 10px"><button class="btn g" data-act="gasRapido">Abasteci ${R(G.valor||200)}</button><button class="btn s" data-act="gasNovo">Abasteci outro valor</button></div><div id="gasBox"></div>
  <div class="gas">${g.q.map(card).join("")}</div>
  <div class="row" style="margin-top:6px"><span>Abasteceu no mês</span><span class="num">${R(lanc)} <span class="note">/ ${R(t.gasFixo)}</span></span></div>
  <div class="bar" style="margin-top:6px"><i style="width:${t.gasFixo?Math.min(100,lanc/t.gasFixo*100):0}%;background:${t.gasExtra?"var(--red)":"var(--m-gas)"}"></i></div>
  ${ls.length?`<div style="margin-top:8px">${ls.map(l=>`<div class="row" style="margin:4px 0;gap:8px"><span>${dBR(l.data).slice(0,5)} · ${esc(l.desc)}</span><span class="num" style="margin-left:auto">${R(l.valor)}</span><button class="lk" data-act="gasVal" data-id="${esc(l.id)}">Mudar valor</button><button class="lk" data-act="gasDes" data-id="${esc(l.id)}">Desfazer</button></div>`).join("")}<div id="gasEd"></div></div>`:""}
  ${t.gasExtra>.004?`<div class="alert a"><b>${R(t.gasExtra)} a mais que o fixo</b>Esse valor sai do seu livre do mês.</div>`:`<p class="note" style="margin:6px 0 0">${nc?`O que ainda não abasteceu fica como <b>${R(t.card[CK(G.forma)].prev||0)} de gasolina prevista</b> dentro da fatura ${fn}. Cada abastecimento lançado troca o previsto pelo real; ao lançar a fatura total do banco, o previsto some.`:`Lançar o abastecimento só serve para acompanhar: o valor já está descontado.`} Só o que passar de ${R(t.gasFixo)} pesa a mais.</p>`}`;
}
function gasPergunta(p,n){
  const G=GAS();return`<section class="p ask" style="margin-bottom:14px"><div class="lbl">Gasolina${n>1?` · ${n} quinzenas sem lançamento`:""}</div><h2 style="margin:4px 0 6px">Você abasteceu na ${qNome(p.ym,p.q)}?</h2>
  <p class="note" style="margin:0 0 10px">Não achei abastecimento lançado entre ${dBR(p.ini)} e ${dBR(p.fim)}. Posso lançar os ${R(G.valor)} de sempre? (O valor já está descontado como fixo; lançar só registra.)</p>
  <div class="btns" style="margin-top:0"><button class="btn g" data-act="gasSim" data-ym="${p.ym}" data-q="${p.q}">Sim, lançar ${R(G.valor)}</button><button class="btn s" data-act="gasOutro" data-ym="${p.ym}" data-q="${p.q}">Foi outro valor</button><button class="btn s" data-act="gasNao" data-ym="${p.ym}" data-q="${p.q}">Não abasteci</button></div>
  <div id="gasBox"></div></section>`;
}
V.gasolina=()=>{
  const G=GAS();
  return`<div class="grid"><section class="p"><h2>Abasteci</h2><form id="fG"><div class="f3"><div><label for="gv">Valor (R$)</label><input id="gv" inputmode="decimal" value="${br(G.valor||200)}"></div><div><label for="gf">Pagou com</label><select id="gf">${FORMAS.map(f=>`<option ${G.forma===f?"selected":""}>${f}</option>`).join("")}</select></div><div><label for="gd">Data</label><input id="gd" type="date" value="${hoje()}"></div></div>
   <label for="gp">Posto (opcional)</label><input id="gp" placeholder="Ex.: Shell da GO-116">
   <div class="btns"><button class="btn">Lançar abastecimento</button></div></form>
   <p class="note">${gasNoCartao()?`Gasolina no ${esc(G.forma)}: ${R(G.valor*2)} por fatura (2 × ${R(G.valor)}), já contados dentro da fatura. Abasteceu diferente? Use "Abasteci outro valor" ou "Mudar valor".`:`A gasolina já é descontada como fixo: ${R(G.valor*2)} por mês (2 × ${R(G.valor)}).`} Só o que passar disso pesa a mais. Mude o cartão e o valor em Ajustes.</p>
   ${gasPerguntas().map(p=>gasPergunta(p,1)).join("")}</section>
   <section class="p"><h2>${nomeM(mes)}</h2>${gasResumo(mes)}</section></div>`;
};
V.mais=()=>`${DESKST==="available"?`<section class="p" style="margin-bottom:14px"><h2>Instalar no computador</h2><p class="note" style="margin:0 0 10px">Vira um programa com ícone próprio e janela separada. Seus dados continuam os mesmos, sincronizados com o celular.</p><button class="btn" data-act="instalar">Instalar no computador</button></section>`:DESKST==="installed"?`<p class="note" style="margin:0 0 12px">✔ Instalado neste computador.</p>`:""}<div class="tiles">${[["cartoes","i-card","Cartões","Fatura do mês e cada compra"],["dividas","i-debt","Dívidas","O que pagar este mês"],["metas","i-grow","Metas de compra","Notebook, tablet: quando dá para comprar"],["investir","i-grow","Investir","Aplicar, resgatar e reserva"],["gasolina","i-fuel","Gasolina","Abastecimentos por quinzena"],["salario","i-pay","Salário","Holerite calculado sozinho"],["futuro","i-cal","Próximos meses","Sobra prevista em 12 meses"],["exportar","i-list","Exportar gastos","PDF ou Excel, para você e para sua mãe"],["ajustes","i-gear","Ajustes","Salário, casa, cartões, limites"]].map(([h,i,n,d])=>`<a class="tile" href="#${h}"><svg class="i"><use href="#${i}"/></svg><div><b>${n}</b><span>${d}</span></div></a>`).join("")}</div>`;
function catBar(k,v,lim){const p=lim?Math.min(100,v/lim*100):v>0?100:0;const cor=lim&&v>lim+.005?"var(--red)":lim&&v>=lim*.8?"var(--amb)":k.startsWith("Faturas")?"var(--mut)":"var(--co2)";return`<div class="cat" style="${!v&&!lim?"opacity:.45":""}"><div class="row"><span>${esc(k)}</span><span class="r num">${R(v)}${lim?` <span class="note">/ ${R(lim)}</span>`:""}</span></div><div class="bar" style="height:8px"><i style="width:${p}%;background:${cor}"></i></div></div>`}
/* cada mês mostra as dívidas do próprio salário: dezembro em dezembro, janeiro em janeiro */
const mesDiv=()=>mes;
/* o que pagar de dívida no mês (cronograma) e o que já foi marcado como pago nesse mês */
function divDoMes(ym){
  const fd=((cfg().feito||{})[ym]||{}).div||{},pagos=Object.keys(fd).filter(k=>S.d[k]).map(k=>({id:k,n:S.d[k].banco,v:+fd[k]||0,ok:true}));
  let fila=[];try{const cr=cronograma(),m=cr.meses.find(x=>x.ym===ym);if(m)fila=m.pg.map((v,i)=>({id:cr.ds[i].d.id,n:cr.ds[i].d.banco,v})).filter(x=>x.v>0.004)}catch(e){}
  if(ym===mesAtual()){/* o plano deste mês já conta o que foi pago: a fila mostra só o que falta */
    const falta=r2(Math.max(0,plano(ym).div-pagos.reduce((s,x)=>s+x.v,0)));let acc=0;fila=fila.filter(x=>{if(acc>=falta-0.004)return false;x.v=r2(Math.min(x.v,falta-acc));acc+=x.v;return true})}
  return{pagos,fila,falta:r2(fila.reduce((s,x)=>s+x.v,0))};
}
/* quanto já saiu da conta para pagar dívidas (lançamentos em Dívidas fora do cartão) */
const jaPagouDiv=()=>Object.values(S.l).filter(l=>l&&l.cat==="Dívidas"&&l.tipo!=="entrada"&&!CARD(l.forma)&&!l.fixo).reduce((s,l)=>s+(+l.valor||0),0);
function barraDiv(){const pg=jaPagouDiv(),ab=totDiv(),tt=pg+ab;if(!tt)return"";
  return`<div class="row" style="margin:10px 0 4px"><span>Já pagou de dívidas</span><span class="num pos">${R(pg)} <span class="note">de ${R(tt)}</span></span></div><div class="bar"><i style="width:${Math.min(100,pg/tt*100)}%;background:var(--grn)"></i></div><div class="note">${Math.round(pg/tt*100)}% quitado · faltam ${R(ab)}</div>`}
function divMini(){const ym=mesDiv(),dm=divDoMes(ym),cart=carteira(),alvo=custoVida()*6,agora=ym===mesAtual()&&salLiberado(ym),pl=plano(ym),feito=((cfg().feito||{})[ym])||{};
  const bt=(act,at,tx)=>`<button class="btn s" style="padding:6px 10px;min-height:36px" data-act="${act}" ${at}>${tx}</button>`;
  return`${ym>mesAtual()?'<p class="note" style="margin:0 0 6px">Previsão: o valor certo sai quando o salário cair.</p>':""}${dm.pagos.map(x=>`<div class="row" style="margin:6px 0"><span>${esc(x.n)} <span class="tag pg">pago</span></span><span class="num">${R(x.v)}</span></div>`).join("")}
  ${dm.fila.map(x=>`<div class="row" style="margin:6px 0;align-items:center"><span>Pagar ${esc(x.n)}</span><span class="num neg">${R(x.v)}</span>${agora?bt("divPagar",`data-id="${esc(x.id)}" data-v="${x.v}"`,"Paguei"):""}</div>`).join("")}
  ${!dm.pagos.length&&!dm.fila.length?`<p class="note" style="margin:6px 0">${totDiv()?"Nada para pagar de dívida neste mês.":"Sem dívidas em aberto ✔"}</p>`:""}
  ${barraDiv()}
  <div class="row" style="margin:12px 0 6px"><span>Reserva</span><span class="num">${R(cart.res)} <span class="note">/ ${R(alvo)}</span></span></div><div class="bar"><i style="width:${alvo?Math.min(100,cart.res/alvo*100):0}%;background:var(--m-res)"></i></div>
  ${pl.inv>0.004?`<div class="row" style="margin:8px 0 0;align-items:center"><span>Guardar em ${MESES[+ym.slice(5)-1].toLowerCase()}<div class="note">Caixinha Turbo do Nubank (${MKT.turbo}% do CDI)</div></span><span class="num">${R(pl.inv)}</span>${feito.res?'<span class="tag pg">feito</span>':agora?bt("resMandar",`data-v="${r2(pl.inv)}"`,"Mandei"):""}</div>`:""}`}
function casaForm(){const c=cfg();return`<section class="p" style="margin-bottom:14px;border-color:var(--co2)"><h2>Quanto você separa para ajudar em casa?</h2><p class="note">Esse dinheiro sai primeiro, junto com as contas. O plano, o quanto pode gastar por dia, as dívidas e os investimentos passam a contar sem ele.</p>
  <form id="fC"><div class="f3"><div><label for="cv">Valor</label><input id="cv" inputmode="decimal" required placeholder="Ex.: 500 ou 20"></div><div><label for="ct">Como</label><select id="ct"><option value="R$">R$ fixo por mês</option><option value="%">% do que recebo</option></select></div><div><label for="cd">Dia que entrega</label><input id="cd" type="number" min="1" max="31" value="${esc(c.casaDia||c.diaSal||5)}"></div></div>
  <div class="btns"><button class="btn">Separar todo mês</button></div></form></section>`}
function boasVindas(){return`<section class="p" style="max-width:640px"><h2>Vamos configurar em 1 minuto</h2><p class="note">Com o salário bruto o app calcula sozinho INSS, IR, vales e 13º, e monta o plano do mês.</p>
  <form id="fOn"><div class="f2"><div><label for="o1">Salário bruto (R$)</label><input id="o1" inputmode="decimal" required></div><div><label for="o3">Dia que o salário cai</label><input id="o3" type="number" min="1" max="31" value="5"></div>
  <div><label for="o2">Auxílio transporte por dia (R$)</label><input id="o2" inputmode="decimal" placeholder="0"></div><div><label for="o4">Auxílio alimentação por dia (R$)</label><input id="o4" inputmode="decimal" placeholder="0"></div>
  <div><label for="o5">Quanto tem na conta hoje (R$)</label><input id="o5" inputmode="decimal" placeholder="0"></div></div>
  <div class="btns"><button class="btn">Começar</button></div></form></section>`}

V.lancar=()=>{
  const l=editId?S.l[editId]:null;const tp=l?l.tipo||"gasto":tipoL;const ent=tp==="entrada";
  const cats=ent?CATS_E:[...CATS,...CATX];const forma=l?.forma||"Pix";
  return`<section class="p" style="max-width:720px"><h2>${l?"Editar lançamento":"Novo lançamento"}</h2>
  <div class="seg"><button type="button" data-tipo="gasto" class="${!ent?"on":""}">Gasto</button><button type="button" data-tipo="entrada" class="${ent?"on":""}">Entrada extra</button></div>
  <form id="fL"><div class="f2">
   <div><label for="ld">O que foi</label><input id="ld" required placeholder="${ent?"Ex.: freela de projeto":"Ex.: posto Shell, ifood, mercado"}" value="${esc(l?.desc)}" autocomplete="off"></div>
   <div><label for="lv">${ent?"Valor":"Valor TOTAL da compra"} (R$)</label><input id="lv" required inputmode="decimal" placeholder="0,00" value="${l?br(r2((+l.valor||0)*(l.fixo?1:Math.max(1,+l.parc||1)))):""}"></div>
   <div><label for="ldt">Data</label><input id="ldt" type="date" required value="${l?.data||hoje()}"></div>
   ${ent?"":`<div><label for="lf">Pagou com</label><select id="lf">${FORMAS.map(f=>`<option ${forma===f?"selected":""}>${f}</option>`).join("")}${FORMAS.includes(forma)?"":`<option selected>${esc(forma)}</option>`}</select></div>`}
   <div><label for="lc">Categoria <span id="lca" class="note"></span></label><select id="lc">${cats.map(c=>`<option ${(l?l.cat===c:c===(ent?"Outros":"Outros"))?"selected":""}>${esc(c)}</option>`).join("")}</select></div>
   ${ent?"":`<div><label for="lp">Em quantas vezes</label><input id="lp" type="number" min="1" max="72" value="${l?.parc||1}"></div>`}
  </div>
  <p id="lInfo" class="note" style="margin:10px 0 0"></p><div id="lCabe" class="alert" style="display:none"></div><p id="lMae" class="warn" style="display:none;margin:6px 0 0;font-size:14px"></p>
  <label style="display:flex;gap:10px;align-items:center;color:var(--ink);font-size:15px;margin-top:12px"><input id="lfx" type="checkbox" style="width:22px;min-height:22px" ${l?.fixo?"checked":""}> Repete todo mês (aluguel, assinatura, Pix agendado mensal)</label>
  <div class="btns"><button class="btn">${l?"Salvar":"Lançar"}</button>${l?'<button type="button" class="btn s" data-act="cancel">Cancelar</button><button type="button" class="btn d" data-act="delL" data-id="'+esc(editId)+'">Excluir</button>':""}</div>
  <p class="note">A categoria é escolhida pela descrição. No cartão, coloque o valor total e as vezes: cada parcela cai sozinha na fatura certa, pelo dia de fechamento.</p></form></section>`;
};
function infoLanc(){const el=$("#lInfo");if(!el)return;const f=$("#lf")?.value,dt=$("#ldt")?.value,v=num($("#lv")?.value),p=Math.max(1,+($("#lp")?.value)||1);if(!dt){el.textContent="";return}
  const m=mesConta({tipo:"gasto",forma:f||"Pix",data:dt});const parc=p>1?`${p}x de ${R(v/p)}`:"";
  el.textContent=f&&CARD(f)?`Cai na fatura de ${nomeM(m)}${parc?" · "+parc+", até "+nomeM(addM(m,p-1)):""}.`:parc?`${parc}, de ${nomeM(m)} a ${nomeM(addM(m,p-1))}.`:"";
  cabeLanc(f,dt,v,p)}
/* antes de lançar: essa compra cabe no à toa do mês em que ela conta? */
function cabeLanc(f,dt,v,p){
  const el=$("#lCabe");if(!el)return;const cat=$("#lc")?.value||"",fx=$("#lfx")?.checked;
  if(editId||!$("#lf")||!v||fx||["Dívidas","Investimento","Gasolina"].includes(cat)){el.style.display="none";return}
  const m=mesConta({tipo:"gasto",forma:f||"Pix",data:dt,cat,parc:p}),pl=plano(m),vm=r2(v/p),livre=Math.max(0,pl.disp),fica=r2(pl.disp-vm),nm=MESES[+m.slice(5)-1].toLowerCase();
  el.style.display="block";el.className="alert "+(fica>=0?"g":"r");
  el.innerHTML=fica>=0?`<b>Cabe no à toa de ${nomeM(m).toLowerCase()}</b>${p>1?`Parcela de ${R(vm)} por mês. `:""}Livre agora: ${R(livre)} · depois desta compra: ${R(fica)}${pl.dias?` (${R(fica/pl.dias)} por dia)`:""}.`
    :`<b>Não cabe: passa ${R(-fica)} do à toa de ${nomeM(m).toLowerCase()}</b>${p>1?`Parcela de ${R(vm)} por mês. `:""}Livre agora: ${R(livre)}. Se lançar, o que passar sai primeiro do que ia para a reserva e as dívidas de ${nm}, e o resto do à toa do mês seguinte. Dá para esperar?`}

V.extrato=()=>{
  const t=tot(mes);const q=(V.q||"").toLowerCase();const fF=V.fF||"";
  const oc=t.oc.filter(o=>(!fF||(fF==="Entrada"?o.l.tipo==="entrada":fF==="Cartões"?o.card:o.l.forma===fF))&&(!q||(o.l.desc+" "+o.l.cat).toLowerCase().includes(q)));
  return`<section class="p w"><div class="row" style="flex-wrap:wrap"><h2>Extrato de ${nomeM(mes)}</h2><button class="btn" data-go="lancar">+ Lançar</button></div>
  <div class="f2" style="margin-bottom:6px"><div><label for="q">Buscar</label><input id="q" value="${esc(V.q||"")}" placeholder="descrição ou categoria"></div><div><label for="ff">Mostrar</label><select id="ff"><option value="">Tudo</option>${["Cartões",...FORMAS,"Entrada"].map(f=>`<option ${fF===f?"selected":""}>${f}</option>`).join("")}</select></div></div>
  ${oc.length?`<table class="stack"><thead><tr><th>Quando</th><th>O que foi</th><th>Categoria</th><th>Pagou com</th><th class="r">Valor</th><th></th></tr></thead><tbody>${oc.map(o=>`<tr><td>${o.card?`<span class="tag ${CK(o.l.forma)==="itau"?"it":"nu"}">fatura</span>`:dBR(o.data)}</td><td>${esc(o.l.desc)}${o.n>1?` <span class="tag">${o.k}/${o.n}</span>`:""}${o.l.fixo?' <span class="tag">fixo</span>':""}${o.st?` <button class="tag ${o.st==="Pago"?"pg":"ag"}" data-act="st" data-id="${esc(o.l.id)}" title="Tocar para trocar">${o.st}</button>`:""}<div class="note">${o.card||o.l.fixo||o.k>1?"comprado em "+dBR(o.l.data):""}</div></td><td>${esc(o.l.cat)}</td><td>${esc(o.l.tipo==="entrada"?"Entrada":o.l.forma)}</td><td class="r ${o.l.tipo==="entrada"?"pos":""}">${o.l.tipo==="entrada"?"+":""}${R(o.valor)}</td><td><button class="lk" data-act="ed" data-id="${esc(o.l.id)}">Editar</button></td></tr>`).join("")}</tbody></table>`:`<p class="note">Nada${q||fF?" com esse filtro":""} em ${nomeM(mes)}.</p>`}
  <div class="row" style="margin-top:12px"><span class="lbl">${oc.length} lançamento(s)</span><span class="num">${R(oc.filter(o=>o.l.tipo!=="entrada").reduce((s,o)=>s+o.valor,0))} em saídas</span></div>
  ${t.casa?`<p class="note">Mais ${R(t.casa)} de ajuda em casa, separados sozinhos.</p>`:""}${t.cartoes-t.card.itau.nov-t.card.nubank.nov-t.card.outro.nov>0?`<p class="note">Mais ${R(t.card.itau.ant+t.card.nubank.ant+t.card.outro.ant)} de faturas que você já devia (aba Cartões).</p>`:""}</section>`;
};

/* cartões: só a fatura do mês que você está vendo, com cada compra que está nela (para conferir com o app do banco) */
V.cartoes=()=>{
  const ym=mes,t=tot(ym),hj=hoje(),ks=["itau","nubank","outro"].filter(k=>k!=="outro"||fatV(t,k)>0);
  const pg=MAE().ativo?(MAE().pago[ym]||{}):{};
  const card=k=>{const ct=t.card[k],v=fatV(t,k),[a,b]=janelaFatura(ym,k),fecha=fechaEm(ym,k),vence=venceEm(ym,k),real=+FAT(ym)[k+"Total"];
    const cs=t.oc.filter(o=>o.card&&CK(o.l.forma)===k&&o.l.tipo!=="entrada").sort((x,y)=>x.l.data<y.l.data?-1:x.l.data>y.l.data?1:0);
    const st=pg[k]===true||(+pg[k]>=v-0.005&&v>0)?["pg","paga"]:hj>vence?["ag","venceu"]:hj>=fecha?["ag","fechada"]:hj>=a?["it","aberta"]:["","ainda não abriu"];
    return`<section class="p" style="border-top:4px solid var(--${k==="itau"?"itau":k==="nubank"?"nu":"mut"})"><div class="row" style="flex-wrap:wrap"><h2 style="margin:0">${CNOME[k].replace("Cartão ","")} · ${MESES[+ym.slice(5)-1].toLowerCase()}</h2><span class="tag ${st[0]}">${st[1]}</span></div>
    <p class="note" style="margin:4px 0 8px">Compras de ${dBR(a).slice(0,5)} a ${dBR(b).slice(0,5)} · fecha ${dBR(fecha).slice(0,5)} · ${MAE().ativo?`passar para ${MAE().quem} no salário · ela paga até`:"paga até"} ${dBR(vence).slice(0,5)}</p>
    <div class="big" style="font-size:34px">${R(v)}</div>${real?'<span class="tag pg">valor real do banco</span>':'<span class="note">calculado pelo app</span>'}
    <div class="row" style="margin:10px 0 4px"><span>Compras lançadas</span><span class="num">${R(ct.nov)}</span></div>
    ${ct.prev?`<div class="row" style="margin:4px 0"><span>Gasolina prevista <span class="note">(ainda vai abastecer)</span></span><span class="num">${R(ct.prev)}</span></div>`:""}
    ${real?`<div class="row" style="margin:4px 0"><span>Restante do total do banco <span class="note">(o que não está lançado)</span></span><span class="num">${R(ct.ant)}</span></div>${ct.depois?`<div class="row" style="margin:4px 0"><span>Lançado depois do total do banco</span><span class="num">${R(ct.depois)}</span></div>`:""}`:`<div class="row" style="margin:4px 0;align-items:center"><span>Já devia / outros <span class="note">(o que não está lançado)</span></span><input aria-label="${CNOME[k]} já devia" inputmode="decimal" data-fat="${ym}" data-k="${k}" value="${ct.ant?br(r2(ct.ant)):""}" placeholder="0" style="max-width:120px;min-height:36px;padding:6px 8px;text-align:right"></div>`}
    <div class="btns" style="margin-top:8px"><button class="btn s" data-act="fatTot" data-ym="${ym}" data-k="${k}">${real?"Mudar fatura total":"Lançar fatura total do banco"}</button></div><div id="fatBox"></div>
    <h3>${cs.length} compra${cs.length===1?"":"s"} nesta fatura</h3>
    ${cs.length?cs.map(o=>`<div class="row" style="padding:7px 0;border-top:1px solid var(--line);align-items:center;gap:8px"><span>${esc(o.l.desc)}${o.n>1?` <span class="tag">${o.k}/${o.n}</span>`:""}${o.l.fixo?' <span class="tag">fixo</span>':""}<div class="note">${o.l.fixo?"todo mês":dBR(o.l.data).slice(0,5)} · ${esc(o.l.cat)}</div></span><span class="num">${R(o.valor)}</span><button class="lk" style="padding:4px" data-act="ed" data-id="${esc(o.l.id)}" aria-label="Editar ${esc(o.l.desc)}">Editar</button></div>`).join(""):'<p class="note">Nenhuma compra lançada nesta fatura.</p>'}</section>`};
  return`<div class="row" style="margin:0 0 12px;flex-wrap:wrap"><h2 style="margin:0">Faturas de ${nomeM(ym)}</h2><span class="num" style="font-size:20px">${R(t.cartoes)}</span></div>
  <p class="note" style="margin:-6px 0 12px">Só a fatura deste mês. Use ‹ › lá em cima para ver outro mês. Confira cada compra com o app do banco antes de passar o dinheiro.</p>
  <div class="grid">${ks.map(card).join("")}</div>`;
};

V.plano=()=>{
  const pl=plano(mes),t=pl.t,c=cfg();
  const linhas=[["Entra no mês (salário líquido + vales + extras)",t.ent,0],...(t.ent13Dez?[["   inclui a 2ª parcela do 13º, guardada desde 20/12",t.ent13Dez,2]]:[]),...(t.t13ParaJan?[["   a 2ª parcela do 13º (20/12) fica para janeiro",t.t13ParaJan,2]]:[]),...(t.sepEntra?[["   inclui o que você separou de outro mês",t.sepEntra,2]]:[]),...(t.sepSai?[["   já sem o que separou para outro mês",t.sepSai,2]]:[]),["Faturas: o que já devia + fixos no cartão",-(t.antigas+t.cardOutros),0],["Fixos",-t.fixos,0],[`Gasolina (fixo ${R(t.gasFixo)}${t.gasExtra?` + ${R(t.gasExtra)} a mais`:""})`,-(t.gasPix+t.gasRes),0],[`Ajuda em casa${casaEhSug()?" (sugestão)":""}`,-t.casa,0],["Sobra depois das contas e da casa",pl.base,1],[pl.ov?"Separar (valor que você escolheu)":+c.guardarFixo>0?"Separar (valor que você definiu)":`Separar (sugestão: ${c.pctG}% do que entra, no máx. ${c.pctMax}% da sobra)`,-pl.guardar,0],["   → dívidas atrasadas",pl.div,2],["   → reserva / investir",pl.inv,2],...(t.faltouAnt?[[`Faltou em ${nomeM(addM(mes,-1)).toLowerCase()} (sai do à toa)`,-t.faltouAnt,0]]:[]),...(pl.meta?[["Metas de compra (sai só do à toa)",-pl.meta,0]]:[]),["Livre para gastar no mês",pl.livreTot,1],["Já gastou no cartão (fatura deste mês)",-t.cardLivre,0],["Já gastou no Pix / débito",-t.varPix,0],["Ainda pode gastar",pl.disp,1]];
  return`<div class="grid"><section class="p"><h2>Plano de ${nomeM(mes)}</h2>${linhas.map(([n,v,b])=>`<div class="row" style="margin:7px 0;${b===1?"font-weight:600;border-top:1px solid var(--line);padding-top:6px":""}${b===2?"font-size:14px;color:var(--mut)":""}"><span>${n}</span><span class="num ${v<0&&b===1?"neg":""}">${b===2?R(v):(v<0?"− ":"")+R(Math.abs(v))}</span></div>`).join("")}
   ${pl.dias?`<div class="alert ${pl.disp<0?"r":"g"}"><b>Pode gastar ${R(pl.porDia)} por dia</b>${R(Math.max(0,pl.disp))} ainda livres ÷ ${pl.dias} dias.</div>`:""}
   <p class="note">Compras no cartão contam no livre do mês da fatura em que caem.</p>
   <p class="note">Mude as porcentagens em Ajustes.</p></section>
   <section class="p"><h2>Como o app organiza seu dinheiro</h2>
   <ol style="margin:0;padding-left:20px;line-height:1.65">
   <li><b>O mês vai de um salário ao outro</b> (dia ${cfg().diaSal} até a véspera do próximo). O salário paga as faturas do que você gastou no cartão antes dele.</li>
   <li><b>No dia do salário, passe tudo para ${MAE().ativo?MAE().quem:"quem paga as contas"} de uma vez</b>: faturas e ajuda em casa. Assim o dinheiro das contas sai da conta antes de você gastar.</li>
   <li><b>13º:</b> a 1ª parcela (novembro) entra junto com o salário de dezembro e paga as contas de dezembro. A 2ª parcela cai em 20/12, depois das contas, então <b>fica guardada para janeiro</b>, que tem faturas maiores.</li>
   <li><b>Separar vem antes de gastar:</b> o app separa ${cfg().pctG}% do que entra (no máximo metade da sobra). Enquanto tiver dívida, ${cfg().pctDiv}% disso vai para a próxima dívida da fila (a de juros mais altos primeiro) e o resto para a reserva (Caixinha Turbo).</li>
   <li><b>O que sobra é o à toa.</b> Se faltar dinheiro, <b>sai sempre do à toa</b>, nunca do que foi separado. Passou do à toa? A diferença sai do à toa do mês seguinte.</li>
   <li><b>No fim do mês, feche o mês:</b> o que sobrou do à toa vai para a reserva.</li>
   <li><b>Gasolina:</b> ${R(GAS().valor*2)} por mês já contados; no cartão, ela vem dentro da fatura.</li>
   </ol></section>
   <section class="p w"><h2>Limites por categoria</h2><p class="note">Sozinhos: o valor fixo da categoria ou a média dos 3 meses anteriores −10%. Para fixar um limite, edite em Ajustes.</p>
   ${CATS.map(k=>catBar(k,t.porCat[k]||0,pl.lim[k].v)).join("")}
   <div class="row" style="margin-top:12px;font-weight:600"><span>Essenciais / livres</span><span class="num">${R(CATS.filter(ess).reduce((s,k)=>s+(t.porCat[k]||0),0))} / ${R(CATS.filter(k=>!ess(k)).reduce((s,k)=>s+(t.porCat[k]||0),0))}</span></div></section></div>`;
};

V.dividas=()=>{
  const all=Object.values(S.d).filter(Boolean).sort((a,b)=>(!!a.pago-!!b.pago)||(a.ordem||99)-(b.ordem||99));const cr=cronograma(),fimMap={};for(const x of cr.ds)fimMap[x.d.id]=x.fim;const P=pagDivMes();
  return`<div class="grid"><section class="p"><h2>Dívidas atrasadas</h2>
   <div class="kpis" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="kpi"><div class="lbl">Em aberto</div><div class="num ${totDiv()?"neg":"pos"}">${R(totDiv())}</div></div><div class="kpi"><div class="lbl">Livre das dívidas em</div><div class="num">${cr.ds.length?(cr.fim?curtoM(cr.fim):"—"):"já está ✔"}</div></div></div>
   <p style="font-size:15px">${+cfg().pagDiv>0?`Pagando ${R(P)} por mês`:"Pagando o que o plano separa em cada mês (este mês "+R(P)+"; aumenta quando as faturas diminuem)"}, na ordem da lista. Para fixar um valor, use Ajustes.</p>
   ${all.length?`<table class="stack"><thead><tr><th>Ordem</th><th>Credor</th><th class="r">Valor</th><th>Quita em</th><th></th></tr></thead><tbody>${all.map(d=>`<tr style="${d.pago?"opacity:.55":""}"><td>${d.pago?'<span class="tag pg">pago</span>':esc((divAbertas().indexOf(d)+1)+"ª")}</td><td>${esc(d.banco)}<div class="note">${esc(d.tipo||"")}${d.obs?" · "+esc(d.obs):""}</div></td><td class="r">${R(d.saldo)}</td><td>${d.pago?"—":fimMap[d.id]?curtoM(fimMap[d.id]):"—"}</td><td>${d.pago?`<button class="lk" data-act="despag" data-id="${esc(d.id)}">Desfazer</button>`:`<button class="lk" data-act="pagD" data-id="${esc(d.id)}">Paguei</button><button class="lk" data-act="sobe" data-id="${esc(d.id)}" aria-label="Subir na fila">↑</button>`}<button class="lk" data-act="delD" data-id="${esc(d.id)}">Remover</button></td></tr>`).join("")}</tbody></table>`:'<p class="note">Nenhuma dívida cadastrada.</p>'}
   <div id="pagBox"></div>
   <p class="note">Antes de pagar, compare o valor no app do banco e no Serasa Limpa Nome: um costuma dar mais desconto. Pague só por canais oficiais e guarde o comprovante.</p></section>
   <section class="p w">${(()=>{const ym=mesDiv(),dm=divDoMes(ym),qt=new Set(cr.ds.filter(x=>x.fim===ym).map(x=>x.d.id));
     return`<h2>Pagar em ${nomeM(ym).toLowerCase()}</h2><p class="note" style="margin:0 0 8px">Com o salário de ${dBR(diaSalDe(ym)).slice(0,5)}. ${ym===mesAtual()?"":"Previsão: o valor certo sai quando o salário cair."}</p>
     ${dm.pagos.map(x=>`<div class="row" style="margin:8px 0"><span>${esc(x.n)} <span class="tag pg">pago</span></span><span class="num">${R(x.v)}</span></div>`).join("")}
     ${dm.fila.map(x=>`<div class="row" style="margin:8px 0;align-items:center"><span>${esc(x.n)}${qt.has(x.id)?' <span class="tag pg">quita</span>':""}</span><span class="num">${R(x.v)}</span>${ym===mesAtual()?`<button class="btn s" style="padding:6px 10px;min-height:36px" data-act="divPagar" data-id="${esc(x.id)}" data-v="${x.v}">Paguei</button>`:""}</div>`).join("")}
     ${!dm.pagos.length&&!dm.fila.length?`<p class="note">${cr.ds.length?"Este mês não sobra para pagar dívida.":"Nenhuma dívida em aberto ✔"}</p>`:`<div class="row" style="margin-top:8px;font-weight:600;border-top:1px solid var(--line);padding-top:6px"><span>Total do mês</span><span class="num">${R(dm.pagos.reduce((s,x)=>s+x.v,0)+dm.falta)}</span></div>`}
     ${barraDiv()}`})()}
   <h3>Cadastrar dívida</h3><form id="fD"><div class="f2"><div><label for="db">Credor</label><input id="db" required placeholder="Ex.: Banco Pan"></div><div><label for="ds">Valor para quitar (R$)</label><input id="ds" inputmode="decimal" required></div>
   <div><label for="dt">Tipo</label><input id="dt" placeholder="Cartão, empréstimo…"></div><div><label for="dj">Juros ao mês (%)</label><input id="dj" inputmode="decimal" placeholder="opcional"></div></div><div class="btns"><button class="btn">Adicionar</button></div></form></section></div>`;
};

/* ---------- metas de compra ---------- */
const metaBarra=m=>`<div class="bar" style="margin:6px 0"><i style="width:${+m.valor?Math.min(100,(+m.guardado||0)/m.valor*100):0}%;background:var(--m-meta)"></i></div>`;
function metasMini(){const cr=cronoMetas();return cr.ms.map(({m,fim})=>`<div style="margin:10px 0"><div class="row"><span>${esc(m.nome)}</span><span class="num">${R(m.guardado)} <span class="note">de ${R(m.valor)}</span></span></div>${metaBarra(m)}<div class="note">${faltaMeta(m)<=0.005?"Já dá para comprar ✔":fim?`À vista em ${nomeM(fim).toLowerCase()}`:"Ainda não cabe no à toa"}</div></div>`).join("")}
V.metas=()=>{
  const c=cfg(),cr=cronoMetas(),tudo=cronoMetas(100),all=METAS(),mv=mesVer(),pm=plano(mv).meta,feito=(c.metaFeito||{})[mv];
  const fimT={};for(const x of tudo.ms)fimT[x.m.id]=x.fim;const fim={};for(const x of cr.ms)fim[x.m.id]=x.fim;
  return`<div class="grid"><section class="p w"><h2>Metas de compra</h2><p class="note">O dinheiro sai só do à toa. Contas, ajuda em casa, dívidas e reserva não mudam.</p>
   ${all.length?all.map(m=>{const i=metasAbertas().findIndex(x=>x.id===m.id);if(m.comprado)return`<div class="row" style="padding:12px 0;border-top:1px solid var(--line);opacity:.6"><span>${esc(m.nome)} <span class="tag pg">comprado</span></span><span><button class="lk" data-act="metaDes" data-id="${esc(m.id)}">Desfazer</button><button class="lk" data-act="metaDel" data-id="${esc(m.id)}">Remover</button></span></div>`;
     const f=faltaMeta(m),fp=Math.max(0,(+m.cartao||+m.valor||0)-(+m.guardado||0)),p10=f>0?cabeParcelado(fp,10):null,p12=f>0?cabeParcelado(fp,12):null,quando=p=>`${R(p.parc)} por mês · ${p.ym?`cabe a partir de ${nomeM(p.ym).toLowerCase()}`:"não cabe nos próximos 3 anos"}`;
     return`<div style="padding:14px 0;border-top:1px solid var(--line)"><div class="row"><b style="font-size:17px">${i+1}ª · ${esc(m.nome)}</b><span class="num">${R(m.valor)}</span></div>${metaBarra(m)}
      <div class="row"><span class="note">guardado ${R(m.guardado)}</span><span class="note">falta ${R(f)}</span></div>
      ${f<=0.005?'<div class="alert g" style="margin-top:8px"><b>Já dá para comprar</b>O valor inteiro está guardado.</div>':`<div class="row" style="margin-top:8px"><span>À vista, guardando ${br(c.pctMeta)}% do à toa</span><b>${fim[m.id]?nomeM(fim[m.id]).toLowerCase():"—"}</b></div><div class="row"><span>À vista, guardando todo o à toa</span><b>${fimT[m.id]?nomeM(fimT[m.id]).toLowerCase():"—"}</b></div><div class="row"><span>10x${m.cartao?` (${R(m.cartao)} no cartão)`:" sem juros"}</span><span style="text-align:right">${quando(p10)}</span></div><div class="row"><span>12x${m.cartao?` (${R(m.cartao)} no cartão)`:" sem juros"}</span><span style="text-align:right">${quando(p12)}</span></div>`}
      ${m.obs?`<p class="note" style="margin:8px 0 0">${esc(m.obs)}</p>`:""}
      <div class="btns" style="margin-top:8px"><button class="btn s" data-act="metaG" data-id="${esc(m.id)}">Guardei</button><button class="btn s" data-act="metaC" data-id="${esc(m.id)}">Comprei</button>${i>0?`<button class="lk" data-act="metaSobe" data-id="${esc(m.id)}">↑ Passar na frente</button>`:""}<button class="lk" data-act="metaEd" data-id="${esc(m.id)}">Mudar</button><button class="lk" data-act="metaDel" data-id="${esc(m.id)}">Remover</button></div>
      ${V.metaAb===m.id+"g"?`<form id="fMG" data-id="${esc(m.id)}" class="row" style="gap:8px;margin-top:8px"><input id="mgv" inputmode="decimal" aria-label="Quanto guardou (R$)" placeholder="quanto guardou (R$)" value="${feito==null&&pm>0?br(Math.min(pm,f)):""}"><button class="btn">Salvar</button></form>`:""}
      ${V.metaAb===m.id+"e"?`<form id="fME" data-id="${esc(m.id)}" style="margin-top:8px"><div class="f2"><div><label for="men">Nome</label><input id="men" value="${esc(m.nome)}" required></div><div><label for="mev">Preço à vista (R$)</label><input id="mev" inputmode="decimal" value="${br(m.valor)}" required></div><div><label for="mec">Preço parcelado, se for diferente (R$)</label><input id="mec" inputmode="decimal" value="${m.cartao?br(m.cartao):""}"></div></div><div class="btns"><button class="btn">Salvar</button></div></form>`:""}</div>`}).join(""):'<p class="note">Nenhuma meta ainda.</p>'}
   <p class="note">Cada parcelamento é calculado como se fosse a única compra nova. As datas contam só o que já está lançado. Todo gasto à toa novo empurra a data para a frente.</p></section>
   <section class="p"><h2>Guardar em ${nomeM(mv).toLowerCase()}</h2><div class="big" style="font-size:36px">${R(pm)}</div><p class="note">${feito!=null?"Já guardado neste mês ✔":pm>0?"Depois de guardar, toque em Guardei na meta.":"Neste mês não sobra à toa para as metas."}</p>
   <form id="fMP2"><label for="mpct">Quanto do à toa vai para as metas (%)</label><div class="row" style="gap:8px"><input id="mpct" inputmode="decimal" value="${br(c.pctMeta)}"><button class="btn">Salvar</button></div></form>
   <h3>Próximos meses</h3>${[0,1,2,3,4,5,6,7].map(k=>addM(mv,k)).map(ym=>{const p=plano(ym,true);return`<div class="row" style="margin:6px 0"><span>${curtoM(ym)}</span><span class="num">${R(p.meta)} <span class="note">de ${R(Math.max(0,p.disp)+p.meta)} à toa</span></span></div>`}).join("")}
   <h3>Nova meta</h3><form id="fMN"><div class="f2"><div><label for="mnn">O que quer comprar</label><input id="mnn" required placeholder="Ex.: Notebook"></div><div><label for="mnv">Preço (R$)</label><input id="mnv" inputmode="decimal" required></div></div><div class="btns"><button class="btn">Adicionar</button></div></form></section></div>`;
};

V.investir=()=>{
  const f=fase(),cart=carteira(),alvo=custoVida()*6,c=cfg(),pl=plano(mesAtual()),cs=conselho();
  const aporte=pl.guardar,meta=(+c.rendaDesejada||0)/((+c.retirada||0.4)/100);
  const r=(+c.taxaReal||0.5)/100;let pat=cart.total,m=0;while(pat<meta&&m<720&&aporte>0){pat=pat*(1+r)+aporte;m++}
  /* só o que ainda acontece até o fim deste mês (véspera do próximo salário) */
  const fimM=somaDias(diaSalDe(addM(mesAtual(),1)),-1),evM=fluxo().ev.filter(e=>e.d<=fimM);let sM=+c.saldoConta||0,minM=sM;for(const e of evM){sM+=e.v;if(sM<minM)minM=sM}
  return`<div class="hero"><section class="p"><div class="lbl">Hoje, ${dBR(hoje())}</div><div class="do ${cs[0]==="r"?"neg":cs[0]==="g"?"pos":cs[0]==="a"?"warn":""}" style="font-size:24px">${esc(cs[1])}</div><p style="font-size:15px;margin-top:0">${cs[2]}</p>
   ${c.saldoContaEm?`<h3>Na conta até ${dBR(fimM).slice(0,5)}</h3>${evM.map(e=>`<div class="row" style="font-size:14px;margin:5px 0"><span>${dBR(e.d).slice(0,5)} · ${esc(e.t)}</span><span class="num ${e.v<0?"neg":"pos"}">${e.v>0?"+":""}${R(e.v)}</span></div>`).join("")||'<p class="note">Nada mais previsto até o fim do mês.</p>'}<div class="row" style="margin-top:8px;font-weight:600"><span>Menor saldo no mês</span><span class="num ${minM<0?"neg":""}">${R(minM)}</span></div>`:""}
   <p class="note">Referência: Selic ${br(MKT.selic)}% ao ano desde ${dBR(MKT.desde)}, CDI ≈ ${br(MKT.cdi)}% ao ano ≈ ${br(cdiM().toFixed(2))}% ao mês. Próximo Copom: ${dBR(MKT.proxCopom)}. Fonte: ${esc(MKT.fonte)}.</p></section>
   <section class="p w"><div class="lbl">Seu momento</div><h2 style="margin-top:4px">${esc(f.tit)}</h2><p style="font-size:15px">${f.txt}</p>
   <h3>Quanto e onde, este mês</h3>${f.acao.filter(a=>a[0]>0).map(([v,o,x])=>`<div class="row" style="margin:8px 0"><span>${esc(o)}<div class="note">${esc(x)}</div></span><span class="num">${R(v)}</span></div>`).join("")||'<p class="note">Este mês não sobra para guardar.</p>'}
   <p class="note">Ordem: 1) dívidas atrasadas, 2) reserva de 6 meses, 3) longo prazo. É uma regra geral para orientar, não recomendação de consultor.</p></section></div>
  <div class="grid">
   <section class="p w"><h2>Sua carteira</h2><div class="kpis" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="kpi"><div class="lbl">Reserva</div><div class="num">${R(cart.res)}</div><div class="note">alvo ${R(alvo)}</div></div><div class="kpi"><div class="lbl">Longo prazo</div><div class="num">${R(cart.lon)}</div></div></div>
   <div class="bar" style="margin-top:12px"><i style="width:${alvo?Math.min(100,cart.res/alvo*100):0}%;background:var(--grn)"></i></div><div class="note">Reserva: ${alvo?Math.round(cart.res/alvo*100):0}% do alvo (6 × custo de vida de ${R(custoVida())})</div>
   ${cart.inv.length?`<table class="stack" style="margin-top:12px"><thead><tr><th>Onde</th><th>Tipo</th><th class="r">Valor</th><th></th></tr></thead><tbody>${cart.inv.map(x=>`<tr><td>${esc(x.nome)}<div class="note">${esc(x.app)}${x.pct?" · "+esc(x.pct)+"% do CDI":""}${x.tipo==="reserva"&&x.pct>0&&x.pct<100?' · <span class="warn">rende menos que 100% do CDI: mude</span>':""}</div></td><td>${x.tipo==="reserva"?"Reserva":"Longo prazo"}</td><td class="r">${R(x.valor)}</td><td><button class="lk" data-act="apo" data-id="${esc(x.id)}">Aportar/resgatar</button><button class="lk" data-act="delI" data-id="${esc(x.id)}">Remover</button></td></tr>`).join("")}</tbody></table>`:'<p class="note">Nenhum investimento ainda. Quando abrir a Caixinha, cadastre aqui.</p>'}
   <div id="apoBox"></div>
   <h3>Cadastrar investimento</h3><form id="fI"><div class="f2"><div><label for="in">Nome</label><input id="in" required placeholder="Ex.: Caixinha Turbo"></div><div><label for="ia">App / banco</label><input id="ia" placeholder="Nubank"></div>
   <div><label for="it">Tipo</label><select id="it"><option value="reserva">Reserva de emergência</option><option value="longo">Longo prazo</option></select></div><div><label for="iv">Valor hoje (R$)</label><input id="iv" inputmode="decimal" required></div>
   <div><label for="ip">Rende % do CDI</label><input id="ip" inputmode="decimal" placeholder="100"></div></div><div class="btns"><button class="btn">Adicionar</button></div></form></section>
   <details class="p w" id="metaLonga"${(V.metaAberta?" open":"")}><summary style="cursor:pointer;font:600 19px 'Space Grotesk',Inter,sans-serif">Meta: viver de renda <span class="note" style="font-weight:400">(longo prazo, fora do mês)</span></summary><p style="font-size:15px">Para tirar ${R(c.rendaDesejada)}/mês sem acabar com o dinheiro, você precisa de cerca de <b>${R(meta)}</b> investidos.</p>
   <div class="big" style="font-size:40px">${aporte>0&&m<720?(m>=12?Math.floor(m/12)+" anos"+(m%12?" e "+m%12+" m":""):m+" meses"):"—"}</div><div class="note">guardando ${R(aporte)}/mês, rendendo ${br(c.taxaReal)}% ao mês acima da inflação (suposição; mude em Ajustes). Guardar mais encurta muito esse prazo.</div>
   <div class="fig" style="margin-top:12px"><svg id="gInv" role="img" aria-label="Projeção do patrimônio"></svg></div></details>
  </div>`;
};
function desenharInv(){
  const s=$("#gInv");if(!s)return;const c=cfg(),aporte=plano(mesAtual()).guardar,r=(+c.taxaReal||0.5)/100,meta=(+c.rendaDesejada||0)/((+c.retirada||0.4)/100);
  const draw=()=>{const g=$("#gInv");if(!g)return;const W=g.clientWidth,H=g.clientHeight;if(!W)return;const anos=30;const pts=[];let p=carteira().total;for(let a=0;a<=anos;a++){pts.push(p);for(let k=0;k<12;k++)p=p*(1+r)+aporte}
    const mx=Math.max(meta,pts[anos])*1.05||1;const L=W<520?8:58,B=24,T=8;const x=a=>L+(W-L-8)*a/anos,y=v=>T+(H-T-B)*(1-v/mx);
    const ticks=W<520?"":[0,.5,1].map(f=>`<text x="${L-6}" y="${y(mx*f)+4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${(mx*f/1000).toFixed(0)} mil</text>`).join("");
    g.innerHTML=`<g style="color:var(--mut)">${ticks}${[0,10,20,30].map(a=>`<text x="${x(a)}" y="${H-6}" text-anchor="${a?a===30?"end":"middle":"start"}" font-size="11" fill="currentColor">${a?a+" anos":"hoje"}</text>`).join("")}</g>
    <line x1="${L}" x2="${W-8}" y1="${y(meta)}" y2="${y(meta)}" stroke="var(--grn)" stroke-dasharray="5 4"/><text x="${W-10}" y="${y(meta)-6}" text-anchor="end" font-size="12" fill="var(--grn)">meta</text>
    <path d="M${pts.map((v,a)=>x(a)+","+y(v)).join("L")}" fill="none" stroke="var(--co2)" stroke-width="3"/>`};
  desenharInv.draw=draw;draw();if(!desenharInv.ro)desenharInv.ro=new ResizeObserver(()=>desenharInv.draw&&desenharInv.draw());desenharInv.ro.disconnect();desenharInv.ro.observe(s);
}

V.salario=()=>{
  const h=holerite(mes),aj=(cfg().mesAj||{})[mes]||{};const L=(n,v,b,neg)=>`<div class="row" style="margin:7px 0;${b?"font-weight:600;border-top:1px solid var(--line);padding-top:6px":""}"><span>${n}</span><span class="num ${neg&&v>0?"neg":""}">${neg&&v>0?"− ":""}${R(v)}</span></div>`;
  return`<div class="grid"><section class="p"><h2>Holerite de ${nomeM(mes)}</h2><p class="note">Calculado sozinho com as tabelas de 2026 (INSS e IR com isenção até R$ 5 mil).</p>
   ${L("Salário bruto",h.B)}${h.he?L("Horas extras",h.he):""}${h.dsr?L("DSR sobre as horas extras",h.dsr):""}${h.ferDesc?L(`Férias já pagas (${h.ferias.dias} dias)`,h.ferDesc,0,1):""}${L("INSS",h.ins,0,1)}${L("Imposto de Renda",h.ir,0,1)}${L("Salário líquido",h.liq,1)}
   ${L(`Auxílio transporte (${h.diasVT} dias úteis de ${dBR(h.pVT[0]).slice(0,5)} a ${dBR(h.pVT[1]).slice(0,5)}, retroativo)`,h.vt)}${L(`Auxílio alimentação (${h.diasVA} dias úteis de ${dBR(h.pVA[0]).slice(0,5)} a ${dBR(h.pVA[1]).slice(0,5)})`,h.va)}${h.dvt?L("Desconto do VT (6%)",h.dvt,0,1):""}${h.t13?L((+mes.slice(5)===11?"13º — 1ª parcela":"13º — 2ª parcela (já sem INSS/IR)")+(h.av<12?` · ${h.av}/12 de ${R(h.B)} = ${R(h.B13)}`:""),h.t13):""}
   ${L("Recebo no mês",h.recebo,1)}${h.ferDesc?`<p class="note">Desconto das férias de ${dBR(h.ferias.ini).slice(0,5)} a ${dBR(h.ferias.fim).slice(0,5)}: os dias e os vales de ${h.ferUt} dias úteis saem deste salário, porque as férias já foram pagas antes (${R(h.ferias.pago)}. Para trocar o mês dessa entrada, use o Extrato).</p>`:""}${h.heIns>0?`<p class="note">INSS a mais por causa das horas extras: ${R(h.heIns)}.</p>`:""}</section>
   <section class="p w"><h2>Ajustes deste mês</h2><p class="note">Só preencha se tiver: horas extras, faltas ou um salário diferente neste mês. Dinheiro extra (freela, venda) você lança em "+ Lançar" como entrada.</p>
   <form id="fS"><div class="f2"><div><label for="s1">Horas extras 50% (horas)</label><input id="s1" inputmode="decimal" value="${esc(aj.he50||"")}"></div><div><label for="s2">Horas extras 100% (domingo/feriado)</label><input id="s2" inputmode="decimal" value="${esc(aj.he100||"")}"></div>
   <div><label for="s3">Faltas (dias)</label><input id="s3" inputmode="decimal" value="${esc(aj.faltas||"")}"></div><div><label for="s4">Salário bruto diferente neste mês (R$)</label><input id="s4" inputmode="decimal" value="${aj.sal?br(aj.sal):""}"></div><div><label for="s5">Vale-alimentação que caiu (R$)</label><input id="s5" inputmode="decimal" placeholder="o app calcula" value="${aj.vaReal?br(aj.vaReal):""}"></div><div><label for="s6">Vale-transporte que caiu (R$)</label><input id="s6" inputmode="decimal" placeholder="o app calcula" value="${aj.vtReal?br(aj.vtReal):""}"></div>${+mes.slice(5)===12?`<div><label for="s7">13º — 1ª parcela que caiu em novembro (R$)</label><input id="s7" inputmode="decimal" placeholder="o app calcula" value="${aj.t13a?br(aj.t13a):""}"></div><div><label for="s8">13º — 2ª parcela que caiu (R$)</label><input id="s8" inputmode="decimal" placeholder="o app calcula" value="${aj.t13b?br(aj.t13b):""}"></div>`:""}</div><p class="note">Valor que caiu de verdade: o app usa ele no lugar da conta e entende que já está na sua conta.</p>
   <div class="btns"><button class="btn">Salvar mês</button></div></form>
   <p class="note">O valor muda de um mês para outro por causa dos dias úteis (vales) e do 13º em novembro e dezembro. Use ‹ › lá em cima para ver outro mês.</p></section></div>`;
};

V.futuro=()=>{
  const ms=[0,1,2,3,4,5,6,7,8,9,10,11].map(k=>addM(mes,k)).map(ym=>({ym,t:tot(ym)}));const mx=Math.max(1,...ms.map(x=>Math.max(x.t.ent,x.t.gasto+x.t.inv)));let ac=0;
  const fixos=Object.values(S.l).filter(l=>l&&l.fixo&&l.tipo!=="entrada"&&(!l.ate||l.ate>=mes));
  return`<div class="grid"><section class="p"><h2>Próximos 12 meses</h2><p class="note">O que entra contra o que já está comprometido (faturas, parcelas, fixos e agendados).</p>
   ${ms.map(({ym,t})=>`<div class="mrow"><span class="num">${curtoM(ym)}</span><div><div class="bar" style="height:9px;background:transparent"><i style="width:${t.ent/mx*100}%;background:var(--grn);opacity:.4"></i></div><div class="bar" style="height:9px;margin-top:3px;background:transparent"><i style="width:${(t.gasto+t.inv)/mx*100}%;background:${t.gasto+t.inv>t.ent?"var(--red)":"var(--co2)"}"></i></div></div><span class="r num ${t.saldo<0?"neg":""}">${R(t.saldo)}</span></div>`).join("")}
   <p class="note"><span style="color:var(--grn)">■</span> entra &nbsp; <span style="color:var(--co2)">■</span> comprometido (inclui a ajuda em casa) &nbsp;· à direita: sobra prevista</p>
   <div class="row" style="margin-top:8px;font-weight:600"><span>Sobra somada nesses 12 meses</span><span class="num">${R(ms.reduce((s,x)=>s+x.t.saldo,0))}</span></div></section>
   <section class="p w"><h2>Fixos todo mês</h2>${fixos.length?fixos.map(l=>`<div class="row" style="margin:8px 0"><span>${esc(l.desc)} <span class="note">${esc(l.cat)}</span></span><span class="num">${R(l.valor)}</span><button class="lk" data-act="ed" data-id="${esc(l.id)}">Editar</button></div>`).join(""):'<p class="note">Nenhum fixo.</p>'}
   <div class="row" style="margin-top:8px;font-weight:600"><span>Total</span><span class="num">${R(fixos.reduce((s,l)=>s+(+l.valor||0),0))}</span></div>
   <p class="note">Para um novo fixo, lance o gasto e marque "Repete todo mês".</p></section></div>`;
};

V.ajustes=()=>{
  const c=cfg();const f=(id,l,v,ex="")=>`<div><label for="${id}">${l}</label><input id="${id}" inputmode="decimal" value="${esc(br(v??""))}" ${ex}></div>`;
  const sel=(id,l,v)=>`<div><label for="${id}">${l}</label><select id="${id}"><option ${v?"selected":""}>Sim</option><option ${!v?"selected":""}>Não</option></select></div>`;
  return`<div class="grid"><section class="p"><h2>Salário</h2><form id="fA"><div class="f2"><div><label for="a1">Salário bruto (R$)</label><input id="a1" inputmode="decimal" value="${br(salDe("9999-12")||"")}"></div>${+c.sal>0?`<div><label for="a1d">Esse salário vale a partir de</label><input id="a1d" type="month" min="${salProximo()}" value="${esc(Object.keys(c.salHist||{}).filter(k=>k>salProximo()).sort().pop()||salProximo())}"><div class="note">Teve aumento? Mude o valor e escolha o mês do primeiro salário novo. Os meses anteriores não mudam.</div></div>`:""}${f("a3","Dia que o salário cai",c.diaSal)}${f("a2","Auxílio transporte por dia (R$)",c.vt)}${f("a2b","Auxílio alimentação por dia (R$)",c.va)}${f("a2c","Dependentes no IR",c.dep)}${sel("a2d","Recebe 13º?",c.treze)}<div><label for="a2i">Mês que a tela principal mostra</label><select id="a2i"><option value="fat" ${c.mesFatura?"selected":""}>Pela fatura que estou enchendo</option><option value="sal" ${c.mesFatura?"":"selected"}>Pelo salário</option></select></div><div><label for="a2h">2ª parcela do 13º (20/12)</label><select id="a2h"><option value="jan" ${c.t13SegProx!==false?"selected":""}>Guardar para janeiro</option><option value="dez" ${c.t13SegProx===false?"selected":""}>Usar em dezembro</option></select></div><div><label for="a2f">Data de admissão</label><input id="a2f" type="date" value="${esc(c.admissao||"")}"><div class="note">No 1º ano, o 13º é proporcional aos meses trabalhados.</div></div>${f("a2g","Período dos vales começa no dia",c.valeDia||24)}${sel("a2e","Empresa desconta 6% do VT?",c.descVT)}</div>
   <h3>Gasolina</h3><div class="f3">${f("g1","Abastecimento por quinzena (R$)",GAS().valor||"")}<div><label for="g2">Costuma pagar com</label><select id="g2">${FORMAS.map(x=>`<option ${GAS().forma===x?"selected":""}>${x}</option>`).join("")}</select></div></div><p class="note">Vazio ou zero = desliga. Com valor, o app desconta 2 × esse valor por mês como fixo. Os abastecimentos lançados só acompanham; o que passar disso pesa a mais.</p>
   <h3>Quem paga os cartões</h3><div class="f2"><div><label for="m1">Passo o dinheiro das faturas e da casa para alguém pagar?</label><select id="m1"><option ${MAE().ativo?"selected":""}>Sim</option><option ${!MAE().ativo?"selected":""}>Não</option></select></div><div><label for="m2">Nome</label><input id="m2" value="${esc(MAE().nome)}"></div></div>
   <h3>Ajuda em casa</h3><div class="f3">${f("h1","Valor",c.casaV||"")}<div><label for="h2">Como</label><select id="h2"><option value="R$" ${c.casaTipo!=="%"?"selected":""}>R$ fixo por mês</option><option value="%" ${c.casaTipo==="%"?"selected":""}>% do que recebo</option></select></div>${f("h3","Dia que entrega",c.casaDia)}</div>${f("h4","Sugestão automática (% do salário líquido)",c.casaPctSug)}<p class="note">Valor vazio = o app sugere (hoje ${R(casaSug(mes))}). Não precisa lançar no extrato: sai sozinho todo mês.</p>
   <h3>Início do controle</h3><div class="f2"><div><label for="ic">Começar a partir do salário de</label><input id="ic" type="month" value="${esc(c.inicio||"")}"></div></div><p class="note">Os meses antes disso ficam de fora. O app abre nesse mês até ele terminar.</p>
   <h3>Cartões</h3><div class="f2">${f("c1","Itaú fecha no dia",c.fech.itau)}${f("c2","Itaú vence no dia",c.venc.itau)}${f("c3","Nubank fecha no dia",c.fech.nubank)}${f("c4","Nubank vence no dia",c.venc.nubank)}${f("c5","Outro cartão fecha no dia",c.fech.outro)}${f("c6","Outro cartão vence no dia",c.venc.outro)}</div><p class="note">O vencimento serve para avisar a data da fatura. Confira no app do banco.</p>
   <h3>Conta</h3><div class="f2">${f("a5","Saldo em conta hoje (R$)",c.saldoConta)}<div><label>Informado em</label><input value="${dBR(c.saldoContaEm)||"—"}" disabled></div>${f("a4","Colchão mínimo na conta (R$)",c.colchao)}</div>
   <h3>Plano</h3><div class="f3">${f("p1","Guardar (% do que entra)",c.pctG)}${f("p2","No máximo (% da sobra)",c.pctMax)}${f("p3","Do guardado, % p/ dívidas",c.pctDiv)}</div>${f("p5","Guardar por mês (R$, vazio = sugestão)",c.guardarFixo||"")}${f("p4","Pagar por mês nas dívidas (R$, vazio = automático)",c.pagDiv||"")}
   <h3>Investimentos</h3><div class="f2">${f("a6","Renda passiva desejada (R$/mês)",c.rendaDesejada)}${f("a7","Rendimento acima da inflação (% a.m.)",c.taxaReal)}${f("a8","Retirada segura (% a.m.)",c.retirada)}${f("a9","Custo de vida/mês (vazio = automático)",c.custoVida||"")}</div>
   <h3>Categorias: limite e tipo</h3><div class="scroll"><table><thead><tr><th>Categoria</th><th>Tipo</th><th class="r">Limite (vazio = auto)</th></tr></thead><tbody>${CATS.map((k,i)=>`<tr><td>${esc(k)}</td><td><select id="tc${i}" style="min-height:36px;padding:4px 6px"><option ${ess(k)?"selected":""}>Essencial</option><option ${!ess(k)?"selected":""}>Livre</option></select></td><td class="r"><input id="lm${i}" inputmode="decimal" value="${c.lim[k]?br(c.lim[k]):""}" placeholder="auto"></td></tr>`).join("")}</tbody></table></div>
   <div class="btns"><button class="btn">Salvar ajustes</button></div><p id="aMsg" class="note"></p></form></section>
   <section class="p w"><h2>Exportar e backup</h2><p class="note">Baixe tudo em planilha (abre no Excel) ou copie o backup para guardar.</p><div class="btns"><button class="btn s" data-act="csv">Baixar planilha (.csv)</button><button class="btn s" data-act="bk">Copiar backup</button></div>
   <label for="bkIn">Restaurar backup (cole aqui)</label><textarea id="bkIn" rows="3"></textarea><div class="btns"><button class="btn s" data-act="rest">Restaurar</button></div><p id="bkMsg" class="note"></p>
   <h3>Onde seus dados ficam</h3><p class="note" id="ondeDados"></p></section></div>`;
};

