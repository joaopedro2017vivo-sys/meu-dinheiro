/* ---------- carregar dados ---------- */
const LSK=DEMO?"meudinheiro-demo":"meudinheiro2";
try{const j=JSON.parse(localStorage.getItem(LSK)||"null");if(j){for(const k of["cfg","l","d","i","f"])if(j[k])S[k]=j[k]}}catch(e){}
mes=mesAtual();
if(DEMO){$("#demo").style.display="block";if(!S.cfg)Object.assign(S,demoDados());modo="local";$("#sync").textContent="Modo demonstração";}
render();
/* instalar como programa no computador (app do Claude) */

function iconeApp(){const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d");
  const g=x.createLinearGradient(0,0,256,256);g.addColorStop(0,"#1240e0");g.addColorStop(1,"#4b7bff");x.fillStyle=g;x.beginPath();x.roundRect(8,8,240,240,56);x.fill();
  x.fillStyle="#fff";x.beginPath();x.roundRect(48,74,160,108,18);x.fill();x.fillStyle="#1240e0";x.fillRect(48,100,160,22);x.fillStyle="#f0a020";x.beginPath();x.roundRect(66,146,52,16,6);x.fill();
  return c.toDataURL("image/png")}
if(!DEMO)(async()=>{try{if(!(window.claude&&window.claude.use))return;DESK=await window.claude.use("desktop");if(!DESK)return;
  if(DESK.app&&DESK.app.dock)DESK.app.dock.setIcon(iconeApp()).catch(()=>{});
  DESKST=await DESK.install.state().catch(()=>"unavailable");render()}catch(e){}})();
if(!DEMO)(async()=>{
  let db=null,user=null;
  try{if(window.claude&&window.claude.use){db=await window.claude.use("db");user=await window.claude.use("user")}}catch(e){}
  const id=user?await user.id().catch(()=>null):null;
  if(db){try{db.doc("mercado/ref").onSnapshot(s=>{if(s.exists){const m=s.data();if(m&&+m.selic>0){MKT={...MKT,...m};render()}}},()=>{})}catch(e){}}
  if(!db||!id){modo="local";$("#sync").textContent="Salvando só neste navegador (entre na sua conta Claude para salvar na nuvem).";render();return}
  col=db.collection("data/users/"+id);
  const timer=setTimeout(()=>{$("#sync").textContent="Ainda não consegui buscar seus dados. Verifique a internet."},10000);
  let seedFeito=false;
  async function importarSeed(atual){
    try{if(!(await user.isOwner()))return;const sd=await db.doc("seed/v2").get();if(!sd.exists)return;const x=sd.data();
      const old=atual.cfg||{};
      const ncfg={...DEF,...(x.cfg||{}),saldoConta:old.saldoConta||0,saldoContaEm:old.saldoContaEm||"",lim:old.lim||{},seedVer:"v2"};
      for(const[k,val]of Object.entries(x.faturas||{}))if(!atual.f[k])await col.doc(k).set(val);
      for(const l of x.lancs||[])if(!atual.l[l.id])await col.doc(l.id).set(l);
      for(const d of x.dividas||[])if(!atual.d[d.id])await col.doc(d.id).set(d);
      await col.doc("cfg").set(ncfg);
      toast("Seus dados da planilha foram trazidos para o app.")}catch(e){console.error(e)}
  }
  let patchFeito=false;
  async function aplicarPatch(atual){try{if(!atual.cfg||!(await user.isOwner()))return;const sd=await db.doc("seed/patch").get();if(!sd.exists)return;const x=sd.data();
    if(!x.id||(atual.cfg.patches||[]).includes(x.id))return;await col.doc("cfg").set({...atual.cfg,...(x.cfg||{}),patches:[...(atual.cfg.patches||[]),x.id]});mes=mesAtual()}catch(e){console.error(e)}}
  col.onSnapshot(snap=>{
    if(!snap.metadata.fromCache)clearTimeout(timer);
    const novo={cfg:null,l:{},d:{},i:{},f:{}};
    for(const d of snap.docs){const x=d.data();if(d.id==="cfg")novo.cfg=x;else if(/^[ldif]_/.test(d.id))novo[d.id[0]][d.id]=x}
    if(!snap.metadata.fromCache&&!seedFeito&&!(novo.cfg&&novo.cfg.seedVer==="v2")){seedFeito=true;importarSeed(novo)}
    if(!snap.metadata.fromCache&&!patchFeito&&novo.cfg&&novo.cfg.seedVer==="v2"){patchFeito=true;aplicarPatch(novo)}
    const primeira=modo!=="nuvem";for(const k of["cfg","l","d","i","f"])S[k]=novo[k];modo="nuvem";if(primeira)mes=mesAtual();
    $("#sync").textContent="Salvo na nuvem · só você vê seus dados";
    const ae=document.activeElement;if(!(ae&&/INPUT|SELECT|TEXTAREA/.test(ae.tagName)&&ae.id!=="q"))render();
  },err=>{clearTimeout(timer);modo="local";col=null;$("#sync").textContent="Não consegui conectar à nuvem. Salvando só neste navegador.";render()});
})();
