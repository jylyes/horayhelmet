(() => {
  'use strict';
  const root = new URL('.',document.currentScript.src);
  const triggers = [...document.querySelectorAll('button[aria-controls="hh-designer"]')];
  for(const trigger of triggers)trigger.addEventListener('click',async()=>{
    if(trigger.disabled)return;
    trigger.disabled=true;
    try{
      const {customize}=await import(new URL('inline.js?v=2.4',root));
      document.querySelector('.hh-spin[aria-pressed="true"]')?.click();
      customize(trigger,trigger.dataset.sku,Number(trigger.dataset.color||0));
    }catch{
      const note=document.createElement('p');
      note.setAttribute('role','status');
      note.textContent='Unable to open the customizer. Please try again.';
      trigger.after(note);
      setTimeout(()=>note.remove(),6000);
    }finally{trigger.disabled=false}
  });
  const stage = document.querySelector('.hh-stage');
  if (!stage) return;
  const showroom = stage.closest('.hh-showroom');
  const gallery = stage.closest('.catalogue-gallery');
  const panel = stage.querySelector('.hh-render');
  const poster = stage.querySelector('.hh-poster');
  const launch = stage.querySelector('.hh-activate');
  const tools = stage.querySelector('.hh-tools');
  const feedback = stage.querySelector('.hh-feedback');
  const rotate = stage.querySelector('.hh-spin');
  const cta = document.querySelector('button.hh-cta');
  const products = {
    'HR-008': [
      [2, 'White / Orange', '#f7f7fa', '#ff591e'],
      [1, 'Matte black', '#2b2f34'],
      [3, 'White', '#fff'],
      [4, 'Black / Burgundy', '#242730', '#ac0826']
    ],
    'HR-012': [
      [7, 'Racing red', '#ef241c', '#161b20'],
      [1, 'Red / White', '#fff', '#f02b23'],
      [2, 'Lime / White', '#f5f6fa', '#71db36'],
      [4, 'Cobalt blue', '#205fea', '#151922'],
      [5, 'Arctic white', '#fff', '#121721'],
      [6, 'Signal yellow', '#ffbf08', '#13161c'],
      [3, 'Graphite weave', '#34393e', '#15191c']
    ]
  };
  let sku = stage.dataset.sku;
  let color = 0;
  let library, controller, viewer;
  let spinning = false;
  function source(file) { return new URL(file, root).href; }
  function updateSelection() {
    cta.dataset.sku=sku;
    cta.dataset.color=String(color);
  }
  function loadLibrary() {
    if (!library) library = new Promise((resolve,reject)=>{
      const script = document.createElement('script');
      script.src = source('preview.js?v=1.0');
      script.onload = () => resolve(window.horayPreview);
      script.onerror = () => { library=undefined; reject(new Error('Viewer unavailable')); };
      document.head.append(script);
    });
    return library;
  }
  function spin(on) {
    spinning = on;
    viewer?.rotate(on);
    rotate.setAttribute('aria-pressed', String(on));
  }
  function stop() {
    controller?.abort();
    controller = undefined;
    viewer?.dispose();
    viewer = undefined;
    spin(false);
    poster.hidden = false;
    tools.hidden = feedback.hidden = true;
    stage.removeAttribute('aria-busy');
    stage.classList.remove('hh-live');
    launch.hidden = !showroom;
  }
  async function start(animate = false) {
    if (viewer || controller) return;
    controller = new AbortController();
    const {signal} = controller;
    stage.setAttribute('aria-busy','true');
    launch.hidden = true;
    feedback.hidden = false;
    feedback.textContent = 'Loading 3D view…';
    try {
      const render = await loadLibrary();
      if (signal.aborted) return;
      const chosen = color;
      const view = await render(panel, {model:sku, url:source(sku+'.glb'), color:chosen, signal});
      if (signal.aborted) { view.dispose(); return; }
      viewer = view;
      if (chosen !== color) viewer.setColor(color);
      poster.hidden = feedback.hidden = true;
      tools.hidden = false;
      stage.classList.add('hh-live');
      if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) spin(true);
    } catch {
      if (signal.aborted) return;
      stop();
      feedback.textContent = '3D unavailable. Please try another browser.';
      feedback.hidden = false;
      launch.hidden = true;
      if (gallery) {
        stage.hidden = true;
        gallery.querySelector('.catalogue-main-photo').hidden = false;
        gallery.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view==='photos')));
        gallery.querySelector('.hh-view-tabs').after(feedback);
      }
    } finally {
      if (!signal.aborted) {
        controller = undefined;
        stage.removeAttribute('aria-busy');
      }
    }
  }
  rotate.addEventListener('click', () => spin(!spinning));
  panel.addEventListener('pointerdown', () => { if(spinning) spin(false); }, {capture:true});
  stage.querySelector('.hh-reset').addEventListener('click', () => { spin(false); viewer?.reset(); });
  launch.addEventListener('click', () => start(true));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting && spinning) spin(false);
    }).observe(stage);
  }
  if (showroom) {
    const models = showroom.querySelectorAll('.hh-models button');
    const palette = showroom.querySelector('.hh-palette [role=group]');
    const caption = showroom.querySelector('.hh-palette span');
    function choose(index) {
      color = index;
      updateSelection();
      [...palette.children].forEach((b,i)=>b.setAttribute('aria-pressed', String(i===color)));
      caption.textContent = products[sku][color][1];
      viewer?.setColor(color);
    }
    function select(model) {
      stop();
      sku = stage.dataset.sku = model;
      poster.src = source(sku+'.webp');
      poster.alt = sku+' helmet preview';
      panel.setAttribute('aria-label', sku+' helmet in 3D');
      launch.setAttribute('aria-label','Explore '+sku+' in 3D');
      models.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sku===sku)));
      palette.replaceChildren(...products[sku].map(([,name,a,b],i)=>{
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label',name);
        button.title = name;
        button.style.setProperty('--hh-paint', b ? 'linear-gradient(145deg,'+a+' 50%,'+b+' 50%)' : a);
        button.addEventListener('click',()=>{ choose(i); start(); });
        return button;
      }));
      choose(0);
    }
    models.forEach(b=>b.addEventListener('click',()=>{
      const active = !!(controller || viewer);
      if (sku!==b.dataset.sku) select(b.dataset.sku);
      if (active) start();
    }));
    select(sku);
  } else if (gallery) {
    const photo = gallery.querySelector('.catalogue-main-photo');
    const action = cta.closest('.hh-model-action');
    const quoteRow = action.nextElementSibling;
    const narrow = matchMedia('(max-width:680px)');
    function positionAction() {
      if (narrow.matches) gallery.append(action);
      else quoteRow.before(action);
    }
    positionAction();
    narrow.addEventListener('change', positionAction);
    const tabs = gallery.querySelectorAll('[data-view]');
    const options = [...gallery.querySelectorAll('.catalogue-swatches button')];
    function sync(button) {
      const filename = button?.dataset.photo || photo.src;
      const number = Number(filename.match(/-(\d+)(?:-\d+x\d+)?\.\w+(?:\?.*)?$/)?.[1]);
      const index = products[sku].findIndex(([id])=>id===number);
      color = index<0 ? 0 : index;
      updateSelection();
      viewer?.setColor(color);
    }
    options.forEach(b=>b.addEventListener('click',()=>sync(b)));
    sync(options.find(b=>b.getAttribute('aria-pressed')==='true'));
    if(location.pathname.replace(/\/$/,'').endsWith('/3d-customizer')){
      const chosen=Number(new URLSearchParams(location.search).get('color'));
      const photoId=products[sku][chosen]?.[0];
      if(photoId)options.find(b=>b.dataset.photo.includes('-0'+photoId+'.'))?.click();
      cta.click();
    }
    tabs.forEach(button=>button.addEventListener('click',()=>{
      const preview = button.dataset.view==='3d';
      tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      photo.hidden = preview;
      stage.hidden = !preview;
      if (preview) {
        if (feedback.parentElement!==stage) stage.append(feedback);
        start();
      } else {
        spin(false);
        if (controller) stop();
        feedback.hidden = true;
      }
    }));
  }
})();
