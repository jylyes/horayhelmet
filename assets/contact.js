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
  const url=new URL(link.href,location.href);
  if(url.protocol==='mailto:')link.href='mailto:'+contactEmail+'?subject='+encodeURIComponent(subject);
  else if(url.hostname==='wa.me')link.href=url.origin+url.pathname+'?text='+encodeURIComponent(subject);
  else if(url.searchParams.get('model')===sku){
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
contactRail.innerHTML='<button class="horay-rail-toggle" type="button" aria-expanded="true" aria-controls="horay-rail-actions" aria-label="Collapse contact shortcuts">›</button><div id="horay-rail-actions" class="horay-rail-actions"><button type="button" class="horay-rail-enquiry">Contact Us</button><a class="horay-rail-whatsapp" href="https://wa.me/8618925843129" target="_blank" rel="noopener noreferrer" translate="no" aria-label="WhatsApp" title="WhatsApp"><span class="fab fa-whatsapp" aria-hidden="true"></span><span class="horay-rail-abbr" aria-hidden="true">WA</span></a><a class="horay-rail-email" aria-label="Email Mr. Liu" aria-describedby="horay-contact-email">✉<span id="horay-contact-email" class="horay-rail-email-tooltip" role="tooltip"></span></a></div>';
const railEmail=contactRail.querySelector('.horay-rail-email');
contactRail.querySelector('.horay-rail-whatsapp').href='https://wa.me/'+(contactInfo.salesPhone||'8618925843129');
railEmail.href='mailto:'+contactEmail;
railEmail.querySelector('.horay-rail-email-tooltip').textContent=contactEmail;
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
 dialog.className='horay-contact-dialog';
 dialog.setAttribute('aria-label','Send an enquiry');
 const clone=floating?.cloneNode(true)??document.createElement('form');
 if(requestedSku)clone.dataset.model=requestedSku;
 if(!floating){
  clone.dataset.horayForm='enquiries';
  clone.innerHTML='<label>Name or company<input name="contact-form-name" required></label><label>Phone or WhatsApp<input name="contact-form-phone" type="tel" required></label><label>Email<input name="contact-form-email" type="email" required></label><label>Message<textarea name="contact-form-message" required></textarea></label><button type="submit">Send enquiry</button><p class="horay-form-result" role="status"></p>';
 }
 if(model||requestedSku){
  const note=document.createElement('p');
  note.className='catalogue-enquiry-model';
  note.textContent='Interested model: '+(model||requestedSku)+(enquiryColor()?' · '+enquiryColor():'');
  clone.prepend(note);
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
backToTop.textContent='↑';
backToTop.hidden=true;
document.body.append(backToTop);
function updateBackToTop(){backToTop.hidden=window.scrollY<350;}
window.addEventListener('scroll',updateBackToTop,{passive:true});
backToTop.addEventListener('click',()=>{
 window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
updateBackToTop();

if(matchMedia('(max-width: 767px)').matches && railToggle.getAttribute('aria-expanded')==='true')railToggle.click();

document.addEventListener('keydown',event=>{
 const toggle=event.target.closest('.elementor-menu-toggle[role="button"]');
 if(toggle&&['Enter',' '].includes(event.key)){event.preventDefault();toggle.click();}
 if(event.key==='Escape'&&event.target.closest('header')){
  const button=event.target.closest('header').querySelector('.elementor-menu-toggle[aria-expanded="true"]');
  if(button){button.click();button.focus();}
 }
});
