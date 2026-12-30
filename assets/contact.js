const params=new URLSearchParams(location.search);
const model=document.documentElement.dataset.modelId||'';
const contactInfo=document.documentElement.dataset;
const contactEmail=contactInfo.salesEmail||'leo@horayhelmet.com';
const requestedSku=(contactInfo.models||'').split(',').includes(params.get('model'))?params.get('model'):'';
const requestedColor=requestedSku?(params.get('color')||'').replace(/[\r\n\t]/g,' ').trim().slice(0,140):'';
function enquiryColor(){
 if(!model)return requestedColor;
 const choice=document.querySelector('.catalogue-swatches button[aria-pressed="true"]');
 return choice?.dataset.color||choice?.querySelector('img')?.alt.split(' in ')[1]||'';
}
function syncEnquiryLinks(){
 const sku=model||requestedSku;
 if(!sku)return;
 const color=enquiryColor();
 const subject='Helmet '+sku+(color?' - '+color:'');
 for(const link of document.querySelectorAll('.catalogue-model-summary .catalogue-actions a,.horay-contact-rail a')){
  if(link.getAttribute('href')?.startsWith('#'))continue;
  const url=new URL(link.href,location.href);
  if(url.protocol==='mailto:')link.href='mailto:'+contactEmail+'?subject='+encodeURIComponent(subject);
  else if(url.hostname==='wa.me')link.href=url.origin+url.pathname+'?text='+encodeURIComponent(subject);
  else if(link===railEnquiry||url.searchParams.get('model')===sku){
   url.searchParams.set('model',sku);
   if(color)url.searchParams.set('color',color);else url.searchParams.delete('color');
   link.href=url.href;
  }
 }
}
document.addEventListener('DOMContentLoaded',()=>{
 if(requestedColor)for(const note of document.querySelectorAll('.catalogue-enquiry-model'))note.textContent+=' · '+requestedColor;
 syncEnquiryLinks();
});
function attachFiles(form,submit){
 const max=Number(contactInfo.fileLimit),mb=Number(contactInfo.fileMb);
 const extensions=contactInfo.fileTypes.split(',');
 const files=[];
 const field=document.createElement('div');
 field.className='horay-attachments elementor-field-group elementor-column elementor-col-100';
 field.innerHTML='<label class="horay-drop">'+
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5 12 20.5a6 6 0 0 1-8.5-8.5l10-10a4 4 0 0 1 5.7 5.7L9.5 17.4a2 2 0 0 1-2.8-2.8l8.7-8.7"/></svg>'+
  '<strong>Attach drawings or files</strong><span>or drop them here</span>'+
  '<input type="file" name="attachments" multiple aria-label="Attach drawings or files (optional)"></label>'+
  '<small class="horay-file-hint"></small><ul class="horay-files" aria-live="polite"></ul>'+
  '<div class="horay-validation"><small class="horay-file-error" role="alert"></small><button type="button">Dismiss</button></div>';
 const picker=field.querySelector('input'),drop=field.querySelector('label');
 const list=field.querySelector('ul'),error=field.querySelector('[role=alert]');
 field.querySelector('.horay-validation button').addEventListener('click',()=>{
  error.textContent='';
  picker.focus();
 });
 const hint=field.querySelector('.horay-file-hint');
 picker.accept=extensions.map(ext=>'.'+ext).join(',');
 hint.textContent='Optional · Up to '+max+' files, '+mb+' MB each · PDF, JPG, PNG, WebP, GIF, DOCX, XLSX, PPTX';
 const preview=document.createElement('small');
 preview.textContent='Preview only. Files stay on your device and enquiries are not sent.';
 field.append(preview);
 (submit.closest('.elementor-field-type-submit')||submit).before(field);
 function render(){
  list.replaceChildren();
  files.forEach((file,index)=>{
   const item=document.createElement('li');
   const name=document.createElement('span');
   name.textContent=file.name;
   name.dir='auto';
   const size=document.createElement('small');
   size.textContent=file.size<1048576?Math.ceil(file.size/1024)+' KB':(file.size/1048576).toFixed(1)+' MB';
   const remove=document.createElement('button');
   remove.type='button';
   remove.textContent='Remove';
   remove.setAttribute('aria-label','Remove '+file.name);
   remove.addEventListener('click',()=>{
    if(submit.disabled)return;
    files.splice(index,1);
    error.textContent='';
    render();
    (list.querySelectorAll('button')[index]||picker).focus();
   });
   item.append(name,size,remove);
   list.append(item);
  });
 }
 function add(selection){
  if(submit.disabled)return;
  error.textContent='';
  const pending=[];
  for(const file of selection){
   if(!file.size||file.size>mb*1024*1024){
    error.textContent='No files added. Choose non-empty files up to '+mb+' MB each.';return;
   }
   if(!file.name.includes('.')||!extensions.includes(file.name.split('.').pop().toLowerCase())){
    error.textContent='Unsupported file type. No files added. Try a listed format or export your drawing as a PDF.';return;
   }
   if(!files.concat(pending).some(f=>f.name===file.name&&f.size===file.size&&f.lastModified===file.lastModified))pending.push(file);
  }
  if(files.length+pending.length>max){
   error.textContent='No files added. You can attach up to '+max+' files. Remove a file to add another.';return;
  }
  files.push(...pending);
  render();
 }
 picker.addEventListener('change',()=>{add(picker.files);picker.value='';});
 drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('is-over');});
 drop.addEventListener('dragleave',()=>drop.classList.remove('is-over'));
 drop.addEventListener('drop',e=>{
  e.preventDefault();
  drop.classList.remove('is-over');
  add(e.dataTransfer.files);
 });
 form.addEventListener('reset',()=>{files.length=0;error.textContent='';render();});
 return {files,field};
}

function bind(form){
 const submit=form.querySelector("[type=submit],button:not([type])");
 const state=form.querySelector("[role=status]");
 const demoEnquiry=form.dataset.horayForm==="enquiries";
 const phone=form.querySelector('[name="form_fields[field_1dca85b]"],[name="contact-form-phone"]');
 if(phone)phone.type="tel";
 form.removeAttribute("action");form.method="dialog";
 form.addEventListener("submit",event=>{event.preventDefault();if(state)state.textContent=demoEnquiry?"Preview only. No enquiry or files were sent.":"Preview only. No subscription was created.";});
 if(demoEnquiry){
  const message=form.querySelector("textarea");if(message){message.required=true;message.maxLength=3000;}
  attachFiles(form,submit);
 }
}
document.querySelectorAll('form[data-horay-form]').forEach(bind);
document.addEventListener('click',event=>{
 const el=event.target.closest('a,button,summary,[role=button],.elementor-menu-toggle');
 if(!el)return;
 if(el.matches('.catalogue-swatches button'))syncEnquiryLinks();
 if(el.matches('.elementor-menu-toggle')){
  const nav=el.nextElementSibling?.matches('nav') ? el.nextElementSibling : el.parentElement.querySelector('nav.elementor-nav-menu__container');
  const open=el.getAttribute('aria-expanded')!=='true';
  el.setAttribute('aria-expanded',String(open));nav?.classList.toggle('horay-open',open);nav?.setAttribute('aria-hidden',String(!open));nav?.querySelectorAll('a').forEach(a=>a.tabIndex=open?0:-1);
 }
});

const floating=document.querySelector('#enquiry-fields')?.content.querySelector('form');
const contactRail=document.createElement('aside');
contactRail.className='horay-contact-rail';
contactRail.setAttribute('aria-label','Quick contact');
// Use the compact contact menu when there is no side gutter for the full rail.
const compactRail=matchMedia('(max-width: 1279px), (max-height: 450px)');
contactRail.innerHTML=`
 <div id="horay-rail-actions" class="horay-rail-actions">
  <a class="horay-rail-enquiry" href="/horayhelmet/contact-us/#contact-enquiry-form" aria-label="Get a quote">
   <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M20.75 13.4a4.1 4.1 0 0 1-4.1 4.1H11L5.9 21v-3.85a4.1 4.1 0 0 1-3-3.94V7a4.1 4.1 0 0 1 4.1-4.1h9.65A4.1 4.1 0 0 1 20.75 7z"/><path d="M7.5 8.2H16M7.5 12H13"/></svg>
   <span>Quote</span>
  </a>
  <a class="horay-rail-whatsapp" target="_blank" rel="noopener noreferrer" translate="no" aria-label="WhatsApp">
   <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M20.5 12a8.5 8.5 0 0 1-12.9 7.28L3 20.5l1.27-4.34A8.5 8.5 0 1 1 20.5 12Z"/><path d="M9.3 7.7c-.35-.3-.92-.21-1.25.18-.67.77-.7 1.81-.11 3.04a11.08 11.08 0 0 0 5.17 5.14c1.21.56 2.31.44 2.99-.26.36-.43.4-.97.15-1.26l-2.07-1.08-.91 1.04a7.8 7.8 0 0 1-3.62-3.65l.92-1.06Z" fill="currentColor" stroke-width=".6"/></svg>
   <span class="horay-rail-label">WhatsApp</span>
  </a>
  <a class="horay-rail-email" aria-label="Email" aria-describedby="horay-contact-email">
   <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/></svg>
   <span class="horay-rail-label">Email</span>
   <span id="horay-contact-email" class="horay-rail-email-tooltip" role="tooltip"></span>
  </a>
 </div>
 <button class="horay-rail-toggle" type="button" aria-controls="horay-rail-actions">
  <svg class="rail-arrow" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>
  <svg class="rail-chat" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M20.75 13.4a4.1 4.1 0 0 1-4.1 4.1H11L5.9 21v-3.85a4.1 4.1 0 0 1-3-3.94V7a4.1 4.1 0 0 1 4.1-4.1h9.65A4.1 4.1 0 0 1 20.75 7z"/><path d="M7.5 8.2H16M7.5 12H13"/></svg>
  <svg class="rail-close" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
 </button>`;
const railEmail=contactRail.querySelector('.horay-rail-email');
contactRail.querySelector('.horay-rail-whatsapp').href='https://wa.me/'+(contactInfo.salesPhone||'8618925843129');
railEmail.href='mailto:'+contactEmail;
railEmail.querySelector('.horay-rail-email-tooltip').textContent=contactEmail;
const railToggle=contactRail.querySelector('.horay-rail-toggle');
const railActions=contactRail.querySelector('.horay-rail-actions');
const railEnquiry=railActions.querySelector('.horay-rail-enquiry');
if(document.getElementById('contact-enquiry-form'))railEnquiry.setAttribute('href','#contact-enquiry-form');

function setRailOpen(open){
 railToggle.setAttribute('aria-expanded',String(open));
 railToggle.setAttribute('aria-label',open?'Collapse contact shortcuts':'Open contact shortcuts');
 railActions.hidden=!open;
}
function syncRailLayout(){
 railEnquiry.querySelector('span').textContent=compactRail.matches?'Get a quote':'Quote';
 setRailOpen(!compactRail.matches);
}
syncRailLayout();
compactRail.addEventListener('change',syncRailLayout);
railToggle.addEventListener('click',event=>{
 setRailOpen(railActions.hidden);
 if(!railActions.hidden && event.detail===0)railEnquiry.focus({preventScroll:true});
});
contactRail.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!railActions.hidden){
  setRailOpen(false);
  railToggle.focus({preventScroll:true});
 }
});
function dismissRail(event){
 if(compactRail.matches&&!railActions.hidden&&!contactRail.contains(event.target))setRailOpen(false);
}
document.addEventListener('click',dismissRail);
document.addEventListener('focusin',dismissRail);
railActions.addEventListener('click',event=>{
 if(compactRail.matches&&event.target.closest('a'))setRailOpen(false);
});
// The designer keeps the buyer's configuration in place while requesting a quote.
document.getElementById('hh-designer')?.addEventListener('horay:studio-enquiry',()=>{
 const dialog=document.createElement('dialog');
 dialog.className='horay-contact-dialog';
 dialog.setAttribute('aria-label','Send an enquiry');
 const clone=floating?.cloneNode(true)??document.createElement('form');
 if(!floating){
  clone.dataset.horayForm='enquiries';
  clone.innerHTML='<label>Name or company<input name="contact-form-name" required></label><label>Phone or WhatsApp<input name="contact-form-phone" type="tel" required></label><label>Email<input name="contact-form-email" type="email" required></label><label>Message<textarea name="contact-form-message" required></textarea></label><button type="submit">Send enquiry</button><p class="horay-form-result" role="status"></p>';
 }
 bind(clone);
 clone.hidden=false;
 const close=document.createElement('button');
 close.type='button';close.textContent='Close';close.onclick=()=>dialog.close();
 dialog.append(close,clone);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);dialog.showModal();
});
document.body.append(contactRail);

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
backToTop.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14M6 14l6-6 6 6M12 8v12"/></svg>';
backToTop.hidden=true;
document.body.append(backToTop);
function updateBackToTop(){backToTop.hidden=window.scrollY<350;}
window.addEventListener('scroll',updateBackToTop,{passive:true});
backToTop.addEventListener('click',()=>{
 window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
updateBackToTop();



document.addEventListener('keydown',event=>{
 const toggle=event.target.closest('.elementor-menu-toggle[role="button"]');
 if(toggle&&['Enter',' '].includes(event.key)){event.preventDefault();toggle.click();}
 if(event.key==='Escape'&&event.target.closest('header')){
  const button=event.target.closest('header').querySelector('.elementor-menu-toggle[aria-expanded="true"]');
  if(button){button.click();button.focus();}
 }
});
