const app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const byId=id=>STYLES.find(s=>s.id===id);
const loaded={};
/* Load each Google family on its own so that one failure cannot break the rest. */
function load(f,w=400){
  if(!loaded[f]) loaded[f]=new Promise(res=>{
    const l=document.createElement('link');l.rel='stylesheet';
    l.href='https://fonts.googleapis.com/css2?family='+f.replace(/ /g,'+')+(w!==400?':wght@'+w:'')+'&display=swap';
    l.onload=l.onerror=res;document.head.append(l);
  });
  return loaded[f].then(()=>document.fonts.load(`${w} 100px "${f}"`)).catch(()=>{});
}
const css=s=>`font-family:'${s.f}',serif;font-weight:${s.fw}`;

/* A short explanation for each style group. */
const GROUPS={
 'All styles':['The whole atlas. Pick a group to see what its styles have in common.',['Compare serifs first','Then contrast and stress','Then proportions and terminals']],
 'Foundations':['The two big families that almost every typeface belongs to or reacts against: with serifs, or without.',['Serif: small finishing strokes on stem ends','Sans serif: stems end cleanly','Start here, then narrow down']],
 'Early and calligraphic':['Letters shaped by the broad pen and the chisel, older than or inspired by pre-printing hands.',['Visible pen angle or carved, flared ends','Strong historical and ceremonial mood','Mostly used for titles, rarely for long text']],
 'Serif':['Roman text types, from Renaissance warmth to the sharp contrast of the Didones.',['Serifs on the stems','Thick and thin strokes','Stress moves from tilted to vertical over time','Contrast generally rises over time']],
 'Slab and incised':['Sturdy nineteenth century serifs with heavy, block-like feet.',['Thick serifs, square or bracketed','Low to modest contrast','Strong for posters, signs and headlines']],
 'Sans serif':['Letters without serifs, divided by how their shapes are built.',['Grotesque: early and a bit irregular','Neo-grotesque: neutral and uniform','Geometric: circles and straight lines','Humanist: open, based on handwriting']],
 'Script and hand':['Type that imitates writing by pen, brush or marker.',['Slant and flowing movement are common','Letters often join','Use for short phrases, not all capitals']],
 'Functional':['Styles defined by a job: fitting a fixed grid, or grabbing attention.',['Monospace: every character the same width','Display: made for large sizes','Chosen for purpose more than lineage']]
};
let watcher;
function reveal(){
  watcher&&watcher.disconnect();
  if(!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  watcher=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');watcher.unobserve(e.target)}}),{rootMargin:'0px 0px -40px'});
  app.querySelectorAll('.block,.card').forEach(el=>{el.classList.add('reveal');watcher.observe(el)});
}
const eyebrow=(a,b='')=>`<div class="eyebrow"><span>${a}</span><span>${b}</span></div>`;
let family='All styles', query='';
function home(){
  const groups=['All styles',...new Set(STYLES.map(s=>s.group))];
  app.innerHTML=`<section class="hero"><div class="eyebrow"><span>An interactive field guide</span><span>Classification / History / Form</span></div>
    <div class="ornament" aria-hidden="true">Aa</div><h1>The shape<br>of <i>${[...'letters.'].map((c,k)=>`<span class="hop" style="--k:${k}">${c}</span>`).join('')}</i></h1>
    <div class="hero-bottom"><p>A visual atlas of type. Explore the anatomy, history and character of the main typographic styles.</p>
    <button class="link" data-go="library">Explore the styles ↓</button><a class="link" href="#/identify">Open the font lab ↗</a></div></section>
  <div class="ticker" aria-hidden="true"><div>${(STYLES.map(s=>s.name).join(' ✦ ')+' ✦ ').repeat(2)}</div></div>
  <section class="block" id="library">${eyebrow('01 / The library',STYLES.length+' styles')}
    <div class="split"><h2>Find your<br><i>type.</i></h2><p>From broad-pen blackletter to the precision of Didone, from industrial slabs to screen-native sans. Open a style to study how it is built.</p></div>
    <div class="filters"><div class="chips">${groups.map(g=>`<button data-g="${g}" aria-controls="explain">${g}</button>`).join('')}</div><input type="search" value="${esc(query)}" placeholder="Search styles or fonts" aria-label="Search styles or fonts"></div>
    <div id="explain" aria-live="polite"></div><div class="grid"></div></section>
  <section class="block about">${eyebrow('02 / A note on classification')}
    <div class="split"><h2>A system,<br><i>not a box.</i></h2><p>Classifications overlap. A face can be both serif and Didone; a monospaced font can also be a slab. Use these styles as ways of looking, not strict compartments.</p></div></section>`;
  const grid=app.querySelector('.grid');
  function draw(){
    const list=STYLES.filter(s=>(family==='All styles'||s.group===family)&&[s.name,s.group,s.summary,...s.fonts.map(f=>f[0])].join(' ').toLowerCase().includes(query.toLowerCase()));
    app.querySelectorAll('.chips button').forEach(c=>c.setAttribute('aria-pressed',c.dataset.g===family));
    const [text,points]=GROUPS[family];
    app.querySelector('#explain').innerHTML=`<div class="pop"><div><h3>${family}</h3><p>${text}</p></div><ul>${points.map(p=>`<li>${p}</li>`).join('')}</ul></div>`;
    grid.innerHTML=list.map(s=>`<a class="card" href="#/style/${s.id}"><span class="meta"><span>${String(STYLES.indexOf(s)+1).padStart(2,'0')} / ${s.group}</span><span>↗</span></span>
      <span class="glyph" style="${css(s)}">Ag</span><span class="foot"><strong>${s.name}</strong><em>${s.period}</em><span>${s.summary}</span></span></a>`).join('')||'<p class="empty">No styles match that search.</p>';
    list.forEach(s=>load(s.f,s.fw));
  }
  app.querySelectorAll('.chips button').forEach(c=>c.onclick=()=>{family=c.dataset.g;draw();reveal()});
  app.querySelector('input').oninput=e=>{query=e.target.value;draw()};
  app.querySelector('[data-go]').onclick=()=>document.getElementById('library').scrollIntoView({behavior:'smooth'});
  draw();
  reveal();
}

/* The big annotated name. Guides and markers are measured from the real font. */
function anatomy(s){
  const m=measure(s.f,s.fw), name=s.name.replace(' and ',' & ');
  /* If the name lacks an ascender, bowl, terminal or descender, add letters in grey so every feature can be shown. */
  let extra='';
  [['bdhklf','h'],['oOebdpqDQ','o'],['acrsfSCG','a'],['pgyqj','p']].forEach(([set,ch])=>{if(![...name+extra].some(c=>set.includes(c)))extra+=ch;});
  const word=extra?name+' '+extra:name;
  cx.font=fontStr(s.f,s.fw);
  const width=cx.measureText(word).width, left=250, W=width+left+60;
  const base=Math.max(m.asc,m.cap)+140, H=base+m.desc+110;
  const guides=[['Ascender',m.asc,'2 6'],['Cap height',m.cap,'14 6'],['x-height',m.xh,'8 6'],['Baseline',0,''],['Descender',-m.desc,'14 5 2 5']];
  let lastLabel=-99;
  const lines=[...guides].sort((a,b)=>b[1]-a[1]).map(([n,v,dash])=>{
    const y=base-v, ly=Math.max(y+9,lastLabel+32); lastLabel=ly;
    return `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="currentColor" stroke-width="2" stroke-dasharray="${dash}"/><text x="4" y="${ly-14}" fill="currentColor" font-size="27" font-family="DM Mono, monospace">${n}</text>`;}).join('');
  const used=new Set();
  const pick=set=>{for(let i=0;i<word.length;i++)if(set.includes(word[i])&&!used.has(i)){used.add(i);return i;}return -1;};
  const edge=(g,y,side)=>{for(let d=0;d<60;d++){const r=g.runs(Math.round(y-d*side));if(r.length)return {r,y:y-d*side};}return {r:[[g.l,g.r]],y};};
  const spots=[
    [0,'ABDEFHIKLMNPRTnhmirlk', g=>{const e=edge(g,g.b-4,1);return [e.r[0][0]+6,e.y];}],
    [1,'bdhklf', g=>{const e=edge(g,g.t+6,-1);return [e.r[0][0]+8,e.y];}],
    [2,'oOebdpqDQ', g=>{const e=edge(g,(g.t+g.b)/2,1),r=e.r[0];return [(r[0]+r[1])/2,e.y];}],
    [3,'acrsfSCG', g=>{const e=edge(g,g.t+(g.b-g.t)*.14,-1),r=e.r[e.r.length-1];return [r[1]-6,e.y];}],
    [4,'pgyqj', g=>{const e=edge(g,g.b-5,1),r=e.r[0];return [(r[0]+r[1])/2,e.y];}]];
  const shown=[];
  let marks='';
  for(const [k,set,point] of spots){
    const i=pick(set); if(i<0) continue;
    cx.font=fontStr(s.f,s.fw); const off=cx.measureText(word.slice(0,i)).width;
    const [px,py]=point(glyph(word[i],s.f,s.fw));
    const x=left+off+px-PAD, y=base+py-BASE, ty=k===4?H-30:40, n=shown.push(k);
    marks+=`<g class="mark" style="--k:${n};color:var(--p${k+1})"><circle cx="${x}" cy="${y}" r="30" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="4"/><line x1="${x}" y1="${k===4?y+30:y-30}" x2="${x}" y2="${k===4?ty-24:ty+24}" stroke="currentColor" stroke-width="2"/><circle cx="${x}" cy="${ty}" r="24" fill="currentColor"/><text x="${x}" y="${ty+10}" text-anchor="middle" style="fill:var(--paper)" font-size="28" font-family="DM Mono, monospace">${n}</text></g>`;
  }
  const names=['Foot','Ascender','Bowl','Terminal','Descender'];
  return {m,
    svg:`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Anatomy of the ${s.name} style">${lines}<text x="${left}" y="${base}" font-size="${SIZE}" style="${css(s)}">${esc(name)}${extra?`<tspan fill-opacity=".3"> ${extra}</tspan>`:''}</text>${marks}</svg>`,
    legend:shown.map((k,i)=>`<div class="box" style="--p:var(--p${k+1})"><span class="num">${i+1}</span><strong>${names[k]}</strong><br>${s.features[k]}</div>`).join('')};
}

function lens(s,m){
  const o=m.ring; let stress='';
  if(o){
    const a=(90+(o.contrast>1.25?m.tilt:0))*Math.PI/180, R=(o.g.b-o.g.t)*.72, dx=Math.cos(a)*R, dy=-Math.sin(a)*R;
    stress=`<div class="box"><svg viewBox="${o.mx-190} ${o.my-190} 380 380"><text x="${PAD}" y="${BASE}" font-size="${SIZE}" style="${css(s)}">o</text><line x1="${o.mx-dx}" y1="${o.my-dy}" x2="${o.mx+dx}" y2="${o.my+dy}" stroke="currentColor" stroke-width="3" stroke-dasharray="10 6"/></svg><strong>Stress and contrast</strong><br>${o.contrast>1.25?`Axis about ${Math.abs(Math.round(m.tilt))}° ${m.tilt>3?'tilted left':m.tilt<-3?'tilted right':'from vertical'}`:'Strokes too even to show an axis'}. Thick to thin ${o.contrast.toFixed(1)} : 1 (measured from ${s.f}).</div>`;
  }
  const big=(t,title,note)=>`<div class="box"><svg viewBox="0 0 380 400"><line x1="0" x2="380" y1="290" y2="290" stroke="currentColor"/><text x="190" y="290" text-anchor="middle" font-size="300" style="${css(s)}">${t}</text></svg><strong>${title}</strong><br>${note}</div>`;
  return stress+big('n','Joins and feet',s.features[0])+big('ag','Signature letters',`Compare the shapes of a and g. x-height is ${(m.xRatio*100).toFixed(0)}% of cap height.`);
}

async function stylePage(s){
  const route=location.hash;
  app.innerHTML='<p class="empty">Loading specimen…</p>';
  await load(s.f,s.fw);
  if(location.hash!==route) return;
  const a=anatomy(s), i=STYLES.indexOf(s), prev=STYLES[(i+STYLES.length-1)%STYLES.length], next=STYLES[(i+1)%STYLES.length];
  const sec=(id,no,label,title,body)=>`<section class="block" id="${id}">${eyebrow(no+' / '+label)}<h2 class="sub">${title}</h2>${body}</section>`;
  const tabs=[['anatomy','Anatomy'],['rules','Rules'],['specimen','Specimen'],['history','History'],['typefaces','Typefaces']];
  app.innerHTML=`<section class="detail-hero"><div><a class="link" href="#/">← All styles</a>${eyebrow(`${String(i+1).padStart(2,'0')} / ${s.group} / ${s.period}`)}<h1 class="own" style="${css(s)}">${s.name}</h1><p class="lede">${s.summary}</p><p class="mono">Specimen: ${s.f}</p></div>
    <div class="hero-glyph" style="${css(s)}" aria-hidden="true">Ag</div></section>
  <nav class="tabs" aria-label="Sections">${tabs.map(t=>`<button data-go="${t[0]}">${t[1]}</button>`).join('')}</nav>
  <section class="block" id="anatomy">${eyebrow('01 / Letterform anatomy','Measured from the font')}<h2 class="sub">Read the <i>construction.</i></h2><div class="stage">${a.svg}</div><div class="notes">${a.legend}</div><div class="cols lens">${lens(s,a.m)}</div></section>
  ${sec('rules','02','Recognition','The <i>rules.</i>',`<ol class="rules">${s.rules.map(r=>`<li>${r}</li>`).join('')}</ol>`)}
  ${sec('specimen','03','Live specimen','In this <i>style.</i>',`<input class="try" aria-label="Your own sample text" placeholder="Type your own words ↗"><div class="sample" style="${css(s)}"><p class="live">The quick brown fox jumps over the lazy dog.</p></div><label class="size">Alphabet size <input type="range" min="20" max="160" value="56"><output>56px</output></label><div class="sample" style="${css(s)}"><p class="set">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 &amp;?!</p></div><h3 class="maphead">Glyph map <span class="mono">Basic Latin</span></h3><ul class="glyphs">${glyphMap(s)}</ul>`)}
  ${sec('history','04','Historical context','Where it <i>comes from.</i>',`<div class="story">${[['Origins',s.history.join(' ')],['What it grew from',MORE[s.id][0]],['The people',MORE[s.id][1]],['Legacy and use',MORE[s.id][2]]].map(([t,p])=>`<article><h3>${t}</h3><p>${p}</p></article>`).join('')}</div>${s.pics.length?`<div class="cols pics">${s.pics.map(([file,cap])=>{const n=encodeURIComponent(file.replace(/ /g,'_'));
    return `<figure><img loading="lazy" alt="${esc(cap)}" src="https://commons.wikimedia.org/wiki/Special:FilePath/${n}?width=900" onerror="this.alt='Picture unavailable here: open it on Wikimedia Commons';this.style.height='auto'"><figcaption>${cap}. <a href="https://commons.wikimedia.org/wiki/File:${n}" target="_blank" rel="noopener">Source and licence</a></figcaption></figure>`}).join('')}</div>`:''}`)}
  ${sec('typefaces','05','Specimen index','Best-known <i>fonts.</i>',`<div class="fonts">${s.fonts.map(([n,who,url,fam],k)=>{const [stack,note]=preview(n,fam);return `<a href="${url}" target="_blank" rel="noopener"><span class="mono">${String(k+1).padStart(2,'0')}</span><b style="font-family:${stack}">${n}</b><span class="mono">${who}<br>${note}</span><span class="go">${fam?'Google Fonts':'Read more'} ↗</span></a>`}).join('')}</div>`)}
  <div class="pager"><a href="#/style/${prev.id}"><span class="mono">← Previous</span>${prev.name}</a><a href="#/style/${next.id}"><span class="mono">Next →</span>${next.name}</a></div>`;
  reveal();
  app.querySelectorAll('[data-go]').forEach(t=>t.onclick=()=>document.getElementById(t.dataset.go).scrollIntoView({behavior:'smooth'}));
  s.fonts.forEach(([n,,,fam])=>load(fam||STAND[n]||s.f));
  zoomable(s);
  const slider=app.querySelector('.size input'), set=app.querySelector('.set');
  const resize=()=>{set.style.fontSize=slider.value+'px';app.querySelector('.size output').textContent=slider.value+'px'};
  slider.oninput=resize; resize();
  app.querySelector('.try').oninput=e=>app.querySelector('.live').textContent=e.target.value||'The quick brown fox jumps over the lazy dog.';
}

/* Free stand-ins for fonts that cannot be served from the web. An installed copy of the real font is used first. */
const STAND={'Times New Roman':'Tinos','Georgia':'Gelasio','Helvetica':'Arimo','Arial':'Arimo','Fette Fraktur':'UnifrakturMaguntia','Old English Text':'Grenze Gotisch',
'American Uncial':'Uncial Antiqua','Libra':'Uncial Antiqua','Trajan':'Cinzel','Albertus':'Marcellus','Copperplate Gothic':'Marcellus SC','Centaur':'Cardo','Adobe Jenson':'Cardo','Golden Type':'Cardo',
'Garamond':'EB Garamond','Bembo':'Cardo','Caslon':'Libre Caslon Text','Palatino':'EB Garamond','Baskerville':'Libre Baskerville','Perpetua':'Cormorant Garamond','Bell':'Libre Baskerville',
'Didot':'GFS Didot','Linotype Didot':'GFS Didot','Didot family history':'GFS Didot','Bodoni':'Libre Bodoni','Walbaum':'Bodoni Moda','Thorowgood':'Abril Fatface','Poster Bodoni':'Abril Fatface',
'Clarendon':'Besley','Century Schoolbook':'Old Standard TT','Rockwell':'Arvo','Memphis':'Josefin Slab','Univers':'Inter','Akzidenz-Grotesk':'Libre Franklin','Franklin Gothic':'Libre Franklin',
'Futura':'Jost','Century Gothic':'Questrial','Johnston':'Hammersmith One','Gill Sans':'Cabin','Frutiger':'Open Sans','Snell Roundhand':'Pinyon Script','Zapfino':'Italianno',
'Brush Script':'Yellowtail','Mistral':'Damion','Comic Sans':'Comic Neue','Courier':'Courier Prime','Broadway':'Limelight','Cooper Black':'Corben','Peignot':'Poiret One'};
const INSTALLED={'Helvetica':['Helvetica Neue','Helvetica'],'Comic Sans':['Comic Sans MS'],'Brush Script':['Brush Script MT'],'Old English Text':['Old English Text MT'],'Century Gothic':['Century Gothic'],'Palatino':['Palatino','Palatino Linotype'],'Garamond':['Garamond'],'Copperplate Gothic':['Copperplate Gothic','Copperplate'],'Franklin Gothic':['Franklin Gothic Medium','Franklin Gothic']};
function preview(n,fam){
  if(fam) return [`'${fam}',serif`,'Shown in the actual font'];
  const stand=STAND[n]; if(!stand) return ['inherit','No preview'];
  if(n==='Didot family history') return [`'${stand}',serif`,'History page'];
  return [[...(INSTALLED[n]||[n]),stand].map(f=>`'${f}'`).join(',')+',serif',`Your installed copy, or ${stand} as a stand-in`];
}
const uni=c=>'U+'+c.toString(16).toUpperCase().padStart(4,'0');

/* Click a glyph to open a full-width study of it under its row. */
function zoomable(s){
  const list=app.querySelector('.glyphs'), cells=[...list.querySelectorAll('button')];
  let panel=null, open=-1;
  const close=()=>{panel&&panel.remove();panel=null;cells[open]&&cells[open].setAttribute('aria-expanded','false');open=-1};
  function show(i){
    close(); open=(i+cells.length)%cells.length;
    const cell=cells[open], code=+cell.dataset.code, ch=String.fromCharCode(code), m=measure(s.f,s.fw);
    const base=Math.max(m.asc,m.cap)+90, H=base+m.desc+90, W=1200;
    const guides=[['Ascender',m.asc],['Cap height',m.cap],['x-height',m.xh],['Baseline',0],['Descender',-m.desc]];
    let last=-99;
    const lines=guides.sort((a,b)=>b[1]-a[1]).map(([n,v],k)=>{const y=base-v, ly=Math.max(y-8,last+24); last=ly;
      return `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--p${k+1})" stroke-width="2"/><text x="${k%2?W-8:8}" y="${ly}" text-anchor="${k%2?'end':'start'}" font-size="22" font-family="DM Mono, monospace" style="fill:var(--p${k+1})">${n}</text>`}).join('');
    panel=document.createElement('li'); panel.className='zoom';
    panel.innerHTML=`<div class="zoombar"><span class="mono">${uni(code)} · ${esc(s.f)}</span><span><button type="button" data-z="-1">← Prev</button><button type="button" data-z="1">Next →</button><button type="button" data-z="0">Close ✕</button></span></div>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Large view of ${esc(ch)}">${lines}<text x="${W/2}" y="${base}" text-anchor="middle" font-size="${SIZE}" style="${css(s)}">${esc(ch)}</text></svg>`;
    const row=cells.filter(c=>c.parentNode.offsetTop===cell.parentNode.offsetTop);
    row[row.length-1].parentNode.after(panel);
    cell.setAttribute('aria-expanded','true');
    panel.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const d=+b.dataset.z, at=open; if(d) show(at+d); else {close();cells[at].focus()}});
    panel.scrollIntoView({block:'start',behavior:'smooth'});
  }
  cells.forEach((c,i)=>c.onclick=()=>open===i?close():show(i));
  list.onkeydown=e=>{if(e.key==='Escape'&&open>-1){const at=open;close();cells[at].focus()}};
}

/* Printable Basic Latin, U+0021 to U+007E. */
function glyphMap(s){
  return Array.from({length:94},(_,i)=>{const code=i+33,ch=esc(String.fromCharCode(code));
    return `<li><button type="button" data-code="${code}" aria-label="Enlarge ${ch}" aria-expanded="false"><span style="${css(s)}">${ch}</span><small>${uni(code)}</small></button></li>`;}).join('');
}

let drops=0;
function identify(){
  app.innerHTML=`<section class="block lab"><div class="eyebrow"><span>Font identification lab</span><span>Local processing</span></div><div class="split"><h2>What am I<br><i>looking at?</i></h2><p>Drop a TTF, OTF, WOFF or WOFF2 file. It is measured in your browser and never uploaded. The result is an estimate of the style, not the exact font name. Images of text are not supported, and scripts, blackletter and display faces are only reliably spotted from the file’s own name or tags.</p></div>
  <label class="drop"><span class="up">↥</span><b>Drop a font file here</b><span class="mono">or click to browse · TTF / OTF / WOFF / WOFF2</span><input type="file" accept=".ttf,.otf,.woff,.woff2" hidden></label><div id="out" aria-live="polite"></div></section>`;
  const zone=app.querySelector('.drop'), input=zone.querySelector('input'), out=app.querySelector('#out');
  async function run(file){
    if(!file) return;
    out.textContent='Measuring…';
    try{
      const buf=await file.arrayBuffer(), fam='dropped'+(++drops);
      const face=new FontFace(fam,buf.slice(0)); await face.load(); document.fonts.add(face);
      const probe=[...'HIlxonp'].some(c=>!glyph(c,fam,400).n);
      if(probe) throw new Error('glyphs');
      const meta=await readMeta(buf), name=(meta&&meta.name)||file.name;
      const res=classify(measure(fam,400),{cls:0,sub:0,panose:null,...meta,name});
      out.innerHTML=`<h2>${esc(name)}</h2><p class="sample" style="font-family:'${fam}'">Hamburgefonstiv 0123</p>
      <div class="cols">${res.list.map((r,i)=>`<a class="box" href="#/style/${r.id}"><small>${i?'Also possible':'Best match'}</small><h3>${byId(r.id).name}</h3><div class="bar" style="width:${Math.round(r.share*100)}%"></div></a>`).join('')}</div>
      <h2>What was measured</h2><table class="text">${res.why.map(([k,v])=>`<tr><td>${k}</td><td>${esc(v)}</td></tr>`).join('')}</table>`;
    }catch(e){out.innerHTML='<p>That file could not be analysed. Use a TTF, OTF, WOFF or WOFF2 font containing basic Latin letters.</p>';}
  }
  reveal();
  input.onchange=()=>run(input.files[0]);
  zone.ondragover=e=>{e.preventDefault();zone.classList.add('over')};
  zone.ondragleave=()=>zone.classList.remove('over');
  zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');run(e.dataTransfer.files[0])};
}
/* A file dropped beside the target must not navigate away. */
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>e.preventDefault());

function route(){
  const [,page,id]=location.hash.split('/');
  scrollTo(0,0);
  if(page==='style'&&byId(id)) stylePage(byId(id)); else if(page==='identify'||location.hash==='#lab') identify(); else home();
}
addEventListener('hashchange',route); route();

/* Light / dark switch; the choice is remembered where the browser allows it. */
const themeBtn=document.querySelector('.theme'), rootEl=document.documentElement;
function setTheme(t){
  rootEl.dataset.theme=t;
  themeBtn.textContent=t==='dark'?'Light':'Dark';
  themeBtn.setAttribute('aria-label','Switch to '+(t==='dark'?'light':'dark')+' mode');
  document.querySelector('meta[name=theme-color]').content=t==='dark'?'#000000':'#f2f2f2';
}
setTheme(rootEl.dataset.theme);
themeBtn.onclick=()=>{const t=rootEl.dataset.theme==='dark'?'light':'dark';setTheme(t);try{localStorage.setItem('atlas-theme',t)}catch(e){}};

/* The top bar hides while scrolling down and returns on the way up. */
const bar=document.querySelector('header');
let lastY=0;
const barHeight=()=>rootEl.style.setProperty('--head',bar.offsetHeight+'px');
barHeight(); addEventListener('resize',barHeight);
addEventListener('scroll',()=>{
  const y=Math.max(0,scrollY);
  if(Math.abs(y-lastY)<6) return;
  rootEl.classList.toggle('bar-away',y>lastY&&y>bar.offsetHeight);
  lastY=y;
},{passive:true});
bar.addEventListener('focusin',()=>rootEl.classList.remove('bar-away'));
