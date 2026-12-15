
const params=new URLSearchParams(location.search);
const previewOnly=document.documentElement.dataset.preview==='static';
const model=document.documentElement.dataset.modelId||'';
function bind(form){
 if(form.dataset.replicaForm==='enquiries'){
  form.method='post';
  form.enctype='multipart/form-data';
  if(!form.querySelector('input[name="attachments"]')){
   const field=document.createElement('label');
   field.className='replica-attachments elementor-field-group elementor-column elementor-col-100';
   field.innerHTML='<span>Attach images or files (optional)</span><input type="file" name="attachments" multiple accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.csv"><small>Up to 3 files, 5 MB each.</small>';
   const submit=form.querySelector('[type=submit],button:not([type])');
   const position=submit?.closest('.elementor-field-type-submit')??submit;
   if(position)position.before(field);else form.append(field);
  }
 }
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  const type=form.dataset.replicaForm;
  const fields=new FormData(form);
  const val=(...names)=>names.map(name=>fields.get(name)).find(Boolean)||'';
  const state=form.querySelector('[role=status]');
  const sku=form.dataset.model;
  if(type==='search'){location.href='/horayhelmet/products/?s='+encodeURIComponent(val('s','search','q'));return;}
  const email=val('form_fields[email]','contact-form-email','email');
  const body=type==='subscriptions'?{email}:{email,model:model||sku||"",name:val('form_fields[name]','contact-form-name','name'),phone:val('form_fields[field_1dca85b]','contact-form-phone','phone'),quantity:val('quantity'),business:val('business'),message:val('form_fields[message]','contact-form-message')};
  const button=form.querySelector('[type=submit],button:not([type])');
  if(button)button.disabled=true;
  try{
   const attachments=fields.getAll('attachments').filter(file=>file.name);
   if(attachments.length>3||attachments.some(file=>file.size>5*1024*1024))throw Error('Attach up to 3 files, 5 MB each.');
   const allowed=form.querySelector('[name=attachments]')?.accept.split(',')||[];
   if(attachments.some(f=>!f.size||!allowed.includes(f.name.slice(f.name.lastIndexOf('.')).toLowerCase())))throw Error('Unsupported attachment type or empty file.');
   if(previewOnly){state.textContent='Preview only. No message or file was sent.';return;}
   let request={method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)};
   if(type==='enquiries'){
    const payload=new FormData();
    for(const [key,value] of Object.entries(body))payload.append(key,value);
    for(const file of attachments)payload.append('attachments',file);
    request={method:'POST',body:payload};
   }
   const response=await fetch('/api/'+type,request);
   const result=await response.json();
   if(!response.ok)throw Error(result.error||'Submission failed.');
   state.textContent='Received in the local test inbox.';
   form.reset();
   if(type==='enquiries')location.href='/horayhelmet/thank-you/';
  }catch(error){state.textContent=error.message;}
  finally{if(button)button.disabled=false;}
 });
}
document.querySelectorAll('form[data-replica-form]').forEach(bind);
document.addEventListener('click',event=>{
 const el=event.target.closest('a,button,summary,[role=button],.elementor-tab-title,.elementor-menu-toggle');
 if(!el)return;
 if(el.matches('.elementor-menu-toggle')){
  const nav=el.nextElementSibling?.matches('nav') ? el.nextElementSibling : el.parentElement.querySelector('nav.elementor-nav-menu__container');
  const open=el.getAttribute('aria-expanded')!=='true';
  el.setAttribute('aria-expanded',String(open));nav?.classList.toggle('replica-open',open);nav?.setAttribute('aria-hidden',String(!open));nav?.querySelectorAll('a').forEach(a=>a.tabIndex=open?0:-1);
 }
 if(el.matches('.elementor-tab-title')){
  const pane=document.getElementById(el.getAttribute('aria-controls'))??el.nextElementSibling;
  const open=el.getAttribute('aria-expanded')!=='true';
  el.setAttribute('aria-expanded',String(open));el.classList.toggle('elementor-active',open);
  if(pane){pane.classList.toggle('elementor-active',open);pane.style.display=open?'block':'none';}
 }
 if(el.matches('a[data-gallery]')){
  event.preventDefault();const dialog=document.querySelector('#replica-image');
  dialog.querySelector('img').src=el.href;dialog.showModal();
 }
 if(el.matches('#replica-image button'))document.querySelector('#replica-image').close();
});

const floating=document.querySelector('form[data-replica-form=enquiries]:has([name=contact-form-email])');
const contactRail=document.createElement('aside');
contactRail.className='horay-contact-rail';
contactRail.setAttribute('aria-label','Quick contact');
contactRail.innerHTML='<button class="horay-rail-toggle" type="button" aria-expanded="true" aria-controls="horay-rail-actions" aria-label="Collapse contact shortcuts">›</button><div id="horay-rail-actions" class="horay-rail-actions"><button type="button" class="horay-rail-enquiry">Contact Us</button><a class="horay-rail-whatsapp" href="https://wa.me/8618925843129" target="_blank" rel="noopener noreferrer" translate="no" aria-label="WhatsApp" title="WhatsApp"><span class="fab fa-whatsapp" aria-hidden="true"></span><span class="horay-rail-abbr" aria-hidden="true">WA</span></a><button type="button" class="horay-rail-email" aria-label="Email Mr. Liu" aria-describedby="horay-contact-email">✉<span id="horay-contact-email" class="horay-rail-email-tooltip" role="tooltip">leo@horayhelmet.com</span></button></div>';
const railToggle=contactRail.querySelector('.horay-rail-toggle');
const railActions=contactRail.querySelector('.horay-rail-actions');
railToggle.addEventListener('click',()=>{
 const open=railToggle.getAttribute('aria-expanded')!=='true';
 railToggle.setAttribute('aria-expanded',String(open));
 railToggle.setAttribute('aria-label',open?'Collapse contact shortcuts':'Expand contact shortcuts');
 railToggle.textContent=open?'›':'‹';
 railActions.hidden=!open;
});
contactRail.querySelector('.horay-rail-enquiry').addEventListener('click',()=>{
 const dialog=document.createElement('dialog');
 dialog.className='replica-contact-dialog';
 dialog.setAttribute('aria-label','Send an enquiry');
 const clone=floating?.cloneNode(true)??document.createElement('form');
 if(!floating){
  clone.dataset.replicaForm='enquiries';
  clone.innerHTML='<label>Name or company<input name="contact-form-name" required></label><label>Phone or WhatsApp<input name="contact-form-phone" type="tel" required></label><label>Email<input name="contact-form-email" type="email" required></label><label>Message<textarea name="contact-form-message" required></textarea></label><button type="submit">Send enquiry</button><p class="replica-form-result" role="status"></p>';
 }
 if(previewOnly&&!clone.querySelector('.public-preview-note'))clone.prepend('Preview only. No message or file will be sent.');
 bind(clone);
 clone.hidden=false;
 const close=document.createElement('button');
 close.type='button';close.textContent='Close';close.onclick=()=>dialog.close();
 dialog.append(close,clone);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);dialog.showModal();
});
document.body.append(contactRail);

if(location.pathname==='/horayhelmet/products/'&&params.has('s')){
 const query=params.get('s').trim().toLowerCase();
 const cards=[...document.querySelectorAll('#product-categories .cycling-card')];
 const matches=cards.filter(card=>card.textContent.toLowerCase().includes(query));
 if(matches.length)for(const card of cards)card.hidden=!matches.includes(card);
 else if(query){const message=document.createElement('p');message.textContent='No matching category. Browse the five categories below.';document.querySelector('#cycling-category-heading')?.after(message);}
}




const oemCarousel=document.querySelector('.horay-oem-carousel');
if(oemCarousel){
 const slides=[...oemCarousel.querySelectorAll('.horay-oem-slide')],dots=[...oemCarousel.querySelectorAll('[data-slide]')];
 const playback=oemCarousel.querySelector('.horay-oem-autoplay');
 let index=0,timer,autoplay=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function show(next){
  index=(next+slides.length)%slides.length;
  slides.forEach((slide,i)=>{slide.hidden=i!==index;});
  dots.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===index)));
 }
 function schedule(){
  clearInterval(timer);
  if(autoplay&&!oemCarousel.matches(':hover, :focus-within'))timer=setInterval(()=>show(index+1),5500);
 }
 function sync(){
  playback.textContent=autoplay?'Ⅱ':'▶';
  playback.setAttribute('aria-label',autoplay?'Pause slideshow':'Play slideshow');
  schedule();
 }
 oemCarousel.querySelector('.horay-oem-prev').onclick=()=>{show(index-1);schedule();};
 oemCarousel.querySelector('.horay-oem-next').onclick=()=>{show(index+1);schedule();};
 dots.forEach((dot,i)=>dot.onclick=()=>{show(i);schedule();});
 playback.onclick=()=>{autoplay=!autoplay;sync();};
 for(const event of ['mouseenter','mouseleave','focusin','focusout'])oemCarousel.addEventListener(event,()=>setTimeout(schedule,0));
 oemCarousel.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
  event.preventDefault();show(index+(event.key==='ArrowRight'?1:-1));schedule();
 });
 sync();
}


const backToTop=document.createElement('button');
backToTop.type='button';
backToTop.className='horay-back-to-top';
backToTop.setAttribute('aria-label','Back to top');
backToTop.title='Back to top';
backToTop.textContent='↑';
backToTop.hidden=true;
document.body.append(backToTop);
function updateBackToTop(){backToTop.hidden=window.scrollY<350;}
window.addEventListener('scroll',updateBackToTop,{passive:true});
backToTop.addEventListener('click',()=>{
 window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
updateBackToTop();

