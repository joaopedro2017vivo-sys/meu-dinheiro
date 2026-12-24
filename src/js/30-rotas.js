/* ---------- render e rotas ---------- */
const VIEWS=["inicio","gasolina","mais","lancar","extrato","cartoes","plano","dividas","metas","investir","salario","futuro","ajustes","ia","exportar"];
const rota=()=>{const h=location.hash.slice(1);return VIEWS.includes(h)?h:"inicio"};
function render(){
  for(const k in MEMO)delete MEMO[k];
  const r=rota();$("#mesNome").textContent=nomeM(mes);
  const grp={cartoes:"mais",dividas:"mais",metas:"mais",investir:"mais",gasolina:"mais",salario:"mais",futuro:"mais",ajustes:"mais",exportar:"mais"};
  for(const a of document.querySelectorAll("#nav a"))a.classList.toggle("on",a.getAttribute("href")==="#"+r||(r==="gasolina"||r==="metas"||r==="salario"||r==="futuro"||r==="ajustes"||r==="exportar")&&a.getAttribute("href")==="#mais");
  for(const a of document.querySelectorAll("#bnav a"))a.classList.toggle("on",a.getAttribute("href")==="#"+r||grp[r]&&a.getAttribute("href")==="#"+grp[r]);
  const foco=document.activeElement&&document.activeElement.id==="q";
  try{$("#app").innerHTML=V[r]()}catch(e){console.error(e);$("#app").innerHTML='<p class="note">Algo deu errado nesta tela. Volte ao Início.</p>'}
  if(r==="investir"){desenharInv();const d=$("#metaLonga");if(d)d.ontoggle=()=>{V.metaAberta=d.open}}if(r==="lancar")infoLanc();
  if(r==="ajustes"){$("#ondeDados").textContent=modo==="nuvem"?"Salvos na sua conta Claude, só você vê. Abrindo este app em outro aparelho com a mesma conta, os dados aparecem lá também.":"Salvos só neste navegador. Entre na sua conta Claude para guardar na nuvem."}
  if(foco){const q=$("#q");q.focus();q.setSelectionRange(q.value.length,q.value.length)}
}
window.addEventListener("hashchange",()=>{editId=null;render();scrollTo(0,0)});
$("#prev").onclick=()=>{mes=addM(mes,-1);render()};$("#next").onclick=()=>{mes=addM(mes,1);render()};$("#hoje").onclick=()=>{mes=mesVer();render()};
$("#tundo").onclick=()=>{if(undo)undo();$("#toast").style.display="none"};

