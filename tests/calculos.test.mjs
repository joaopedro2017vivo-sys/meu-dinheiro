// Testes das contas do app (holerite, faturas, plano, gasolina, dívidas).
// Roda com: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";

const NUCLEO = ["01", "02", "03", "04", "05", "055", "058", "06", "065", "07", "08", "09"];
const arquivos = readdirSync(new URL("../src/js/", import.meta.url)).filter((f) => NUCLEO.includes(f.split("-")[0])).sort();
const codigo = arquivos.map((f) => readFileSync(new URL("../src/js/" + f, import.meta.url), "utf8")).join("\n");

function app(agora = "2026-11-27T12:00:00") {
  const RealDate = Date;
  class FakeDate extends RealDate { constructor(...a) { a.length ? super(...a) : super(agora); } static now() { return new RealDate(agora).getTime(); } }
  const ctx = vm.createContext({ Date: FakeDate, Intl, Math, JSON, console, document: { querySelector: () => null } });
  vm.runInContext(`const DEMO=true;\n${codigo}\nglobalThis.T={S,cfg,DEF,mesAtual,maeItens,holerite,inss,irrf,mesConta,tot,plano,gasMes,gasPerguntas,cronograma,divAbertas,MEMO,cronoMetas,cabeParcelado,salDe,novoSalario,faltaDinheiro};`, ctx);
  const T = ctx.T;
  T.config = (c) => { T.S.cfg = { ...T.DEF, ...c }; for (const k in T.MEMO) delete T.MEMO[k]; };
  return T;
}
const perto = (a, b) => assert.ok(Math.abs(a - b) < 0.006, `${a} ≠ ${b}`);
const L = (id, o) => ({ id, tipo: "gasto", parc: 1, fixo: false, ...o });

test("INSS 2026 é progressivo", () => {
  const T = app();
  perto(T.inss(3000), 248.6);
  perto(T.inss(1621), 121.58);
});

test("IR fica zerado até R$ 5 mil de bruto (redutor de 2026)", () => {
  const T = app();
  for (const b of [3000, 4000, 5000]) assert.equal(T.irrf(b, T.inss(b), 0), 0);
  assert.ok(T.irrf(8000, T.inss(8000), 0) > 0);
});

test("holerite: vales pelos dias úteis e 13º em novembro e dezembro", () => {
  const T = app();
  T.config({ sal: 3000, vt: 12, va: 30, gas: { valor: 0 } });
  const nov = T.holerite("2026-11"), dez = T.holerite("2026-12");
  assert.equal(dez.diasVT, 19);         // transporte de 24/10 a 23/11 (sem Finados e Consciência Negra)
  assert.equal(dez.diasVA, 22);         // alimentação de 24/11 a 23/12
  perto(nov.t13, 1500);                // 1ª parcela: metade do salário
  perto(nov.recebo, 3000 - 248.6 + nov.diasVT * 12 + 19 * 30 + 1500); // alimentação de 24/10 a 23/11: 19 dias
  perto(dez.t13, 1500 - 248.6);        // 2ª parcela: metade − INSS do 13º
  perto(dez.recebo, 3000 - 248.6 + 19 * 12 + 22 * 30 + 1251.4); // transporte 19 dias, alimentação 22 dias
  assert.equal(T.holerite("2027-01").t13, 0);
});

test("compra no cartão cai na fatura certa pelo dia de fechamento", () => {
  const T = app();
  T.config({ fech: { itau: 5, nubank: 8, outro: 5 } });
  assert.equal(T.mesConta({ tipo: "gasto", forma: "Cartão Itaú", data: "2026-11-20" }), "2026-12");
  assert.equal(T.mesConta({ tipo: "gasto", forma: "Cartão Itaú", data: "2026-11-03" }), "2026-11");
  assert.equal(T.mesConta({ tipo: "gasto", forma: "Cartão Nubank", data: "2026-11-08" }), "2026-12");
  assert.equal(T.mesConta({ tipo: "gasto", forma: "Pix", data: "2026-11-20" }), "2026-11");
});

test("parcelas aparecem nos meses seguintes e terminam", () => {
  const T = app();
  T.config({ gas: { valor: 0 } });
  T.S.l = { a: L("a", { desc: "Tênis", valor: 100, parc: 3, data: "2026-11-20", forma: "Cartão Itaú", cat: "Tênis / Calçado" }) };
  assert.equal(T.tot("2026-11").card.itau.nov, 0);
  for (const ym of ["2026-12", "2027-01", "2027-02"]) assert.equal(T.tot(ym).card.itau.nov, 100);
  assert.equal(T.tot("2027-03").card.itau.nov, 0);
});

test("plano: ajuda em casa sai antes da sobra", () => {
  const T = app();
  T.config({ sal: 3000, vt: 0, va: 0, treze: false, casaV: 500, gas: { valor: 0 } });
  T.S.l = {}; T.S.f = {};
  const p = T.plano("2027-01");
  perto(p.t.ent, 3000 - T.inss(3000));
  perto(p.base, p.t.ent - 500);
  perto(p.guardar, Math.min(p.t.ent * 0.2, (p.base - p.usado) * 0.5));
});

test("gasolina: reserva o previsto até lançar e avisa quando passa", () => {
  const T = app("2026-12-20T12:00:00");
  T.config({ gas: { valor: 200, forma: "Pix", desde: "2026-12-01", skip: {} } });
  T.S.l = {};
  let g = T.gasMes("2026-12");
  assert.equal(g.reserva, 400);
  assert.deepEqual([...T.gasPerguntas().map((p) => p.q)], [1]);   // 1ª quinzena acabou sem lançamento
  T.S.l = { a: L("a", { desc: "Posto", valor: 320, data: "2026-12-10", forma: "Pix", cat: "Gasolina" }) };
  g = T.gasMes("2026-12");
  assert.equal(g.lancado, 320);
  assert.equal(T.gasPerguntas().length, 0);
  const t = T.tot("2026-12");                    // fixo de 400: lançou 320, ainda reserva 80
  assert.equal(t.gasRes, 80);
  assert.equal(t.gasExtra, 0);
  T.S.l.b = L("b", { desc: "Posto", valor: 200, data: "2026-12-22", forma: "Pix", cat: "Gasolina" });
  const t2 = T.tot("2026-12");                   // 520 lançados: 120 a mais que o fixo
  assert.equal(t2.gasRes, 0);
  assert.equal(t2.gasExtra, 120);
});

test("dívidas são pagas na ordem da fila", () => {
  const T = app();
  T.config({ pagDiv: 500, gas: { valor: 0 } });
  T.S.d = { a: { id: "a", banco: "A", saldo: 300, ordem: 1 }, b: { id: "b", banco: "B", saldo: 900, ordem: 2 } };
  const cr = T.cronograma();
  assert.deepEqual([...cr.ds.map((x) => x.d.banco)], ["A", "B"]);
  assert.equal(cr.ds[0].fim, "2026-11");
  assert.equal(cr.ds[1].fim, "2027-01");   // 200 + 500 + 200
  assert.equal(cr.fim, "2027-01");
});

test("ajuda em casa: sem valor definido, o app sugere 15% do líquido", () => {
  const T = app();
  T.config({ sal: 3000, vt: 0, va: 0, treze: false, gas: { valor: 0 } });
  T.S.l = {}; T.S.f = {};
  const p = T.plano("2027-01");
  assert.equal(p.t.casa, Math.round((3000 - 248.6) * 0.15 / 10) * 10);
  T.S.f = { "f_2027-01": { itau: 2600 } };
  assert.equal(T.plano("2027-01").t.casa, 150);   // só cabe o que sobra depois da fatura, arredondado para baixo
  T.S.f = {};
  T.config({ sal: 3000, vt: 0, va: 0, treze: false, casaAuto: false, gas: { valor: 0 } });
  assert.equal(T.plano("2027-01").t.casa, 0);
});

test("compra livre no cartão sai do livre do mês da fatura; guardar pode ser fixo", () => {
  const T = app();
  T.config({ sal: 3000, vt: 0, va: 0, treze: false, casaAuto: false, guardarFixo: 300, fech: { itau: 5, nubank: 8, outro: 5 }, gas: { valor: 0 } });
  T.S.f = {};
  T.S.l = { a: L("a", { desc: "Roupa", valor: 200, data: "2026-12-20", forma: "Cartão Itaú", cat: "Roupa" }) };
  const p = T.plano("2027-01");
  assert.equal(p.guardar, 300);
  assert.equal(p.t.cardLivre, 200);
  perto(p.disp, p.base - 300 - 200);
});

test("o mês acompanha o salário: com salário no dia 5, 02/12 ainda é novembro", () => {
  const T = app("2026-12-02T12:00:00");
  T.config({ diaSal: 5, gas: { valor: 0 } });
  assert.equal(T.mesConta({ tipo: "gasto", forma: "Pix", data: "2026-12-02" }), "2026-11");
  assert.equal(T.mesConta({ tipo: "gasto", forma: "Pix", data: "2026-12-05" }), "2026-12");
  assert.equal(T.plano("2026-11").dias, 3);   // 02, 03 e 04/12 até o próximo salário
});

test("com início do controle em dezembro, o app já abre em dezembro em 28/11", () => {
  const T = app("2026-11-28T12:00:00");
  T.config({ diaSal: 5, inicio: "2026-12", gas: { valor: 0 } });
  assert.equal(T.mesAtual(), "2026-12");
  assert.equal(T.plano("2026-12").dias, 31);   // de 05/12 a 04/01
});

test("a 1ª parcela do 13º (30/11) entra no primeiro mês controlado, dezembro", () => {
  const T = app("2026-11-28T12:00:00");
  T.config({ sal: 3000, vt: 0, va: 0, diaSal: 5, inicio: "2026-12", casaAuto: false, gas: { valor: 0 } });
  T.S.l = {}; T.S.f = {};
  const dez = T.tot("2026-12"), nov = T.tot("2026-11");
  perto(dez.ent13Antes, 1500);
  const h12 = T.holerite("2026-12");
  perto(dez.ent, h12.recebo - h12.t13 + 1500);            // a 2ª parcela (20/12) fica para janeiro
  perto(nov.ent, T.holerite("2026-11").recebo - 1500);   // não conta duas vezes
  perto(T.tot("2027-01").ent13Dez, h12.t13);
});

test("mês que passou do à toa desconta do à toa do mês seguinte; o separar não muda", () => {
  const T = app("2026-12-06T12:00:00");
  T.config({ sal: 3000, vt: 0, va: 0, treze: false, diaSal: 5, inicio: "2026-12", casaAuto: false, gas: { valor: 0 } });
  T.S.f = {}; T.S.d = {};
  T.S.l = { a: L("a", { desc: "Compra", valor: 4000, data: "2026-12-06", forma: "Pix", cat: "Outros" }) };
  const dez = T.plano("2026-12"), jan = T.plano("2027-01");
  assert.ok(dez.disp < 0);
  assert.equal(jan.t.faltouAnt, Math.round(-dez.disp * 100) / 100);
  const semCarry = T.plano("2027-01", true, true);
  assert.equal(jan.guardar, semCarry.guardar);
  perto(jan.livreTot, semCarry.livreTot + dez.disp);
});

test("gasto lançado antes do início do controle conta no primeiro mês (dezembro)", () => {
  const T = app("2026-11-28T12:00:00");
  T.config({ diaSal: 5, inicio: "2026-12", fech: { itau: 5, nubank: 8, outro: 5 }, gas: { valor: 0 } });
  assert.equal(T.mesConta({ tipo: "gasto", forma: "Pix", data: "2026-11-28", parc: 1 }), "2026-12");
  assert.equal(T.mesConta({ tipo: "gasto", forma: "Cartão Itaú", data: "2026-11-03", parc: 1 }), "2026-11");   // fatura de novembro continua em novembro
});

test("passar para a mãe: casa + faturas do mês", () => {
  const T = app("2026-11-28T12:00:00");
  T.config({ sal: 3000, vt: 0, va: 0, treze: false, casaV: 400, mae: { ativo: true, nome: "Mãe", pago: { "2027-01": { casa: true } } }, gas: { valor: 0 } });
  T.S.l = {}; T.S.f = { "f_2027-01": { itau: 500, nubank: 300 } };
  const it = T.maeItens("2027-01");
  assert.equal(it.reduce((s, i) => s + i.v, 0), 1200);
  assert.equal(it.find((i) => i.id === "casa").ok, true);
  assert.equal(it.find((i) => i.id === "itau").ok, false);
});

test("passar para a mãe: pagamento parcial mostra quanto falta", () => {
  const T = app("2026-11-28T12:00:00");
  T.config({ sal: 3000, vt: 0, va: 0, treze: false, casaV: 400, mae: { ativo: true, nome: "Mãe", pago: { "2027-01": { itau: 200 } } }, gas: { valor: 0 } });
  T.S.l = {}; T.S.f = { "f_2027-01": { itau: 500 } };
  const i = T.maeItens("2027-01").find((x) => x.id === "itau");
  assert.equal(i.pago, 200);
  assert.equal(i.falta, 300);
  assert.equal(i.ok, false);
});

test("gasolina segue o mês do salário: abastecer em 29/11 conta na 1ª quinzena de dezembro", () => {
  const T = app("2026-11-29T12:00:00");
  T.config({ diaSal: 5, inicio: "2026-12", gas: { valor: 200, forma: "Pix", desde: "2026-11-16", skip: {} } });
  T.S.l = { a: L("a", { desc: "Abastecimento", valor: 200, data: "2026-11-29", forma: "Pix", cat: "Gasolina" }) };
  const g = T.gasMes("2026-12");
  assert.equal(g.q[0].ls.length, 1);
  const t = T.tot("2026-12");
  assert.equal(t.gasPix + t.gasRes, 400);       // dezembro desconta o fixo de 400, com o lançado de 29/11 dentro dele
  assert.equal(T.gasPerguntas().length, 0);
});

test("gasolina no cartão: abastecer em novembro vai na fatura de dezembro, com o resto como previsto", () => {
  const T = app("2026-11-29T12:00:00");
  T.config({ diaSal: 5, inicio: "2026-12", fech: { itau: 5, nubank: 8, outro: 5 }, gas: { valor: 200, forma: "Cartão Itaú", desde: "2026-11-16", skip: {} } });
  T.S.l = { a: L("a", { desc: "Abastecimento", valor: 180, data: "2026-11-20", forma: "Cartão Itaú", cat: "Gasolina" }) };
  T.S.f = {};
  const t = T.tot("2026-12");
  assert.equal(t.card.itau.nov, 180);           // o abastecimento de 20/11 está na fatura de dezembro
  assert.equal(t.card.itau.prev, 220);          // e o que falta dos 400 fica previsto dentro dela
  assert.equal(t.gasRes, 0);                     // não sai do salário de novo
  assert.equal(T.maeItens("2026-12").find((i) => i.id === "itau").v, 400);
  T.S.f = { "f_2026-12": { itau: 0, itauTotal: 500 } };
  assert.equal(T.tot("2026-12").card.itau.prev, 220);    // fatura real lançada, mas ainda dá para abastecer até fechar (05/12)
  const T2 = app("2026-12-06T12:00:00");
  T2.config({ diaSal: 5, inicio: "2026-12", fech: { itau: 5, nubank: 8, outro: 5 }, gas: { valor: 200, forma: "Cartão Itaú", desde: "2026-11-16", skip: {} } });
  T2.S.l = T.S.l; T2.S.f = T.S.f;
  assert.equal(T2.tot("2026-12").card.itau.prev || 0, 0); // depois que fecha, o previsto some
});

test("13º proporcional no ano da admissão (5 de março = 10/12)", () => {
  const T = app("2026-11-29T12:00:00");
  T.config({ sal: 3000, vt: 0, va: 0, treze: true, admissao: "2026-03-05", gas: { valor: 0 } });
  assert.equal(T.holerite("2026-11").t13, 1250);          // 3000 × 10/12 = 2500, metade em novembro
  const d = T.holerite("2026-12");
  assert.equal(d.B13, 2500);
  assert.ok(d.t13 > 1000 && d.t13 < 1250);                 // 2ª parcela = 1250 − INSS do 13º
  T.config({ sal: 3000, vt: 0, va: 0, treze: true, admissao: "2026-03-20", gas: { valor: 0 } });
  assert.equal(T.holerite("2026-11").t13, 1125);          // março com só 12 dias não conta: 9/12
});

test("com a fatura total real, abastecer até o fechamento só troca o previsto pelo real", () => {
  const T = app("2026-11-29T12:00:00");
  T.config({ sal: 3000, vt: 0, va: 0, treze: false, diaSal: 5, inicio: "2026-12", fech: { itau: 5, nubank: 8, outro: 5 }, gas: { valor: 200, forma: "Cartão Itaú", desde: "2026-11-16", skip: {} } });
  T.S.f = { "f_2026-12": { itau: 0, itauTotal: 2090, itauIds: ["a"] } };
  T.S.l = { a: L("a", { desc: "Abastecimento", valor: 200, data: "2026-11-10", forma: "Cartão Itaú", cat: "Gasolina" }) };
  const p1 = T.plano("2026-12"), t1 = T.tot("2026-12");
  T.S.l.b = L("b", { desc: "Abastecimento", valor: 200, data: "2026-11-30", forma: "Cartão Itaú", cat: "Gasolina" });
  for (const k in T.MEMO) delete T.MEMO[k];
  const p2 = T.plano("2026-12"), t2 = T.tot("2026-12");
  const fat = (t) => t.card.itau.ant + t.card.itau.nov + (t.card.itau.prev || 0);
  assert.equal(fat(t1), 2290);   // 2090 do banco + 200 previstos
  assert.equal(fat(t2), 2290);   // 2090 + 200 abastecidos, previsto zerou
  assert.equal(Math.round(p2.disp * 100), Math.round(p1.disp * 100));
});

test("separar escolhido para o mês: gastar à toa cai 1 por 1", () => {
  const T = app("2026-12-06T12:00:00");
  T.config({ sal: 3000, vt: 0, va: 0, treze: false, gas: { valor: 0 }, guardarMes: { "2026-12": { div: 300, inv: 500 } } });
  T.S.l = {}; T.S.f = {}; T.S.d = { x: { id: "x", banco: "X", saldo: 1000, ordem: 1 } };
  const p1 = T.plano("2026-12");
  assert.equal(p1.guardar, 800);
  T.S.l.a = L("a", { desc: "Lanche", valor: 100, data: "2026-12-06", forma: "Pix", cat: "Lanche / Restaurante" });
  const p2 = T.plano("2026-12");
  assert.equal(p2.guardar, 800);
  assert.equal(Math.round((p1.disp - p2.disp) * 100), 10000);
});

test("gastou além do à toa: sai primeiro da reserva, depois das dívidas", () => {
  const T = app("2026-12-06T12:00:00");
  T.config({ sal: 3000, vt: 0, va: 0, treze: false, diaSal: 5, casaAuto: false, gas: { valor: 0 }, guardarMes: { "2026-12": { div: 300, inv: 200 } } });
  T.S.f = {}; T.S.d = { x: { id: "x", banco: "X", saldo: 5000, ordem: 1 } }; T.S.l = {};
  const livre = T.plano("2026-12").disp;
  T.S.l.a = L("a", { desc: "Compra", valor: livre + 250, data: "2026-12-06", forma: "Pix", cat: "Outros" });
  const p = T.plano("2026-12");
  perto(p.comeuInv, 200); perto(p.comeuDiv, 50); perto(p.div, 250); perto(p.inv, 0); perto(p.disp, 0);
});

test("fatura total real: compra lançada depois soma por cima", () => {
  const T = app("2026-11-29T12:00:00");
  T.config({ diaSal: 5, inicio: "2026-12", fech: { itau: 5, nubank: 8, outro: 5 }, gas: { valor: 0 } });
  T.S.l = { a: L("a", { desc: "Antes", valor: 100, data: "2026-11-20", forma: "Cartão Itaú", cat: "Outros" }) };
  T.S.f = { "f_2026-12": { itau: 1900, itauTotal: 2000, itauIds: ["a"] } };
  let t = T.tot("2026-12");
  assert.equal(t.card.itau.ant + t.card.itau.nov, 2000);
  T.S.l.b = L("b", { desc: "Depois", valor: 21, data: "2026-11-29", forma: "Cartão Itaú", cat: "Outros" });
  t = T.tot("2026-12");
  assert.equal(Math.round((t.card.itau.ant + t.card.itau.nov) * 100), 202100);
  assert.equal(t.card.itau.depois, 21);
});

test("mês pela fatura: Pix à toa depois do salário conta no mês da próxima fatura", () => {
  const T = app("2026-12-10T12:00:00");
  T.config({ diaSal: 5, mesFatura: true, gas: { valor: 0 } });
  const pix = L("p", { desc: "Lanche", valor: 30, data: "2026-12-10", forma: "Pix", cat: "Lanche / Restaurante" });
  assert.equal(T.mesConta(pix), "2027-01");
  const div = L("d", { desc: "Pagamento", valor: 50, data: "2026-12-10", forma: "Pix", cat: "Dívidas" });
  assert.equal(T.mesConta(div), "2026-12");          // pagamento de dívida é do salário do mês
  T.config({ diaSal: 5, mesFatura: false, gas: { valor: 0 } });
  assert.equal(T.mesConta(pix), "2026-12");
});

test("férias pagas adiantado: dias e vales saem do salário do mês do desconto", () => {
  const T = app("2026-12-24T12:00:00");
  const base = { sal: 3100, vt: 10, va: 30, gas: { valor: 0 } };
  T.config(base); const a = T.holerite("2027-02");
  T.config({ ...base, mesAj: { "2027-02": { ferias: { dias: 7, base: 31, uteis: 4, ini: "2026-12-25", fim: "2026-12-31", pago: 800 } } } });
  const d = T.holerite("2027-02");
  perto(d.ferDesc, 700);
  perto(d.N, 2400);
  perto(d.liqCheio, a.liq);
  perto(a.recebo - d.recebo, a.liq - d.liq + 4 * 40);
});

test("metas de compra saem só do à toa: contas, dívidas e reserva não mudam", () => {
  const T = app("2026-12-24T12:00:00");
  const base = { sal: 3000, vt: 10, va: 30, gas: { valor: 0 }, inicio: "2026-12" };
  T.S.d = { d_a: { id: "d_a", banco: "X", saldo: 5000, ordem: 1 } };
  T.config(base); const a = T.plano("2027-02");
  T.config({ ...base, pctMeta: 50, metas: { m1: { nome: "Notebook", valor: 9000, guardado: 0, ordem: 1 } } });
  const b = T.plano("2027-02");
  perto(b.div, a.div); perto(b.inv, a.inv); perto(b.base, a.base);
  assert.ok(b.meta > 0); perto(b.meta + b.disp, a.disp);
  const cr = T.cronoMetas(); perto(Object.values(cr.por).reduce((s, v) => s + v, 0), 9000);
  assert.ok(cr.ms[0].fim); perto(T.plano("2031-06").meta, 0);
});

test("aumento de salário só vale do mês escolhido em diante", () => {
  const T = app("2026-12-24T12:00:00");
  const base = { sal: 3000, vt: 10, va: 30, gas: { valor: 0 } };
  T.config(base); const jan = T.holerite("2027-01").recebo, fev = T.holerite("2027-02").recebo;
  T.config({ ...base, ...T.novoSalario({ sal: 3000 }, 4000, "2027-03", "2027-01") });
  perto(T.holerite("2027-01").recebo, jan); perto(T.holerite("2027-02").recebo, fev);
  assert.equal(T.holerite("2027-03").B, 4000); assert.equal(T.holerite("2028-01").B, 4000);
  // tentar um mês que já passou: vai para o próximo salário
  assert.equal(JSON.stringify(T.novoSalario({ sal: 3000 }, 4000, "2026-10", "2027-01").salHist), '{"2027-01":4000}');
  // segundo aumento não apaga o primeiro
  assert.equal(JSON.stringify(T.novoSalario({ sal: 3000, salHist: { "2027-03": 4000 } }, 5000, "2027-09", "2027-06").salHist), '{"2027-03":4000,"2027-09":5000}');
  // voltar ao valor antigo cancela o aumento que ainda não começou
  assert.equal(JSON.stringify(T.novoSalario({ sal: 3000, salHist: { "2027-03": 4000 } }, 3000, "2027-03", "2027-01").salHist), "{}");
});

test("falta dinheiro: avisa quanto e para de avisar depois de separar", () => {
  const T = app("2026-12-24T12:00:00");
  const base = { sal: 3000, vt: 0, va: 0, gas: { valor: 0 }, inicio: "2026-12", mesFatura: true };
  T.S.l = { l_x: { id: "l_x", tipo: "gasto", desc: "Conta grande", valor: 2600, data: "2027-02-10", forma: "Pix agendado", cat: "Outros", parc: 1, fixo: false, mes: "2027-02" } };
  T.config(base); const f = T.faltaDinheiro();
  assert.equal(f.ym, "2027-02"); perto(f.falta, -T.plano("2027-02").disp);
  const jan = T.plano("2027-01").t.ent;
  T.config({ ...base, sepFalta: { "2027-02": { "2027-01": f.falta } } });
  assert.equal(T.faltaDinheiro(), null); perto(jan - T.plano("2027-01").t.ent, f.falta);
});
