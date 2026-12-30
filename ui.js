(() => {
  'use strict';
  const {parse, compare, csv} = window.catalogMatch;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, label) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (label !== undefined) node.textContent = label;
    return node;
  };
  const copy = {
    title:['Catalog Match','Сверка прайсов'],
    source:['Source code','Исходный код'],
    lead:['Compare supplier prices by SKU and catch problems before import.','Сравните цены по артикулам и найдите ошибки до импорта.'],
    download:['Export CSV','Скачать CSV'],
    local:['Files stay in this browser','Файлы остаются в браузере'],
    reset:['Restore demo','Вернуть пример'],
    fold:['Ignore SKU letter case','Не учитывать регистр артикула'],
    setup:['Map columns','Выбрать столбцы'],
    product:['Product','Товар'],old:['Previous','Было'],now:['Current','Стало'],
    diff:['Change','Разница'],status:['Status','Статус'],back:['Previous','Назад'],next:['Next','Далее'],
    how:['File requirements and review rules','Формат файлов и правила проверки'],
    notes:['Choose two UTF-8 price lists with headers, up to 8 MB, 50,000 records, 256 columns and 550,000 cells each. Use commas, tabs, pipes or semicolons. Map the SKU, unit price and optional product name. Use the same currency in both files. Prices can have up to two decimals.','Выберите два файла UTF-8 с заголовками до 8 МБ, 50 000 строк, 256 столбцов и 550 000 ячеек каждый. Разделители — запятая, табуляция, вертикальная черта или точка с запятой. Укажите артикул, цену за единицу и при желании название. Валюта должна совпадать. Допустимо до двух знаков после запятой.'],
    notes2:['Open a status to inspect original values. Duplicate SKUs, missing keys and invalid prices go to review. Price changes ignore name edits. CSV includes all filtered records across pages. Import SKU as text in your spreadsheet to preserve leading zeroes.','Нажмите на статус, чтобы открыть исходные данные. Дубли, пустые артикулы и некорректные цены требуют проверки. Изменения названия не влияют на статус цены. В CSV попадут все отфильтрованные строки со всех страниц. Импортируйте артикул как текст, чтобы сохранить начальные нули.'],
    example:['Download a sample price list','Скачать образец прайса'],
    ask:['Suggest a feature','Предложить улучшение'],
    credit:['Field Tools · Interactive demo','Field Tools · Интерактивный пример'],
    close:['Close','Закрыть'], demo:['Sample data','Демо-данные'],live:['Your files','Ваши файлы'],
    before:['Previous list','Старый прайс'],after:['Current list','Новый прайс'],
    pick:['Choose CSV','Выбрать CSV'],replace:['Replace','Заменить'],drop:['Drop a CSV here','Перетащите CSV сюда'],
    record:['record','строка'],few:['records','строки'],records:['records','строк'],
    none:['Select column','Выберите столбец'], optional:['Optional','Необязательно'],
    sku:['SKU','Артикул'],price:['Unit price','Цена'], all:['All items','Все позиции'],changed:['Changed','Изменения'],
    new:['Added','Добавлены'],removed:['Removed','Удалены'],same:['No change','Без изменений'],review:['Review','Проверить'],
    missing:['Missing SKU','Нет артикула'],duplicate:['Duplicate SKU','Дубль артикула'],invalid:['Invalid price','Ошибка цены'],
    search:['Search SKU or product','Поиск по артикулу или товару'], of:['of','из'],clear:['Clear filters','Сбросить фильтры'],
    nothing:['No matching items','Ничего не найдено'],waiting:['Select both lists to compare prices.','Для сравнения выберите оба файла.'],
    multi:['Several columns match. Choose the correct column by number.','Подходит несколько столбцов. Выберите нужный по номеру.'],
    mapping:['Select distinct SKU and price columns in each file. Product name is optional.','Укажите разные столбцы артикула и цены для каждого файла. Название необязательно.'],
    currency:['Different currencies detected. Use a single currency for both lists.','Обнаружены разные валюты. Используйте одну валюту в обоих прайсах.'],
    size:['Choose a file up to 8 MB.','Выберите файл до 8 МБ.'],
    width:['Check the number of fields on line','Проверьте количество полей в строке'],
    quote:['Check quotation marks on line','Проверьте кавычки в строке'],
    rows:['Maximum 50,000 records.','Допустимо до 50 000 строк.'],
    cells:['Maximum 256 columns and 550,000 cells.','Максимум 256 столбцов и 550 000 ячеек.'],
    empty:['Include a header, two columns and at least one product.','Нужны заголовки, два столбца и хотя бы один товар.'],
    encoding:['Choose a UTF-8 CSV or TSV file.','Нужен файл CSV или TSV в кодировке UTF-8.'],
    loading:['Reading file…','Чтение файла…'], failed:['Could not read the file.','Не удалось прочитать файл.'],
    detail:['Inspect records','Показать строки'],filters:['Status filters','Фильтры по статусу'],
    exportTip:['Download all matching records','Скачать все отфильтрованные строки'],
    absent:['No record','Нет записи'], resetSort:['Restore original order','Вернуть исходный порядок']
  };
  let lang = /^ru/i.test(navigator.language) ? 1 : 0;
  const t = k => copy[k]?.[lang] || k;
  let source = [], demo = true, results = [], filtered = [], filter = 'all', order = 0, page = 0;
  let pending = [false,false], revision = [0,0], errors = ['', ''], error = '';
  const step = 10, sides = ['before','after'], keys = ['all','changed','new','removed','review','same'];
  const old = 'SKU,Product,Price\nLT-012,Orbit desk lamp,84\nCH-203,Ash dining chair,185\nST-114,Oak step stool,46\nTR-070,Maple tray,32\nVA-022,Stoneware vase,28\nLT-036,Brass floor lamp,159\nSH-100,Wall shelf,65\nCH-225,Canvas chair,122\nCU-009,Linen cushion,38\nDR-086,Steel drawer,59\nHS-005,Coat hook,15';
  const fresh = 'SKU,Product,Price\nLT-012,Orbit desk lamp,91.50\nCH-203,Ash dining chair,168\nST-114,Oak step stool,46\nTR-070,Maple tray,33\nTR-070,Maple tray charcoal,39\nLT-036,Brass floor lamp,168\nSH-100,Wall shelf,65\nCH-225,Canvas chair,122\nCU-009,Linen cushion,34.80\nDR-086,Steel drawer,59\nHS-005,Coat hook,15\nDE-526,Studio desk,285\nMR-234,Oval mirror,95';
  const ruProducts = ['Настольная лампа Orbit','Стул из ясеня','Табурет из дуба','Кленовый поднос','Каменная ваза','Латунный торшер','Настенная полка','Парусиновое кресло','Льняная подушка','Стальной ящик','Крючок','Письменный стол','Овальное зеркало'];
  const translate = Object.fromEntries([...old.split('\n').slice(1),...fresh.split('\n').slice(-2)].map((s,i)=>[s.split(',')[0],ruProducts[i]]));
  const product = row => demo && lang ? translate[row.id] || row.name : row.name;
  const locale = () => lang ? 'ru-RU' : 'en-US';
  const number = n => n.toLocaleString(locale());
  const recordCount = n => {
    const form = new Intl.PluralRules(locale()).select(n);
    return number(n)+' '+t(form==='one'?'record':form==='few'?'few':'records');
  };
  const amount = n => n == null ? '—' : (n/100).toLocaleString(locale(),{minimumFractionDigits:2,maximumFractionDigits:2});
  const sideName = i => t(sides[i]);
  function fileIcon(){
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use=document.createElementNS(icon.namespaceURI,'use');
    icon.setAttribute('class','icon'); use.setAttribute('href','#file'); icon.append(use); return icon;
  }
  function showMaps(open){
    $('maps').hidden=!open;
    $('setup').setAttribute('aria-expanded',String(open));
  }
  function inputs(){
    $('files').replaceChildren(); $('maps').replaceChildren();
    sides.forEach((side,i)=>{
      const file=source[i], btn=el('button','file'), text=el('span','filetext');
      const input=el('input'); input.type='file'; input.hidden=true; input.accept='.csv,.tsv,.txt';
      input.onchange=()=>read(i,input.files[0]);
      const label=el('span','filetag',sideName(i));
      if(file)label.append(el('span','nrows',' · '+recordCount(file.rows.length)));
      text.append(label,el('strong','filename',pending[i]?t('loading'):file?.filename||t('drop')));
      btn.append(fileIcon(),text,el('span','action',t(!demo&&file?'replace':'pick')));
      btn.onclick=()=>input.click();
      btn.ondragover=e=>{e.preventDefault();btn.classList.add('over')};
      btn.ondragleave=()=>btn.classList.remove('over');
      btn.ondrop=e=>{e.preventDefault();btn.classList.remove('over');read(i,e.dataTransfer.files[0])};
      const slot=el('div','slot');slot.append(btn,input);$('files').append(slot);
      const group=el('div','mapping');
      if(file){
        group.append(el('strong','',sideName(i)));
        for(const key of ['sku','price','title']){
          const wrap=el('label','',t(key==='title'?'product':key));
          const select=el('select');
          select.append(new Option(t(key==='title'?'optional':'none'),'-1'));
          file.header.forEach((value,k)=>select.append(new Option((k+1)+' · '+value,k)));
          select.value=file.map[key];select.setAttribute('aria-label',sideName(i)+' · '+wrap.textContent);
          const mark=()=>{if(key!=='title')select.setAttribute('aria-invalid',String(file.map[key]<0))};
          mark();select.onchange=()=>{file.map[key]=Number(select.value);mark();rebuild()};
          wrap.append(select);group.append(wrap);
        }
      }
      $('maps').append(group);
    });
    $('mode').textContent=t(demo?'demo':'live');
  }
  async function read(i,file){
    if(!file)return;
    if(demo){source=[null,null];demo=false;showMaps(false)}
    const token=++revision[i];source[i]=null;errors[i]='';pending[i]=true;
    resetFilters();inputs();rebuild();
    try{
      if(file.size>8e6)throw Error('size');
      const raw=await file.arrayBuffer();
      if(revision[i]!==token)return;
      let data;
      try{data=new TextDecoder('utf-8',{fatal:true}).decode(raw)}catch{throw Error('encoding')}
      source[i]={...parse(data),filename:file.name};
    }catch(e){if(token===revision[i])errors[i]=e.message||'failed'}
    finally{if(token===revision[i]){pending[i]=false;inputs();rebuild()}}
  }
  function resetFilters(){
    filter='all';page=order=0;$('searchBox').value='';
  }
  function restore(){
    demo=true;revision=revision.map(n=>n+1);pending=[false,false];errors=['',''];
    source=[{...parse(old),filename:'catalog-may.csv'},{...parse(fresh),filename:'catalog-june.csv'}];
    resetFilters();$('fold').checked=false;showMaps(false);inputs();rebuild();
  }
  function rebuild(){
    results=[];error='';page=0;
    if(source.every(Boolean)){
      try{results=compare(...source,$('fold').checked)}
      catch(e){error=e.message;showMaps(true)}
    }
    const warnings=errors.map((msg,i)=>{
      if(!msg)return '';
      const [code,line]=msg.split(':');
      return sideName(i)+' · '+(copy[code]?t(code):t('failed'))+(Number(line)?' '+line:'');
    }).filter(Boolean);
    if(error==='mapping'){
      source.forEach((file,i)=>{
        const uncertain=file.ambiguous.filter(k=>k!=='title'&&file.map[k]<0);
        if(uncertain.length)warnings.push([sideName(i),uncertain.map(t).join(', '),t('multi')].join(' · '));
      });
    }
    if(error&&!warnings.length)warnings.push(copy[error]?t(error):t('failed'));
    $('warn').textContent=warnings.join(' · ');$('warn').hidden=!warnings.length;
    const totals={all:results.length};
    for(const row of results)totals[row.state]=(totals[row.state]||0)+1;
    $('counts').replaceChildren();
    for(const key of keys){
      const btn=el('button','stat '+key);
      btn.append(el('span','',t(key)),el('strong','',number(totals[key]||0)));
      btn.disabled=!results.length;btn.onclick=()=>{filter=key;page=0;update()};
      $('counts').append(btn);
    }
    update();
  }
  function update(){
    const text=$('searchBox').value.toLowerCase().trim();
    Array.from($('counts').children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(keys[i]===filter)));
    filtered=results.filter(v=>(filter==='all'||filter===v.state)&&(!text||
      [v.id,product(v),...v.left.map(o=>o.name),...v.right.map(o=>o.name)].some(x=>x.toLowerCase().includes(text))));
    if(order)filtered.sort((a,b)=>a.diff===null?+(b.diff!==null):b.diff===null?-1:order*(a.diff-b.diff));
    $('sort').parentElement.setAttribute('aria-sort',order===1?'ascending':order===-1?'descending':'none');
    $('sort').title=order===1?t('resetSort'):t('diff');
    $('export').disabled=!filtered.length;$('export').title=t('exportTip');
    $('quantity').replaceChildren(number(filtered.length)+' '+t('of')+' '+number(results.length));
    if(filter!=='all'||text){
      const reset=el('button','link',t('clear'));reset.onclick=()=>{resetFilters();update()};
      $('quantity').append(reset);
    }
    draw();
  }
  function draw(){
    const start=page*step,end=Math.min(start+step,filtered.length);
    $('results').replaceChildren();
    for(const v of filtered.slice(start,end)){
      const row=el('tr'),status=el('button','badge '+v.state,t(v.reason||v.state));
      status.title=t('detail');status.setAttribute('aria-label',status.textContent+' · '+t('detail')+' '+v.id);
      status.onclick=()=>inspect(v);
      const state=el('td');state.append(status);
      const delta=el('td',v.diff>0?'up':v.diff<0?'down':'muted',(v.diff>0?'+':'')+amount(v.diff));
      row.append(el('td','sku',v.id||'—'),el('td','name',product(v)||'—'),el('td','muted',amount(v.was)),el('td','',amount(v.now)),delta,state);
      ['old','now','diff'].forEach((key,i)=>row.children[i+2].dataset.title=t(key));
      $('results').append(row);
    }
    if(!filtered.length){
      const row=el('tr'),cell=el('td','empty',t(!source.every(Boolean)?'waiting':error||'nothing'));
      cell.colSpan=6;row.append(cell);$('results').append(row);
    }
    $('back').disabled=!page;$('next').disabled=end>=filtered.length;
    $('pager').textContent=filtered.length?(start+1)+'–'+number(end)+' '+t('of')+' '+number(filtered.length):'';
  }
  function inspect(v){
    $('issue').textContent=[v.id,t(v.reason||v.state)].filter(Boolean).join(' · ');
    $('records').replaceChildren();
    [v.left,v.right].forEach((rows,i)=>{
      const box=el('section');box.append(el('h3','',sideName(i)+' · '+source[i].filename));
      if(!rows.length)box.append(el('p','',t('absent')));
      for(const row of rows)box.append(el('p','','#'+row.record+' · '+[row.id,row.name,row.source].map(x=>x||'—').join(' · ')));
      $('records').append(box);
    });
    $('detail').showModal();$('detail').scrollTop=0;
  }
  function save(content,name){
    const a=el('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'}));
    a.download=name;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  function language(){
    document.documentElement.lang=lang?'ru':'en';document.title=t('title')+' · Field Tools';
    document.querySelectorAll('[data-t]').forEach(x=>x.textContent=t(x.dataset.t));
    $('searchBox').placeholder=t('search');$('searchBox').setAttribute('aria-label',t('search'));
    $('lang').textContent=lang?'EN':'RU';$('counts').setAttribute('aria-label',t('filters'));
  }
  $('export').onclick=()=>save(csv(filtered),'catalog-match-'+filter+'.csv');
  $('examples').onclick=()=>save('\uFEFF'+old,'catalog-example.csv');
  $('lang').onclick=()=>{lang=1-lang;language();inputs();rebuild()};
  $('searchBox').oninput=()=>{page=0;update()};
  $('sample').onclick=restore;$('setup').onclick=()=>showMaps($('maps').hidden);
  $('fold').onchange=rebuild;$('close').onclick=()=>$('detail').close();
  $('sort').onclick=()=>{order=order===0?-1:order===-1?1:0;page=0;update()};
  $('next').onclick=()=>{page++;draw()};$('back').onclick=()=>{page--;draw()};
  language();restore();
})();
