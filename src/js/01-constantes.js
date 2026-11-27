/* ---------- constantes ---------- */
const CATS=["Gasolina","Mercado / Comida","Lanche / Restaurante","Bebida","Roupa","Tênis / Calçado","Lazer / Rolê","Saúde / Farmácia","Transporte / Uber","Casa / Contas","Celular / Internet","Assinaturas","Eletrônicos","Presente","Estudo / Faculdade","Cuidados pessoais","Carro / Moto (manutenção)","Outros"];
const CATX=["Dívidas","Investimento"];
const CATS_E=["Salário extra / Freela","Venda","Hora extra","Presente / Pix recebido","Outros"];
const ESS0=new Set(["Gasolina","Mercado / Comida","Saúde / Farmácia","Transporte / Uber","Casa / Contas","Celular / Internet","Estudo / Faculdade","Carro / Moto (manutenção)"]);
const FORMAS=["Pix","Pix agendado","Cartão Itaú","Cartão Nubank","Outro cartão","Débito","Dinheiro"];
const CARD=f=>/^(Cartão|Itaú)/.test(f||"");
const CK=f=>/Itaú/.test(f)?"itau":/Nubank/.test(f)?"nubank":"outro";
const CNOME={itau:"Cartão Itaú",nubank:"Cartão Nubank",outro:"Outro cartão"};
const AGEND=f=>/agendado/i.test(f||"");
const KW=[["Gasolina",/posto|gasolin|combust|etanol|diesel|shell|ipiranga|petrobras/],["Mercado / Comida",/mercad|supermerc|atacad|assa[ií]|feira|padaria|a[çc]ougue|hortifr|carne|p[ãa]o\b/],["Bebida",/cervej|bebida|distribuid|refri|heineken|skol|brahma|chopp|whisky|vodka|\bbar\b/],["Lanche / Restaurante",/ifood|lanche|restaur|pizza|hamb[uú]rg|a[çc]a[ií]|pastel|sorvet|espetinho|marmit|burger|delivery/],["Casa / Contas",/aluguel|condom[ií]n|iptu|reforma|\bluz\b|energia|equatorial|[áa]gua|saneago|g[áa]s\b/],["Celular / Internet",/internet|celular|vivo|claro|\btim\b|\boi\b|recarga|claude|chatgpt/],["Transporte / Uber",/uber|\b99\b|[ôo]nibus|passagem|estacion|ped[áa]gio/],["Carro / Moto (manutenção)",/mec[âa]nic|pneu|oficina|ipva|[óo]leo|moto|carro|revis[ãa]o/],["Estudo / Faculdade",/ifg|faculdad|livro|xerox|c[óo]pia|apostila|curso|matr[ií]cula/],["Saúde / Farmácia",/farm[áa]c|drogar|rem[ée]dio|m[ée]dic|dentist|consulta|exame/],["Lazer / Rolê",/cinema|show|viagem|jogo|steam|festa|ingresso|parque|balada|churrasc|rol[êe]|lazer|skin/],["Roupa",/roupa|camis|cal[çc]a|bermuda|jaqueta|moletom/],["Tênis / Calçado",/t[êe]nis|sapato|chinelo|bota/],["Eletrônicos",/notebook|computador|fone|eletr[ôo]n|placa de v[íi]deo|mouse|teclado|monitor/],["Assinaturas",/netflix|spotify|prime|youtube|disney|hbo|globoplay|deezer|assinatura/],["Cuidados pessoais",/barb|cabel|perfum|cosm[ée]t|academia/],["Presente",/presente|anivers/],["Dívidas",/empr[ée]stim|acordo|serasa|d[ií]vida|quita/],["Investimento",/investim|tesouro|cdb|aporte|caixinha/]];
const MESES=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const FER=["2026-11-02","2026-11-15","2026-11-20","2026-12-25","2027-01-01","2027-03-26","2027-04-21","2027-05-01","2027-09-07","2027-10-12","2027-11-02","2027-11-15","2027-11-20","2027-12-25","2028-01-01","2028-04-14","2028-04-21","2028-05-01","2028-09-07","2028-10-12","2028-11-02","2028-11-15","2028-11-20","2028-12-25"];
const INSS_T=[[1621,.075],[2902.84,.09],[4354.27,.12],[8475.55,.14]];
const IR_T=[[0,0,0],[2428.81,.075,182.16],[2826.66,.15,394.16],[3751.06,.225,675.49],[4664.69,.275,908.73]];
let MKT={selic:13.75,cdi:13.65,desde:"2026-11-05",proxCopom:"2026-12-09",turbo:115,turboLimite:5000,turboMov:900,fonte:"Banco Central — decisão do Copom de 04/11/2026",atualizado:"2026-11-27"};

