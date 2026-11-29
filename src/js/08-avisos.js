/* ---------- avisos ---------- */
function alertas(){
  const pl=plano(mes),t=pl.t,out=[],cur=mesAtual(),c=cfg();
  if(!c.sal)out.push(["a","Coloque seu salário","Vá em Ajustes e informe seu salário bruto. O app calcula INSS, IR, vales e 13º sozinho."]);
  if(pl.base<0)out.push(["r","Este mês não cabe tudo",`Depois das faturas, dos fixos e da ajuda em casa faltam ${R(-pl.base)}. Veja se dá para adiar uma compra no cartão ou combinar um valor menor em casa só neste mês.`]);
  else if(pl.disp<0)out.push(["r","Passou do livre do mês",`Pix, débito e cartão já passaram ${R(-pl.disp)} do que estava livre.`]);
  else if(mes===cur&&pl.dias&&t.varPix>0&&!antesDoInicio()){const ciclo_=Math.round((new Date(diaSalDe(addM(mes,1))+"T12:00")-new Date(diaSalDe(mes)+"T12:00"))/864e5),pas=Math.max(1,ciclo_-pl.dias+1);const ritmo=t.varPix/pas*ciclo_;if(ritmo+t.cardLivre>pl.livreTot*1.05)out.push(["a","No ritmo atual o livre estoura",`Mantendo o ritmo, os gastos no Pix/débito fecham o mês em ${R(ritmo)}; com o cartão, passa dos ${R(pl.livreTot)} livres.`])}
  if(t.novasCartao>0)out.push(["",`${R(t.novasCartao)} no cartão vão para a próxima fatura`,`Compras feitas em ${nomeM(mes)} depois do fechamento entram em ${nomeM(addM(mes,1))}.`]);
  for(const k of["itau","nubank","outro"]){const v=t.card[k].ant+t.card[k].nov;const d=mes+"-"+pad(Math.min(+c.venc[k]||10,dim(mes)));if(v>0&&mes===cur&&d>=hoje()){const dias=Math.round((new Date(d)-new Date(hoje()))/864e5);if(dias<=7)out.push(["a",`Fatura ${CNOME[k].replace("Cartão ","")} vence em ${dias?dias+" dia(s)":"hoje"}`,`${R(v)} no dia ${dBR(d)}.`])}}
  for(const[cat,l]of Object.entries(pl.lim)){if(cat==="Gasolina"&&GAS().valor)continue;const g=t.porCat[cat]||0;if(l.v>0&&g>l.v+.005)out.push(["r",`${cat}: passou do limite`,`${R(g)} de ${R(l.v)}.`]);else if(l.v>0&&g<l.v-.005&&g>=l.v*.8)out.push(["a",`${cat}: ${Math.round(g/l.v*100)}% do limite`,`Restam ${R(l.v-g)}.`])}
  {const ex=t.gas?t.gas.q.reduce((s,q)=>s+q.extra,0):0;if(ex>.004)out.push(["a",`Abasteceu ${R(ex)} a mais que o previsto`,`${t.gas.q.filter(q=>q.extra).map(q=>`${q.q}ª quinzena: ${R(q.v)} (${q.ls.length} abastecimento${q.ls.length>1?"s":""})`).join("; ")}. Previsto: ${R(GAS().valor)} por quinzena.`])}
  const ag=t.oc.filter(o=>o.st==="Agendado");if(ag.length)out.push(["",`${ag.length} Pix agendado(s) ainda vão sair`,`Total ${R(ag.reduce((s,o)=>s+o.valor,0))}.`]);
  const acab=t.oc.filter(o=>o.n>1&&o.k===o.n);if(acab.length)out.push(["g","Parcela terminando",`${acab.map(o=>esc(o.l.desc)).join(", ")} acaba(m) agora. Libera ${R(acab.reduce((s,o)=>s+o.valor,0))} a partir de ${nomeM(addM(mes,1))}.`]);
  for(let k=1;k<=3;k++){const ym=addM(mes,k),tt=tot(ym);if(tt.saldo<0){out.push(["r",`${nomeM(ym)} fecha no vermelho`,`Já tem ${R(tt.gasto)} comprometidos para ${R(tt.ent)} de entrada. Segure dinheiro.`]);break}}
  if(c.saldoContaEm){const d=Math.round((new Date(hoje())-new Date(c.saldoContaEm))/864e5);if(d>3)out.push(["a","Atualize o saldo em conta",`O último é de ${dBR(c.saldoContaEm)} (${d} dias atrás).`])}
  if(hoje()>MKT.proxCopom)out.push(["a","As taxas podem ter mudado",`O Copom se reuniu em ${dBR(MKT.proxCopom)}. Peça ao Claude: "atualize as taxas do Meu Dinheiro".`]);
  return out;
}
const alertHTML=a=>a.map(([k,t,x])=>`<div class="alert ${k}"><b>${esc(t)}</b>${x}</div>`).join("");
function inicioDados(){let m="9999-99";for(const k in S.f)if(k.slice(2)<m)m=k.slice(2);for(const l of Object.values(S.l))if(l&&l.data){const x=l.fixo?mesConta(l):ymOf(l.data);if(x<m)m=x}return m}
const delta=(a,b,bomSubir)=>{if(addM(mes,-1)<inicioDados())return'<span class="d note">primeiro mês</span>';const d=a-b;if(Math.abs(d)<.005)return'<span class="d note">= mês anterior</span>';const bom=bomSubir?d>0:d<0;return`<span class="d ${bom?"pos":"neg"}">${d>0?"▲":"▼"} ${R(Math.abs(d))}</span>`};

