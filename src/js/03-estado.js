/* ---------- estado ---------- */
const S={cfg:null,l:{},d:{},i:{},f:{}};
let col=null,modo="carregando",mes=ymOf(hoje()),undo=null,editId=null,tipoL="gasto";
const DEF={sal:0,salHist:{},vt:0,va:0,diaSal:5,dep:0,treze:true,descVT:false,fech:{itau:5,nubank:8,outro:5},venc:{itau:12,nubank:15,outro:12},gas:{valor:200,forma:"Pix",desde:"2026-11-16",skip:{}},inicio:"",patches:[],mae:{ativo:false,nome:"Mãe",pago:{}},casaV:0,casaAuto:true,casaPctSug:15,guardarFixo:0,casaTipo:"R$",casaDia:5,pctG:20,pctMax:50,pctDiv:75,colchao:300,pagDiv:0,rendaDesejada:3000,taxaReal:0.5,retirada:0.4,custoVida:0,saldoConta:0,saldoContaEm:"",lim:{},tipoCat:{},mesAj:{},sepFalta:{},metas:{},pctMeta:50,metaFeito:{}};
const cfg=()=>{const c=Object.assign({},DEF,S.cfg||{});c.fech=Object.assign({},DEF.fech,c.fech);c.venc=Object.assign({},DEF.venc,c.venc);return c};
/* o "mês" do app acompanha o salário: se ele cai dia 5, o mês vai do dia 5 ao dia 4 do mês seguinte */
const ciclo=d=>{const s=+cfg().diaSal||1;return s>1&&+d.slice(8,10)<s?addM(ymOf(d),-1):ymOf(d)};
const inicioControle=()=>cfg().inicio||"";
/* mês de hoje pelo salário; se o controle começa num salário que ainda vai cair, já mostra esse mês */
const recebidoEm=ym=>((cfg().recebido||{})[ym]||{}).em||"";
/* liberado = o dinheiro do mês já caiu: chegou o dia do salário ou você marcou "Recebi" */
const salLiberado=ym=>hoje()>=diaSalDe(ym)||!!recebidoEm(ym);
const mesAtual=()=>{let m=ciclo(hoje());const i=inicioControle();if(i&&i>m)m=i;if(recebidoEm(addM(m,1))&&hoje()>=recebidoEm(addM(m,1)))m=addM(m,1);return m};
/* mês pela fatura: depois que o salário cai, o mês que você acompanha é o da fatura que está enchendo */
const mesFatura=()=>!!cfg().mesFatura;
const mesVer=()=>{const m=mesAtual();return mesFatura()&&salLiberado(m)?addM(m,1):m};
const antesDoInicio=()=>!salLiberado(mesAtual());
const diaSalDe=ym=>ym+"-"+pad(Math.min(+cfg().diaSal||1,dim(ym)));
const ess=cat=>{const t=cfg().tipoCat[cat];return t?t==="Essencial":ESS0.has(cat)};
const bucket=id=>id[0]==="l"?S.l:id[0]==="d"?S.d:id[0]==="i"?S.i:S.f;
function aplicar(id,obj){if(id==="cfg"){S.cfg=obj;return}const b=bucket(id);if(obj)b[id]=obj;else delete b[id]}
function local(){try{localStorage.setItem(DEMO?"meudinheiro-demo":"meudinheiro2",JSON.stringify(S))}catch(e){}}
async function salvar(id,obj,quiet){aplicar(id,obj);if(!quiet)render();if(col){try{await col.doc(id).set(obj)}catch(e){erroDb(e)}}else local()}
async function apagar(id){const b=bucket(id);const old=b[id];aplicar(id,null);render();if(col){try{await col.doc(id).delete()}catch(e){erroDb(e)}}else local();return old}
function erroDb(e){$("#sync").textContent=e&&e.code==="quota_exceeded"?"Espaço cheio: apague lançamentos antigos para salvar novos.":"Não consegui salvar agora. Tente de novo em instantes."}
function toast(msg,fn){$("#tmsg").textContent=msg;undo=fn;$("#tundo").style.display=fn?"":"none";$("#toast").style.display="flex";clearTimeout(toast.t);toast.t=setTimeout(()=>$("#toast").style.display="none",6000)}

let DESK=null,DESKST="unavailable";
