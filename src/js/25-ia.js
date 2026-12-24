/* ---------- aba IA: tira dúvidas sobre o seu dinheiro (só responde, não muda nada) ---------- */
let IA=null,IAST="carregando",iaHist=[],iaOcupado=false,iaCtrl=null;
if(!DEMO)(async()=>{try{if(!(window.claude&&window.claude.use)){IAST="indisponivel";return}IA=await window.claude.use("sample");IAST=IA?"ok":"indisponivel"}catch(e){IAST="indisponivel"}if(rota()==="ia")render()})();
else IAST="demo";

/* tudo que a IA precisa saber, montado na hora a partir dos números do app */
function iaContexto(){
  const c=cfg(),cur=mesAtual(),M=MAE(),G=GAS(),L=[];
  const rs=v=>R(v||0);
  L.push(`Hoje: ${dBR(hoje())}. Mês do salário atual: ${nomeM(cur)} (de ${dBR(diaSalDe(cur))} a ${dBR(somaDias(diaSalDe(addM(cur,1)),-1))}). O mês vai de um salário ao outro; o salário do dia ${c.diaSal} paga as faturas do que foi gasto no cartão antes.`);
  L.push(`Salário bruto ${rs(salDe(cur))}${Object.entries(c.salHist||{}).filter(([k])=>k>cur).map(([k,x])=>`, passa a ${rs(x)} em ${nomeM(k)}`).join("")}; vale-transporte ${rs(c.vt)}/dia útil (retroativo, período de ${c.valeDia||24} a ${(c.valeDia||24)-1}); vale-alimentação ${rs(c.va)}/dia útil; admissão ${c.admissao?dBR(c.admissao):"não informada"}.`);
  if(M.ativo)L.push(`Quem paga os cartões e recebe a ajuda em casa: ${M.quem}. Ele passa tudo para ela no dia do salário.`);
  L.push(`Gasolina: ${rs(G.valor)} por abastecimento, 2 por mês (${rs(G.valor*2)}), paga com ${G.forma}. ${gasNoCartao()?"No cartão, abastecimentos entre um fechamento e outro vão na fatura; o que falta abastecer fica como 'gasolina prevista' até a fatura fechar.":""}`);
  L.push(`Fechamento das faturas: Itaú dia ${c.fech.itau}, Nubank dia ${c.fech.nubank}. Vencimento: Itaú dia ${c.venc.itau}, Nubank dia ${c.venc.nubank}.`);
  for(const ym of[cur,addM(cur,1),addM(cur,2)]){
    const pl=plano(ym),t=pl.t,h=t.h,it=M.ativo?maeItens(ym):[];
    L.push(`\n## ${nomeM(ym)}${ym===cur?" (mês atual)":""}`);
    L.push(`Entra: ${rs(t.ent)} (salário líquido ${rs(h.liq)}, INSS ${rs(h.ins)}, IR ${rs(h.ir)}, transporte ${rs(h.vt)}, alimentação ${rs(h.va)}${t.ent13Antes?`, 13º 1ª parcela ${rs(t.ent13Antes)}`:""}${t.ent13Dez?`, 13º 2ª parcela guardada de dezembro ${rs(t.ent13Dez)}`:""}${t.t13ParaJan?`; a 2ª parcela do 13º de ${rs(t.t13ParaJan)} cai em 20/12 e fica para janeiro`:""}).`);
    for(const k of["itau","nubank","outro"]){const ct=t.card[k],v=fatV(t,k);if(v>0.004)L.push(`Fatura ${CNOME[k]}: ${rs(v)} = compras lançadas ${rs(ct.nov)} + saldo/parcelas ${rs(ct.ant)}${ct.prev?` + gasolina prevista ${rs(ct.prev)}`:""}${+FAT(ym)[k+"Total"]?` (total real do banco informado: ${rs(+FAT(ym)[k+"Total"])}${ct.depois?`, mais ${rs(ct.depois)} lançados depois`:""})`:""}.`)}
    L.push(`Ajuda em casa: ${rs(t.casa)}. Fixos fora do cartão: ${rs(t.fixos)}. Pix/débito do mês: ${rs(t.varPix)}.`);
    if(it.length)L.push(`Passar para ${M.quem}: total ${rs(it.reduce((s,i)=>s+i.v,0))}; falta ${rs(it.reduce((s,i)=>s+i.falta,0))} (${it.map(i=>`${i.n} ${rs(i.v)}${i.ok?" já passado":i.pago?`, já passou ${rs(i.pago)}`:""}`).join("; ")}).`);
    L.push(`Separar: ${rs(pl.guardar)} = dívidas ${rs(pl.div)} + reserva ${rs(pl.inv)}${pl.ov?" (valor escolhido por ele)":""}${pl.comeuInv+pl.comeuDiv>0.004?`; planejado era ${rs(pl.guardarPlan)}, mas ${rs(pl.comeuInv+pl.comeuDiv)} foram comidos por gastos além do à toa`:""}.`);
    L.push(`À toa (livre para gastar): ${rs(pl.disp)} no mês${ym===cur?`, ${rs(pl.porDia)} por dia`:""}; já usou ${rs(pl.usado)}${t.faltouAnt?`; já desconta ${rs(t.faltouAnt)} que faltaram no mês anterior`:""}${pl.disp<0?"; está negativo: passou do à toa":""}.`);
  }
  try{const fx=fluxo(),fim=somaDias(diaSalDe(addM(cur,1)),-1);let s=+c.saldoConta||0;L.push(`\n## Conta corrente até ${dBR(fim)} (saldo informado ${rs(s)} em ${c.saldoContaEm?dBR(c.saldoContaEm):"?"})`);for(const e of fx.ev.filter(e=>e.d<=fim)){s+=e.v;L.push(`${dBR(e.d)}: ${e.t} ${e.v<0?"-":"+"}${rs(Math.abs(e.v))} -> fica ${rs(s)}`)}}catch(e){}
  try{const cr=cronograma();L.push(`\n## Dívidas atrasadas (pagas na ordem da fila, juros mais caros primeiro)`);for(const x of cr.ds)L.push(`${x.d.banco}: ${rs(x.d.saldo)}${+x.d.juros?`, juros ${x.d.juros}% ao mês`:""}${x.fim?`, quitada em ${nomeM(x.fim)}`:""}`);L.push(cr.fim?`Livre de todas as dívidas em: ${nomeM(cr.fim)}.`:"")}catch(e){}
  try{const cm=cronoMetas();if(cm.ms.length){L.push(`\n## Metas de compra (saem só do à toa, ${c.pctMeta}% dele)`);for(const x of cm.ms)L.push(`${x.m.nome}: preço ${rs(x.m.valor)}, guardado ${rs(x.m.guardado)}${x.fim?`, à vista em ${nomeM(x.fim)}`:""}`)}}catch(e){}
  try{const fd=faltaDinheiro();if(fd)L.push(`\nATENÇÃO: faltam ${rs(fd.falta)} para fechar ${nomeM(fd.ym)}. ${fd.op.join(" ")}`)}catch(e){}
  try{const cs=conselho();L.push(`\nConselho do app hoje: ${cs[1]}`)}catch(e){}
  L.push(`\n## Regras do app\n- Separar = o menor entre ${c.pctG}% do que entra e ${c.pctMax}% da sobra depois das contas; enquanto houver dívida, ${c.pctDiv}% vai para a próxima dívida da fila e o resto para a reserva (Caixinha Turbo do Nubank, 115% do CDI).\n- O separar não muda com os gastos; aperto sai do à toa. Gastou além do à toa: sai primeiro da reserva, depois das dívidas; o que passar disso sai do à toa do mês seguinte.\n- 13º: 1ª parcela entra no mês de dezembro; 2ª parcela (20/12) fica para janeiro.\n- Compra no cartão cai na fatura do mês em que fecha: comprou no dia do fechamento ou depois, vai para a fatura seguinte.\n- No fim do mês, a sobra do à toa pode ir para a reserva (botão Fechar o mês).`);
  return L.join("\n");
}
const IA_REGRAS=`Você é o assistente de dúvidas do app "Meu Dinheiro" do João Pedro (trabalha CLT, mora em Formosa-GO). Responda em português do Brasil, simples e direto, como para um leigo, com os números reais abaixo. Use no máximo uns 8 parágrafos curtos ou uma lista curta; mostre a conta quando ajudar.
Regras:
- Você SÓ tira dúvidas. Você não consegue mudar nada no app (não lança gasto, não muda valor, não marca pagamento). Se ele pedir uma alteração, diga que aqui é só para dúvidas e que alterações ele pede no chat do Claude, ou faz ele mesmo nas telas do app (diga qual tela: Lançar, Cartões, Ajustes, Plano...).
- Use só os números abaixo; se a informação não estiver aí, diga que não sabe e sugira onde conferir. Não invente valores.
- Para decisões de investimento ou dívida, explique as opções e o que o app sugere; lembre que não é consultoria financeira quando for uma decisão grande.
- Datas no formato dd/mm. Valores em R$ com vírgula.`;

V.ia=()=>{
  if(IAST==="demo")return`<section class="p"><h2>IA para tirar dúvidas</h2><p class="note">Na demonstração a IA fica desligada. No app dentro do Claude, aqui você pergunta qualquer coisa sobre o seu dinheiro ("quanto posso gastar hoje?", "quanto passo para minha mãe?") e ela responde com os seus números.</p></section>`;
  if(IAST==="indisponivel")return`<section class="p"><h2>IA para tirar dúvidas</h2><p class="note">A IA não está disponível aqui. Abra o app dentro do Claude (claude.ai ou o app do Claude) para usar.</p></section>`;
  const sug=["Quanto posso gastar hoje?","Quanto tenho que passar para minha mãe e quando?","Quanto fica na minha conta até o dia 20?","Quando fico livre das dívidas?","Por que dezembro está apertado?","Vale a pena quitar o cheque especial com o 13º?"];
  return`<section class="p ia"><div class="row"><h2 style="margin:0">Tire suas dúvidas</h2>${iaHist.length?'<button class="lk" data-act="iaLimpar">Nova conversa</button>':""}</div>
  <p class="note" style="margin:4px 0 12px">Responde com os seus números de agora. <b>Aqui é só para dúvidas:</b> para mudar alguma coisa no app, peça no chat do Claude ou use as telas do app.</p>
  <div id="iaMsgs">${iaHist.length?iaHist.map(iaBalao).join(""):`<div class="chips2">${sug.map(s=>`<button class="chipb" data-act="iaSug" data-q="${esc(s)}">${esc(s)}</button>`).join("")}</div>`}</div>
  <form id="fIA" class="iaForm"><textarea id="iaQ" rows="2" placeholder="Escreva sua dúvida…" ${iaOcupado?"disabled":""}></textarea><button class="btn" ${iaOcupado?"disabled":""}>${iaOcupado?"Pensando…":"Perguntar"}</button></form>
  ${IAST==="carregando"?'<p class="note">Conectando à IA…</p>':""}</section>`;
};
function iaFmt(t){return esc(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/^#{1,4} (.*)$/gm,"<b>$1</b>")}
function iaBalao(m,i){return`<div class="msg ${m.role==="user"?"eu":"ia"}" ${m.role!=="user"&&i===iaHist.length-1?'id="iaUlt"':""}>${m.role==="user"?esc(m.content):iaFmt(m.content||"…")}</div>`}
async function iaPerguntar(q){
  q=(q||"").trim();if(!q||iaOcupado||!IA)return;
  iaHist.push({role:"user",content:q},{role:"assistant",content:"Pensando…"});iaOcupado=true;render();iaRolar();
  const msgs=iaHist.slice(0,-1).map((m,i)=>i===0?{role:"user",content:`${IA_REGRAS}\n\n# Números do app agora\n${iaContexto()}\n\n# Pergunta\n${m.content}`}:m.role==="user"&&i===iaHist.length-2?{role:"user",content:`${m.content}\n\n(Números atualizados agora)\n${iaContexto()}`}:m);
  iaCtrl=new AbortController();
  try{const r=await IA(msgs,{cache:false,signal:iaCtrl.signal,modelTier:"default",onText:({text})=>{iaHist[iaHist.length-1].content=text;const el=$("#iaUlt");if(el){el.innerHTML=iaFmt(text);iaRolar()}}});iaHist[iaHist.length-1].content=r.text||"(sem resposta)"}
  catch(e){iaHist[iaHist.length-1].content=e&&e.code==="not_granted"?"Você não deu permissão para o app usar a IA. Tente de novo e aceite o pedido.":e&&e.code==="rate_limited"?"Muitas perguntas seguidas. Espere um pouco e tente de novo.":(e&&e.text)||"Não consegui responder agora. Tente de novo."}
  iaOcupado=false;iaCtrl=null;render();iaRolar();
}
function iaRolar(){const el=$("#iaUlt");if(el)el.scrollIntoView({block:"end",behavior:"smooth"})}

document.addEventListener("keydown",e=>{if(e.target&&e.target.id==="iaQ"&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();iaPerguntar(e.target.value)}});
