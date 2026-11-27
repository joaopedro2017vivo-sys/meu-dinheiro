/* ---------- dívidas: cronograma mês a mês (usa quanto dá para separar em cada mês) ---------- */
function pagMes(ym){const c=cfg();return +c.pagDiv>0?+c.pagDiv:Math.max(0,Math.round(plano(ym,true).div))}
function cronograma(){
  const ds=divAbertas().map(d=>({d,resta:+d.saldo||0,fim:null}));const ini=ymOf(hoje());const meses=[];
  if(!ds.length)return{ds,meses};
  for(let k=0;k<120&&ds.some(x=>x.resta>0.005);k++){
    const ym=addM(ini,k);let P=pagMes(ym);if(!(+cfg().pagDiv>0)&&P<=0&&k>=24)break;const pg=ds.map(()=>0);
    for(let i=0;i<ds.length&&P>0;i++){const x=ds[i];if(x.resta<=0)continue;const v=Math.min(x.resta,P);x.resta=r2(x.resta-v);P=r2(P-v);pg[i]=v;if(x.resta<=0.005)x.fim=ym}
    meses.push({ym,pg});
  }
  return{ds,meses,fim:ds.every(x=>x.fim)?ds.reduce((a,x)=>x.fim>a?x.fim:a,""):null};
}
const pagDivMes=()=>pagMes(ymOf(hoje()));
