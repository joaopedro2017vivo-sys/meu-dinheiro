/* ---------- holerite (mesma conta da sua planilha) ---------- */
function inss(N){let t=0,ant=0;for(const[lim,a]of INSS_T){t+=Math.max(0,Math.min(N,lim)-ant)*a;ant=lim}return r2(t)}
function irrf(N,ins,dep){const base=Math.max(0,N-Math.max(ins+dep*189.59,607.2));let row=IR_T[0];for(const x of IR_T)if(base>=x[0])row=x;const Q=Math.max(0,r2(base*row[1]-row[2]));const red=N<=5000?Math.min(Q,312.89):N<=7350?Math.min(Q,Math.max(0,r2(978.62-0.133145*N))):0;return Math.max(0,Q-red)}
const MEMO={};
/* dias úteis (seg a sex, sem feriados) de um mês */
function diasUteisEntre(a,b){let n=0;const x=new Date(a+"T12:00"),f=new Date(b+"T12:00");for(;x<=f;x.setDate(x.getDate()+1)){const w=x.getDay(),s=x.getFullYear()+"-"+pad(x.getMonth()+1)+"-"+pad(x.getDate());if(w>0&&w<6&&!FER.includes(s))n++}return n}
/* período dos vales: do dia 24 de um mês ao dia 23 do outro (cfg.valeDia) */
function periodoVale(ymFim){const v=+cfg().valeDia||24,i=addM(ymFim,-1);const a=i+"-"+pad(Math.min(v,dim(i))),fd=new Date(ymFim+"-"+pad(Math.min(v,dim(ymFim)))+"T12:00");fd.setDate(fd.getDate()-1);return[a,fd.getFullYear()+"-"+pad(fd.getMonth()+1)+"-"+pad(fd.getDate())]}
/* 13º proporcional: no ano da admissão, conta 1/12 por mês com 15 dias ou mais trabalhados */
function avos13(y){const a=cfg().admissao||"";if(!a)return 12;const ay=+a.slice(0,4),am=+a.slice(5,7),ad=+a.slice(8,10);if(ay<y)return 12;if(ay>y)return 0;
  const primeiro=dim(a.slice(0,7))-ad+1>=15?1:0;return Math.max(0,12-am)+primeiro}
/* aumento de salário: cfg.salHist {mês:valor} vale do mês indicado em diante; os meses antes ficam com o salário que tinham */
function salDe(ym){const h=cfg().salHist||{};let b=+cfg().sal||0;for(const k of Object.keys(h).sort())if(k<=ym&&+h[k]>0)b=+h[k];return b}
/* grava um salário novo: nunca antes do próximo salário que ainda vai cair */
function novoSalario(c,val,de,prox){
  if(!(+c.sal>0))return{sal:val,salHist:{}};
  const desde=de&&de>prox?de:prox,h={};for(const[k,x]of Object.entries(c.salHist||{}))if(k<prox)h[k]=x;
  let antes=+c.sal;for(const k of Object.keys(h).sort())antes=+h[k];
  if(val>0&&Math.abs(val-antes)>0.004)h[desde]=val;return{sal:c.sal,salHist:h};
}
function holerite(ym){
  const c=cfg(),aj=(c.mesAj||{})[ym]||{};const ajD=(c.mesAj||{})[ym.endsWith("-11")?addM(ym,1):ym]||{};const key=ym+JSON.stringify([c.sal,c.salHist,c.vt,c.va,c.dep,c.treze,c.descVT,c.admissao,c.valeDia,aj,ajD]);if(MEMO[key])return MEMO[key];
  const B=+aj.sal||salDe(ym);const[y,m]=ym.split("-").map(Number);const nd=dim(ym);
  let wk=0,dom=0;for(let d=1;d<=nd;d++){const w=new Date(y,m-1,d).getDay();if(w===0)dom++;else if(w<6)wk++}
  const fm=FER.filter(f=>f.startsWith(ym));const fSS=fm.filter(f=>new Date(f+"T12:00").getDay()!==0).length;const fSX=fm.filter(f=>{const w=new Date(f+"T12:00").getDay();return w>0&&w<6}).length;
  const uteis=nd-dom-fSS,dsrD=dom+fSS,hora=B/220;
  const he=r2(hora*(+aj.he50||0)*1.5+hora*(+aj.he100||0)*2);const dsr=uteis>0?r2(he/uteis*dsrD):0;
  /* férias já pagas adiantado: os dias saem do salário deste mês (dias ÷ dias do mês das férias) e os vales desses dias também */
  const fe=aj.ferias||null,ferDesc=fe?r2((fe.ini?salDe(ymOf(fe.ini)):B)/(+fe.base||30)*(+fe.dias||0)):0,ferUt=fe?(+fe.uteis||0):0;
  const N=B-ferDesc+he+dsr,ins=inss(N),ir=irrf(N,ins,+c.dep||0);
  const dias=Math.max(0,wk-fSX-(+aj.faltas||0));
  /* auxílio transporte é retroativo (paga os dias úteis do mês anterior); alimentação é do próprio mês */
  const pVT=periodoVale(addM(ym,-1)),pVA=periodoVale(ym);
  const diasVT=Math.max(0,diasUteisEntre(...pVT)-(+aj.faltasVT||0)-ferUt),diasVA=Math.max(0,diasUteisEntre(...pVA)-(+aj.faltas||0)-ferUt);const vt=+aj.vtReal>0?+aj.vtReal:diasVT*(+c.vt||0),va=+aj.vaReal>0?+aj.vaReal:diasVA*(+c.va||0);const dvt=c.descVT?Math.min(r2(B*.06),vt):0;
  let t13=0;const av=avos13(y),B13=r2(B*av/12);/* 1ª parcela real (como caiu na conta) fica guardada no ajuste de dezembro */
  const prim=+ajD.t13a>0?+ajD.t13a:r2(B13/2);
  if(c.treze&&B13>0){if(m===11)t13=prim;else if(m===12){const x=inss(B13);t13=+aj.t13b>0?+aj.t13b:r2(B13-prim-x-irrf(B13,x,+c.dep||0))}}
  const h={B,av,B13,he,dsr,N,ins,ir,dias,diasVT,diasVA,pVT,pVA,vt,va,dvt,t13,liq:N-ins-ir,ferDesc,ferUt,ferias:fe,liqCheio:fe?r2(B+he+dsr-inss(B+he+dsr)-irrf(B+he+dsr,inss(B+he+dsr),+c.dep||0)):N-ins-ir,recebo:r2(N-ins-ir+vt+va-dvt+t13),heIns:ins-inss(B)};
  return MEMO[key]=h;
}

