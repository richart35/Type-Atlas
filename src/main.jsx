import React, {useMemo, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {styles} from './styles';
import './style.css';

const families = ['All styles', ...Array.from(new Set(styles.map(s=>s.family)))];
const examples = ['Hamburgefontsiv','Sphinx of black quartz, judge my vow.','0123456789 & Æ æ ß','The quick brown fox jumps over the lazy dog'];
function App(){
 const [active,setActive]=useState(null), [query,setQuery]=useState(''), [family,setFamily]=useState('All styles');
 const [specimen,setSpecimen]=useState('Hamburgefontsiv'), [size,setSize]=useState(88), [weight,setWeight]=useState(400);
 const [uploaded,setUploaded]=useState(null), [result,setResult]=useState(null), [drag,setDrag]=useState(false), [tab,setTab]=useState('overview');
 const fileRef=useRef(null);
 const filtered=useMemo(()=>styles.filter(s=>(family==='All styles'||s.family===family)&&(`${s.name} ${s.family} ${s.description} ${s.tag}`).toLowerCase().includes(query.toLowerCase())),[family,query]);
 const current=styles.find(s=>s.id===active);
 function openStyle(id){setActive(id);setTab('overview');window.scrollTo({top:0,behavior:'smooth'});}
 async function inspect(file){
  if(!file)return;
  const ext=file.name.split('.').pop().toLowerCase();
  if(!['ttf','otf','woff','woff2'].includes(ext)){setResult({error:'Please choose a .ttf, .otf, .woff or .woff2 font file.'});return;}
  const url=URL.createObjectURL(file); setUploaded({name:file.name,url});
  try{
   const buffer=await file.arrayBuffer();
   let parsed=null, familyName='', subfamily='';
   try{const opentype=(await import('opentype.js')).default; parsed=opentype.parse(buffer); familyName=parsed.names.fontFamily?.en||parsed.names.fullName?.en||'';subfamily=parsed.names.fontSubfamily?.en||'';}catch(e){}
   const meta=(familyName+' '+subfamily+' '+file.name).toLowerCase();
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
   const face=new FontFace('atlas-upload',`url(${url})`); await face.load();document.fonts.add(face);
   ctx.font='100px atlas-upload';
   const glyphs=['o','O','a','g','e','n','H']; const metrics={};
   glyphs.forEach(ch=>{const m=ctx.measureText(ch);metrics[ch]={width:m.width,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent};});
   const score=(terms)=>terms.some(t=>meta.includes(t));
   let guess='Sans Serif',reason='No reliable style metadata was found, so this is a provisional visual-family estimate.';
   let confidence='Low';
   if(score(['bodoni','didot','didone','walbaum'])){guess='Didone';reason='The family name matches a known Didone lineage.';confidence='High';}
   else if(score(['garamond','bembo','caslon','palatino','jenson','centaur'])){guess='Old Style / Garalde';reason='The family name matches a known old-style serif lineage.';confidence='High';}
   else if(score(['baskerville','times','mrs eaves'])){guess='Transitional Serif';reason='The family name matches a known transitional serif lineage.';confidence='High';}
   else if(score(['rockwell','clarendon','memphis','slab','egyptienne'])){guess='Slab Serif';reason='The family name suggests a slab-serif design.';confidence='High';}
   else if(score(['futura','avant garde','century gothic','poppins','gotham'])){guess='Geometric Sans';reason='The family name matches a known geometric sans lineage.';confidence='High';}
   else if(score(['frutiger','gill sans','optima','myriad','johnston','source sans'])){guess='Humanist Sans';reason='The family name matches a known humanist sans lineage.';confidence='High';}
   else if(score(['helvetica','univers','arial','akzidenz','grotesk'])){guess='Neo-Grotesque / Grotesque';reason='The family name matches a known grotesque sans lineage.';confidence='High';}
   else if(score(['courier','mono','typewriter','consolas'])){guess='Monospaced';reason='The family name or metadata indicates a monospaced design.';confidence='Medium';}
   else if(score(['script','hand','brush','roundhand'])){guess='Script / Calligraphic';reason='The family name suggests a handwriting-derived design.';confidence='Medium';}
   else if(score(['fraktur','textura','blackletter','gothic'])){guess='Blackletter';reason='The family name suggests a blackletter design.';confidence='Medium';}
   else if(parsed){
    const o=metrics.o, H=metrics.H, n=metrics.n;
    const uniform=parsed.tables?.hhea?.advanceWidthMax ? false : false;
    if(o&&H&&n&&o.ascent>0){
      const widthRatio=o.width/Math.max(1,H.width);
      if(widthRatio<0.72){guess='Condensed Sans or Display';reason='The measured round glyph is relatively narrow; this is only a weak geometric clue.';confidence='Low';}
      else {guess='Serif or Sans Serif — uncertain';reason='Glyph measurements alone cannot reliably distinguish serif construction. Use the specimen and compare the letterforms visually.';confidence='Low';}
    }
   }
   setResult({guess,reason,confidence,familyName:familyName||'Not embedded',subfamily:subfamily||'Not embedded',file:file.name,metrics});
  }catch(e){setResult({error:'The font could not be parsed by this browser. Try a TTF or OTF file.'});}
 }
 const home=()=>{setActive(null);window.scrollTo({top:0,behavior:'smooth'});};
 return <div className="app">
  <header className="topbar"><button className="brand" onClick={home}><span className="brand-mark">T.</span><span>TYPE ATLAS</span></button><nav><a href="#library" onClick={home}>Library</a><a href="#lab" onClick={()=>{setActive(null);setTimeout(()=>document.getElementById('lab')?.scrollIntoView({behavior:'smooth'}),30)}}>Font lab</a><a href="#about">About</a></nav><span className="edition">FIELD GUIDE / 001</span></header>
  {current ? <main className="detail">
   <button className="back" onClick={home}>← ALL CLASSIFICATIONS</button>
   <div className="detail-hero"><div><div className="eyebrow">{current.family} / {current.era} / {current.tag}</div><h1>{current.name}</h1><p className="lede">{current.description}</p></div><div className={'hero-glyph '+current.id}>{current.specimen}</div></div>
   <div className="specimen-panel"><div className="panel-top"><span>LIVE TYPE SPECIMEN</span><span>EDITABLE / 01</span></div><textarea aria-label="Specimen text" value={specimen} onChange={e=>setSpecimen(e.target.value)} /><div className="controls"><label>SIZE <input type="range" min="28" max="160" value={size} onChange={e=>setSize(+e.target.value)}/><b>{size}px</b></label><label>WEIGHT <input type="range" min="100" max="900" step="100" value={weight} onChange={e=>setWeight(+e.target.value)}/><b>{weight}</b></label></div><div className="specimen-preview" style={{fontSize:size,fontWeight:weight}}>{specimen}</div><div className="sample-lines">{examples.slice(1).map(x=><p key={x} style={{fontWeight:weight}}>{x}</p>)}</div></div>
   <div className="detail-tabs">{['overview','anatomy','history','typefaces'].map(t=><button className={tab===t?'selected':''} onClick={()=>setTab(t)} key={t}>{t}</button>)}</div>
   {tab==='overview'&&<><section className="content-grid"><article><div className="eyebrow">01 / DEFINITION</div><h2>What defines it?</h2><p>{current.description} {current.rules}</p></article><article><div className="eyebrow">02 / CHARACTERISTICS</div><h2>Visual fingerprints</h2><ul className="traits">{current.traits.map(t=><li key={t}>{t}</li>)}</ul></article></section><section className="compare"><div className="eyebrow">03 / RECOGNITION</div><h2>How to recognise it</h2><p>{current.compare}</p><div className="recognition-strip"><div><span>LOOK AT</span><b>o · e · a · g</b></div><div><span>COMPARE</span><b>Stress / Contrast / Terminals</b></div><div><span>REMEMBER</span><b>Structure before mood</b></div></div></section></>}
   {tab==='anatomy'&&<><section className="anatomy"><div><div className="eyebrow">04 / LETTERFORM ANATOMY</div><h2>Read the construction.</h2><p>Typography is recognized through relationships between parts, not one isolated feature. Use this annotated field guide as a checklist.</p><ul className="traits">{current.traits.map(t=><li key={t}>{t}</li>)}</ul></div><AnatomyDiagram/></section><div className="anatomy-notes">{[['STROKE CONTRAST','Difference between thick and thin parts of a letter.'],['STRESS','The axis running through the thinnest parts of a rounded letter.'],['SERIF / TERMINAL','The finishing feature at the end of a stroke.'],['APERTURE','The opening in a partly enclosed letter such as c or e.'],['COUNTER','The enclosed or partially enclosed negative space inside a glyph.'],['X-HEIGHT','The height of lowercase letters such as x, excluding ascenders and descenders.']].map(([a,b])=><div><b>{a}</b><p>{b}</p></div>)}</div></>}
   {tab==='history'&&<section className="history"><div className="eyebrow">05 / HISTORICAL CONTEXT</div><h2>Where it comes from.</h2><p>{current.history}</p><div className="timeline"><div><b>ORIGIN</b><span>{current.era}</span></div><div><b>DESIGN LOGIC</b><span>{current.tag}</span></div><div><b>IN USE TODAY</b><span>{current.uses}</span></div></div></section>}
   {tab==='typefaces'&&<section className="typefaces"><div className="eyebrow">06 / SPECIMEN INDEX</div><h2>Known typefaces</h2><p>Examples commonly associated with this classification. Some are hybrids or cross-category references; classifications can vary by cut and interpretation.</p><div className="font-list">{current.fonts.map((f,i)=><div><span>0{i+1}</span><b>{f}</b><small>{current.name}</small><em>{f}</em></div>)}</div></section>}
   <footer className="detail-footer"><span>TYPE ATLAS / {current.id.toUpperCase()}</span><button onClick={home}>BACK TO THE ATLAS ↑</button></footer>
  </main> : <main>
   <section className="hero"><div className="hero-meta"><span>AN INTERACTIVE FIELD GUIDE</span><span>TYPE CLASSIFICATION / HISTORY / FORM</span></div><h1>THE SHAPE<br/>OF <i>LETTERS.</i></h1><div className="hero-bottom"><p>A visual atlas of type. Explore the anatomy, history and character of the world's major typographic styles.</p><a href="#library">EXPLORE THE CLASSIFICATIONS ↓</a><span>EST. MMXXV</span></div><div className="hero-ornament">Aa</div></section>
   <section className="intro" id="library"><div className="eyebrow">01 / THE LIBRARY <span>{styles.length} CLASSIFICATIONS</span></div><div className="intro-line"><h2>Find your<br/><i>type.</i></h2><p>From the calligraphic roots of Old Style to the precision of Didone, from industrial slabs to screen-native forms. Browse the families, then open a style to study its visual DNA.</p></div>
    <div className="filters"><div className="family-filters">{families.map(f=><button className={family===f?'active':''} onClick={()=>setFamily(f)} key={f}>{f}</button>)}</div><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search classifications ↗" aria-label="Search classifications"/></div>
    <div className="style-grid">{filtered.map((s,i)=><button className={'style-card card-'+(i%6)} key={s.id} onClick={()=>openStyle(s.id)}><div className="card-head"><span>{String(i+1).padStart(2,'0')} / {s.family.toUpperCase()}</span><span>↗</span></div><div className={'card-specimen '+s.id}>{s.specimen}</div><div className="card-foot"><div><h3>{s.name}</h3><p>{s.description}</p></div><span className="arrow">↗</span></div></button>)}</div>
    {filtered.length===0&&<p className="empty">No classifications match that search.</p>}
   </section>
   <section className="lab" id="lab"><div className="eyebrow">02 / FONT IDENTIFICATION LAB <span>LOCAL PROCESSING</span></div><div className="lab-head"><h2>What am<br/><i>I looking at?</i></h2><p>Drop in a font file. TYPE ATLAS reads its embedded family metadata and uses lightweight glyph measurements to suggest a classification. Your file stays in this browser.</p></div>
    <div className={'dropzone '+(drag?'dragging':'')} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);inspect(e.dataTransfer.files[0])}} onClick={()=>fileRef.current?.click()}><input ref={fileRef} type="file" accept=".ttf,.otf,.woff,.woff2" hidden onChange={e=>inspect(e.target.files[0])}/><div className="drop-icon">↥</div><b>DROP A FONT FILE HERE</b><span>or click to browse · TTF / OTF / WOFF / WOFF2</span><small>Files are processed locally. Nothing is uploaded.</small></div>
    {uploaded&&<div className="uploaded"><div><span className="eyebrow">LOADED SPECIMEN</span><b>{uploaded.name}</b></div><div className="uploaded-sample" style={{fontFamily:'atlas-upload'}}>Hamburgefontsiv Aa</div></div>}
    {result&&<div className="result"><div className="eyebrow">ANALYSIS RESULT</div>{result.error?<p>{result.error}</p>:<><div className="result-main"><h3>{result.guess}</h3><span className={'confidence '+result.confidence.toLowerCase()}>{result.confidence} confidence</span></div><p>{result.reason}</p><div className="metadata"><div><span>FAMILY NAME</span><b>{result.familyName}</b></div><div><span>SUBFAMILY</span><b>{result.subfamily}</b></div><div><span>FILE</span><b>{result.file}</b></div></div><small>Classification is an estimate. Metadata may be missing, misleading or inherited from another family. Visual inspection remains essential.</small></>}</div>}
   </section>
   <section className="about" id="about"><div className="eyebrow">03 / A NOTE ON CLASSIFICATION</div><h2>Type is a system,<br/><i>not a box.</i></h2><p>Typography classifications overlap. A face can be a serif and a Didone; a monospaced font can be a slab serif; a variable font can be any visual style. This atlas separates visual construction, historical lineage, intended use and font technology so you can understand how the categories relate.</p><div className="about-bottom"><span>DESIGNED AS A LEARNING TOOL</span><span>OPEN SOURCE / GITHUB PAGES READY</span></div></section>
  </main>}
  <footer className="site-footer"><span>TYPE ATLAS © 2025</span><span>A FIELD GUIDE TO TYPE CLASSIFICATION</span><span>BUILT FOR THE CURIOUS</span></footer>
 </div>
}
function AnatomyDiagram(){return <div className="diagram"><div className="diagram-letter">a<span className="callout c1">COUNTER</span><span className="callout c2">BOWL</span><span className="callout c3">STEM</span><span className="callout c4">EAR</span></div><div className="diagram-baseline"><span>BASELINE</span><span>X-HEIGHT</span><span>ASCENDER</span></div><div className="diagram-caption">LETTERFORM ANATOMY / GENERIC GLYPH STUDY</div></div>}
createRoot(document.getElementById('root')).render(<App/>);
