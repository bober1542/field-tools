/* Catalog Match · plain JS, in-browser and Node. */
(function (root) {
  "use strict";
  const maxRows=50000, maxCells=550000;
  const names={
    sku:/^(sku|id|item( ?(id|code|no))?|code|part ?number|product ?(id|code)|артикул|код( товара)?|номенклатура)$/i,
    title:/^(item( name)?|product( name)?|name|description|title|название|товар|наименование( товара)?|описание)$/i,
    price:/^(price|value|amount|unit (cost|price)|cost|msrp|retail|usd|цена( за штуку)?|стоимость)([ ]?(usd|eur|rub|руб\.?|₽|€|\$))?$/i
  };
  function parse(input, delimiter) {
    let s=String(input).replace(/^\ufeff/,"").replace(/\r\n?/g,"\n");
    if(s.includes("\0"))throw Error("encoding");
    if(!delimiter){
      let head=s.replace(/^(?:[ \t]*\n)+/,"").split("\n",1)[0].replace(/"(?:[^"]|"")*"/g,"");
      delimiter=[",",";","\t","|"].sort((a,b)=>head.split(b).length-head.split(a).length)[0];
    }
    let rows=[], row=[], value="", quoted=false, ended=false, cells=0, line=1, start=1;
    for(let i=0;i<=s.length;i++){
      const ch=i===s.length?"\n":s[i];
      if(quoted){
        if(ch==='"' && s[i+1]==='"'){value+='"';i++;}
        else if(ch==='"'){quoted=false;ended=true;}
        else { value+=ch; if(ch==="\n")line++; }
      } else if(ch===delimiter||ch==="\n"){
        row.push(value.trim()); value=""; ended=false;
        if(row.length>256||++cells>maxCells)throw Error('cells');
        if(ch==="\n"){
          if(row.some(Boolean)){
            if(rows.length && row.length!==rows[0].length)throw Error('width:'+start);
            rows.push(row);
            if(rows.length>maxRows+1)throw Error('rows');
          }
          row=[]; start=++line;
        }
      } else if(!ended&&ch==='"'&&!value.trim()){quoted=true; value="";}
      else if(ended && /\s/.test(ch))continue;
      else if(ended||ch==='"')throw Error('quote:'+line);
      else value+=ch;
    }
    if(quoted)throw Error('quote:'+start);
    if(rows.length<2||rows[0].length<2)throw Error('empty');
    const header=rows.shift();
    const normalized=header.map(h=>h.replace(/[_-]/g," ").replace(/\s+/g," ").trim());
    const matches=pattern=>normalized.flatMap((h,k)=>pattern.test(h)?[k]:[]);
    const explicit=matches(/^(sku|артикул)$/i);
    const candidates={
      sku:explicit.length?explicit:matches(names.sku),
      price:matches(names.price),
      title:matches(names.title)
    };
    // Do not guess which price or identifier a supplier intended.
    const map={}, ambiguous=[];
    for(const [key,columns] of Object.entries(candidates)){
      map[key]=columns.length===1?columns[0]:-1;
      if(columns.length>1)ambiguous.push(key);
    }
    if(map.title===map.sku || map.title===map.price)map.title=-1;
    return {header,rows,map,delimiter,ambiguous};
  }
  // Only accept unambiguous amounts. Keep identifiers as strings, including leading zeroes.
  function cents(raw){
    let v=String(raw??"").trim().replace(/^(USD|EUR|RUB|руб\.?|[$€₽])|(USD|EUR|RUB|руб\.?|[$€₽])$/i,"").trim();
    if(/^\d{1,3}([ \u00a0\u202f]\d{3})+([.,]\d{1,2})?$/.test(v))v=v.replace(/\s/g,"");
    if(/^\d{1,3}(,\d{3})+\.\d{1,2}$/.test(v))v=v.replace(/,/g,"");
    if(/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(v))v=v.replace(/\./g,"");
    if(!/^\d{1,11}([.,]\d{1,2})?$/.test(v))return null;
    const [int,dec=""]=v.split(/[.,]/);
    return Number(int)*100+Number(dec.padEnd(2,"0"));
  }
  function compare(prev,next,fold=false){
    let dict=new Map(),seq=0;
    const currencies=new Set();
    function checkUnit(s) {
      for (const unit of s.toUpperCase().match(/USD|RUB|EUR|РУБ|[$€₽]/g)||[]) {
        currencies.add(({USD:"$",RUB:"₽",РУБ:"₽",EUR:"€"})[unit]||unit);
      }
      if(currencies.size>1)throw Error("currency");
    }
    for(const [side,file] of [[0,prev],[1,next]]){
      const {sku,price,title}=file.map;
      if(![sku,price].every(k=>Number.isInteger(k)&&k>=0&&k<file.header.length)||!Number.isInteger(title)||title< -1||title>=file.header.length||sku===price||title===sku||title===price)throw Error("mapping");
      checkUnit(file.header[price]);
      for (let i=0;i<file.rows.length;i++) {
        const row=file.rows[i],id=row[sku].trim(),key=id?(fold?id.toUpperCase():id):Symbol(++seq);
        checkUnit(row[price]);
        if(!dict.has(key))dict.set(key,[[],[]]);
        dict.get(key)[side].push({id,name:row[title]||"",price:cents(row[price]),source:row[price],record:i+1});
      }
    }
    const out=[];
    for (const [left,right] of dict.values()){
      const a=left[0], b=right[0], id=(b||a).id, name=b?.name||a?.name||"";
      const duplicate=left.length>1||right.length>1;
      let was=left.length===1?a.price:null, now=right.length===1?b.price:null;
      let reason=!id?"missing":duplicate?"duplicate":(a&&was===null)||(b&&now===null)?"invalid":"";
      const diff=!reason&&a&&b?now-was:null;
      const state=reason?"review":!a?"new":!b?"removed":diff?"changed":"same";
      out.push({id,name,was,now,diff,state,reason,left,right});
    }
    return out;
  }
  const protect=v=>{
    const s=String(v??"");
    const safe=typeof v==="string"&&/^[\s\uFEFF]*[=+@\-＝＋－＠]/.test(s)?"'"+s:s;
    return '"'+safe.replace(/"/g,'""')+'"';
  };
  const money=n=>n===null?"":(n/100).toFixed(2);
  function csv(list){
    const records=[["status","review_reason","sku","product","old_price","new_price","price_change","old_record_numbers","new_record_numbers","old_raw_prices","new_raw_prices"]];
    for(const v of list) {
      const fetch=(rows,k)=>rows.map(o=>o[k]).join(" | ");
      records.push([v.state,v.reason,v.id,v.name,money(v.was),money(v.now),v.diff===null?"":v.diff/100,
        fetch(v.left,"record"),fetch(v.right,"record"),fetch(v.left,"source"),fetch(v.right,"source")]);
    }
    return "\uFEFF"+records.map(record=>record.map(protect).join(",")).join("\r\n")+"\r\n";
  }
  const api={parse,cents,compare,csv};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else root.catalogMatch=api;
})(globalThis);
