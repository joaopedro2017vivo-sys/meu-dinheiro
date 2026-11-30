/* ---------- faturas: datas, e o dinheiro que vai para a mãe pagar ---------- */
/* compras de [fechamento do mês anterior] até a véspera do fechamento deste mês */
function janelaFatura(ym,k){const f=+cfg().fech[k]||1,ant=addM(ym,-1);const ini=ant+"-"+pad(Math.min(f,dim(ant)));const fd=new Date(ym+"-"+pad(Math.min(f,dim(ym)))+"T12:00");fd.setDate(fd.getDate()-1);return[ini,fd.getFullYear()+"-"+pad(fd.getMonth()+1)+"-"+pad(fd.getDate())]}
const fechaEm=(ym,k)=>ym+"-"+pad(Math.min(+cfg().fech[k]||1,dim(ym)));
const venceEm=(ym,k)=>ym+"-"+pad(Math.min(+cfg().venc[k]||10,dim(ym)));
/* dinheiro que vai para a mãe pagar: ajuda em casa + faturas dos cartões */
const MAE=()=>{const m=cfg().mae||{};const nome=m.nome||"Mãe";return{ativo:!!m.ativo,nome,quem:/^m[ãa]e$/i.test(nome)?"sua mãe":nome,pago:m.pago||{}}};
function maeItens(ym){const t=tot(ym),c=cfg();const it=[];
  if(t.casa)it.push({id:"casa",n:"Ajuda em casa",v:t.casa,d:ym+"-"+pad(Math.min(+c.casaDia||+c.diaSal||5,dim(ym)))});
  for(const k of["itau","nubank","outro"]){const v=fatV(t,k);if(v>0)it.push({id:k,n:"Fatura "+CNOME[k].replace("Cartão ",""),v,d:venceEm(ym,k),ant:t.card[k].ant,nov:t.card[k].nov,prev:t.card[k].prev||0,depois:t.card[k].depois||0,real:+FAT(ym)[k+"Total"]||0})}
  const pg=MAE().pago[ym]||{};for(const i of it){const p=pg[i.id];i.pago=p===true?i.v:Math.min(i.v,+p||0);i.falta=r2(i.v-i.pago);i.ok=i.falta<=0.005}return it}
