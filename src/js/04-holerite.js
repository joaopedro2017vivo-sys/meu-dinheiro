/* ---------- holerite (mesma conta da sua planilha) ---------- */
function inss(N){let t=0,ant=0;for(const[lim,a]of INSS_T){t+=Math.max(0,Math.min(N,lim)-ant)*a;ant=lim}return r2(t)}
function irrf(N,ins,dep){const base=Math.max(0,N-Math.max(ins+dep*189.59,607.2));let row=IR_T[0];for(const x of IR_T)if(base>=x[0])row=x;const Q=Math.max(0,r2(base*row[1]-row[2]));const red=N<=5000?Math.min(Q,312.89):N<=7350?Math.min(Q,Math.max(0,r2(978.62-0.133145*N))):0;return Math.max(0,Q-red)}
const MEMO={};
function holerite(ym){
  const c=cfg(),aj=(c.mesAj||{})[ym]||{};const key=ym+JSON.stringify([c.sal,c.vt,c.va,c.dep,c.treze,c.descVT,aj]);if(MEMO[key])return MEMO[key];
  const B=+aj.sal||+c.sal||0;const[y,m]=ym.split("-").map(Number);const nd=dim(ym);
  let wk=0,dom=0;for(let d=1;d<=nd;d++){const w=new Date(y,m-1,d).getDay();if(w===0)dom++;else if(w<6)wk++}
  const fm=FER.filter(f=>f.startsWith(ym));const fSS=fm.filter(f=>new Date(f+"T12:00").getDay()!==0).length;const fSX=fm.filter(f=>{const w=new Date(f+"T12:00").getDay();return w>0&&w<6}).length;
  const uteis=nd-dom-fSS,dsrD=dom+fSS,hora=B/220;
  const he=r2(hora*(+aj.he50||0)*1.5+hora*(+aj.he100||0)*2);const dsr=uteis>0?r2(he/uteis*dsrD):0;
  const N=B+he+dsr,ins=inss(N),ir=irrf(N,ins,+c.dep||0);
  const dias=Math.max(0,wk-fSX-(+aj.faltas||0));const vt=dias*(+c.vt||0),va=dias*(+c.va||0);const dvt=c.descVT?Math.min(r2(B*.06),vt):0;
  let t13=0;if(c.treze){if(m===11)t13=r2(B/2);else if(m===12){const x=inss(B);t13=B-r2(B/2)-x-irrf(B,x,+c.dep||0)}}
  const h={B,he,dsr,N,ins,ir,dias,vt,va,dvt,t13,liq:N-ins-ir,recebo:r2(N-ins-ir+vt+va-dvt+t13),heIns:ins-inss(B)};
  return MEMO[key]=h;
}

