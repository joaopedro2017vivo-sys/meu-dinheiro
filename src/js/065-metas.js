/* ---------- metas de compra (notebook, tablet…) ----------
   O dinheiro sai SÓ do à toa: contas, ajuda em casa, dívidas e reserva vêm antes e não mudam.
   Ficam em cfg.metas {id:{nome,valor,guardado,ordem,comprado}}; o que foi guardado em cada mês fica em cfg.metaFeito {mês:valor}. */
const METAS=()=>Object.entries(cfg().metas||{}).filter(([,m])=>m).map(([id,m])=>({id,...m})).sort((a,b)=>(!!a.comprado-!!b.comprado)||(a.ordem||99)-(b.ordem||99));
const metasAbertas=()=>METAS().filter(m=>!m.comprado);
const faltaMeta=m=>Math.max(0,r2((+m.valor||0)-(+m.guardado||0)));
/* mês a mês: quanto do à toa vai para as metas (pct%) e quando cada uma fica paga */
function cronoMetas(pct){
  const p=pct==null?+cfg().pctMeta:pct,feito=cfg().metaFeito||{},ini=mesAtual(),por={};
  const ms=metasAbertas().map(m=>({m,resta:faltaMeta(m),fim:null}));for(const x of ms)if(x.resta<=0.005)x.fim=ini;
  for(let k=0;k<60&&ms.some(x=>!x.fim);k++){
    const ym=addM(ini,k);if(feito[ym]!=null)continue;
    let v=r2(Math.max(0,plano(ym,true,false,true).disp)*p/100);por[ym]=0;
    for(const x of ms){if(x.fim||v<=0)continue;const q=Math.min(x.resta,v);x.resta=r2(x.resta-q);v=r2(v-q);por[ym]=r2(por[ym]+q);if(x.resta<=0.005)x.fim=ym}
  }
  return{ms,por};
}
function metaMes(ym){
  const f=(cfg().metaFeito||{})[ym];if(f!=null)return+f||0;
  if(ym<mesAtual()||!metasAbertas().length)return 0;
  if(!MEMO.metas)MEMO.metas=cronoMetas();return MEMO.metas.por[ym]||0;
}
/* parcelado: primeiro mês em que a parcela cabe no à toa durante todas as n parcelas */
function cabeParcelado(valor,n){
  const parc=r2(valor/n),ini=addM(mesAtual(),1);let seg=0;
  for(let k=0;k<36+n;k++){if(plano(addM(ini,k),true,false,true).disp>=parc)seg++;else seg=0;if(seg===n)return{parc,ym:addM(ini,k-n+1)}}
  return{parc,ym:null};
}
