/* ---------- eventos ---------- */
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-go],[data-act],[data-tipo]");if(!b)return;
  if(b.dataset.go){location.hash=b.dataset.go;return}
  if(b.dataset.tipo){tipoL=b.dataset.tipo;render();return}
  const a=b.dataset.act,id=b.dataset.id;
  if(a==="sepEd"){if(!salLiberado(mes))return;const pl=plano(mes),tem=totDiv()>0;$("#sepBox").innerHTML=`<form id="fSep" style="margin-top:8px;color:#fff"><div class="row" style="gap:8px;flex-wrap:wrap">${tem?`<div><label for="sd" style="color:#dfe8ff">Para as dívidas (R$)</label><input id="sd" inputmode="decimal" value="${br(r2(pl.div))}" style="max-width:150px"></div>`:""}<div><label for="si" style="color:#dfe8ff">Para investir / reserva (R$)</label><input id="si" inputmode="decimal" value="${br(r2(pl.inv))}" style="max-width:150px"></div></div><p class="note" style="color:#dfe8ff">Sobrou do à toa? Aumente aqui: o que você separar a mais sai do livre para gastar.</p><div class="btns"><button class="btn">Salvar</button>${pl.ov?'<button type="button" class="btn s" data-act="sepSug">Voltar à sugestão do app</button>':""}</div></form>`;return}
  if(a==="sepSug"){const c=cfg(),gm={...(c.guardarMes||{})};delete gm[mes];await salvar("cfg",{...c,guardarMes:gm});toast("Voltou para a sugestão do app.");return}
  if(a==="fecharRes"||a==="fecharSem"){const ym=b.dataset.ym,val=+b.dataset.v||0;
    if(a==="fecharRes"&&val>0){const fim=somaDias(diaSalDe(addM(ym,1)),-1),dt=hoje()<fim?hoje():fim;const lid="l_"+uid();
      await salvar(lid,{id:lid,tipo:"gasto",desc:"Sobra de "+nomeM(ym).toLowerCase()+" para a reserva",valor:val,data:dt,cat:"Investimento",forma:"Pix",parc:1,fixo:false});
      const r=Object.values(S.i).find(x=>x&&x.tipo==="reserva");if(r)await salvar(r.id,{...r,valor:r2((+r.valor||0)+val),atualizado:hoje()});else{const iid="i_"+uid();await salvar(iid,{id:iid,nome:"Caixinha Turbo",app:"Nubank",tipo:"reserva",valor:val,pct:115,atualizado:hoje()})}}
    await salvar("cfg",{...cfg(),fechados:{...(cfg().fechados||{}),[ym]:{em:hoje(),reserva:a==="fecharRes"?val:0}}});toast(a==="fecharRes"?`${R(val)} para a reserva. ${nomeM(ym)} fechado ✔`:`${nomeM(ym)} fechado ✔`);return}
  if(a==="expArq"){expBaixar(b.dataset.r,b.dataset.f);return}
  if(a==="iaSug"){iaPerguntar(b.dataset.q);return}
  if(a==="iaLimpar"){if(iaCtrl)iaCtrl.abort();iaHist=[];iaOcupado=false;render();return}
  if(a==="salRec"){const ym=b.dataset.ym,esp=salEsperado(ym);$("#salBox").innerHTML=`<form id="fSal" data-ym="${ym}" class="f3" style="margin-top:10px"><div><label for="slv">Quanto caiu na conta (R$)</label><input id="slv" inputmode="decimal" required value="${br(esp)}"><div class="note">Previsto: ${R(esp)} (salário líquido + vales que caem junto)</div></div><div><label for="sld">Dia</label><input id="sld" type="date" value="${hoje()}"></div><div style="align-self:end"><button class="btn">Confirmar</button></div></form>`;$("#slv").select();return}
  if(a==="salRecDes"){const c=cfg(),ym=mesAtual(),r=(c.recebido||{})[ym];if(!r)return;const rc={...(c.recebido||{})};delete rc[ym];const ma={...(c.mesAj||{})},aj={...(ma[ym]||{})};delete aj.ajusteSal;ma[ym]=aj;await salvar("cfg",{...c,recebido:rc,mesAj:ma,saldoConta:r2(Math.max(0,(+c.saldoConta||0)-(+r.valor||0)))});mes=mesAtual();toast("Desfeito.");return}
  if(a==="divPagar"){const d=S.d[id],val=+b.dataset.v||0;if(!d||!val)return;const resta=r2(Math.max(0,(+d.saldo||0)-val));
    await salvar(id,resta>0?{...d,saldo:resta}:{...d,pago:true,pagoEm:hoje(),pagoValor:val});const lid="l_"+uid();await salvar(lid,{id:lid,tipo:"gasto",desc:"Pagamento "+d.banco,valor:val,data:hoje(),cat:"Dívidas",forma:"Pix",parc:1,fixo:false});
    const c=cfg(),ym=mesAtual(),fe={...(c.feito||{})},f={...(fe[ym]||{})};f.div={...(f.div||{}),[id]:val};fe[ym]=f;await salvar("cfg",{...cfg(),feito:fe,...(recebidoEm(ym)?{saldoConta:r2(Math.max(0,(+cfg().saldoConta||0)-val)),saldoContaEm:hoje()}:{})});toast(resta>0?`Pago ${R(val)} da ${d.banco}. Faltam ${R(resta)}.`:`${d.banco} quitada! ✔`);return}
  if(a==="resMandar"){const val=+b.dataset.v||0;if(!val)return;const lid="l_"+uid();await salvar(lid,{id:lid,tipo:"gasto",desc:"Reserva do mês (Caixinha Turbo)",valor:val,data:hoje(),cat:"Investimento",forma:"Pix",parc:1,fixo:false});
    const r=Object.values(S.i).find(x=>x&&x.tipo==="reserva");if(r)await salvar(r.id,{...r,valor:r2((+r.valor||0)+val),atualizado:hoje()});else{const iid="i_"+uid();await salvar(iid,{id:iid,nome:"Caixinha Turbo",app:"Nubank",tipo:"reserva",valor:val,pct:115,atualizado:hoje()})}
    const c=cfg(),ym=mesAtual(),fe={...(c.feito||{})};fe[ym]={...(fe[ym]||{}),res:true};await salvar("cfg",{...cfg(),feito:fe,...(recebidoEm(ym)?{saldoConta:r2(Math.max(0,(+cfg().saldoConta||0)-val)),saldoContaEm:hoje()}:{})});toast(`${R(val)} na reserva ✔`);return}
  if(a==="gasMais"){const sec=b.closest("section"),box=sec&&sec.querySelector("#gasBox");if(!box)return;box.innerHTML=`<form id="fGo" class="f3" style="margin-bottom:10px"><div><label for="gov">Quanto abasteceu agora (R$)</label><input id="gov" inputmode="decimal" required value="${br(+b.dataset.v||0)}"></div><div><label for="god">Data</label><input id="god" type="date" value="${hoje()}"></div><div style="align-self:end"><button class="btn">Lançar</button></div></form><p class="note" style="margin:-4px 0 10px">Pode ser mais ou menos que isso: o valor real entra no ${esc(GAS().forma)} no lugar do previsto.</p>`;const i=box.querySelector("#gov");i.focus();i.select();return}
  if(a==="gasNovo"){const box=b.closest("section").querySelector("#gasBox");box.innerHTML=`<form id="fGo" class="f3" style="margin-bottom:10px"><div><label for="gov">Quanto foi (R$)</label><input id="gov" inputmode="decimal" required autofocus></div><div><label for="god">Data</label><input id="god" type="date" value="${hoje()}"></div><div style="align-self:end"><button class="btn">Lançar</button></div></form>`;box.querySelector("#gov").focus();return}
  if(a==="gasDes"){const old=await apagar(id);toast(`Abastecimento de ${R(old?old.valor:0)} desfeito.`,old?()=>salvar(id,old):null);return}
  if(a==="gasVal"){const l=S.l[id];const box=b.closest("section").querySelector("#gasEd");box.innerHTML=`<form id="fGv" data-id="${esc(id)}" class="row" style="gap:8px;margin-top:6px"><label for="gvv">Valor de ${dBR(l.data).slice(0,5)}</label><input id="gvv" inputmode="decimal" value="${br(l.valor)}" style="max-width:140px"><button class="btn">Salvar</button></form>`;box.querySelector("#gvv").select();return}
  if(a==="gasRapido"){if(Date.now()-(window._gasT||0)<4000)return;window._gasT=Date.now();const G=GAS();const id="l_"+uid();const o={id,tipo:"gasto",desc:"Abastecimento",valor:G.valor||200,data:hoje(),cat:"Gasolina",forma:G.forma,parc:1,fixo:false};await salvar(id,o);const g=gasMes(gasNoCartao()?mesConta(o):ymOf(hoje()));toast(`Abastecimento de ${R(o.valor)} lançado.${g.lancado>g.previsto?" Já passou "+R(g.lancado-g.previsto)+" do previsto no mês.":""}`,()=>apagar(id));return}
  if(a==="gasSim"||a==="gasNao"||a==="gasOutro"){const ym=b.dataset.ym,q=+b.dataset.q,[ini,fim]=qRange(ym,q),G=GAS();
    if(a==="gasOutro"){const box=b.closest("section").querySelector("#gasBox");box.innerHTML=`<form id="fGo" data-ym="${ym}" data-q="${q}" class="f3" style="margin-top:10px"><div><label for="gov">Quanto foi (R$)</label><input id="gov" inputmode="decimal" required></div><div><label for="god">Data</label><input id="god" type="date" value="${fim<hoje()?fim:hoje()}" min="${ini}" max="${fim}"></div><div style="align-self:end"><button class="btn">Lançar</button></div></form>`;$("#gov").focus();return}
    if(a==="gasNao"){const c=cfg();const gas={...(c.gas||{}),skip:{...((c.gas||{}).skip||{}),[qKey(ym,q)]:true}};await salvar("cfg",{...c,gas});toast("Certo: sem abastecimento nessa quinzena.");return}
    const id="l_"+uid();await salvar(id,{id,tipo:"gasto",desc:"Abastecimento",valor:G.valor,data:fim<hoje()?fim:hoje(),cat:"Gasolina",forma:G.forma,parc:1,fixo:false});toast(`Lançado: ${R(G.valor)} na ${qNome(ym,q)}.`,()=>apagar(id));return}
  if(a==="instalar"){try{const r=await DESK.install.request();if(r==="installed"){DESKST="installed";toast("Instalando o Meu Dinheiro no computador…");render()}else if(r==="failed")toast("Não deu para instalar agora. Tente pelo menu do app: Instalar como app.")}catch(e){toast("Não deu para instalar agora.")}return}
  if(a==="orcEd"){V.edOrc=b.dataset.k;render();setTimeout(()=>{const i=$("#orcV");if(i){i.focus();i.select()}},0);return}
  if(a==="orcSug"){const c=cfg();V.edOrc=null;if(b.dataset.k==="casa")await salvar("cfg",{...c,casaV:0,casaAuto:true});else await salvar("cfg",{...c,guardarFixo:0});toast("Voltou para a sugestão do app.");return}
  if(a==="orcZero"){V.edOrc=null;await salvar("cfg",{...cfg(),casaV:0,casaAuto:false});toast("Certo: sem ajuda em casa.");return}
  if(a==="verSal"){mes=mesAtual();render();scrollTo(0,0);return}
  if(a==="irHoje"){mes=mesVer();render();scrollTo(0,0);return}
  if(a==="maePg"||a==="maeZero"){const c=cfg(),m={...(c.mae||{})},pago={...(m.pago||{})},pm={...(pago[mes]||{})};
    /* com o salário marcado como recebido, o que você passa sai do saldo da conta */
    let sc=+c.saldoConta||0;const item=MAE().ativo?maeItens(mes).find(i=>i.id===id):null;if(recebidoEm(mes)&&item){sc=a==="maePg"?Math.max(0,sc-item.falta):sc+item.pago}
    pm[id]=a==="maePg";pago[mes]=pm;V.maeEd=null;await salvar("cfg",{...c,mae:{...m,pago},saldoConta:r2(sc),saldoContaEm:hoje()});toast(a==="maePg"?"Marcado como passado.":"Desfeito.");return}
  if(a==="maeParte"){V.maeEd=V.maeEd===id?null:id;render();setTimeout(()=>{const i=$("#mpv");if(i){i.focus();i.select()}},0);return}
  if(a==="fatTot"){const ym=b.dataset.ym,k=b.dataset.k,t=tot(ym),box=b.closest("section").querySelector("#fatBox")||$("#fatBox");if(!box)return;
    box.innerHTML=`<form id="fFT" data-ym="${ym}" data-k="${k}" class="alert" style="margin-top:10px"><b>Fatura total — ${CNOME[k].replace("Cartão ","")} de ${nomeM(ym)}</b><span class="note">Digite o valor que o banco mostra quando a fatura fecha. O app ajusta o "já devia" para bater (compras lançadas: ${R(t.card[k].nov)}).</span><div class="row" style="gap:8px;margin-top:8px;align-items:center"><input id="ftv" inputmode="decimal" placeholder="valor total (R$)" value="${br(r2(fatV(t,k)))}" style="max-width:200px"><button class="btn">Salvar</button>${FAT(ym)[k+"Total"]?'<button type="button" class="btn s" data-act="fatTotDel" data-ym="'+ym+'" data-k="'+k+'">Voltar ao calculado</button>':""}</div></form>`;const i=$("#ftv");i.focus();i.select();return}
  if(a==="fatTotDel"){const ym=b.dataset.ym,k=b.dataset.k,id="f_"+ym,o={...(S.f[id]||{})};delete o[k+"Total"];await salvar(id,o);toast("Fatura voltou ao valor calculado.");return}
  if(a==="ed"){editId=id;if(location.hash!=="#lancar")location.hash="lancar";render();return}
  if(a==="cancel"){editId=null;location.hash="extrato";return}
  if(a==="delL"){const old=await apagar(id);editId=null;location.hash="extrato";toast("Lançamento excluído",()=>salvar(id,old));return}
  if(a==="delD"){const old=await apagar(id);toast("Dívida removida",()=>salvar(id,old));return}
  if(a==="delI"){const old=await apagar(id);toast("Investimento removido",()=>salvar(id,old));return}
  if(a==="st"){const l=S.l[id];const o=ocorr(mes).find(x=>x.l.id===id);const pagos={...(l.pagos||{})};pagos[mes]=o.st!=="Pago";salvar(id,{...l,pagos});return}
  if(a==="despag"){salvar(id,{...S.d[id],pago:false});return}
  if(a==="sobe"){const ds=divAbertas();const i=ds.findIndex(d=>d.id===id);if(i>0){const x=ds[i],y=ds[i-1];const ox=x.ordem||i+1,oy=y.ordem||i;await salvar(x.id,{...x,ordem:oy});await salvar(y.id,{...y,ordem:ox===oy?ox+1:ox})}return}
  if(a==="pagD"){const d=S.d[id];$("#pagBox").innerHTML=`<form id="fPg" data-id="${esc(id)}" class="alert"><b>Pagamento — ${esc(d.banco)}</b><label for="pgv">Quanto pagou (R$)</label><input id="pgv" inputmode="decimal" required value="${esc(br(d.saldo))}"><div class="btns"><button class="btn">Registrar</button></div><span class="note">Se pagou tudo, a dívida sai da fila. Se pagou só uma parte, o valor diminui. O pagamento entra no extrato como gasto em Dívidas.</span></form>`;$("#pgv").focus();return}
  if(a==="apo"){const x=S.i[id];$("#apoBox").innerHTML=`<form id="fAp" data-id="${esc(id)}" class="alert"><b>${esc(x.nome)}</b><div class="f2"><div><label for="apv">Valor (R$)</label><input id="apv" inputmode="decimal" required></div><div><label for="apt">Operação</label><select id="apt"><option value="a">Aportar</option><option value="r">Resgatar</option><option value="s">Corrigir saldo atual</option></select></div></div><div class="btns"><button class="btn">Confirmar</button></div></form>`;$("#apv").focus();return}
  if(a==="csv"){const linhas=[["Data","Mês em que conta","O que foi","Tipo","Categoria","Pagou com","Parcela","Valor"]];for(let k=-24;k<=12;k++){const ym=addM(ymOf(hoje()),k);for(const o of ocorr(ym).reverse())linhas.push([dBR(o.l.data),curtoM(ym),o.l.desc,o.l.tipo==="entrada"?"Entrada":"Gasto",o.l.cat,o.l.tipo==="entrada"?"":o.l.forma,o.n>1?o.k+"/"+o.n:"",br(o.valor.toFixed(2))])}
    const csv="﻿"+linhas.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(";")).join("\r\n");
    const dl=window.claude&&window.claude.use?await window.claude.use("downloads").catch(()=>null):null;if(dl){try{await dl.save({filename:"meu-dinheiro.csv",data:csv});return}catch(err){}}
    try{await navigator.clipboard.writeText(csv);toast("Planilha copiada. Cole no Excel.")}catch(err){toast("Não consegui baixar nem copiar agora.")}return}
  if(a==="mcImp"){$("#mcBox").innerHTML=`<form id="fMc" class="alert"><label for="mcc">Cole o código da Minha Carteira (começa com MC1:)</label><textarea id="mcc" rows="3" required></textarea><div class="btns"><button class="btn">Importar</button></div><span class="note">Na Minha Carteira: Mais → Meu Dinheiro → Copiar código. Os investimentos de lá substituem os importados antes; os que você cadastrou à mão aqui continuam.</span></form>`;$("#mcc").focus();return}
  if(a==="mcExp"){const cod=mcCod("MD1:",paraCarteira());try{await navigator.clipboard.writeText(cod);toast("Código copiado. Cole na Minha Carteira: Mais → Meu Dinheiro → Trazer.")}catch(err){$("#mcBox").innerHTML=`<label for="mcx">Copie o código abaixo</label><textarea id="mcx" rows="3" readonly>${esc(cod)}</textarea>`;$("#mcx").select()}return}
  if(a==="bk"){try{await navigator.clipboard.writeText(JSON.stringify(S));$("#bkMsg").textContent="Backup copiado. Guarde num bloco de notas."}catch(err){$("#bkIn").value=JSON.stringify(S);$("#bkMsg").textContent="Selecione o texto acima e copie."}return}
  if(a==="rest"){try{const o=JSON.parse($("#bkIn").value);if(o.cfg)await salvar("cfg",o.cfg);for(const g of["l","d","i","f"])for(const[k,v]of Object.entries(o[g]||{}))if(/^[ldif]_[\w.\-]+$/.test(k))await salvar(k,v,true);render();$("#bkMsg").textContent="Backup restaurado."}catch(err){$("#bkMsg").textContent="Esse texto não é um backup válido."}return}
});
document.addEventListener("input",e=>{
  if(e.target.id==="ld"){const lm=$("#lMae");if(lm){const M=MAE(),q=e.target.value.toLowerCase(),nm=M.nome.toLowerCase();const hit=M.ativo&&(/\bm[ãa]e\b/.test(q)||(nm.length>2&&q.includes(nm)));lm.style.display=hit?"block":"none";lm.textContent=hit?`Dinheiro para ${M.quem} pagar cartão ou casa não precisa ser lançado: marque "Passei" no quadro da tela inicial. Lance só se for outra coisa.`:""}}
  if(e.target.id==="ld"){const c=autoCat(e.target.value);const sel=$("#lc");if(c&&sel&&[...sel.options].some(o=>o.value===c)){sel.value=c;$("#lca").textContent="(automático)"}}
  if(["lv","lp","ldt"].includes(e.target.id))infoLanc();
  if(e.target.id==="q"){V.q=e.target.value;render()}
});
document.addEventListener("change",async e=>{
  if(e.target.id==="ff"){V.fF=e.target.value;render()}
  if(e.target.id==="lc")$("#lca").textContent="";if(["lf","lc","lfx"].includes(e.target.id))infoLanc();
  if(e.target.dataset.fat){const ym=e.target.dataset.fat,k=e.target.dataset.k;const id="f_"+ym;const o={...(S.f[id]||{}),[k]:num(e.target.value)};delete o[k+"Total"];await salvar(id,o);toast(`Fatura ${CNOME[k].replace("Cartão ","")} de ${curtoM(ym)} atualizada.`)}
});
document.addEventListener("submit",async e=>{
  e.preventDefault();const f=e.target,v=id=>$("#"+id)?.value;
  if(f.id==="fOn"){await salvar("cfg",{...DEF,sal:num(v("o1")),vt:num(v("o2")),va:num(v("o4")),diaSal:+v("o3")||5,saldoConta:num(v("o5")),saldoContaEm:hoje(),seedVer:"v2"});toast("Pronto! Agora lance seus gastos.");return}
  if(f.id==="fL"){const ent=(editId?S.l[editId].tipo:tipoL)==="entrada";const id=editId||"l_"+uid();const old=S.l[id]||{};
    const parc=ent?1:Math.max(1,+v("lp")||1);const fixo=$("#lfx").checked;const total=num(v("lv"));
    const o={...old,id,tipo:ent?"entrada":"gasto",desc:v("ld").trim(),valor:r2(fixo?total:total/parc),data:v("ldt"),cat:v("lc"),forma:ent?"Entrada":v("lf"),parc:fixo?1:parc,fixo};
    if(old.data&&old.data!==o.data||old.forma&&old.forma!==o.forma)delete o.mes;
    if(!o.valor){toast("Coloque um valor maior que zero.");return}
    await salvar(id,o);const novo=!editId;editId=null;mes=mesConta(o);
    if(novo){toast(`Lançado: ${o.desc} — ${R(total)}${parc>1?" em "+parc+"x":""}`,()=>apagar(id));render();$("#ld")?.focus()}else location.hash="extrato";return}
  if(f.id==="fOrc"){const c=cfg(),k=f.dataset.k,val=num(v("orcV"));V.edOrc=null;
    if(k==="casa")await salvar("cfg",{...c,casaV:val,casaTipo:"R$",casaAuto:val>0?c.casaAuto:false});else await salvar("cfg",{...c,guardarFixo:val});
    toast(k==="casa"?`Ajuda em casa: ${R(val)} por mês.`:`Guardar: ${R(val)} por mês.`);return}
  if(f.id==="fMP"){const id=f.dataset.id,val=num(v("mpv"));if(!val)return;const c=cfg(),m={...(c.mae||{})},pago={...(m.pago||{})},pm={...(pago[mes]||{})};const it=maeItens(mes).find(x=>x.id===id);const novo=r2((it?it.pago:0)+val);pm[id]=it&&novo>=it.v-0.005?true:novo;pago[mes]=pm;V.maeEd=null;await salvar("cfg",{...c,mae:{...m,pago}});toast(`Passou ${R(val)}.${it&&it.v-novo>0.005?" Falta "+R(it.v-novo)+".":""}`);return}
  if(f.id==="fFT"){const ym=f.dataset.ym,k=f.dataset.k,total=num(v("ftv"));const t=tot(ym),nov=t.card[k].nov;const id="f_"+ym;const o={...(S.f[id]||{}),[k]:r2(Math.max(0,total-nov)),[k+"Total"]:total,[k+"Ids"]:(t.card[k].ids||[]).map(x=>x[0])};await salvar(id,o);toast(total<nov-0.005?`Atenção: as compras lançadas (${R(nov)}) passam da fatura real. Confira os lançamentos.`:`Fatura ${CNOME[k].replace("Cartão ","")} de ${curtoM(ym)}: ${R(total)}.`);return}
  if(f.id==="fG"){const val=num(v("gv"));if(!val){toast("Coloque o valor.");return}const id="l_"+uid();const dt=v("gd")||hoje();await salvar(id,{id,tipo:"gasto",desc:v("gp").trim()||"Abastecimento",valor:val,data:dt,cat:"Gasolina",forma:v("gf"),parc:1,fixo:false});const g=gasMes(ymOf(dt));toast(`Abastecimento de ${R(val)} lançado.${g.lancado>g.previsto?" Passou "+R(g.lancado-g.previsto)+" do previsto no mês.":""}`,()=>apagar(id));return}
  if(f.id==="fSep"){if(!salLiberado(mes)){toast("Libera quando o salário cair.");return}const c=cfg();const o={div:$("#sd")?num(v("sd")):0,inv:num(v("si"))};await salvar("cfg",{...c,guardarMes:{...(c.guardarMes||{}),[mes]:o}});const pl=plano(mes);toast(`Separar ${R(pl.guardar)} em ${nomeM(mes).toLowerCase()}. Para gastar à toa: ${R(Math.max(0,pl.disp))}.`);return}
  if(f.id==="fSal"){const ym=f.dataset.ym,val=num(v("slv")),dt=v("sld")||hoje();if(!val)return;const c=cfg(),esp=salEsperado(ym),dif=r2(val-esp);
    const ma={...(c.mesAj||{})},aj={...(ma[ym]||{})};if(Math.abs(dif)>0.009)aj.ajusteSal=dif;else delete aj.ajusteSal;ma[ym]=aj;
    await salvar("cfg",{...c,recebido:{...(c.recebido||{}),[ym]:{em:dt,valor:val}},mesAj:ma,saldoConta:r2((+c.saldoConta||0)+val),saldoContaEm:hoje()});mes=mesVer();
    toast(`Salário de ${R(val)} recebido ✔${Math.abs(dif)>0.009?` (${dif>0?"+":"−"}${R(Math.abs(dif))} do previsto)`:""}`);return}
  if(f.id==="fIA"){const q=v("iaQ");iaPerguntar(q);return}
  if(f.id==="fGv"){const l=S.l[f.dataset.id],val=num(v("gvv"));if(!l||!val)return;await salvar(l.id,{...l,valor:val});toast(`Abastecimento de ${dBR(l.data).slice(0,5)}: ${R(val)}.`,()=>salvar(l.id,l));return}
  if(f.id==="fGo"){const val=num(v("gov"));if(!val)return;const id="l_"+uid();await salvar(id,{id,tipo:"gasto",desc:"Abastecimento",valor:val,data:v("god")||hoje(),cat:"Gasolina",forma:GAS().forma,parc:1,fixo:false});toast(`Lançado: ${R(val)}.`,()=>apagar(id));return}
  if(f.id==="fC"){const c=cfg();const val=num(v("cv"));if(!val){toast("Coloque um valor maior que zero.");return}if(v("ct")==="%"&&val>100){toast("A porcentagem precisa ser até 100.");return}await salvar("cfg",{...c,casaV:val,casaTipo:v("ct"),casaDia:+v("cd")||5});toast("Pronto: a ajuda em casa já sai todo mês do plano.");return}
  if(f.id==="fS"){const c=cfg();const mesAj={...(c.mesAj||{})};const x={he50:num(v("s1")),he100:num(v("s2")),faltas:num(v("s3")),sal:num(v("s4")),vaReal:num(v("s5")),vtReal:num(v("s6")),t13a:$("#s7")?num(v("s7")):0,t13b:$("#s8")?num(v("s8")):0};for(const k in x)if(!x[k])delete x[k];if(Object.values(x).some(n=>n>0))mesAj[mes]=x;else delete mesAj[mes];await salvar("cfg",{...c,mesAj});toast("Mês salvo.");return}
  if(f.id==="fA"){const c=cfg();const lim={},tipoCat={};CATS.forEach((k,i)=>{const n=num(v("lm"+i));if(n>0)lim[k]=n;tipoCat[k]=v("tc"+i)});
    const p=[num(v("p1")),num(v("p2")),num(v("p3"))];if(p.some(x=>x<0||x>100)){$("#aMsg").textContent="As porcentagens precisam ficar entre 0 e 100.";return}
    const sc=num(v("a5"));
    await salvar("cfg",{...c,sal:num(v("a1")),vt:num(v("a2")),va:num(v("a2b")),dep:num(v("a2c")),admissao:v("a2f")||"",t13SegProx:v("a2h")!=="dez",mesFatura:v("a2i")==="fat",valeDia:+v("a2g")||24,treze:v("a2d")==="Sim",descVT:v("a2e")==="Sim",diaSal:+v("a3")||5,
      fech:{itau:num(v("c1")),nubank:num(v("c3")),outro:num(v("c5"))},venc:{itau:num(v("c2")),nubank:num(v("c4")),outro:num(v("c6"))},
      gas:{...(c.gas||{}),valor:num(v("g1")),forma:v("g2"),desde:(c.gas||{}).desde||hoje()},inicio:v("ic")||"",mae:{...(c.mae||{}),ativo:v("m1")==="Sim",nome:v("m2").trim()||"Mãe"},casaV:num(v("h1")),casaPctSug:num(v("h4"))||15,guardarFixo:num(v("p5")),casaTipo:v("h2"),casaDia:+v("h3")||5,saldoConta:sc,saldoContaEm:sc!==+c.saldoConta||!c.saldoContaEm?hoje():c.saldoContaEm,colchao:num(v("a4")),pctG:p[0],pctMax:p[1],pctDiv:p[2],pagDiv:num(v("p4")),
      rendaDesejada:num(v("a6")),taxaReal:num(v("a7"))||0.5,retirada:num(v("a8"))||0.4,custoVida:num(v("a9")),lim,tipoCat});toast("Ajustes salvos.");return}
  if(f.id==="fMc"){try{const r=daCarteira(v("mcc"));for(const[id,o]of Object.entries(r.novos))await salvar(id,o,true);for(const id of r.remover)await apagar(id);render();toast(`${Object.keys(r.novos).length} investimento(s) atualizados pela Minha Carteira.`)}catch(e){toast(e.message)}return}
  if(f.id==="fD"){const id="d_"+uid();const ordem=Math.max(0,...Object.values(S.d).map(d=>+d?.ordem||0))+1;await salvar(id,{id,banco:v("db").trim(),saldo:num(v("ds")),juros:num(v("dj")),tipo:v("dt").trim(),ordem,pago:false});toast("Dívida cadastrada.");return}
  if(f.id==="fI"){const id="i_"+uid();await salvar(id,{id,nome:v("in").trim(),app:v("ia").trim(),tipo:v("it"),valor:num(v("iv")),pct:num(v("ip"))||0,atualizado:hoje()});toast("Investimento cadastrado.");return}
  if(f.id==="fPg"){const id=f.dataset.id,d=S.d[id],val=num(v("pgv"));if(!val)return;const resta=r2(Math.max(0,(+d.saldo||0)-val));
    await salvar(id,resta>0?{...d,saldo:resta}:{...d,pago:true,pagoEm:hoje(),pagoValor:val});const lid="l_"+uid();await salvar(lid,{id:lid,tipo:"gasto",desc:"Pagamento "+d.banco,valor:val,data:hoje(),cat:"Dívidas",forma:"Pix",parc:1,fixo:false});toast(resta>0?`Pago ${R(val)}. Faltam ${R(resta)}.`:`${d.banco} quitada! ✔`);return}
  if(f.id==="fAp"){const id=f.dataset.id,x=S.i[id],val=num(v("apv")),op=v("apt");if(!val&&op!=="s")return;
    const nv=op==="a"?(+x.valor||0)+val:op==="r"?Math.max(0,(+x.valor||0)-val):val;await salvar(id,{...x,valor:nv,atualizado:hoje()});
    if(op==="a"){const lid="l_"+uid();await salvar(lid,{id:lid,tipo:"gasto",desc:"Aporte "+x.nome,valor:val,data:hoje(),cat:"Investimento",forma:"Pix",parc:1,fixo:false})}
    if(op==="r"){const lid="l_"+uid();await salvar(lid,{id:lid,tipo:"entrada",desc:"Resgate "+x.nome,valor:val,data:hoje(),cat:"Outros",forma:"Entrada",parc:1,fixo:false})}
    toast("Carteira atualizada.");return}
});

