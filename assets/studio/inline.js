import { showQuote } from './inline-quote.js?v=2.0';

const mountPoint = document.getElementById('hh-designer');
const teaser = mountPoint.closest('#helmet-studio');
const models = new Map();
const supported = ['HR-008', 'HR-012'];
const localeKey = 'horay-studio-language';
const header = document.querySelector('.elementor-location-header');
let active, opener, originalScroll, sequence = 0, language='en';
try { if (sessionStorage.getItem(localeKey)==='zh') language='zh'; } catch {}
function setLanguage(lang) {
  language=lang;
  try { sessionStorage.setItem(localeKey,lang); } catch {}
}
function sizeHeader() {
  const top = Math.ceil(header?.getBoundingClientRect().height || 0);
  mountPoint.style.setProperty('--hh-head',top+'px');
  return top;
}
function alignPanel(){
  const top = mountPoint.getBoundingClientRect().top + scrollY - sizeHeader() - 12;
  scrollTo({top,behavior:'instant'});
}
new ResizeObserver(sizeHeader).observe(header);
// Keep the site's floating shortcuts clear of the controls on narrow screens.
const narrow = matchMedia('(max-width:767px)');
function clearOverlap(){
  const bounds = active && narrow.matches ? mountPoint.getBoundingClientRect() : null;
  for(const el of document.querySelectorAll('.horay-contact-rail,.horay-back-to-top')){
    const box=el.getBoundingClientRect();
    el.classList.toggle('hh-overlap',!!bounds && bounds.top<box.bottom && bounds.bottom>box.top);
  }
}
window.addEventListener('scroll',clearOverlap,{passive:true});
window.addEventListener('resize',clearOverlap);
new ResizeObserver(clearOverlap).observe(mountPoint);
new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)active?.controller?.pause();
}).observe(mountPoint);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)active?.controller?.pause();
});
function deactivate(){
  if(!active)return;
  active.controller?.hide();
  active.host.hidden=true;
  active=undefined;
}
function close() {
  ++sequence;
  deactivate();
  mountPoint.hidden=true;
  clearOverlap();
  teaser?.classList.remove('hh-editing');
  for (const target of document.querySelectorAll('[aria-controls="hh-designer"]'))target.setAttribute('aria-expanded','false');
  if(opener?.isConnected) {
    if(originalScroll?.width===innerWidth && originalScroll.height===innerHeight){
      scrollTo({top:originalScroll.top,behavior:'instant'});
    }
    opener.focus({preventScroll:true});
    const box=opener.getBoundingClientRect();
    if(box.top<sizeHeader()+16 || box.bottom>innerHeight-16)
      opener.scrollIntoView({block:'center',behavior:'instant'});
  }
}
function quote(info,button) {
  if(!showQuote(info,button)){
    const root = button.getRootNode();
    root.getElementById('summary').showModal();
    const fallback=root.getElementById('copyFallback');
    fallback.hidden=false;
    fallback.value=info.summary;
    root.getElementById('modalMsg').textContent=language==='zh'?'询价表单暂不可用，请复制定制信息。':'The enquiry form is unavailable. Copy your configuration below.';
  }
}
async function prepare(item,color) {
  const src = extension=>new URL('./'+item.sku+extension+'?v=2.1',import.meta.url);
  const [file,module]=await Promise.all([fetch(src('.html')),import(src('.js'))]);
  if(!file.ok)throw new Error('Model controls unavailable');
  const fragment=document.createElement('template');
  fragment.innerHTML=await file.text();
  const markup=fragment.content.querySelector('template');
  if(!markup)throw new Error('Invalid controls');
  const root=item.host.attachShadow({mode:'open'});
  if(active===item)mountPoint.querySelector('.hh-loading').hidden=true;
  root.append(markup.content.cloneNode(true));
  item.controller=await module.mount(root,{
    color,language:()=>language,onLanguage:setLanguage,close,quote,
    switchModel:sku=>{ if(sku!==item.sku)display(sku); }
  });
  if(active!==item)item.controller.hide();
}
async function display(sku,color) {
  if(!supported.includes(sku))return;
  const ticket=++sequence;
  if(active?.sku!==sku)deactivate();
  mountPoint.querySelector('.hh-loading').hidden=true;
  let item=models.get(sku);
  let preselect;
  if(!item){
    const host=document.createElement('div');
    host.className='hh-inline-model notranslate';
    host.translate=false;
    host.dataset.sku=sku;
    mountPoint.append(host);
    item={host,sku,initial:color??0};
    models.set(sku,item);
    active=item;
    item.ready=prepare(item,item.initial);
  }else{
    active=item;
    item.host.hidden=false;
    if(color!=null && item.initial!==color) {
      preselect=color;
      item.initial=color;
    }
  }
  const loading=mountPoint.querySelector('.hh-loading');
  if(!item.host.shadowRoot)loading.hidden=false;
  alignPanel();
  try{
    await item.ready;
    if(ticket!==sequence)return;
    loading.hidden=true;
    item.controller.show(preselect);
    const selected=item.host.shadowRoot.querySelector('.studio-models [aria-pressed=true]');
    if(document.activeElement===mountPoint||!mountPoint.contains(document.activeElement))
      selected.focus({preventScroll:true});
  } catch (error){
    models.delete(sku);
    item.host.remove();
    if(ticket!==sequence)return;
    active=undefined;
    loading.hidden=false;
    loading.querySelector('span').textContent=language==='zh'?'暂时无法打开定制工具，请收起后重试。':'Unable to load the customizer. Close and try again.';
    console.warn(error);
  }
}
mountPoint.querySelector('.hh-loading button').addEventListener('click',close);
export function customize(button,sku,color) {
  if(mountPoint.hidden)originalScroll={top:scrollY,width:innerWidth,height:innerHeight};
  opener=button;
  mountPoint.querySelector('.hh-loading span').textContent=language==='zh'?'正在加载定制工具…':'Loading helmet customizer…';
  button.setAttribute('aria-expanded','true');
  teaser?.classList.add('hh-editing');
  mountPoint.hidden=false;
  mountPoint.focus({preventScroll:true});
  display(sku,color);
}
