/* Pixel measurements of a loaded font, used by the diagrams and the identifier. */
const SIZE = 400, BASE = 520, PAD = 200;
const cv = document.createElement('canvas'); cv.width = 1000; cv.height = 800;
const cx = cv.getContext('2d', {willReadFrequently:true});
const fontStr = (f, w, s=SIZE) => `${w} ${s}px "${f}", serif`;

function glyph(ch, f, w){
  cx.clearRect(0,0,1000,800); cx.font = fontStr(f,w); cx.fillText(ch,PAD,BASE);
  const d = cx.getImageData(0,0,1000,800).data;
  const on = (x,y) => x>=0&&y>=0&&x<1000&&y<800&&d[(Math.round(y)*1000+Math.round(x))*4+3]>127;
  let l=1000,r=0,t=800,b=0,n=0;
  for(let y=0;y<800;y++)for(let x=0;x<1000;x++)if(d[(y*1000+x)*4+3]>127){n++;if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;}
  const runs = y => {const out=[];let s=-1;for(let x=l;x<=r+1;x++){if(on(x,y)){if(s<0)s=x}else if(s>=0){out.push([s,x-1]);s=-1}}return out;};
  return {on,runs,l,r,t,b,n,adv:cx.measureText(ch).width};
}

/* Ring of an "o": thickness along rays from its centre gives contrast and stress angle. */
function ring(f,w){
  const g = glyph('o',f,w), mx=(g.l+g.r)/2, my=(g.t+g.b)/2, th=[];
  if(g.on(mx,my)) return null;
  for(let a=0;a<360;a+=3){
    const dx=Math.cos(a*Math.PI/180), dy=-Math.sin(a*Math.PI/180); let r=0;
    while(r<400&&!g.on(mx+dx*r,my+dy*r))r++;
    const start=r; while(r<400&&g.on(mx+dx*r,my+dy*r))r++;
    if(start>=400) return null;
    th.push({t:r-start,a});
  }
  const sm = th.map((p,i)=>({a:p.a,t:(th[(i+119)%120].t+p.t+th[(i+1)%120].t)/3}));
  const min = Math.min(...sm.map(p=>p.t)), max = Math.max(...sm.map(p=>p.t));
  /* thinnest point in the upper half: 90 = vertical stress, above 90 = axis tilted left */
  const upper = sm.filter(p=>p.a>=30&&p.a<=150), low=Math.min(...upper.map(p=>p.t));
  const thin = upper.filter(p=>p.t<=low*1.08);
  const axis = thin.reduce((s,p)=>s+p.a,0)/thin.length;
  return {contrast:max/Math.max(min,1), tilt:axis-90, max, min, mx, my, g};
}

function measure(f,w){
  const x=glyph('x',f,w), H=glyph('H',f,w), I=glyph('I',f,w), l=glyph('l',f,w), p=glyph('p',f,w), o=ring(f,w);
  const xh=BASE-x.t, cap=BASE-H.t;
  const widthAt = y => {const r=I.runs(Math.round(y));return r.length?r[r.length-1][1]-r[0][0]+1:0;};
  const h=I.b-I.t, stem=widthAt(I.t+h*0.5)||1;
  const foot=widthAt(I.b-Math.max(2,h*0.012));
  const serif = foot/stem > 1.45;
  let thick=0; const col=Math.round(I.l+Math.max(1,(I.r-I.l)*0.04));
  for(let y=Math.round(I.t+h*0.7);y<=I.b;y++) if(I.on(col,y)) thick++;
  /* bracket: how much wider the stem gets just above the serif */
  const bracket = serif ? widthAt(I.b-thick-h*0.025)/stem : 1;
  const adv=[...'iIlmWM.0'].map(c=>{cx.font=fontStr(f,w);return cx.measureText(c).width});
  const mono = Math.max(...adv)-Math.min(...adv) < 2;
  return {xh,cap,asc:BASE-l.t,desc:p.b-BASE,xRatio:xh/cap,serif,serifWeight:thick/stem,bracket,mono,
    stemRatio:stem/cap,contrast:o?o.contrast:null,tilt:o?o.tilt:0,
    density:glyph('n',f,w).n/Math.max(1,(glyph('n',f,w).r-glyph('n',f,w).l)*xh),ring:o};
}

function classify(m, meta){
  const s={}, add=(id,v)=>s[id]=(s[id]||0)+v, why=[];
  const c=m.contrast||1;
  why.push(['Serifs', m.serif?'Yes':'No'], ['Thick to thin contrast', m.contrast?c.toFixed(1)+' : 1':'not measurable'],
    ['Stress tilt', m.contrast&&c>1.25?Math.round(m.tilt)+'°':'too even to judge'], ['x-height / cap height', m.xRatio.toFixed(2)],
    ['Equal character widths', m.mono?'Yes':'No']);
  if(m.mono) add('monospace',10);
  if(m.serif){
    if(m.serifWeight>0.55&&c<2){ add(m.bracket>1.18?'clarendon':'slab-serif',6); add(m.bracket>1.18?'slab-serif':'clarendon',3); }
    else if(c>=3.8){ add(m.stemRatio>0.24?'fat-face':'didone',6); add('bodoni',4); add('didot',3.5); }
    else { const t=Math.abs(m.tilt);
      if(t<8){add('transitional',5);add('clarendon',c<2.6?2:0);add('didone',c>3?3:0);}
      else if(c<2.1&&t>22){add('humanist-serif',5);add('old-style',3);}
      else {add('old-style',5);add(t<14?'transitional':'humanist-serif',3);}
    }
  } else {
    if(c>1.9){add('humanist-sans',4);add('glyphic',2);add('display',2);}
    else {
      const o=m.ring, round=o?(o.g.r-o.g.l)/(o.g.b-o.g.t):0;
      if(round>0.96){add('geometric',6);}
      else if(c>1.45&&Math.abs(m.tilt)>6){add('humanist-sans',5);add('grotesque',2);}
      else if(c>1.3){add('grotesque',4);add('humanist-sans',3);add('neo-grotesque',2);}
      else {add('neo-grotesque',5);add('grotesque',3);add('humanist-sans',2);}
    }
  }
  if(meta){
    const k=meta.cls, kind=meta.panose?meta.panose[0]:0;
    const map={1:'old-style',2:'transitional',3:'didone',4:'clarendon',5:'slab-serif',7:'serif',9:'display',10:'formal-script'};
    if(map[k]) add(map[k],4);
    if(k===8) add(({1:'grotesque',2:'humanist-sans',3:'geometric',5:'neo-grotesque',6:'neo-grotesque'})[meta.sub]||'sans-serif',5);
    if(k===10||kind===3){add('formal-script',5);add('casual-script',4);add('handwritten',4);}
    if(kind===4) add('display',5);
    const n=meta.name.toLowerCase();
    [['fraktur|blackletter|textur|old ?english','blackletter'],['uncial','uncial'],['bodoni','bodoni'],['didot','didot'],
     ['garamond|caslon|bembo|palatino','old-style'],['baskerville|times','transitional'],['jenson|centaur','humanist-serif'],
     ['clarendon','clarendon'],['slab|rockwell|egyptian','slab-serif'],['mono|courier|code|consol','monospace'],
     ['script|vibes','formal-script'],['brush|pacifico|lobster','casual-script'],['hand|comic|caveat','handwritten'],
     ['futura|geometric','geometric'],['helvetica|univers|arial|inter\\b|roboto\\b','neo-grotesque'],
     ['franklin|grotes|akzidenz','grotesque'],['gill|frutiger|open ?sans|johnston','humanist-sans'],['trajan|cinzel','glyphic']]
     .forEach(([re,id])=>{if(new RegExp(re).test(n)){add(id,12);why.push(['Name clue',meta.name]);}});
  }
  const list=Object.entries(s).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const total=list.reduce((a,e)=>a+e[1],0);
  return {list:list.map(([id,v])=>({id,share:v/total})),why};
}

/* Reads name, family class and PANOSE from TTF, OTF and WOFF files. WOFF2 returns null. */
async function readMeta(buf){
  try{
    const v=new DataView(buf), tag=o=>String.fromCharCode(...new Uint8Array(buf,o,4)), sig=tag(0);
    if(sig==='wOF2') return null;
    const woff=sig==='wOFF', num=v.getUint16(woff?12:4), tables={};
    for(let i=0;i<num;i++){const o=woff?44+i*20:12+i*16;
      tables[tag(o)]=woff?{off:v.getUint32(o+4),len:v.getUint32(o+8),orig:v.getUint32(o+12)}:{off:v.getUint32(o+8),len:v.getUint32(o+12)};}
    const get=async t=>{const e=tables[t]; if(!e) return null; let b=buf.slice(e.off,e.off+e.len);
      if(woff&&e.len<e.orig) b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
      return new DataView(b);};
    const meta={name:'',cls:0,sub:0,panose:null};
    const os=await get('OS/2');
    if(os){meta.cls=os.getUint8(30);meta.sub=os.getUint8(31);meta.panose=[...Array(10)].map((_,i)=>os.getUint8(32+i));}
    const nm=await get('name');
    if(nm){const count=nm.getUint16(2),str=nm.getUint16(4);
      for(let i=0;i<count;i++){const r=6+i*12;
        if(nm.getUint16(r)===3&&nm.getUint16(r+6)===1){let s='';const len=nm.getUint16(r+8),o=str+nm.getUint16(r+10);
          for(let j=0;j<len;j+=2)s+=String.fromCharCode(nm.getUint16(o+j));meta.name=s;break;}}}
    return meta;
  }catch(e){return null;}
}
