const fs=require('fs');const {JSDOM,VirtualConsole}=require('jsdom');
const dir=require('path').join(__dirname,'..','assets')+'/';
let html=fs.readFileSync(dir+'index.html','utf8');
const css=fs.readFileSync(dir+'styles.css','utf8');
const files={core:'core.js',app:'app.js',games:'games.js',boot:'boot.js'};
const src={};for(const k in files)src[k]=fs.readFileSync(dir+files[k],'utf8');
html=html.replace('<link rel="stylesheet" href="styles.css">',()=>'<style>'+css+'</style>');
html=html.replace('<script src="core.js"></script>',()=>'<script>'+src.core+'</script>');
html=html.replace('<script src="app.js"></script>',()=>'<script>'+src.app+'</script>');
html=html.replace('<script src="games.js"></script>',()=>'<script>'+src.games+'</script>');
html=html.replace('<script src="boot.js"></script>',()=>'<script>'+src.boot+'</script>');
const errs=[];const vc=new VirtualConsole();
vc.on('jsdomError',e=>{if(!/Not implemented|getContext/.test(e.message))errs.push(e.message);});
const dom=new JSDOM(html,{url:'http://localhost/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc});
const w=dom.window,d=w.document;w.addEventListener('error',e=>errs.push('win:'+e.message));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  await wait(400);
  const ids=Object.keys(w.GAMES||{});
  if(!ids.length) errs.push('no GAMES registry');
  let opened=0;
  for(const id of ids){
    try{ w.openGame(id); await wait(30);
      const body=d.getElementById('gameBody');
      if(!body||!body.innerHTML.trim()) errs.push('empty body: '+id);
      w.closeGame(); await wait(5); opened++;
    }catch(e){ errs.push('open '+id+': '+e.message); }
  }
  // The quality rating lives in games.js but must write the shared map, not
  // window.history: touching window.history either throws in a WebView or
  // saves a fresh record with zeroed sessions, overwriting the day.
  try {
    const day=w.todayStr();
    const seeded={s:3,m:75};
    w.localStorage.setItem('pomo.v2.history', JSON.stringify({[day]:seeded}));
    w.historyMap=JSON.parse(JSON.stringify({[day]:seeded}));
    w.showQualityRow();
    const btn=d.querySelector('.quality-btn');
    if(!btn) errs.push('quality row did not render');
    else {
      btn.click();
      const raw=w.localStorage.getItem('pomo.v2.history');
      const rec=(raw?JSON.parse(raw):{})[day];
      if(!rec||rec.s!==3||rec.m!==75) errs.push('quality rating overwrote the day: '+JSON.stringify(rec));
      else if(!Array.isArray(rec.q)||!rec.q.length) errs.push('quality rating was not saved');
    }
  } catch(e) { errs.push('quality rating: '+e.message); }

  console.log('opened',opened,'/',ids.length,'errors',errs.length);
  errs.slice(0,10).forEach(e=>console.log('ERR',e));
  process.exit(errs.length?1:0);
})();
