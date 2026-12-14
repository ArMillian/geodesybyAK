(() => {
  'use strict';
  const trigger=document.getElementById('photos'), dialog=document.getElementById('dialog');
  const title=document.getElementById('dialog-title'), body=document.getElementById('dialog-content');
  const catalog=window.GeoPhotoCatalog;
  // Presentation order differs from the scene IDs. Keep this in display order.
  const sets={
    1:['station','gps'],
    3:['opt','vega','level','digital','station','gnss'],
    4:['station','prism2'],5:['robot','prism'],6:['digital','rod'],
    7:['gnss','gnss2','gps'],8:['x9','laser'],9:['slam'],10:['flight2','flight'],
    13:['gnss','station','digital','robot','x9','flight2','crane','gps','prism','rod','slam']
  };
  function selected(page){
    if(page===3){
      return [...document.querySelectorAll('.gi-catalog button')].findIndex(b=>b.getAttribute('aria-pressed')==='true');
    }
    if(page===13){
      const select=document.querySelector('.ls-site-select');
      const main=['gnss','gnss','station','digital','station','station','robot'];
      const review=['station','gnss','x9','flight2','station','station','robot'];
      return sets[13].indexOf((select?.dataset.review==='true'?review:main)[select?.value]);
    }
    return 0;
  }
  const terms={
    'CC0 1.0':'publicdomain/zero/1.0/', 'CC BY 3.0':'licenses/by/3.0/',
    'CC BY 4.0':'licenses/by/4.0/', 'CC BY-SA 3.0':'licenses/by-sa/3.0/',
    'CC BY-SA 4.0':'licenses/by-sa/4.0/'
  };
  let page=0;
  function mount(n,stage){
    page=n;
    trigger.hidden=!sets[n];
    if(trigger.hidden)return;
    const extra=trigger.cloneNode(true);
    extra.removeAttribute('id');
    extra.classList.add('photo-on-stage');
    extra.onclick=open;
    (stage.querySelector('.map-viz,.ls-viewport')||stage).append(extra);
  }
  function open(){
    const list=sets[page];
    if(!list||dialog.open)return;
    dialog.dataset.kind='photos';
    let pos=Math.max(0,selected(page));
    body.innerHTML=`
      <div class="photo-frame">
        <button class="photo-size" type="button" aria-pressed="false" aria-label="Խոշորացնել լուսանկարը">
          <img draggable="false" alt="">
        </button>
      </div>
      <div class="photo-foot">
        <div class="photo-details" aria-live="polite" aria-atomic="true">
          <strong></strong>
          <div class="photo-credit"><a target="_blank" rel="noopener noreferrer"></a> · <span></span></div>
        </div>
        <div class="photo-pager">
          <button type="button" aria-label="Նախորդ լուսանկարը"></button>
          <output></output>
          <button type="button" aria-label="Հաջորդ լուսանկարը"></button>
        </div>
      </div>`;
    const frame=body.querySelector('.photo-frame'), zoom=frame.firstElementChild, img=zoom.firstElementChild;
    const pager=body.querySelector('.photo-pager'), [back,next]=pager.querySelectorAll('button');
    const credit=body.querySelector('.photo-credit'), source=credit.querySelector('a');
    pager.hidden=list.length<2;
    back.append(document.querySelector('#prev i').cloneNode(true));
    next.append(document.querySelector('#next i').cloneNode(true));
    function scale(large,x=.5,y=.5){
      zoom.setAttribute('aria-pressed',String(large));
      zoom.title=large?'Փոքրացնել լուսանկարը':'Խոշորացնել լուսանկարը';
      zoom.setAttribute('aria-label',zoom.title);
      zoom.style.width=zoom.style.height='100%';
      if(large){
        const factor=Math.min(frame.clientWidth/img.naturalWidth,frame.clientHeight/img.naturalHeight)*2.4;
        zoom.style.width=Math.max(frame.clientWidth,img.naturalWidth*factor)+'px';
        zoom.style.height=Math.max(frame.clientHeight,img.naturalHeight*factor)+'px';
      }
      frame.scrollLeft=x*zoom.offsetWidth-frame.clientWidth/2;
      frame.scrollTop=y*zoom.offsetHeight-frame.clientHeight/2;
    }
    function show(n){
      pos=(n+list.length)%list.length;
      const photo=catalog[list[pos]];
      title.textContent=photo.name;
      img.alt=photo.name+' · '+photo.model;
      img.src=photo.src;
      scale(false);
      body.querySelector('strong').textContent=photo.model;
      source.textContent=photo.author+' · Wikimedia Commons';
      source.href=photo.source;
      const rights=credit.querySelector('span');
      rights.textContent=photo.license;
      if(terms[photo.license]){
        const a=source.cloneNode(false);
        a.href='https://creativecommons.org/'+terms[photo.license];a.textContent=photo.license;
        rights.replaceChildren(a);
      }
      pager.querySelector('output').textContent=(pos+1)+' / '+list.length;
    }
    back.onclick=()=>show(pos-1);
    next.onclick=()=>show(pos+1);
    let start=null,swiped=false;
    zoom.ontouchstart=e=>{
      swiped=false;
      start=e.touches.length===1&&zoom.getAttribute('aria-pressed')==='false'?e.touches[0]:null;
    };
    zoom.ontouchend=e=>{
      const end=e.changedTouches[0];if(!start||!end||list.length<2)return;
      const dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
      if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.8){swiped=true;show(pos+(dx>0?-1:1));}
      start=null;
    };
    zoom.onclick=e=>{
      if(swiped&&e.detail){swiped=false;return;}
      if(!img.naturalWidth)return;
      const r=img.getBoundingClientRect(), f=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight);
      const x=e.detail ? 0.5+(e.clientX-r.left-r.width/2)/(img.naturalWidth*f) : 0.5;
      const y=e.detail ? 0.5+(e.clientY-r.top-r.height/2)/(img.naturalHeight*f) : 0.5;
      scale(zoom.getAttribute('aria-pressed')!=='true',x,y);
    };
    const reset=()=>scale(false);
    // Some mobile browsers suppress the first synthetic click after a fast swipe.
    const closeButton=document.getElementById('close');
    let down=null;
    function beginClose(e){down=e.touches.length===1?e.touches[0]:null;}
    function endClose(e){
      const up=e.changedTouches[0];
      if(!down||!up||e.touches.length||!e.cancelable)return;
      if(Math.hypot(up.clientX-down.clientX,up.clientY-down.clientY)<12){
        e.preventDefault();
        dialog.close();
      }
      down=null;
    }
    const keys=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();
        if(list.length>1)show(pos+(e.key==='ArrowRight'?1:-1));
      }else if(e.key==='+'||e.key==='='||e.key==='-'){
        e.preventDefault();if(img.naturalWidth)scale(e.key!=='-');
      }
    };
    window.addEventListener('resize',reset);
    closeButton.addEventListener('touchstart',beginClose,{passive:true});
    closeButton.addEventListener('touchend',endClose,{passive:false});
    dialog.addEventListener('keydown',keys);
    dialog.addEventListener('close',()=>{
      window.removeEventListener('resize',reset);
      closeButton.removeEventListener('touchstart',beginClose);
      closeButton.removeEventListener('touchend',endClose);
      dialog.removeEventListener('keydown',keys);
      if(!dialog.open&&dialog.dataset.kind==='photos')body.replaceChildren();
    },{once:true});
    show(pos);
    dialog.showModal();
    dialog.scrollTop=0;
  }
  trigger.onclick=open;
  window.GeoPhotos={mount,open};
})();
