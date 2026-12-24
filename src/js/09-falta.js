/* ---------- precisa de dinheiro a mais ----------
   Olha o mês atual e os 5 seguintes: se as contas passam do que entra, diz quanto falta e de onde tirar.
   cfg.sepFalta {mês que falta:{mês de onde saiu:valor}} guarda o que você já separou. */
function sepFalta(ym){let entra=0,sai=0;for(const[para,o]of Object.entries(cfg().sepFalta||{}))for(const[de,v]of Object.entries(o||{})){if(para===ym)entra+=+v||0;if(de===ym)sai+=+v||0}return{entra:r2(entra),sai:r2(sai)}}
function faltaDinheiro(){
  if(!cfg().sal)return null;const ini=mesVer();
  for(let k=0;k<6;k++){const ym=addM(ini,k),p=plano(ym,true);if(p.disp<-0.5){
    const falta=r2(-p.disp),res=carteira().res,op=[];
    if(k>0){const a=plano(ini,true),folga=r2(Math.max(0,a.disp)+a.meta+a.inv),v1=Math.min(falta,folga),v2=r2(Math.min(falta-v1,a.div));
      if(v1>0.5)op.push(`Separe ${R(v1)} do que sobra de ${MESES[+ini.slice(5)-1].toLowerCase()}, antes de gastar ou investir.`);
      if(v2>0.5)op.push(`Pague ${R(v2)} a menos de dívida em ${MESES[+ini.slice(5)-1].toLowerCase()} e guarde esse valor.`)}
    if(res>0.5)op.push(`${op.length?"Ou tire":"Tire"} ${R(Math.min(falta,res))} da reserva (você tem ${R(res)}).`);
    if(res<falta&&!op.some(x=>/Separe|Pague/.test(x)))op.push(`${res>0.5?`Ainda faltam ${R(falta-res)}: `:""}corte gasto ou consiga uma renda extra até ${dBR(diaSalDe(ym)).slice(0,5)}.`);
    return{ym,falta,op,podeSeparar:k>0,de:ini}}}
  return null;
}
