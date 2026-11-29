// Resumo do mês em texto, a partir dos dados exportados do app.
// Uso: node scripts/resumo.mjs dados.json [AAAA-MM-DD]
// dados.json: {cfg, l, d, i, f} ou uma lista de documentos [{id, data}] como o banco devolve.
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";

const [arq, dia] = process.argv.slice(2);
if (!arq) { console.error("uso: node scripts/resumo.mjs dados.json [AAAA-MM-DD]"); process.exit(1); }

const NUCLEO = ["01", "02", "03", "04", "05", "055", "058", "06", "07", "08"];
const pasta = new URL("../src/js/", import.meta.url);
const codigo = readdirSync(pasta).filter((f) => NUCLEO.includes(f.split("-")[0])).sort().map((f) => readFileSync(new URL(f, pasta), "utf8")).join("\n");

const agora = (dia || new Date().toISOString().slice(0, 10)) + "T12:00:00";
const RealDate = Date;
class FakeDate extends RealDate { constructor(...a) { a.length ? super(...a) : super(agora); } static now() { return new RealDate(agora).getTime(); } }
const ctx = vm.createContext({ Date: FakeDate, Intl, Math, JSON, console, document: { querySelector: () => null } });
vm.runInContext(`const DEMO=false;\n${codigo}\nglobalThis.T={S,cfg,mesAtual,maeItens,plano,cronograma,diaSalDe,addM,fluxo,MAE};`, ctx);
const T = ctx.T;

let bruto = JSON.parse(readFileSync(arq, "utf8"));
if (bruto.docs) bruto = bruto.docs;
const S = { cfg: null, l: {}, d: {}, i: {}, f: {} };
if (Array.isArray(bruto)) {
  for (const x of bruto) { const id = x.id, v = x.data || x; if (id === "cfg") S.cfg = v; else { const k = id.split("_")[0]; if (S[k]) S[k][id] = v; } }
} else Object.assign(S, bruto);
Object.assign(T.S, S);

const R = (v) => "R$ " + (Math.round(v * 100) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ym = T.mesAtual(), pl = T.plano(ym);
const linhas = [];
if (T.MAE().ativo) {
  const it = T.maeItens(ym), falta = it.reduce((s, i) => s + i.falta, 0);
  linhas.push(`Passar para ${T.MAE().quem}: ${R(falta)}` + (falta > 0.005 ? ` (${it.filter((i) => !i.ok).map((i) => `${i.n} ${R(i.falta)}`).join(", ")})` : " — já passou tudo"));
}
let quem = "";
try { const cr = T.cronograma(), m = cr.meses.find((x) => x.ym === ym); if (m) { const it = m.pg.map((v, i) => [cr.ds[i].d.banco, v]).filter((x) => x[1] > 0.004); if (it.length) it[it.length - 1][1] = pl.div - it.slice(0, -1).reduce((s, x) => s + x[1], 0); quem = it.map(([n, v]) => `${n} ${R(v)}`).join(", "); } } catch (e) {}
linhas.push(`Separar: ${R(pl.guardar)} = dívidas ${R(pl.div)}${quem ? ` (${quem})` : ""} + reserva ${R(pl.inv)}`);
linhas.push(`Gastar à toa no mês: ${R(Math.max(0, pl.disp))} (${R(pl.porDia)} por dia)`);
// mês anterior, para o fechamento
const ant = T.addM(ym, -1), pa = T.plano(ant);
const fechado = (T.S.cfg.fechados || {})[ant];
console.log(JSON.stringify({ mes: ym, linhas, anterior: { mes: ant, sobra: Math.max(0, pa.disp), fechado: !!fechado } }, null, 2));
