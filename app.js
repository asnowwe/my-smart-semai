"use strict";
(() => {
  const topics = window.SEMAI_TOPICS;
  const main = document.getElementById("isi");
  const dialog = document.getElementById("viewer");
  const live = document.getElementById("announce");
  const navExplore = document.getElementById("nav-explore");
  const groups = [...new Set(topics.map(t => t.group))];
  const languageNames = ["Bahasa Semai", "Bahasa Melayu", "Bahasa Inggeris"];
  const codes = ["S", "M", "I"];
  const languages = ["sea", "ms", "en"];
  const icons = {
    book:'<path d="M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2zM12 6v15"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m16.5 7.5-3 6-6 3 3-6z"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    leaf:'<path d="M20 3C9 3 3 8 5 15c2 6 12 7 15-12ZM4 21l11-12"/>',
    back:'<path d="m14.5 5.5-6 6.5 6 6.5"/>',next:'<path d="m9 5.5 6 6.5-6 6.5"/>',
    touch:'<path d="M9 12V6a1.7 1.7 0 0 1 3.4 0v7-3.8c0-2 3-2 3 0v3.5-2.2c0-2 3-2 3 0V13c0-2.5 3-2 3 0v2c0 4-2.3 7-6 7h-2.2c-2.5 0-3.5-1.2-4.8-3l-3.6-5c-1.3-1.9.4-3 1.6-2.3L9 14"/><path d="M4.2 6a6 6 0 0 1 6-5"/>',
    image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="m4 17 5-4 3 2 4-5 5 6"/>',
    expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
    hint:'<path d="M8 16c0-2-3-3-3-7a7 7 0 1 1 14 0c0 4-3 5-3 7zM9 19h6m-5 3h4"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
    plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
    layers:'<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    paw:'<path d="M6.7 14.4c1.8-1.1 2.6-4.6 5.3-4.6s3.5 3.5 5.3 4.6c2 1.3 2.7 5-.6 5.7-1.7.3-3-.9-4.7-.9s-3 1.2-4.7.9c-3.3-.7-2.6-4.4-.6-5.7Z"/><ellipse cx="4.7" cy="9" rx="1.6" ry="2.4"/><ellipse cx="9.4" cy="5.8" rx="1.5" ry="2.4"/><ellipse cx="14.6" cy="5.8" rx="1.5" ry="2.4"/><ellipse cx="19.3" cy="9" rx="1.6" ry="2.4"/>'
  };
  const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">'+(icons[name]||"")+'</svg>';
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
  }
  const esc = escapeHTML;
  const assetCache = new Map();
  function asset(path) {
    const entry = window.SEMAI_BUNDLE?.[path];
    if (!entry) return path;
    if (!assetCache.has(path)) {
      const bytes = Uint8Array.from(atob(entry), ch => ch.charCodeAt(0));
      assetCache.set(path, URL.createObjectURL(new Blob([bytes], {type:"image/webp"})));
    }
    return assetCache.get(path);
  }
  const sceneSrc = t => asset("scenes/"+t.id+".webp");
  const posterSrc = id => asset("posters/"+id+".webp");
  const topicURL = (id,i) => "#tajuk/"+id+(Number.isInteger(i)?"/"+(i+1):"");
  const capitalize = str => str.charAt(0).toLocaleUpperCase("ms")+str.slice(1);
  const values = w => [w.s,w.m,w.e];
  const area = points => Math.abs(points.reduce((sum,a,i) => {const b=points[(i+1)%points.length];return sum+a[0]*b[1]-b[0]*a[1];},0))/2;
  const bounds = points => {const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];};
  function inside(x,y,p) {
    let result=false;
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      const [xi,yi]=p[i], [xj,yj]=p[j];
      if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)result=!result;
    }
    return result;
  }
  function pinPosition(points,box) {
    const [l,t,r,b]=box,mx=(l+r)/2,my=(t+b)/2;
    if(inside(mx,my,points))return [mx,my];
    for(let step=1;step<=6;step++)for(let i=0;i<16;i++){
      const x=mx+Math.cos(i*Math.PI/8)*(r-l)*step/14,y=my+Math.sin(i*Math.PI/8)*(b-t)*step/14;
      if(inside(x,y,points))return [x,y];
    }
    return points[0];
  }
  const geometry = new Map();
  function regions(topic) {
    if(geometry.has(topic.id))return geometry.get(topic.id);
    const flat=[],mainShapes=[];
    topic.words.forEach((w,wi)=>{
      const shapes=w.shapes.map((str,si)=>{
        const points=str.trim().split(/\s+/).map(pair=>pair.split(",").map(Number)), box=bounds(points);
        return {wi,si,str,points,box,area:area(points),pin:pinPosition(points,box)};
      }).sort((a,b)=>b.area-a.area);
      mainShapes[wi]=shapes[0];flat.push(...shapes);
    });
    const result={flat:flat.sort((a,b)=>b.area-a.area),mainShapes};geometry.set(topic.id,result);return result;
  }
  const state={page:"",topic:topics[0],selected:0,hints:false,query:"",group:"Semua",lastTopic:topics[0].id,modal:"",zoom:1};
  let galleryTimer;
  document.querySelectorAll("[data-i]").forEach(el=>el.outerHTML=icon(el.dataset.i));
  function markNav(target) {
    [["explore","nav-explore"],["gallery","nav-gallery"],["cover","nav-cover"]].forEach(([key,id])=>{
      const el=document.getElementById(id);if(key===target)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current");
    });
  }
  function iconBtn(action,label,symbol,disabled=false) {
    return '<button class="icon-btn" data-action="'+action+'" aria-label="'+esc(label)+'" title="'+esc(label)+'"'+(disabled?" disabled":"")+'>'+icon(symbol)+'</button>';
  }
  function hintBtn(){
    return '<button class="tool" data-action="hints" aria-pressed="'+state.hints+'">'+icon("hint")+'Petunjuk</button>';
  }
  function stageHtml(topic) {
    const {flat,mainShapes}=regions(topic),name=topic.title;
    const zones=flat.map(r=>'<polygon class="hit" data-word="'+r.wi+'" points="'+r.str+'" role="button" tabindex="'+(r===mainShapes[r.wi]?"0":"-1")+'" aria-label="'+esc(topic.words[r.wi].m)+'" aria-pressed="false"><title>'+esc(capitalize(topic.words[r.wi].m))+'</title></polygon>').join("");
    const pins=mainShapes.map(r=>'<button class="pin" style="left:'+r.pin[0]/10+'%;top:'+r.pin[1]/10+'%" data-word="'+r.wi+'" tabindex="-1" aria-label="'+esc(topic.words[r.wi].m)+'">'+(r.wi+1)+'</button>').join("");
    return '<div class="stage" style="aspect-ratio:'+topic.width+'/'+topic.height+'"><img src="'+sceneSrc(topic)+'" width="'+topic.width+'" height="'+topic.height+'" alt="Ilustrasi '+esc(name)+'" draggable="false"><svg class="hotzones" viewBox="0 0 1000 1000" preserveAspectRatio="none" role="group" aria-label="Pilih objek dalam ilustrasi '+esc(name)+'"><g class="selection-lines"></g>'+zones+'</svg><div class="pinlayer" hidden>'+pins+'</div><span class="object-label" aria-hidden="true"></span></div>';
  }
  function renderTopic(topic,word) {
    const index=topics.indexOf(topic);
    state.page="topic";state.topic=topic;state.lastTopic=topic.id;state.selected=word;
    document.title=topic.title+" · My Smart Semai";markNav("explore");navExplore.href=topicURL(topic.id);
    main.innerHTML='<div class="wrap fresh"><div class="topic-head"><div><div class="eyebrow">'+icon(topic.group==="Alam haiwan"?"paw":"leaf")+esc(topic.group)+'</div><div class="topic-titles"><h1>'+esc(topic.title)+'</h1><span class="translations"><span lang="sea">'+esc(topic.semai)+'</span> · <span lang="en">'+esc(topic.english)+'</span></span></div></div><div class="topic-controls"><span class="topic-count">Tajuk '+(index+1)+' / '+topics.length+'</span>'+iconBtn("prev-topic","Tajuk sebelumnya","back",index===0)+iconBtn("next-topic","Tajuk seterusnya","next",index===topics.length-1)+'</div></div>'+
    '<div class="desk"><section class="frame" aria-label="Gambar interaktif"><div class="frame-bar"><strong>'+icon("image")+'Ilustrasi interaktif</strong><div class="bar-actions">'+hintBtn()+'<button class="tool" data-action="expand">'+icon("expand")+'Besarkan</button></div></div><div class="stage-bed">'+stageHtml(topic)+'</div><div class="stage-note">'+icon("touch")+'Pilih objek dalam gambar untuk melihat perkataannya.</div></section>'+
    '<aside class="word-card" aria-label="Kad perkataan"><div class="word-head"><div><h2>Kad perkataan</h2><small>Bahasa Semai · Melayu · Inggeris</small></div><div class="word-emblem" aria-hidden="true"></div></div><ul class="language-list"></ul><div class="word-foot"><strong class="word-number"></strong><div class="step">'+iconBtn("prev-word","Perkataan sebelumnya","back")+iconBtn("next-word","Perkataan seterusnya","next")+'</div></div></aside></div>'+
    '<section class="vocab-section"><div class="section-line"><h2>Perkataan dalam gambar</h2><button class="text-button" data-action="poster">'+icon("layers")+'Poster asal</button></div><div class="chips">'+topic.words.map((w,i)=>'<button class="chip" data-word="'+i+'" aria-pressed="false"><b aria-hidden="true">'+(i+1)+'</b>'+esc(capitalize(w.m))+'</button>').join("")+'</div></section></div>';
    updateSelection(false);
  }
  function detailArt(t,r) {
    const points=r.points.map(([x,y])=>[x*t.width/1000,y*t.height/1000]);
    const [l,top,right,b]=bounds(points),size=Math.max(right-l,b-top,1)*1.13;
    const box=[(l+right-size)/2,(top+b-size)/2,size,size].join(" ");
    return '<svg viewBox="'+box+'" aria-hidden="true"><defs><clipPath id="specimen-clip"><polygon points="'+points.map(p=>p.join(",")).join(" ")+'"/></clipPath></defs><image x="0" y="0" preserveAspectRatio="none" width="'+t.width+'" height="'+t.height+'" href="'+sceneSrc(t)+'" clip-path="url(#specimen-clip)"/></svg>';
  }
  function updateSelection(announce=true) {
    const t=state.topic,i=state.selected,w=t.words[i],geo=regions(t),focusRegion=geo.mainShapes[i];
    const outlines=w.shapes.map(shape=>'<polygon class="halo" points="'+shape+'"/><polygon class="glow" points="'+shape+'"/>').join("");
    document.querySelectorAll(".stage").forEach(stage=>{
      stage.querySelector(".selection-lines").innerHTML=outlines;
      stage.querySelectorAll(".hit").forEach(el=>el.setAttribute("aria-pressed",String(+el.dataset.word===i)));
      const pins=stage.querySelector(".pinlayer");pins.hidden=!state.hints;
      pins.querySelectorAll(".pin").forEach(pin=>pin.classList.toggle("active",+pin.dataset.word===i));
      const lab=stage.querySelector(".object-label");lab.textContent=capitalize(w.m);
      lab.style.left=Math.max(10,Math.min(90,focusRegion.pin[0]/10))+"%";
      lab.style.top=Math.max(12,Math.min(95,focusRegion.box[1]/10))+"%";lab.hidden=state.hints;
    });
    document.querySelectorAll("button[data-action=hints]").forEach(b=>b.setAttribute("aria-pressed",String(state.hints)));
    main.querySelectorAll(".chip").forEach(el=>{el.classList.toggle("active",+el.dataset.word===i);el.setAttribute("aria-pressed",String(+el.dataset.word===i));});
    main.querySelector(".language-list").innerHTML=values(w).map((v,j)=>'<li class="lang-row"><span aria-hidden="true" class="lang-badge">'+codes[j]+'</span><div><small>'+languageNames[j]+'</small><strong lang="'+languages[j]+'">'+esc(v)+'</strong></div></li>').join("");
    main.querySelector(".word-emblem").innerHTML=detailArt(t,focusRegion);
    main.querySelector(".word-number").textContent="Perkataan "+(i+1)+" daripada "+t.words.length;
    main.querySelector('[data-action="prev-word"]').disabled=i===0;
    main.querySelector('[data-action="next-word"]').disabled=i===t.words.length-1;
    if(state.modal==="scene")document.getElementById("view-word").innerHTML='<div class="word-strip">'+values(w).map((v,j)=>'<span>'+languageNames[j]+'<b lang="'+languages[j]+'">'+esc(v)+'</b></span>').join("")+'</div>';
    if(announce)live.textContent=values(w).map((v,j)=>languageNames[j]+", "+v).join(". ");
  }
  function selectWord(i){
    if(!state.topic.words[i])return;
    state.selected=i;updateSelection();
    // Some file viewers disallow changing their local URL.
    try {history.replaceState(null,"",topicURL(state.topic.id,i));} catch(error) {if(error.name!=="SecurityError")throw error;}
  }
  const fold=s=>String(s).toLocaleLowerCase("ms").normalize("NFKD").replace(/\p{M}/gu,"").trim();
  function galleryCards() {
    const q=fold(state.query),group=state.group;
    const matches=topics.filter(t=>group==="Semua"||group===t.group).map(t=>{
      const titleMatch=!q||[t.title,t.semai,t.english].some(v=>fold(v).includes(q));
      const wi=titleMatch?-1:t.words.findIndex(w=>values(w).some(v=>fold(v).includes(q)));
      return {t,wi,ok:titleMatch||wi>=0};
    }).filter(x=>x.ok);
    document.querySelector(".gallery-count").textContent=matches.length+" tajuk";
    document.querySelector(".gallery-grid").innerHTML=matches.length?matches.map(({t,wi})=>'<a class="gallery-card" href="'+topicURL(t.id,wi>=0?wi:undefined)+'"><img loading="lazy" width="'+t.width+'" height="'+t.height+'" src="'+sceneSrc(t)+'" alt=""><div class="gallery-meta"><small>'+esc(t.group)+' · '+t.words.length+' perkataan</small><h2>'+esc(t.title)+'</h2><p><span lang="sea">'+esc(t.semai)+'</span> · <span lang="en">'+esc(t.english)+'</span></p>'+(wi>=0?'<span class="match">'+icon("search")+' '+esc(t.words[wi].m)+'</span>':'')+'</div></a>').join(""):'<div class="empty">Tiada padanan. Cuba kata lain atau pilih kategori Semua.</div>';
    document.querySelectorAll("[data-group]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.group===state.group)));
  }
  function renderGallery(){
    state.page="gallery";document.title="Koleksi tajuk · My Smart Semai";markNav("gallery");
    main.innerHTML='<div class="wrap fresh"><div class="gallery-head"><div class="eyebrow">'+icon("grid")+'Kamus bergambar</div><h1>Koleksi tajuk</h1><p>Pilih tajuk atau cari perkataan dalam salah satu daripada tiga bahasa.</p></div><div class="gallery-tools"><label class="search">'+icon("search")+'<input type="search" id="search" aria-label="Cari tajuk atau perkataan" placeholder="Cari tajuk atau perkataan…" value="'+esc(state.query)+'"></label><span class="gallery-count" aria-live="polite"></span></div><div class="filters" aria-label="Tapis mengikut kategori">'+["Semua",...groups].map(g=>'<button class="tag" data-group="'+esc(g)+'">'+esc(g)+'</button>').join("")+'</div><div class="gallery-grid"></div></div>';
    galleryCards();
  }
  function renderCover(){
    state.page="cover";markNav("cover");document.title="Kulit kamus · My Smart Semai";
    main.innerHTML='<div class="wrap fresh"><section class="cover-panel"><button class="cover-img-btn" data-action="poster" aria-label="Besarkan kulit kamus"><img src="'+posterSrc("kulit")+'" width="1920" height="1080" alt="Kulit My Smart Semai bergambar dua murid membaca buku bersama haiwan"></button><div class="cover-text"><div class="eyebrow">'+icon("book")+'Kulit kamus</div><h1>My Smart Semai</h1><p>Kamus bergambar interaktif dalam bahasa Semai, bahasa Melayu dan bahasa Inggeris.</p><p class="author">Muhammad Nur Asnawi bin Romly<br>SK Batu Tujuh</p><div class="cover-links"><a class="primary-btn" href="'+topicURL(state.lastTopic)+'">'+icon("compass")+'Teroka gambar</a><a class="neutral-btn" href="#koleksi">'+icon("grid")+'Koleksi tajuk</a></div></div></section></div>';
  }
  function setZoom(delta=0) {
    state.zoom=Math.max(1,Math.min(4,state.zoom+delta));
    const content=document.getElementById("view-content"),pan=document.getElementById("view-pan");
    if(!content)return;
    const wide=pan.clientWidth;
    const ratio=state.modal==="scene"?state.topic.width/state.topic.height:state.page==="cover"?1920/1080:state.topic.posterWidth/state.topic.posterHeight;
    const other=dialog.querySelector(".dialog-head").offsetHeight+document.getElementById("view-tools").offsetHeight+document.getElementById("view-word").offsetHeight;
    const fit=Math.min(wide,Math.max(120,(window.innerHeight*.90-other-8))*ratio);
    content.style.width=Math.round(fit*state.zoom)+"px";content.style.maxWidth="none";
    const text=document.getElementById("zoom-value");text.textContent=Math.round(state.zoom*100)+"%";
    dialog.querySelector('[data-action="zoom-out"]').disabled=state.zoom<=1;
    dialog.querySelector('[data-action="zoom-in"]').disabled=state.zoom>=4;
  }
  function showViewer(mode){
    const t=state.topic,isCover=state.page==="cover";state.modal=mode;state.zoom=1;
    document.getElementById("viewer-kicker").textContent=mode==="scene"?"Ilustrasi interaktif":isCover?"Kulit kamus":"Poster asal";
    document.getElementById("viewer-title").textContent=isCover?"My Smart Semai":t.title;
    document.getElementById("view-tools").innerHTML='<div class="modal-tools">'+(mode==="scene"?hintBtn():'<span></span>')+'<div class="zoom-pair">'+iconBtn("zoom-out","Kecilkan","minus")+'<small id="zoom-value"></small>'+iconBtn("zoom-in","Besarkan lagi","plus")+'</div></div>';
    document.getElementById("view-pan").innerHTML='<div id="view-content">'+(mode==="scene"?stageHtml(t):'<img src="'+posterSrc(isCover?"kulit":t.id)+'" alt="'+esc(isCover?"Kulit My Smart Semai":"Poster lengkap "+t.title)+'">')+'</div>';
    document.getElementById("view-word").replaceChildren();dialog.showModal();
    if(mode==="scene")updateSelection(false);setZoom();document.getElementById("close-view").focus();
    document.body.style.overflow="hidden";document.getElementById("view-pan").scrollTo(0,0);
  }
  function route() {
    clearTimeout(galleryTimer);live.textContent="";
    if(dialog.open)dialog.close();
    const [page,id,index]=location.hash.slice(1).split("/");
    if(page==="isi"){main.focus();return;}
    if(page==="koleksi")renderGallery();
    else if(page==="kulit")renderCover();
    else {
      const t=topics.find(x=>x.id===id)||topics[0];
      const chosen=Number(index)-1;
      const i=Number.isInteger(chosen)&&chosen>=0&&chosen<t.words.length?chosen:t.id==="haiwan"?t.words.findIndex(w=>w.m==="harimau"):0;
      renderTopic(t,Math.max(0,i));
    }
    window.scrollTo(0,0);
  }
  document.addEventListener("click",event=>{
    const el=event.target.closest("[data-action],[data-word],[data-group]");
    if(!el)return;
    if(el.hasAttribute("data-word"))return selectWord(Number(el.dataset.word));
    if(el.hasAttribute("data-group")){state.group=el.dataset.group;galleryCards();return;}
    const i=topics.indexOf(state.topic);
    switch(el.dataset.action){
      case "hints":state.hints=!state.hints;updateSelection(false);break;
      case "prev-topic": case "next-topic":{const t=topics[i+(el.dataset.action==="next-topic"?1:-1)];if(t)location.hash=topicURL(t.id);break;}
      case "prev-word": selectWord(state.selected-1);break;
      case "next-word": selectWord(state.selected+1);break;
      case "expand":showViewer("scene");break;
      case "poster":showViewer("poster");break;
      case "zoom-in":setZoom(.5);break;
      case "zoom-out":setZoom(-.5);break;
    }
  });
  document.querySelector(".skip").addEventListener("click",e=>{e.preventDefault();main.focus();});
  document.addEventListener("keydown",e=>{
    if((e.key==="Enter"||e.key===" ")&&e.target.matches(".hit")){e.preventDefault();selectWord(Number(e.target.dataset.word));}
  });
  document.addEventListener("input",e=>{if(e.target.id==="search"){state.query=e.target.value;clearTimeout(galleryTimer);galleryTimer=setTimeout(galleryCards,70);}});
  document.getElementById("close-view").onclick=()=>dialog.close();
  dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener("close",()=>{state.modal="";document.body.style.overflow="";document.getElementById("view-pan").replaceChildren();});
  window.addEventListener("resize",()=>{if(dialog.open)setZoom();});
  window.addEventListener("hashchange",route);route();
})();
