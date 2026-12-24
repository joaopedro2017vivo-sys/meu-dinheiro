# Meu Dinheiro

Controle financeiro pessoal feito para a vida real de quem recebe salário CLT, paga fatura de cartão, abastece toda quinzena e ajuda em casa. O app calcula o holerite sozinho, coloca cada compra na fatura certa e responde todo dia a pergunta que importa: **quanto eu ainda posso gastar hoje?**

**[Abrir a demonstração](https://joaopedro2017vivo-sys.github.io/meu-dinheiro/)** (dados fictícios; o que você mudar fica só no seu navegador)

<p align="center">
  <img src="docs/img/inicio.png" alt="Tela inicial com o quanto pode gastar hoje e o mapa do mês" width="780">
</p>
<p align="center">
  <img src="docs/img/celular-inicio.png" alt="Tela inicial no celular" width="260">
  <img src="docs/img/celular-gasolina.png" alt="Gasolina por quinzena no celular" width="260">
</p>

## O que ele faz

| | |
|---|---|
| **Pode gastar hoje** | O que sobra do mês, já sem contas, ajuda em casa e o que você decidiu guardar, dividido pelos dias que faltam. |
| **Mapa do mês** | Uma régua só, mostrando para onde vai cada real que entra: casa, faturas, fixos, gasolina, dívidas, reserva e o livre. |
| **Holerite automático** | Salário líquido com INSS progressivo e IR de 2026 (isenção até R$ 5 mil), vales pelos dias úteis do período (transporte retroativo, alimentação do período atual, com feriados), 13º proporcional à admissão em novembro e dezembro, horas extras com DSR e faltas. Valor real que caiu na conta substitui a conta do app. |
| **Faturas pelo fechamento** | Cada compra no cartão cai na fatura certa pelo dia de fechamento; compra parcelada é lançada uma vez só. |
| **Gasolina** | Valor fixo por mês. No cartão, o que falta abastecer fica como "gasolina prevista" dentro da fatura. Botão "Abasteci", outro valor, mudar valor e desfazer; se a quinzena acabar sem lançamento, o app pergunta. |
| **Ajuda em casa e quem paga** | Valor fixo ou % do que recebe. Se outra pessoa paga os cartões, o app mostra quanto passar para ela, com pagamento parcial. |
| **Fatura total real** | Lance o valor que o banco mostra: a fatura fica fixa e as compras lançadas depois só se encaixam nela. |
| **Quanto separar** | Dívidas e reserva aparecem no Início. Depois que o salário cai, dá para mudar o valor do mês. |
| **Recebi o salário** | Botão que aparece 3 dias antes do salário (ele cai antes quando o dia é fim de semana). Você confirma quanto caiu; o app libera o mês, acerta a diferença e mostra o passo a passo com botões: passei para quem paga as contas, paguei cada dívida, mandei a reserva para a Caixinha. Cada marcação sai do saldo da conta. |
| **Dia do salário** | No dia em que o salário cai, o Início mostra o passo a passo: quanto passar para quem paga os cartões, quanto separar para dívidas e reserva e quanto fica para gastar. |
| **Fechar o mês** | Nos últimos dias do mês, um resumo do que gastou, separou e sobrou, com um botão para mandar a sobra para a reserva. |
| **IA para dúvidas** | Aba IA: você pergunta ("quanto posso gastar hoje?") e ela responde com os seus números do momento. Só responde: não altera nada. Funciona no app dentro do Claude; na demonstração fica desligada. |
| **Exportar gastos** | Relatórios em PDF ou Excel gerados no próprio app (sem bibliotecas): um para quem paga os cartões (cada fatura com todas as compras, ajuda em casa, quanto já foi passado e quanto falta) e outro com todos os seus gastos, por categoria e forma de pagamento, e para onde vai o dinheiro do mês. |
| **Dívidas** | Fila de pagamento, o que pagar no mês (com botão "Paguei", inclusive o resto de um pagamento parcial) e quanto já foi quitado. |
| **Cartões** | Só a fatura do mês: total, situação (aberta, fechada, paga) e cada compra que está nela, para conferir com o app do banco. |
| **Cabe no à toa?** | Ao lançar um gasto, o app diz na hora se ele cabe no à toa do mês em que conta, e quanto passa se não couber. |
| **Uma tela, um mês** | Cada aba mostra só o mês que você está vendo; para outro mês, use ‹ › no topo. A meta de viver de renda fica recolhida em Investir. |
| **Falta dinheiro** | Quando um dos próximos meses não fecha, o Início mostra em destaque quanto tirar a mais e de onde. |
| **Metas de compra** | Notebook, tablet: guarda uma parte do à toa e mostra em que mês dá para comprar, à vista ou parcelado, sem mexer nas contas, dívidas e reserva. |
| **Investir** | Olha os próximos 35 dias (salário, faturas, Pix agendados) e diz se dá para aplicar, se precisa resgatar ou se é melhor não mexer, e em qual fase você está: quitar dívidas, montar reserva ou longo prazo. |
| **Próximos meses** | Sobra prevista nos próximos 12 meses com parcelas, fixos e agendados. |

<p align="center">
  <img src="docs/img/plano.png" alt="Plano do mês" width="390">
  <img src="docs/img/dividas.png" alt="Dívidas e cronograma" width="390">
</p>

## Como as contas funcionam

**Plano do mês**

```
entra (salário líquido + vales + extras)
− faturas de cartão − fixos − gasolina − ajuda em casa
= sobra depois das contas
  separar = o menor entre 20% do que entra e 50% da sobra
            (enquanto houver dívida, 75% disso vai para ela)
  livre   = sobra − separar − o que passou do à toa no mês anterior
pode gastar hoje = (livre − o que já gastou no Pix/débito) ÷ dias que faltam
```

Todas as porcentagens mudam em Ajustes.

**Fatura do cartão:** compra feita no dia do fechamento ou depois entra na fatura do mês seguinte; antes, na do mês.

**Aperto sai do à toa:** o valor de separar não muda com os gastos; se faltar, sai do à toa, e o que passar vai para o à toa do mês seguinte.

**13º:** a 1ª parcela entra no mês do salário de dezembro; a 2ª (20/12) chega depois das contas e fica para janeiro (dá para mudar em Ajustes).

**Mês pela fatura (opcional):** depois que o salário cai, a tela principal mostra o mês da fatura que você está enchendo; gasto à toa no cartão ou no Pix sai do à toa dessa fatura.

**Mês do salário:** o mês vai do dia do salário até a véspera do próximo; o salário do dia 5 paga as faturas do que foi gasto antes.

**Gasolina:** um valor fixo por mês (2 abastecimentos). No cartão, os abastecimentos entre um fechamento e outro vão na fatura, e o que ainda falta fica previsto dentro dela. Só o que passar do fixo pesa a mais.

As regras estão cobertas por testes em [`tests/calculos.test.mjs`](tests/calculos.test.mjs).

## Estrutura

```
scripts/
  resumo.mjs        resumo do mês em texto a partir dos dados exportados (usado no lembrete)
src/
  index.html        esqueleto da página (topo, abas, barra do celular)
  styles.css        visual: cartões, mapa do mês, tema claro e escuro
  js/
    01-constantes   categorias, formas de pagamento, tabelas INSS/IR, feriados
    02-util         datas, moeda, formatação
    03-estado       dados em memória e salvamento
    04-holerite     salário líquido, vales, 13º, horas extras
    05-motor        em que mês cada lançamento conta, totais e plano do mês
    055-gasolina    abastecimentos por quinzena e perguntas
    06-dividas      fila e cronograma
    07-investir     fase, fluxo de caixa de 35 dias, aplicar ou resgatar
    08-avisos       alertas automáticos
    20-telas        todas as telas
    30-rotas        navegação
    40-eventos      cliques e formulários
    45-demo         dados fictícios da demonstração
    50-dados        carregar e sincronizar
scripts/build.mjs   junta tudo num único HTML (dist/)
tests/              testes das contas (node --test)
```

Sem frameworks e sem dependências: HTML, CSS e JavaScript puros, num arquivo só depois do build.

## Rodar no seu computador

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
node --test               # roda os testes
node scripts/build.mjs    # gera dist/index.html (demonstração) e dist/app.html
```

Depois é só abrir `dist/index.html` no navegador.

A cada envio para a branch `main`, o GitHub Actions roda os testes, gera o build e publica a demonstração no GitHub Pages.

## Privacidade

Este repositório tem só código e dados fictícios. A versão de uso pessoal roda no Claude, com os dados guardados na conta do usuário. Na demonstração, tudo fica no `localStorage` do navegador de quem abre.

## Aviso

As sugestões de investimento seguem uma regra geral (dívidas → reserva → longo prazo) e não são recomendação de consultor. As tabelas de INSS e IR são as de 2026.

## Autor

**João Pedro Monteiro de Azevedo**, estudante de Engenharia Civil no IFG, em Formosa (GO). Projeto feito com a ajuda do [Claude](https://claude.ai).

Licença [MIT](LICENSE).
