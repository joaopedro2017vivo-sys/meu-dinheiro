/* ---------- holerite (mesma conta da sua planilha) ---------- */
function inss(N){let t=0,ant=0;for(const[lim,a]of INSS_T){t+=Math.max(0,Math.min(N,lim)-ant)*a;ant=lim}return r2(t)}
function irrf(N,ins,dep){const base=Math.max(0,N-Math.max(ins+dep*189.59,607.2));let row=IR_T[0];for(const x of IR_T)if(base>=x[0])row=x;const Q=Math.max(0,r2(base*row[1]-row[2]));const red=N<=5000?Math.min(Q,312.89):N<=7350?Math.min(Q,Math.max(0,r2(978.62-0.133145*N))):0;return Math.max(0,Q-red)}
const MEMO={};
/* dias úteis (seg a sex, sem feriados) de um mês */
function diasUteis(ym){const[y,m]=ym.split("-").map(Number);let n=0;for(let d=1;d<=dim(ym);d++){const w=new Date(y,m-1,d).getDay();if(w>0&&w<6&&!FER.includes(ym+"-"+pad(d)))n++}return n}
/* 13º proporcional: no ano da admissão, conta 1/12 por mês com 15 dias ou mais trabalhados */
function avos13(y){const a=cfg().admissao||"";if(!a)return 12;const ay=+a.slice(0,4),am=+a.slice(5,7),ad=+a.slice(8,10);if(ay<y)return 12;if(ay>y)return 0;
  const primeiro=dim(a.slice(0,7))-ad+1>=15?1:0;return Math.max(0,12-am)+primeiro}
function holerite(ym){
  const c=cfg(),aj=(c.mesAj||{})[ym]||{};const key=ym+JSON.stringify([c.sal,c.vt,c.va,c.dep,c.treze,c.descVT,c.admissao,aj]);if(MEMO[key])return MEMO[key];
  const B=+aj.sal||+c.sal||0;const[y,m]=ym.split("-").map(Number);const nd=dim(ym);
  let wk=0,dom=0;for(let d=1;d<=nd;d++){const w=new Date(y,m-1,d).getDay();if(w===0)dom++;else if(w<6)wk++}
  const fm=FER.filter(f=>f.startsWith(ym));const fSS=fm.filter(f=>new Date(f+"T12:00").getDay()!==0).length;const fSX=fm.filter(f=>{const w=new Date(f+"T12:00").getDay();return w>0&&w<6}).length;
  const uteis=nd-dom-fSS,dsrD=dom+fSS,hora=B/220;
  const he=r2(hora*(+aj.he50||0)*1.5+hora*(+aj.he100||0)*2);const dsr=uteis>0?r2(he/uteis*dsrD):0;
  const N=B+he+dsr,ins=inss(N),ir=irrf(N,ins,+c.dep||0);
  const dias=Math.max(0,wk-fSX-(+aj.faltas||0));
  /* auxílio transporte é retroativo (paga os dias úteis do mês anterior); alimentação é do próprio mês */
  const mVT=addM(ym,-1),diasVT=Math.max(0,diasUteis(mVT)-(+aj.faltasVT||0));const vt=diasVT*(+c.vt||0),va=dias*(+c.va||0);const dvt=c.descVT?Math.min(r2(B*.06),vt):0;
  let t13=0;const av=avos13(y),B13=r2(B*av/12);if(c.treze&&B13>0){if(m===11)t13=r2(B13/2);else if(m===12){const x=inss(B13);t13=r2(B13-r2(B13/2)-x-irrf(B13,x,+c.dep||0))}}
  const h={B,av,B13,he,dsr,N,ins,ir,dias,diasVT,mVT,vt,va,dvt,t13,liq:N-ins-ir,recebo:r2(N-ins-ir+vt+va-dvt+t13),heIns:ins-inss(B)};
  return MEMO[key]=h;
}

