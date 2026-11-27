/* ---------- utilidades ---------- */
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const BRL=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
const R=v=>BRL.format(Math.round((+v||0)*100)/100);
const r2=v=>Math.round((v+Math.sign(v)*1e-9)*100)/100;
const num=v=>{if(typeof v==="number")return v;v=String(v||"").trim().replace(/[R$\s%]/g,"");if(v.includes(","))v=v.replace(/\./g,"").replace(",",".");const n=parseFloat(v);return isFinite(n)?n:0};
const br=v=>String(v??"").replace(".",",");
const pad=n=>String(n).padStart(2,"0");
const hoje=()=>{const d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
const ymOf=s=>s.slice(0,7);
const addM=(ym,k)=>{let[y,m]=ym.split("-").map(Number);m+=k;y+=Math.floor((m-1)/12);m=((m-1)%12+12)%12+1;return y+"-"+pad(m)};
const diffM=(a,b)=>{const[ay,am]=a.split("-").map(Number),[by,bm]=b.split("-").map(Number);return(by-ay)*12+(bm-am)};
const dim=ym=>{const[y,m]=ym.split("-").map(Number);return new Date(y,m,0).getDate()};
const nomeM=ym=>MESES[+ym.slice(5)-1]+" "+ym.slice(0,4);
const curtoM=ym=>MESES[+ym.slice(5)-1].slice(0,3).toLowerCase()+"/"+ym.slice(2,4);
const dBR=s=>s?s.slice(8,10)+"/"+s.slice(5,7)+"/"+s.slice(0,4):"";
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const autoCat=d=>{d=(d||"").toLowerCase();for(const[c,re]of KW)if(re.test(d))return c;return""};

