'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const app = ['.', './dist', '../field-tools/dist']
  .map(dir => path.resolve(__dirname, dir))
  .find(dir => fs.existsSync(path.join(dir, 'match.js')));
const { parse, cents, compare, csv } = require(path.join(app, 'match.js'));
const list = body => parse('sku,product,price\n' + body);

test('reads BOM, CRLF, escaped quotes, separators and line breaks inside a cell', () => {
  const parsed = parse('\uFEFFSKU,Product,price\r\n001,"A, ""B""\r\nand C",3.42\r\n');
  assert.deepEqual(parsed.rows, [['001', 'A, "B"\nand C', '3.42']]);
  assert.deepEqual(parsed.map, { sku: 0, title: 1, price: 2 });
});
test('detects delimited input and common Russian headers', () => {
  for (const delimiter of [';', '|', '\t']) {
    const raw = '\n' + ['код товара', 'цена', 'название'].join(delimiter)
      + '\n' + ['003', '12,30', 'Стол'].join(delimiter);
    const file = parse(raw);
    assert.equal(file.delimiter, delimiter);
    assert.deepEqual(file.map, { sku: 0, title: 2, price: 1 });
    assert.equal(compare(file, file)[0].was, 1230);
  }
});
test('a specific SKU header wins over generic ID', () => {
  const file = parse('id,item,SKU,unit_price\n5,Tray,005,45');
  assert.deepEqual(file.map, { sku: 2, title: 1, price: 3 });
});
test('allows an absent product column', () => {
  const file = parse('code,cost\n001,3');
  assert.equal(compare(file, file)[0].name, '');
});
test('keeps prices in cents, including zero and grouped decimals', () => {
  for (const [amount, expected] of [
    ['0',0], ['.1',null], ['3.4',340], ['14,01',1401], ['USD 12,346.70',1234670],
    ['12.346,70 €',1234670], ['1 000,32 руб.',100032], ['2\u202F350,00 ₽',235000],
    ['$ 0.01',1], ['00032.05',3205], ['99999999999.99',9999999999999]
  ]) assert.equal(cents(amount), expected, amount);
});
test('ambiguous, malformed and empty values go to review', () => {
  for (const amount of [null,'','1.000','1,234','12.3456','-5','1e3','1 33','4.5e9',
    '2,0.12','$$3','3,','unavailable','0xFF','$42 EUR','100000000000'])
    assert.equal(cents(amount), null, String(amount));
});
test('joined results cover all states, keep leading zeroes, and ignore label edits', () => {
  const a = list('01,A,1.02\n1,B,7.00\nB,Tray,0\nD,Old name,10');
  const b = list('1,B,7.01\nB,New tray,0\nC,New,6\nD,New name,8');
  const rows = compare(a,b);
  assert.deepEqual(rows.map(({id,state,diff})=>[id,state,diff]), [
    ['01','removed',null], ['1','changed',1], ['B','same',0], ['D','changed',-200], ['C','new',null]
  ]);
  assert.equal(rows[3].name,'New name');
});
test('case folding is explicit and detects collisions', () => {
  const a = list('a,Box,12');
  const b = list('A,Box,9');
  assert.equal(compare(a,b).length,2);
  assert.equal(compare(a,b,true)[0].diff,-300);
  const clash = compare(a,list('A,Box,9\na,Other,10'),true)[0];
  assert.equal(clash.reason,'duplicate');
  assert.equal(clash.diff,null);
  assert.equal(clash.now,null);
  assert.deepEqual(clash.right.map(x=>x.record),[1,2]);
});
test('each missing SKU stands alone and invalid prices never become zero', () => {
  const a = list(',Box,9\nA,Lamp,10\nB,Hook,');
  const b = list(',Shelf,10\nA,Lamp,TBD\nC,Vase,?');
  const rows = compare(a,b);
  assert.deepEqual(rows.map(x=>x.reason), ['missing','invalid','invalid','missing','invalid']);
  assert.ok(rows.every(x=>x.diff===null && x.state==='review'));
});
test('blocks explicit mixed currencies in columns and values', () => {
  const a = parse('sku,price USD\n001,42.00');
  assert.throws(()=>compare(a,parse('sku,price EUR\n001,42.00')), /currency/);
  assert.throws(()=>compare(a,parse('sku,price\n001,42.00₽')), /currency/);
  assert.throws(()=>compare(a,parse('sku,price\n001,EUR42')), /currency/);
  assert.equal(compare(a,parse('sku,price\n001,$42'))[0].diff,0);
});
test('refuses unmapped or overlapping fields until corrected', () => {
  const f=parse('article,retail\nA,1');
  for(const key of [-1,0.5,1,2]){
    f.map.sku=key;
    assert.throws(()=>compare(f,f),/mapping/);
  }
  f.map.sku=0;
  assert.equal(compare(f,f)[0].state,'same');
});
test('reports malformed records and binary inputs', () => {
  assert.throws(()=>parse('sku,price\n1,"20'),/quote:2/);
  assert.throws(()=>parse('sku,price\n1,"20"x'),/quote:2/);
  assert.throws(()=>parse('sku,price\n1,20\n2,10,99'),/width:3/);
  assert.throws(()=>parse('\n\nsku;price\n1;2;3'),/width:4/);
  assert.throws(()=>parse('sku,price\n'),/empty/);
  assert.throws(()=>parse('sku,price\n1,1\0'),/encoding/);
});
test('CSV export quotes fields, guards untrusted formulas, and retains numeric deltas', () => {
  const left=list('=A4,"@price, ""new""",20\n001,Desk,2.25');
  const right=list('=A4,+2,17\n001,Desk,3');
  const text=csv(compare(left,right));
  assert.ok(text.startsWith('\uFEFF'));
  const [first,second]=parse(text).rows;
  assert.equal(first[2],"'=A4");assert.equal(first[3],"'+2");
  assert.equal(first[6],'-3');assert.equal(second[2],'001');assert.equal(second[6],'0.75');
  assert.equal(parse(csv(compare(left,left))).rows[0][3],"'@price, \"new\"");
});
test('review export preserves all matching source indices and raw prices', () => {
  const data=compare(list('A,One,10\nA,Two,8.75'),list('A,New,11'));
  assert.deepEqual(parse(csv(data)).rows[0],['review','duplicate','A','New','','11.00','','1 | 2','1','10 | 8.75','11']);
});
test('demo covers five states and one duplicate with two matching records', () => {
  const source=fs.readFileSync(path.join(app,'ui.js'),'utf8');
  const demo = ['old','fresh'].map(key=>{
    const text=source.split("const "+key+" = '")[1].split("';")[0].replaceAll('\\n','\n');
    return parse(text);
  });
  assert.deepEqual(demo.map(d=>d.rows.length), [11,13]);
  const out=compare(...demo);
  assert.equal(out.length,13);
  assert.equal(out[0].diff,750);
  assert.equal(out.find(r=>r.reason==='duplicate').right.length,2);
  assert.deepEqual(['changed','new','removed','review','same'].map(s=>out.filter(r=>r.state===s).length),[4,2,1,1,5]);
});
test('accepts 50,000 records and rejects larger tables', () => {
  const body=Array.from({ length: 50000 },(_,i)=>'K'+i+',1.50').join('\n');
  const table=parse('sku,price\n'+body);
  assert.equal(compare(table,table).length,50000);
  assert.throws(()=>parse('sku,price\n'+body+'\nextra,12'),/rows/);
  assert.throws(()=>parse('a,'.repeat(256)+'b\n'),/cells/);
});
test('repeated price headers require a numbered choice before comparing or exporting', () => {
  const prior=parse('SKU,Price\n007,25.00');
  const current=parse('SKU,Price,Price\n007,25.00,32.00');
  assert.equal(current.map.price,-1);
  assert.throws(()=>compare(prior,current),/mapping/);
  assert.throws(()=>compare(current,prior),/mapping/);
  current.map.price=2;
  const result=compare(prior,current);
  assert.equal(result[0].diff,700);
  assert.equal(result[0].state,'changed');
  assert.deepEqual(parse(csv(result)).rows[0].slice(4,7),['25.00','32.00','7']);
  current.map.price=1;
  assert.equal(compare(prior,current)[0].state,'same');
});
test('ties across aliases and header case never depend on input order', () => {
  for(const headers of ['Price,price','Unit_Price,retail','cost,price','Цена,Price','цена,Цена за штуку']){
    const file=parse('SKU,'+headers+'\n08,51,37');
    assert.equal(file.map.price,-1,headers);
    assert.throws(()=>compare(file,file),/mapping/);
  }
  for(const headers of ['sku,SKU','SKU,Артикул','Code,product_id']){
    const file=parse(headers+',Price\n08,12,98');
    assert.equal(file.map.sku,-1,headers);
    assert.throws(()=>compare(file,file),/mapping/);
  }
});
test('an optional name with two candidates stays empty until selected', () => {
  const file=parse('SKU,Product,Name,Price\n14,A,B,28');
  assert.equal(file.map.title,-1);
  assert.equal(compare(file,file)[0].name,'');
  file.map.title=2;
  assert.equal(compare(file,file)[0].name,'B');
});
test('RUB follows the same unit rules as USD and EUR, also after manual mapping', () => {
  const prior=parse('Артикул,Цена RUB\n007,25');
  const two=parse('SKU,price USD,Price RUB\n007,31,34');
  assert.equal(prior.map.price,1);
  assert.equal(two.map.price,-1);
  two.map.price=1;
  assert.throws(()=>compare(prior,two),/currency/);
  two.map.price=2;
  assert.equal(compare(prior,two)[0].diff,900);
});
