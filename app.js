"use strict";
(() => {
  const topics = window.SEMAI_TOPICS;
  const main = document.getElementById("kamus-body");
  const dialog = document.getElementById("viewer");
  const live = document.getElementById("announce");
  const traceBody = document.getElementById("trace-body"), quizBody = document.getElementById("quiz-body");
  const mounted = new Set();
  const groups = [...new Set(topics.map(t => t.group))];
  const languageNames = ["Bahasa Semai", "Bahasa Melayu", "Bahasa Inggeris"];
  const codes = ["S", "M", "I"];
  const languages = ["sea", "ms", "en"];
  const icons = {
    music:'<path d="M9 17V6l11-3v11M9 9l11-3"/><ellipse cx="6.5" cy="18" rx="2.5" ry="2"/><ellipse cx="17.5" cy="15" rx="2.5" ry="2"/>',
    pencil:'<path d="m14 5 5 5M4 20l4.5-1 12-12a2.2 2.2 0 0 0-5-5l-12 12L3 21z"/><path d="M13 21h8"/>',
    game:'<path d="M7.6 7h8.8c2.2 0 3.8 1.7 4.2 3.8l1 5.6c.5 2.8-2.2 4.4-4 2.5l-2.3-2.3H8.7l-2.3 2.3c-1.8 1.9-4.5.3-4-2.5l1-5.6C3.8 8.7 5.4 7 7.6 7Z"/><path d="M5.7 11.8h4.7m-2.4-2.4v4.8M16 11h.01m2.2 2.4h.01"/>',
    sprout:'<path d="M12 21v-9M12 16C7 16 3 13 3 8c6 0 9 3.5 9 8ZM12 12c0-5.5 3.4-9 9-9 0 6-3.5 9-9 9Z"/>',
    spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
    face:'<circle cx="12" cy="12" r="8.8"/><path d="M8.8 10h.1m6.2 0h.1M8.5 14c2.2 3.5 4.8 3.5 7 0"/>',
    home:'<path d="m2.5 10 9.5-7 9.5 7M5 9v11h14V9m-10 11v-7h6v7"/>',
    palette:'<path d="M20 15a9 9 0 1 0-8 6c4 0 1-3 3-4 1.4-.8 4 1 5-2Z"/><path d="M7 11h.1m2-4h.1m4-1h.1m3.8 3h.1"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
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
  function enlargePicture(trigger, card, title) {
    const picture = trigger.querySelector('img');
    if (!picture) return;
    const suffix = card.id.lastIndexOf('-');
    const topic = window.SEMAI_TOPICS.find(item => item.id === card.id.slice(0, suffix));
    const word = topic?.words[Number(card.id.slice(suffix + 1)) - 1];
    const dialog = document.createElement('dialog');
    dialog.className = 'sq-picture-viewer';
    dialog.setAttribute('aria-labelledby', 'sq-viewer-title');
    dialog.innerHTML = '<div class="sq-viewer-head"><h2 id="sq-viewer-title">'+esc(title)+'</h2><form method="dialog"><button type="submit" autofocus>Tutup</button></form></div>' +
      (word ? '<div class="sq-viewer-switch" role="group" aria-label="Pilihan paparan gambar"><button type="button" data-sq-view="card" aria-pressed="true">Kad gambar</button><button type="button" data-sq-view="scene" aria-pressed="false">Ilustrasi asal</button></div>' : '');
    const art = document.createElement('div');
    art.className = 'sq-viewer-art';
    const enlarged = picture.cloneNode(false);
    enlarged.removeAttribute('class');
    function sizeCard() {
      if (art.firstElementChild === enlarged && enlarged.naturalHeight) {
        art.style.setProperty('--sq-art-ratio', enlarged.naturalWidth / enlarged.naturalHeight);
      }
    }
    function showCard() {
      art.style.removeProperty('--sq-art-ratio');
      art.replaceChildren(enlarged);
      sizeCard();
    }
    enlarged.addEventListener('load', sizeCard);
    showCard();
    dialog.append(art);
    document.body.append(dialog);
    const closeOnRoute = () => dialog.close();
    window.addEventListener('hashchange', closeOnRoute);
    dialog.addEventListener('click', event => {
      if (event.target === dialog) {
        const bounds = dialog.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
        return;
      }
      const button = event.target.closest('[data-sq-view]');
      if (!button || button.getAttribute('aria-pressed') === 'true') return;
      dialog.querySelectorAll('[data-sq-view]').forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      if (button.dataset.sqView === 'card') {
        showCard();
        return;
      }
      art.style.setProperty('--sq-art-ratio', topic.width / topic.height);
      art.innerHTML = '<img src="scenes/' + esc(topic.id) + '.webp" width="' + topic.width + '" height="' + topic.height +
        '" alt="Ilustrasi asal ' + esc(topic.title) + '. Objek kad ditandakan dengan garis luar.">' +
        '<svg aria-hidden="true" viewBox="0 0 1000 1000" preserveAspectRatio="none">' +
        word.shapes.map(points => '<polygon points="' + esc(points) + '"/><polygon class="sq-outline" points="' + esc(points) + '"/>').join('') + '</svg>';
    });
    dialog.addEventListener('close', () => {
      window.removeEventListener('hashchange', closeOnRoute);
      dialog.remove();
      if (trigger.isConnected && trigger.getClientRects().length) trigger.focus({preventScroll: true});
    }, {once: true});
    dialog.showModal();
  }

  function showRoom(room, focusCardId) {
    main.hidden = room !== "kamus" && room !== "utama";
    traceBody.hidden = room !== "aktiviti";
    quizBody.hidden = room !== "kuiz";
    ["utama","kamus","aktiviti","kuiz"].forEach(name => {
      const link = document.getElementById("nav-"+name);
      if (room === name) link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    });
    if ((room === "aktiviti" || room === "kuiz") && !mounted.has(room)) {
      const api = {
        cards: window.SEMAI_CARDS,
        focusCardId,
        icon: (name,size=20) => icon(name).replace('viewBox=', 'width="'+size+'" height="'+size+'" viewBox='),
        enlargePicture,
        cardImage: (card, className) => '<img class="'+esc(className)+'" width="448" height="448" src="'+esc(card.img)+'" alt="'+esc(card.ms)+'" draggable="false">'
      };
      if(room === "aktiviti") window.SemiTrace.mount(traceBody,api);
      else window.SemiQuiz.mount(quizBody,api);
      mounted.add(room);
    } else if (room === "aktiviti" && focusCardId) {
      window.SemiTrace.focusCard(traceBody, focusCardId);
    } else if (room === "kuiz" && focusCardId) {
      window.SemiQuiz.focusCard(quizBody, focusCardId);
    }
  }
  const navBack = () => '<a class="garden-back" href="#koleksi">'+icon("back")+'Koleksi kamus</a>';
  function iconBtn(action,label,symbol,disabled=false) {
    return '<button class="icon-btn" data-action="'+action+'" aria-label="'+esc(label)+'" title="'+esc(label)+'"'+(disabled?" disabled":"")+'>'+icon(symbol)+'</button>';
  }
  function hintBtn(){
    return '<button class="tool" data-action="hints" aria-pressed="'+state.hints+'">'+icon("hint")+'Petunjuk</button>';
  }
  function stageHtml(topic) {
    const {flat,mainShapes}=regions(topic),name=topic.title;
    const zones=flat.map(r=>'<polygon class="hit" data-word="'+r.wi+'" points="'+r.str+'" role="button" tabindex="'+(r===mainShapes[r.wi]?"0":"-1")+'" aria-label="'+esc(topic.words[r.wi].m)+'" aria-pressed="false"><title>'+esc(capitalize(topic.words[r.wi].m))+'</title></polygon>').join("");
    const pins=mainShapes.map(r=>'<button class="pin" data-word="'+r.wi+'" tabindex="-1" aria-label="'+esc(topic.words[r.wi].m)+'">'+(r.wi+1)+'</button>').join("");
    return '<div class="stage" style="aspect-ratio:'+topic.width+'/'+topic.height+'"><img src="'+sceneSrc(topic)+'" width="'+topic.width+'" height="'+topic.height+'" alt="Ilustrasi '+esc(name)+'" draggable="false"><svg class="hotzones" viewBox="0 0 1000 1000" preserveAspectRatio="none" role="group" aria-label="Pilih objek dalam ilustrasi '+esc(name)+'"><g class="selection-lines"></g>'+zones+'</svg><div class="pinlayer" hidden>'+pins+'</div><span class="object-label" aria-hidden="true"></span></div>';
  }
  function renderTopic(topic,word) {
    const index=topics.indexOf(topic);
    state.page="topic";state.topic=topic;state.lastTopic=topic.id;state.selected=word;
    document.title=topic.title+" · My Smart Semai";
    main.innerHTML='<div class="wrap fresh">'+navBack()+'<div class="topic-head"><div><div class="eyebrow">'+icon(topic.group==="Alam haiwan"?"paw":"leaf")+esc(topic.group)+'</div><div class="topic-titles"><h1>'+esc(topic.title)+'</h1><span class="translations"><span lang="sea">'+esc(topic.semai)+'</span> · <span lang="en">'+esc(topic.english)+'</span></span></div></div><div class="topic-controls"><span class="topic-count">Tajuk '+(index+1)+' / '+topics.length+'</span>'+iconBtn("prev-topic","Tajuk sebelumnya","back",index===0)+iconBtn("next-topic","Tajuk seterusnya","next",index===topics.length-1)+'</div></div>'+
    '<div class="desk"><section class="frame" aria-label="Gambar interaktif"><div class="frame-bar"><strong>'+icon("image")+'Ilustrasi interaktif</strong><div class="bar-actions">'+hintBtn()+'<button class="tool" data-action="expand">'+icon("expand")+'Besarkan</button></div></div><div class="stage-bed">'+stageHtml(topic)+'</div><div class="stage-note">'+icon("touch")+'Pilih objek dalam gambar untuk melihat perkataannya.</div></section>'+
    '<aside class="word-card" aria-label="Kad perkataan"><div class="word-head"><div><h2>Kad perkataan</h2><small>Bahasa Semai · Melayu · Inggeris</small></div><button type="button" class="word-emblem" data-music="picture" aria-label="Mainkan melodi kad perkataan" title="Mainkan melodi"></button></div><ul class="language-list"></ul><div class="word-foot"><strong class="word-number"></strong><div class="step">'+iconBtn("prev-word","Perkataan sebelumnya","back")+iconBtn("next-word","Perkataan seterusnya","next")+'</div></div></aside></div>'+
    '<section class="vocab-section"><div class="section-line"><h2>Perkataan dalam gambar</h2><button class="text-button" data-action="poster">'+icon("layers")+'Poster asal</button></div><div class="chips">'+topic.words.map((w,i)=>'<button class="chip" data-word="'+i+'" aria-pressed="false"><b aria-hidden="true">'+(i+1)+'</b>'+esc(capitalize(w.m))+'</button>').join("")+'</div></section></div>';
    updateSelection(false);
  }
  function detailArt(t,r) {
    const points=r.points.map(([x,y])=>[x*t.width/1000,y*t.height/1000]);
    const [l,top,right,b]=bounds(points),size=Math.max(right-l,b-top,1)*1.13;
    const box=[(l+right-size)/2,(top+b-size)/2,size,size].join(" ");
    return '<svg viewBox="'+box+'" aria-hidden="true"><defs><clipPath id="specimen-clip"><polygon points="'+points.map(p=>p.join(",")).join(" ")+'"/></clipPath></defs><image x="0" y="0" preserveAspectRatio="none" width="'+t.width+'" height="'+t.height+'" href="'+sceneSrc(t)+'" clip-path="url(#specimen-clip)"/></svg>';
  }
  const clamp=(value,min,max)=>Math.min(Math.max(value,min),max);
  function positionHints(stage,geo,width,height) {
    const pins=[...stage.querySelectorAll(".pin")];
    const gap=pins[0].offsetHeight+2, edge=gap/2;
    const points=[];
    function point(r) {
      return {x:clamp(width*r.pin[0]/1000,edge,width-edge),y:clamp(height*r.pin[1]/1000,edge,height-edge)};
    }
    // A word may have several hotspots, e.g. both children's eyes.
    for(const region of geo.mainShapes) {
      let p=point(region);
      const clear=q=>points.every(a=>Math.hypot(a.x-q.x,a.y-q.y)>=gap);
      if(!clear(p)) p=geo.flat.filter(r=>r.wi===region.wi).map(point).find(clear)||p;
      points.push(p);
    }
    // Keep nearby numbers individually tappable in a small illustration.
    for(let pass=0;pass<20;pass++) {
      let moved=false;
      for(let i=0;i<points.length;i++) for(let j=0;j<i;j++) {
        const a=points[i],b=points[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);
        if(d>=gap-.1) continue;
        const step=(gap-d)/2, x=d?step*dx/d:step, y=d?step*dy/d:0;
        a.x=clamp(a.x+x,edge,width-edge); b.x=clamp(b.x-x,edge,width-edge);
        a.y=clamp(a.y+y,edge,height-edge); b.y=clamp(b.y-y,edge,height-edge);
        moved=true;
      }
      if(!moved) break;
    }
    pins.forEach((pin,i)=>{
      pin.style.left=points[i].x+"px";
      pin.style.top=points[i].y+"px";
    });
  }
  function positionMarkers(stage) {
    const width=stage.clientWidth,height=stage.clientHeight;
    if(!width||!height) return;
    const geo=regions(state.topic);
    if(state.hints) return positionHints(stage,geo,width,height);
    const r=geo.mainShapes[state.selected],lab=stage.querySelector(".object-label");
    const w=lab.offsetWidth,h=lab.offsetHeight;
    const [left,top,right,bottom]=r.box.map((v,i)=>v*(i%2?height:width)/1000);
    let x=r.pin[0]*width/1000-w/2,y=top-h-4;
    // Near the top, place the label beside the object so that it stays visible.
    if(y<2) {
      y=r.pin[1]*height/1000-h/2;
      if(right+w+6<=width) x=right+4;
      else if(left>=w+6) x=left-w-4;
      else y=bottom+4;
    }
    lab.style.left=clamp(x,2,width-w-2)+"px";
    lab.style.top=clamp(y,2,height-h-2)+"px";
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
      lab.hidden=state.hints;
      positionMarkers(stage);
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
    window.SemaiMusic?.play("picture");
    state.selected=i;updateSelection();
    // Some file viewers disallow changing their local URL.
    try {history.replaceState(null,"",topicURL(state.topic.id,i));document.getElementById("nav-kamus").href=topicURL(state.topic.id,i);} catch(error) {if(error.name!=="SecurityError")throw error;}
  }
  const fold=s=>String(s).toLocaleLowerCase("ms").normalize("NFKD").replace(/\p{M}/gu,"")
    .replace(/[‘’ʼ]/g,"'").replace(/\s+/g," ").replace(/\s*\/\s*/g,"/").trim();
  function searchTopic(t,q) {
    if(!q) return [{t,wi:-1,priority:0}];
    const titles=[t.title,t.semai,t.english].map(fold);
    const words=t.words.map(w=>values(w).map(fold));
    // A full word or one of its slash-separated alternatives beats a substring.
    const exact=[];
    words.forEach((terms,wi)=>{
      if(terms.some(v=>v===q||v.split("/").includes(q))) exact.push({t,wi,priority:0});
    });
    if(exact.length) return exact;
    if(titles.includes(q)) return [{t,wi:-1,priority:0}];
    const wi=words.findIndex(terms=>terms.some(v=>v.includes(q)));
    return wi>=0||titles.some(v=>v.includes(q)) ? [{t,wi,priority:1}] : [];
  }
  function galleryCards() {
    const q=fold(state.query),group=state.group;
    const matches=topics.filter(t=>group==="Semua"||group===t.group).flatMap(t=>searchTopic(t,q));
    const priority = ["haiwan","kenal-keluarga-saya","sayur-sayuran","warisan-orang-kita"];
    const rank = topic => priority.includes(topic.id) ? priority.indexOf(topic.id) : 4 + topics.indexOf(topic);
    matches.sort((a,b) => a.priority - b.priority || rank(a.t) - rank(b.t));
    const count=new Set(matches.map(item=>item.t)).size;
    document.querySelector(".gallery-count").textContent=count+" tajuk"+(matches.length>count?" · "+matches.length+" padanan":"");
    document.querySelector(".gallery-grid").innerHTML=matches.length?matches.map(({t,wi})=>'<a class="gallery-card" data-music="open" href="'+topicURL(t.id,wi>=0?wi:undefined)+'"><img loading="lazy" width="'+t.width+'" height="'+t.height+'" src="'+sceneSrc(t)+'" alt=""><div class="gallery-meta"><small><span class="group-dot group-'+groups.indexOf(t.group)+'"></span>'+esc(t.group)+'</small><h2>'+esc(t.title)+'</h2><p><span lang="sea">'+esc(t.semai)+'</span> · <span lang="en">'+esc(t.english)+'</span></p>'+'<div class="entry-total">'+icon('layers')+t.words.length+' perkataan</div>'+(wi>=0?'<span class="match">'+icon("search")+' '+esc(t.words[wi].m)+'</span>':'')+'</div></a>').join(""):'<div class="empty">Tiada padanan. Cuba kata lain atau pilih kategori Semua.</div>';
    document.querySelectorAll("[data-group]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.group===state.group)));
  }
  const groupIcons = {"Semua":"grid","Alam haiwan":"paw","Diri dan deria":"face","Kehidupan harian":"home","Alam sekitar":"leaf","Bahasa dan warna":"palette"};
  function renderGallery(){
    state.page="gallery";document.title="Kamus · My Smart Semai";
    const hero = `<section class="orchard-hero" aria-labelledby="greet">
      <div class="hero-visual"><img src="art/home.webp" alt="Dua sahabat Semai memakai tempok sambil membaca buku di kebun durian." fetchpriority="high"></div>
      <div class="hero-pattern" aria-hidden="true"></div><div class="hero-copy">
      <div class="hero-label">${icon("sprout")} KAMUS BERGAMBAR INTERAKTIF</div>
      <h1 id="greet">Jom kenal<br><em>bahasa Semai.</em></h1>
      <p>Terokai dunia di sekeliling kita dalam bahasa Semai, bahasa Melayu dan bahasa Inggeris.</p>
      <a class="hero-start" data-music="open" href="${topicURL(state.lastTopic)}">${icon("book")} Buka kamus</a>
      </div></section>`;
    main.innerHTML='<div class="wrap garden-wrap fresh">'+hero+'<section class="collection" id="koleksi-kamus" aria-labelledby="collection-title"><div class="collection-head"><div><div class="collection-kicker"><span></span>KAMUS</div><h2 id="collection-title">Koleksi bergambar</h2></div><label class="search garden-search">'+icon("search")+'<input type="search" id="search" aria-label="Cari tajuk atau perkataan dalam tiga bahasa" placeholder="Cari tajuk atau perkataan…" value="'+esc(state.query)+'"></label></div><div class="filter-row"><div class="filters" aria-label="Tapis mengikut kategori">'+["Semua",...groups].map(g=>'<button class="tag" data-group="'+esc(g)+'">'+icon(groupIcons[g]) +esc(g)+'</button>').join("")+'</div><span class="gallery-count" aria-live="polite"></span></div><div class="gallery-grid"></div></section></div>';
    galleryCards();
  }
  const frontCover = "art/kulit-hadapan.webp";
  function renderCover() {
    state.page = "cover";
    document.title = "My Smart Semai · Halaman utama";
    const rooms = [
      {id:"kamus", icon:"book", name:"Kamus", description:"Teroka "+topics.length+" tajuk bergambar"},
      {id:"aktiviti", icon:"pencil", name:"Aktiviti", description:"Surih huruf di kebun durian"},
      {id:"kuiz", icon:"game", name:"Kuiz", description:"Main lastik tin perkataan"}
    ];
    main.innerHTML = `<section class="book-home" aria-labelledby="home-title"><div class="book-spread">
      <figure class="front-jacket">
        <button type="button" class="cover-melody" data-action="poster" aria-label="Besarkan kulit My Smart Semai">
          <img src="${frontCover}" width="1920" height="1080" fetchpriority="high" alt="Kulit My Smart Semai. Dua kanak-kanak Semai menyelak buku bersama-sama di sisi haiwan hutan. Disediakan oleh Muhammad Nur Asnawi bin Romly, SK Batu Tujuh.">
        </button>
        <figcaption><button type="button" data-forest-toggle aria-pressed="false">Muzik hutan</button><button type="button" class="home-zoom" data-action="poster">${icon("expand")} Besarkan</button></figcaption>
      </figure>
      <div class="home-rooms"><h1 id="home-title">Jom mula<br><em>belajar.</em></h1>
        <nav aria-label="Pilih ruang belajar">${rooms.map(room => `<a class="room-link room-${room.id}" href="#${room.id}" data-music="open">
        <span class="room-symbol">${icon(room.icon)}</span><span class="room-details"><strong>${room.name}</strong><small>${room.description}</small></span></a>`).join("")}</nav>
      </div>
    </div></section>`;
    window.SemaiCover?.attach(main.querySelector(".cover-melody"));
    window.SemaiMusic?.syncHome();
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
    if(state.modal==="scene") positionMarkers(content.querySelector(".stage"));
    const text=document.getElementById("zoom-value");text.textContent=Math.round(state.zoom*100)+"%";
    dialog.querySelector('[data-action="zoom-out"]').disabled=state.zoom<=1;
    dialog.querySelector('[data-action="zoom-in"]').disabled=state.zoom>=4;
  }
  function showViewer(mode){
    const t=state.topic,isCover=state.page==="cover";state.modal=mode;state.zoom=1;
    document.getElementById("viewer-kicker").textContent=mode==="scene"?"Ilustrasi interaktif":isCover?"Kulit kamus":"Poster asal";
    document.getElementById("viewer-title").textContent=isCover?"My Smart Semai":t.title;
    document.getElementById("view-tools").innerHTML='<div class="modal-tools">'+(mode==="scene"?hintBtn():'<span></span>')+'<div class="zoom-pair">'+iconBtn("zoom-out","Kecilkan","minus")+'<small id="zoom-value"></small>'+iconBtn("zoom-in","Besarkan lagi","plus")+'</div></div>';
    document.getElementById("view-pan").innerHTML='<div id="view-content">'+(mode==="scene"?stageHtml(t):'<img src="'+(isCover ? frontCover : posterSrc(t.id))+'" alt="'+esc(isCover?"Kulit My Smart Semai":"Poster lengkap "+t.title)+'">')+'</div>';
    document.getElementById("view-word").replaceChildren();dialog.showModal();
    if (isCover && mode === "poster") {
      const enlargedCover = document.getElementById("view-content");
      window.SemaiCover?.attach(enlargedCover);
    }
    if(mode==="scene")updateSelection(false);setZoom();document.getElementById("close-view").focus();
    document.body.style.overflow="hidden";document.getElementById("view-pan").scrollTo(0,0);
  }
  function route() {
    clearTimeout(galleryTimer);live.textContent="";
    if(dialog.open)dialog.close();
    const [page,id,index]=location.hash.slice(1).split("/");
    if(page==="isi"){
      if(!state.page && !mounted.size) location.replace("#utama");
      document.getElementById("isi").focus();
      return;
    }
    let room = "kamus";
    if (!page || page === "utama" || page === "kulit") room = "utama";
    else if (page === "aktiviti" || page === "kuiz") room = page;
    showRoom(room, id);
    if (room === "utama") {
      renderCover();
      window.scrollTo(0,0);
      return;
    }
    if(room !== "kamus") {
      document.title=(room==="aktiviti"?"Aktiviti":"Kuiz")+" · My Smart Semai";
      window.scrollTo(0,0);
      return;
    }
    document.getElementById("nav-kamus").href=location.hash || "#kamus";
    if(page==="tajuk"){
      const t=topics.find(x=>x.id===id)||topics[0];
      const chosen=Number(index)-1;
      const i=Number.isInteger(chosen)&&chosen>=0&&chosen<t.words.length?chosen:t.id==="haiwan"?t.words.findIndex(w=>w.m==="harimau"):0;
      renderTopic(t,Math.max(0,i));
    }else renderGallery();
    if(page==="koleksi") document.getElementById("koleksi-kamus")?.scrollIntoView();
    else window.scrollTo(0,0);
  }
  document.addEventListener("click",event=>{
    const el=event.target.closest("[data-action],[data-word],[data-group]");
    if(!el) {
      if(event.target.closest(".stage") || event.target.closest("#view-content > img")) window.SemaiMusic?.play("picture");
      return;
    }
    if(!main.contains(el) && !dialog.contains(el)) return;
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
  document.querySelector(".skip").addEventListener("click",e=>{e.preventDefault();document.getElementById("isi").focus();});
  document.addEventListener("keydown",e=>{
    if((e.key==="Enter"||e.key===" ")&&e.target.matches(".hit")){e.preventDefault();selectWord(Number(e.target.dataset.word));}
  });
  document.addEventListener("input",e=>{if(e.target.id==="search"){state.query=e.target.value;clearTimeout(galleryTimer);galleryTimer=setTimeout(galleryCards,70);}});
  document.getElementById("close-view").onclick=()=>dialog.close();
  dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener("close",()=>{state.modal="";document.body.style.overflow="";document.getElementById("view-pan").replaceChildren();});
  function refreshMarkers() {
    if(dialog.open)setZoom();
    const stage=main.querySelector(".stage");
    if(stage) positionMarkers(stage);
  }
  window.addEventListener("resize",refreshMarkers);
  document.fonts?.ready.then(refreshMarkers);
  window.addEventListener("hashchange",route);route();
})();
