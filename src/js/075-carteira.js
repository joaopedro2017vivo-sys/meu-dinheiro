/* ---------- ponte com o app Minha Carteira (investimentos) ----------
   Os dois apps ficam separados. A troca é por um código que você copia e cola:
   MC1:... vem da Minha Carteira (valores dos investimentos)
   MD1:... vai para a Minha Carteira (dívidas em aberto e custo de vida) */
const MC_URL="https://claude.ai/artifact/F4EFwNDGm646KCMM2UdR6w";
const mcCod=(p,o)=>p+btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const mcDec=t=>JSON.parse(decodeURIComponent(escape(atob(String(t||"").trim().replace(/^[A-Z]+\d+:/,"")))));
function paraCarteira(){return{origem:"meu-dinheiro",versao:1,data:hoje(),custoVida:custoVida(),dividas:divAbertas().map(d=>({id:d.id,nome:d.banco+(d.tipo?" ("+d.tipo+")":""),saldo:+d.saldo||0,jurosMes:+d.juros||0}))}}
/* devolve o que gravar e o que apagar; investimentos trazidos da Minha Carteira usam id i_mc_... */
function daCarteira(txt){
  let o;try{o=mcDec(txt)}catch(e){throw new Error("Código inválido. Copie de novo na Minha Carteira.")}
  if(!o||o.origem!=="minha-carteira"||!Array.isArray(o.investimentos))throw new Error("Esse código não veio da Minha Carteira.");
  const novos={};
  for(const x of o.investimentos){if(!(+x.valor>0))continue;const id="i_mc_"+String(x.id).toLowerCase().replace(/[^a-z0-9]+/g,"-");
    novos[id]={id,nome:x.nome,app:x.app||"",tipo:x.tipo==="reserva"?"reserva":"longo",valor:Math.round(+x.valor*100)/100,pct:x.pct||"",atualizado:o.data||hoje(),fonte:"minha-carteira"}}
  const remover=Object.keys(S.i).filter(k=>k.startsWith("i_mc_")&&!novos[k]);
  return{novos,remover,data:o.data||hoje()};
}
