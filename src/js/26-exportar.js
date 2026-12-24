/* ---------- Exportar: relatório para a mãe e relatório dos meus gastos, em Excel ou PDF ---------- */
let expMes=null;

/* ===== dados ===== */
function expFatura(ym,k){
  const t=tot(ym),ct=t.card[k],fa=FAT(ym),real=+fa[k+"Total"]||0;
  const compras=ocorr(ym).filter(o=>o.card&&o.l.tipo!=="entrada"&&CK(o.l.forma)===k).map(o=>({data:o.l.data,desc:o.l.desc||"",cat:o.l.cat||"",parc:o.n>1?o.k+"/"+o.n:"",fixo:!!o.l.fixo,valor:o.valor})).sort((a,b)=>a.data<b.data?-1:1);
  const extras=[];
  if(ct.ant>0.004)extras.push({desc:real?"Restante do total do banco (parcelas e compras não lançadas)":"Parcelas e saldo de faturas anteriores",valor:ct.ant});
  if(ct.prev>0.004)extras.push({desc:"Gasolina prevista (abastecer até fechar)",valor:ct.prev});
  return{k,nome:CNOME[k],compras,extras,total:fatV(t,k),real,depois:ct.depois||0,fecha:fechaEm(ym,k),vence:venceEm(ym,k),janela:janelaFatura(ym,k)};
}
function expMae(ym){
  const M=MAE(),it=maeItens(ym),t=tot(ym),pg=M.pago[ym]||{};
  const fats=["itau","nubank","outro"].map(k=>expFatura(ym,k)).filter(f=>f.total>0.004);
  const casa=it.find(i=>i.id==="casa");
  const total=it.reduce((s,i)=>s+i.v,0),pago=it.reduce((s,i)=>s+i.pago,0);
  return{ym,quem:M.nome||"Mãe",fats,casa,it,total,pago,falta:r2(total-pago),dia:diaSalDe(ym)};
}
function expMeu(ym){
  const pl=plano(ym),t=pl.t,c=cfg(),tipo=c.tipoCat||{};
  const gastos=ocorr(ym).filter(o=>o.l.tipo!=="entrada"&&o.l.cat!=="Investimento").map(o=>({data:o.l.data,desc:o.l.desc||"",cat:o.l.cat||"Outros",tipo:tipo[o.l.cat]||"",forma:o.l.forma||"",fatura:o.card?`${CNOME[CK(o.l.forma)].replace("Cartão ","")} ${dBR(venceEm(ym,CK(o.l.forma))).slice(0,5)}`:"",parc:o.n>1?o.k+"/"+o.n:o.l.fixo?"fixo":"",valor:o.valor,card:o.card})).sort((a,b)=>a.data<b.data?-1:1);
  const porCat={},porForma={};for(const g of gastos){porCat[g.cat]=(porCat[g.cat]||0)+g.valor;porForma[g.forma]=(porForma[g.forma]||0)+g.valor}
  const M=MAE(),mae=M.ativo?expMae(ym):null;
  const meuPix=gastos.filter(g=>!g.card);
  return{ym,pl,t,gastos,porCat:Object.entries(porCat).sort((a,b)=>b[1]-a[1]),porForma:Object.entries(porForma).sort((a,b)=>b[1]-a[1]),total:gastos.reduce((s,g)=>s+g.valor,0),mae,meuPix,meuPixTot:meuPix.reduce((s,g)=>s+g.valor,0)};
}

/* ===== XLSX (zip sem compressão, escrito à mão) ===== */
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zipar(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  for(const f of files){const nm=enc.encode(f.name),d=typeof f.data==="string"?enc.encode(f.data):f.data,crc=crc32(d);
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);
    parts.push(new Uint8Array(h.buffer),nm,d);
    const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint32(16,crc,true);ch.setUint32(20,d.length,true);ch.setUint32(24,d.length,true);ch.setUint16(28,nm.length,true);ch.setUint32(42,off,true);
    cen.push(new Uint8Array(ch.buffer),nm);off+=30+nm.length+d.length}
  const cs=cen.reduce((s,x)=>s+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,new Uint8Array(e.buffer)])}
const xe=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"");
const colL=i=>{let s="";i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=(i-m-1)/26}return s};
/* célula: string | number | {v, s} — s: 1 negrito, 2 dinheiro, 3 negrito+dinheiro, 4 título, 5 cabeçalho, 6 nota, 7 total (negrito+dinheiro com fundo) , 8 rótulo total */
function xlsx(sheets){
  const sh=sheets.map((s,si)=>{const rows=s.rows.map((r,ri)=>`<row r="${ri+1}">${r.map((c,ci)=>{if(c===null||c===undefined||c==="")return"";const o=typeof c==="object"?c:{v:c};const ref=colL(ci)+(ri+1);const st=o.s?` s="${o.s}"`:typeof o.v==="number"?' s="2"':"";
      return typeof o.v==="number"?`<c r="${ref}"${st}><v>${Math.round(o.v*100)/100}</v></c>`:`<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${xe(o.v)}</t></is></c>`}).join("")}</row>`).join("");
    const cols=s.widths?`<cols>${s.widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols>`:"";
    return`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"${si===0?' tabSelected="1"':""}/></sheetViews>${cols}<sheetData>${rows}</sheetData>${s.filtro?`<autoFilter ref="${s.filtro}"/>`:""}<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`});
  const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;R$&quot; #,##0.00;[Red]-&quot;R$&quot; #,##0.00"/></numFmts>
<fonts count="5"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font><font><b/><sz val="15"/><color rgb="FF1240E0"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><i/><sz val="10"/><color rgb="FF6B7280"/><name val="Arial"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1240E0"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8EDFF"/></patternFill></fill></fills>
<borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="9"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="1" fillId="0" borderId="0" applyNumberFormat="1" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" applyFont="1"/><xf numFmtId="0" fontId="3" fillId="2" borderId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="4" fillId="0" borderId="0" applyFont="1"/><xf numFmtId="164" fontId="1" fillId="3" borderId="0" applyNumberFormat="1" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="1" fillId="3" borderId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const files=[{name:"[Content_Types].xml",data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`},
    {name:"_rels/.rels",data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`},
    {name:"xl/workbook.xml",data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${xe(s.name.slice(0,31))}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")}</sheets></workbook>`},
    {name:"xl/_rels/workbook.xml.rels",data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`},
    {name:"xl/styles.xml",data:styles},...sh.map((d,i)=>({name:`xl/worksheets/sheet${i+1}.xml`,data:d}))];
  return zipar(files);
}

/* ===== PDF (texto e tabelas, Helvetica, escrito à mão) ===== */
const HW={" ":278,"!":278,'"':355,"#":556,"$":556,"%":889,"&":667,"'":191,"(":333,")":333,"*":389,"+":584,",":278,"-":333,".":278,"/":278,":":278,";":278,"<":584,"=":584,">":584,"?":556,"@":1015,"[":278,"]":278,"_":556,"|":260,"º":370,"ª":370,"·":278,"—":1000,"–":556,"✔":556,"→":556,
  I:278,J:500,M:833,W:944,f:278,i:222,j:222,l:222,m:833,r:333,t:278,w:722,y:500,k:500,v:500,x:500,z:500,c:500,s:500,
  A:667,B:667,C:722,D:722,E:667,F:611,G:778,H:722,K:667,L:556,N:722,O:778,P:667,Q:778,R:722,S:667,T:611,U:722,V:667,X:667,Y:667,Z:611};
const cw=(ch,b)=>{const base=ch.normalize("NFD")[0];return(HW[ch]||HW[base]||556)*(b?1.06:1)};
const tw=(s,sz,b)=>[...String(s)].reduce((a,ch)=>a+cw(ch,b),0)*sz/1000;
const WIN={"€":128,"‚":130,"ƒ":131,"„":132,"…":133,"†":134,"‡":135,"ˆ":136,"‰":137,"Š":138,"‹":139,"Œ":140,"Ž":142,"‘":145,"’":146,"“":147,"”":148,"•":149,"–":150,"—":151,"˜":152,"™":153,"š":154,"›":155,"œ":156,"ž":158,"Ÿ":159};
function pdfStr(s){let o="";for(const ch of String(s).replace(/✔/g,"ok").replace(/→/g,"->")){let c=ch.charCodeAt(0);if(WIN[ch])c=WIN[ch];else if(c>255)c=63;const x=String.fromCharCode(c);o+=x==="("||x===")"||x==="\\"?"\\"+x:c<32||c>126?"\\"+c.toString(8).padStart(3,"0"):x}return o}
function corta(s,max,sz,b){s=String(s);if(tw(s,sz,b)<=max)return s;while(s.length&&tw(s+"…",sz,b)>max)s=s.slice(0,-1);return s+"…"}
function novoPDF(titulo){
  const W=595.28,H=841.89,M=40;const pages=[];let ops=null,y=0;
  const doc={W,H,M,
    page(){ops=[];pages.push(ops);y=H-M;doc.text(titulo,M,H-24,8,false,[.42,.45,.5]);doc.text("Meu Dinheiro",W-M-tw("Meu Dinheiro",8),H-24,8,false,[.42,.45,.5]);return doc},
    need(h){if(y-h<M+20)doc.page()},
    text(s,x,yy,sz,b,cor){ops.push(`BT ${cor?cor.join(" ")+" rg ":"0.07 0.09 0.15 rg "}/${b?"F2":"F1"} ${sz} Tf ${x.toFixed(2)} ${yy.toFixed(2)} Td (${pdfStr(s)}) Tj ET`)},
    rect(x,yy,w,h,cor){ops.push(`${cor.join(" ")} rg ${x.toFixed(2)} ${yy.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`)},
    line(x1,y1,x2,y2,cor){ops.push(`${(cor||[.85,.87,.92]).join(" ")} RG 0.6 w ${x1} ${y1.toFixed(2)} m ${x2} ${y2.toFixed(2)} l S`)},
    h1(s){doc.need(30);y-=6;doc.text(s,M,y-14,17,true,[.07,.25,.88]);y-=26},
    h2(s){doc.need(70);y-=8;doc.text(s,M,y-12,12.5,true);y-=18},
    p(s,sz=9.5,cor){const max=W-2*M;const words=String(s).split(" ");let ln="";const out=[];for(const w of words){if(tw(ln?ln+" "+w:w,sz)>max){out.push(ln);ln=w}else ln=ln?ln+" "+w:w}if(ln)out.push(ln);for(const l of out){doc.need(sz+4);doc.text(l,M,y-sz,sz,false,cor);y-=sz+4}y-=2},
    kv(rows){for(const[r,v,b]of rows){doc.need(18);if(b)doc.rect(M,y-15,W-2*M,17,[.91,.93,1]);doc.text(r,M+6,y-11,10,!!b);doc.text(v,W-M-6-tw(v,10,!!b),y-11,10,!!b);y-=17;doc.line(M,y,W-M,y)}y-=6},
    table(cols,rows,tot){const sz=8.6,rh=15;const tot_w=cols.reduce((s,c)=>s+c.w,0),k=(W-2*M)/tot_w;const xs=[];let x=M;for(const c of cols){xs.push(x);x+=c.w*k}
      const head=()=>{doc.need(rh*2);doc.rect(M,y-rh,W-2*M,rh,[.07,.25,.88]);cols.forEach((c,i)=>{const tx=c.r?xs[i]+c.w*k-4-tw(c.t,sz,true):xs[i]+4;doc.text(c.t,tx,y-10.5,sz,true,[1,1,1])});y-=rh};
      head();rows.forEach((r,ri)=>{if(y-rh<M+20){doc.page();head()}if(ri%2)doc.rect(M,y-rh,W-2*M,rh,[.97,.97,.99]);r.forEach((v,i)=>{const c=cols[i],s=corta(v,c.w*k-8,sz);doc.text(s,c.r?xs[i]+c.w*k-4-tw(s,sz):xs[i]+4,y-10.5,sz)});y-=rh});
      if(tot){doc.need(rh);doc.rect(M,y-rh,W-2*M,rh,[.91,.93,1]);doc.text(tot[0],M+4,y-10.5,sz,true);doc.text(tot[1],W-M-4-tw(tot[1],sz,true),y-10.5,sz,true);y-=rh}y-=10},
    gap(h){y-=h},
    blob(){const objs=[];const add=s=>{objs.push(s);return objs.length};
      const f1=add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"),f2=add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
      const pagesId=objs.length+1;add("PAGES");const kids=[];
      pages.forEach((o,i)=>{const s=o.join("\n")+`\nBT 0.42 0.45 0.5 rg /F1 8 Tf ${(W/2-12).toFixed(2)} 22 Td (${i+1} / ${pages.length}) Tj ET`;const cid=add(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`);kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${cid} 0 R >>`))});
      objs[pagesId-1]=`<< /Type /Pages /Kids [${kids.map(k=>k+" 0 R").join(" ")}] /Count ${kids.length} >>`;const cat=add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
      let out="%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";const offs=[];objs.forEach((o,i)=>{offs.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`});const xr=out.length;
      out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n${offs.map(o=>String(o).padStart(10,"0")+" 00000 n \n").join("")}trailer\n<< /Size ${objs.length+1} /Root ${cat} 0 R >>\nstartxref\n${xr}\n%%EOF`;
      const b=new Uint8Array(out.length);for(let i=0;i<out.length;i++)b[i]=out.charCodeAt(i)&255;return new Blob([b])}};
  return doc.page();
}

/* ===== relatórios ===== */
const dd=d=>dBR(d).slice(0,5);
function pdfMae(ym){
  const m=expMae(ym),pdf=novoPDF(`Contas de ${nomeM(ym)}`);
  pdf.h1(`Contas de ${nomeM(ym)}`);
  pdf.p(`Tudo o que o João Pedro passa para ${m.quem} pagar neste mês: as faturas dos cartões e a ajuda em casa. Gerado em ${dBR(hoje())}.`,9.5,[.3,.33,.4]);
  pdf.h2("Resumo");
  pdf.kv([...m.it.map(i=>[`${i.n}${i.d?` (vence ${dd(i.d)})`:""}`,R(i.v)]),["Total do mês",R(m.total),1],["Já passou",R(m.pago)],["Falta passar",R(m.falta),1]]);
  for(const f of m.fats){
    pdf.h2(`${f.nome} — vence ${dBR(f.vence)}`);
    pdf.p(`Compras de ${dBR(f.janela[0])} a ${dBR(f.janela[1])} (fecha em ${dBR(f.fecha)}).${f.real?` Total informado pelo banco: ${R(f.real)}${f.depois?`, mais ${R(f.depois)} lançados depois`:""}.`:""}`,9,[.3,.33,.4]);
    const rows=f.compras.map(c=>[dd(c.data),c.desc+(c.fixo?" (mensal)":""),c.cat,c.parc,R(c.valor)]).concat(f.extras.map(e=>["",e.desc,"","",R(e.valor)]));
    pdf.table([{t:"Data",w:9},{t:"Compra",w:44},{t:"Categoria",w:22},{t:"Parcela",w:9},{t:"Valor",w:16,r:1}],rows,[`Total da fatura`,R(f.total)]);
  }
  if(m.casa){pdf.h2("Ajuda em casa");pdf.kv([["Ajuda em casa do mês",R(m.casa.v),1]])}
  pdf.h2(`Total do mês`);pdf.kv([["Total do mês",R(m.total),1],["Já passou",R(m.pago)],["Falta passar (no dia do salário, "+dd(m.dia)+")",R(m.falta),1]]);
  return pdf.blob();
}
function xlsxMae(ym){
  const m=expMae(ym),rows=[[{v:`Contas de ${nomeM(ym)}`,s:4}],[{v:`Gerado em ${dBR(hoje())}. Faturas dos cartões e ajuda em casa.`,s:6}],[],[{v:"Resumo",s:1}],[{v:"Item",s:5},{v:"Vence",s:5},{v:"Valor",s:5}]];
  for(const i of m.it)rows.push([i.n,i.d?dBR(i.d):"",i.v]);
  rows.push([{v:"Total do mês",s:8},{v:"",s:8},{v:m.total,s:7}],["Já passou","",m.pago],[{v:"Falta passar",s:8},{v:dBR(m.dia),s:8},{v:m.falta,s:7}]);
  const sheets=[{name:"Resumo",rows,widths:[52,14,16]}];
  for(const f of m.fats){const r=[[{v:`${f.nome} — fatura de ${nomeM(ym)}`,s:4}],[{v:`Compras de ${dBR(f.janela[0])} a ${dBR(f.janela[1])} · fecha ${dBR(f.fecha)} · vence ${dBR(f.vence)}${f.real?` · total do banco ${R(f.real)}`:""}`,s:6}],[],[{v:"Data",s:5},{v:"Compra",s:5},{v:"Categoria",s:5},{v:"Parcela",s:5},{v:"Valor",s:5}]];
    for(const c of f.compras)r.push([dBR(c.data),c.desc+(c.fixo?" (mensal)":""),c.cat,c.parc,c.valor]);for(const e of f.extras)r.push(["",e.desc,"","",e.valor]);
    r.push([{v:"Total da fatura",s:8},{v:"",s:8},{v:"",s:8},{v:"",s:8},{v:f.total,s:7}]);sheets.push({name:f.nome.replace("Cartão ",""),rows:r,widths:[12,52,22,10,16]})}
  return xlsx(sheets);
}
function pdfMeu(ym){
  const x=expMeu(ym),pl=x.pl,t=x.t,pdf=novoPDF(`Meus gastos — ${nomeM(ym)}`);
  pdf.h1(`Meus gastos — ${nomeM(ym)}`);
  pdf.p(`Mês do salário: ${dBR(diaSalDe(ym))} a ${dBR(somaDias(diaSalDe(addM(ym,1)),-1))}. Todos os gastos que contam neste mês (cartão pela fatura que vence no mês; Pix pela data). Gerado em ${dBR(hoje())}.`,9.5,[.3,.33,.4]);
  pdf.h2("Por categoria");pdf.table([{t:"Categoria",w:60},{t:"Tipo",w:20},{t:"Valor",w:20,r:1}],x.porCat.map(([k,v])=>[k,(cfg().tipoCat||{})[k]||"",R(v)]),["Total de gastos",R(x.total)]);
  pdf.h2("Por forma de pagamento");pdf.table([{t:"Pagou com",w:80},{t:"Valor",w:20,r:1}],x.porForma.map(([k,v])=>[k,R(v)]),["Total",R(x.total)]);
  pdf.h2("Todos os gastos");
  pdf.table([{t:"Data",w:8},{t:"O quê",w:30},{t:"Categoria",w:19},{t:"Pagou com",w:15},{t:"Fatura (vence)",w:16},{t:"Parc.",w:7},{t:"Valor",w:13,r:1}],x.gastos.map(g=>[dd(g.data),g.desc,g.cat,g.forma.replace("Cartão ",""),g.fatura,g.parc,R(g.valor)]),["Total",R(x.total)]);
  pdf.h2("Para onde vai o dinheiro do mês");
  const rows=[["Entra no mês (salário, vales e 13º do mês)",R(t.ent)]];
  if(x.mae)rows.push([`Passar para ${MAE().quem} (faturas + ajuda em casa)`,R(x.mae.total),1],[`   já passou ${R(x.mae.pago)} · falta passar`,R(x.mae.falta)]);
  rows.push(["Pix e débito que você mesmo paga",R(x.meuPixTot)],["Separar para as dívidas",R(pl.div)],["Separar para a reserva",R(pl.inv)],...(pl.meta?[["Metas de compra",R(pl.meta)]]:[]),["À toa que ainda sobra para gastar",R(Math.max(0,pl.disp)),1]);
  if(pl.comeuInv+pl.comeuDiv>0.004)rows.push([`Gasto além do à toa (saiu do separar)`,R(pl.comeuInv+pl.comeuDiv)]);
  if(pl.disp<-0.004)rows.push(["Passou do à toa (sai do mês seguinte)",R(-pl.disp)]);
  pdf.kv(rows);
  if(x.meuPix.length){pdf.h2("Pix e débito por sua conta");pdf.table([{t:"Data",w:12},{t:"O quê",w:50},{t:"Categoria",w:22},{t:"Valor",w:16,r:1}],x.meuPix.map(g=>[dd(g.data),g.desc,g.cat,R(g.valor)]),["Total",R(x.meuPixTot)])}
  return pdf.blob();
}
function xlsxMeu(ym){
  const x=expMeu(ym),pl=x.pl,t=x.t;
  const r1=[[{v:`Meus gastos — ${nomeM(ym)}`,s:4}],[{v:`Mês do salário: ${dBR(diaSalDe(ym))} a ${dBR(somaDias(diaSalDe(addM(ym,1)),-1))}. Gerado em ${dBR(hoje())}.`,s:6}],[],[{v:"Para onde vai o dinheiro do mês",s:1}],[{v:"Item",s:5},{v:"Valor",s:5}],["Entra no mês (salário, vales e 13º do mês)",t.ent]];
  if(x.mae)r1.push([{v:`Passar para ${MAE().quem} (faturas + ajuda em casa)`,s:8},{v:x.mae.total,s:7}],["   já passou",x.mae.pago],["   falta passar",x.mae.falta]);
  r1.push(["Pix e débito que você mesmo paga",x.meuPixTot],["Separar para as dívidas",pl.div],["Separar para a reserva",pl.inv],...(pl.meta?[["Metas de compra",pl.meta]]:[]),[{v:"À toa que ainda sobra para gastar",s:8},{v:Math.max(0,pl.disp),s:7}]);
  if(pl.comeuInv+pl.comeuDiv>0.004)r1.push(["Gasto além do à toa (saiu do separar)",pl.comeuInv+pl.comeuDiv]);
  if(pl.disp<-0.004)r1.push(["Passou do à toa (sai do mês seguinte)",-pl.disp]);
  r1.push([],[{v:"Por categoria",s:1}],[{v:"Categoria",s:5},{v:"Valor",s:5},{v:"Tipo",s:5}],...x.porCat.map(([k,v])=>[k,v,(cfg().tipoCat||{})[k]||""]),[{v:"Total de gastos",s:8},{v:x.total,s:7}]);
  r1.push([],[{v:"Por forma de pagamento",s:1}],[{v:"Pagou com",s:5},{v:"Valor",s:5}],...x.porForma.map(([k,v])=>[k,v]));
  const n=x.gastos.length;
  const r2=[[{v:"Data",s:5},{v:"O quê",s:5},{v:"Categoria",s:5},{v:"Tipo",s:5},{v:"Pagou com",s:5},{v:"Fatura (vence)",s:5},{v:"Parcela",s:5},{v:"Valor",s:5}],...x.gastos.map(g=>[dBR(g.data),g.desc,g.cat,g.tipo,g.forma,g.fatura,g.parc,g.valor]),[{v:"Total",s:8},"","","","","","",{v:x.total,s:7}]];
  return xlsx([{name:"Resumo",rows:r1,widths:[48,16,14]},{name:"Gastos",rows:r2,widths:[12,34,22,11,16,20,9,14],filtro:`A1:H${n+1}`}]);
}

/* ===== tela ===== */
V.exportar=()=>{
  const cur=mesAtual(),ini=inicioControle()||addM(cur,-6);if(!expMes)expMes=mes;const meses=[];for(let ym=ini;ym<=addM(cur,3);ym=addM(ym,1))meses.push(ym);if(!meses.includes(expMes))meses.unshift(expMes);
  const x=expMeu(expMes),M=MAE();
  return`<section class="p"><h2>Exportar gastos</h2><p class="note" style="margin:4px 0 12px">Escolha o mês do salário e baixe o relatório em PDF ou Excel. Os dois relatórios são separados.</p>
  <label for="expM">Mês</label><select id="expM">${meses.map(ym=>`<option value="${ym}" ${ym===expMes?"selected":""}>${nomeM(ym)}${ym===cur?" (atual)":""}</option>`).join("")}</select></section>
  ${M.ativo?`<section class="p"><h2>Para ${esc(M.quem)}</h2><p class="note" style="margin:4px 0 10px">Só o que ela paga: cada fatura com todas as compras, a ajuda em casa, quanto já foi passado e quanto falta. Não mostra seu salário nem seus outros gastos.</p>
  <div class="row"><span>Total do mês</span><b class="num">${R(x.mae.total)}</b></div><div class="row"><span>Falta passar</span><b class="num">${R(x.mae.falta)}</b></div>
  <div class="btns" style="margin-top:10px"><button class="btn" data-act="expArq" data-r="mae" data-f="pdf">Baixar PDF</button><button class="btn s" data-act="expArq" data-r="mae" data-f="xlsx">Baixar Excel</button></div></section>`:""}
  <section class="p"><h2>Meus gastos</h2><p class="note" style="margin:4px 0 10px">Todos os gastos do mês (${x.gastos.length}), por categoria e forma de pagamento, e no final para onde vai o dinheiro: ${M.ativo?`quanto passar para ${esc(M.quem)}, `:""}o que você paga, quanto separar e quanto sobra.</p>
  <div class="row"><span>Total de gastos</span><b class="num">${R(x.total)}</b></div>${M.ativo?`<div class="row"><span>Passar para ${esc(M.quem)}</span><b class="num">${R(x.mae.total)}</b></div>`:""}<div class="row"><span>Fica com você para gastar à toa</span><b class="num">${R(Math.max(0,x.pl.disp))}</b></div>
  <div class="btns" style="margin-top:10px"><button class="btn" data-act="expArq" data-r="meu" data-f="pdf">Baixar PDF</button><button class="btn s" data-act="expArq" data-r="meu" data-f="xlsx">Baixar Excel</button></div><p class="note" id="expMsg" style="margin:8px 0 0"></p></section>`;
};
async function expBaixar(r,f){
  const ym=expMes||mes,nome=r==="mae"?`contas-${(MAE().nome||"mae").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g,"")}-${ym}`:`meus-gastos-${ym}`;
  const blob=f==="pdf"?(r==="mae"?pdfMae(ym):pdfMeu(ym)):(r==="mae"?xlsxMae(ym):xlsxMeu(ym));
  const fn=`${nome}.${f}`,msg=$("#expMsg");
  const dl=!DEMO&&window.claude&&window.claude.use?await window.claude.use("downloads").catch(()=>null):null;
  if(dl){try{await dl.save({filename:fn,data:blob});toast(`${fn} salvo.`)}catch(e){if(msg)msg.textContent=e&&e.code==="declined"?"Download cancelado.":e&&e.code==="host_unavailable"?"Este aparelho não salva arquivos pelo app. Abra no navegador ou no computador.":"Não consegui salvar agora. Tente de novo."}return}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
}
document.addEventListener("change",e=>{if(e.target&&e.target.id==="expM"){expMes=e.target.value;render()}});
