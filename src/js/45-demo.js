/* ---------- dados fictícios para a demonstração (GitHub Pages) ---------- */
function demoDados(){
  const cur=ymOf(hoje()),p=addM(cur,-1),n=addM(cur,1),d=(ym,dia)=>ym+"-"+pad(Math.min(dia,dim(ym)));
  const L=(id,desc,valor,data,cat,forma,extra={})=>({id:"l_demo"+id,tipo:"gasto",desc,valor,data,cat,forma,parc:1,fixo:false,...extra});
  const ls=[
    L(1,"Internet",99.9,d(p,5),"Celular / Internet","Pix",{fixo:true}),L(2,"Plano do celular",45,d(p,10),"Celular / Internet","Pix",{fixo:true}),
    L(3,"Academia",89.9,d(p,8),"Cuidados pessoais","Pix agendado",{fixo:true}),L(4,"Streaming",39.9,d(p,12),"Assinaturas","Cartão Nubank",{fixo:true}),
    L(5,"Supermercado do bairro",312.4,d(p,6),"Mercado / Comida","Cartão Itaú"),L(6,"Abastecimento",200,d(p,4),"Gasolina","Pix"),L(7,"Abastecimento",200,d(p,19),"Gasolina","Pix"),
    L(8,"Pizza com amigos",86,d(p,22),"Lanche / Restaurante","Pix"),L(9,"Tênis de corrida",480,d(p,14),"Tênis / Calçado","Cartão Nubank",{parc:4,valor:120}),
    L(10,"Supermercado do bairro",268.7,d(cur,3),"Mercado / Comida","Cartão Itaú"),L(11,"Abastecimento",200,d(cur,2),"Gasolina","Pix"),L(12,"Abastecimento extra (viagem)",120,d(cur,9),"Gasolina","Pix"),
    L(13,"Lanche",32.5,d(cur,4),"Lanche / Restaurante","Pix"),L(14,"Farmácia",54.8,d(cur,6),"Saúde / Farmácia","Débito"),L(15,"Cinema",48,d(cur,7),"Lazer / Rolê","Cartão Nubank"),
    {id:"l_demo16",tipo:"entrada",desc:"Freela de desenho técnico",valor:350,data:d(cur,5),cat:"Salário extra / Freela",forma:"Entrada",parc:1,fixo:false}];
  const l={};for(const x of ls){if(x.parc>1)x.valor=r2(x.valor);l[x.id]=x}
  const f={["f_"+p]:{itau:640,nubank:410},["f_"+cur]:{itau:380,nubank:290},["f_"+n]:{itau:180,nubank:150},["f_"+addM(cur,2)]:{itau:90,nubank:150}};
  const dv={d_demo1:{id:"d_demo1",banco:"Loja de departamento",tipo:"Cartão de loja",saldo:860,juros:9,ordem:1,pago:false},d_demo2:{id:"d_demo2",banco:"Banco Exemplo",tipo:"Empréstimo",saldo:1900,juros:4.5,ordem:2,pago:false}};
  const i={i_demo1:{id:"i_demo1",nome:"Caixinha Turbo",app:"Nubank",tipo:"reserva",valor:650,pct:115}};
  return{cfg:{...DEF,sal:3200,vt:12,va:30,diaSal:5,casaV:400,casaDia:6,saldoConta:1450,saldoContaEm:hoje(),gas:{valor:200,forma:"Pix",desde:d(p,1),skip:{}},seedVer:"v2"},l,d:dv,i,f};
}
