const filter=document.querySelector('.catalogue-filters');
if(filter){
  const category=filter.querySelector('select');
  const search=filter.querySelector('input');
  const studio=filter.querySelector('[data-studio-filter]');
  const result=document.querySelector('#catalogue-result');
  const empty=document.querySelector('.model-no-results');
  const comparison=document.querySelector('.catalogue-comparison');
  const rows=comparison.querySelectorAll('tbody tr');
  const simplify=text=>text.toLowerCase().replace(/[\s-]+/g,'');
  const models=[...document.querySelectorAll('article[data-model-category]')].map((card,i)=>({
    card,row:rows[i],groups:card.dataset.modelCategory.split(' '),
    name:simplify(card.querySelector('.horay-model-id').textContent+' '+card.querySelector('h3').textContent)
  }));
  function showModels(){
    const query=simplify(search.value);
    const only3D=studio.getAttribute('aria-pressed')==='true';
    let count=0;
    for(const {card,row,groups,name} of models){
      const visible=(!category.value||groups.includes(category.value))&&name.includes(query)
        &&(!only3D||card.hasAttribute('data-studio-model'));
      card.hidden=row.hidden=!visible;
      if(visible)count++;
    }
    result.textContent=count+(count===1?' model':' models');
    comparison.hidden=!count;
    document.querySelector('a[href="#catalogue-comparison-heading"]').hidden=!count;
    empty.hidden=!!count;
  }
  category.addEventListener('change',showModels);
  search.addEventListener('input',showModels);
  studio.addEventListener('click',()=>{
    studio.setAttribute('aria-pressed',String(studio.getAttribute('aria-pressed')!=='true'));
    showModels();
  });
  empty.querySelector('button').addEventListener('click',()=>{
    category.value=search.value='';
    studio.setAttribute('aria-pressed','false');
    showModels();
    search.focus();
  });
  filter.hidden=false;
  showModels();
  window.addEventListener('pageshow',showModels);

  const jump=comparison.querySelector('.compare-jump');
  const scroll=comparison.querySelector('.catalogue-spec-scroll');
  const headings=scroll.querySelectorAll('thead th');
  const buttons=[...jump.querySelectorAll('[data-column]')];
  const offset=button=>headings[button.dataset.column].offsetLeft-headings[1].offsetLeft;
  function highlight(){
    const distance=b=>Math.abs(scroll.scrollLeft-offset(b));
    const current=buttons.reduce((a,b)=>distance(a)<=distance(b)?a:b);
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===current)));
  }
  for(const button of buttons)button.addEventListener('click',()=>{
    scroll.scrollTo({left:offset(button),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  scroll.addEventListener('scroll',highlight,{passive:true});
  if('ResizeObserver' in window)new ResizeObserver(highlight).observe(scroll);
  jump.hidden=false;
}
const photo=document.querySelector('.catalogue-main-photo');
if(photo)for(const button of document.querySelectorAll('.catalogue-swatches button'))button.addEventListener('click',()=>{
  for(const other of button.parentElement.children)other.setAttribute('aria-pressed',String(other===button));
  photo.src=button.dataset.photo;
  photo.alt=button.querySelector('img').alt;
});
if(photo){
  const color=new URLSearchParams(location.search).get('color');
  if(color)document.addEventListener('DOMContentLoaded',()=>{
    const swatches=document.querySelectorAll('.catalogue-swatches button');
    [...swatches].find(button=>button.dataset.color===color)?.click();
  },{once:true});
}
const selectedModel=new URLSearchParams(location.search).get('model');
if(selectedModel&&document.documentElement.dataset.models.split(',').includes(selectedModel)){
  for(const form of document.querySelectorAll('form[data-horay-form=enquiries]')){
    const model=document.createElement('p');
    model.className='catalogue-enquiry-model';
    model.textContent='Interested model: '+selectedModel;
    form.prepend(model);
    form.dataset.model=selectedModel;
  }
}

const siteHeader=document.querySelector('.elementor-location-header');
if(siteHeader&&'ResizeObserver' in window){
  const syncHeaderHeight=()=>{
    const bar=siteHeader.querySelector('.elementor-top-section')||siteHeader;
    // The first header section is hidden on phones. Keep anchors below the visible navigation.
    document.documentElement.style.setProperty('--catalogue-header-height',(bar.offsetHeight||siteHeader.offsetHeight)+'px');
  };
  new ResizeObserver(syncHeaderHeight).observe(siteHeader);
  syncHeaderHeight();
}

if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const groupSelector=[
    '.horay-model-grid','.cycling-grid','.cycling-showcase-grid','.horay-about-grid',
    '.horay-news-grid','.horay-contact-options-grid','.horay-oem-process ol','.catalogue-model-information'
  ].join(',');
  const groups=[...document.querySelectorAll(groupSelector)];
  const sections=[...document.querySelectorAll('main section, main .elementor-top-section, main .horay-contact-body, footer')]
    .filter(section=>!section.matches('.elementor-element-d853ce5,.elementor-element-2c633fc')
      &&!section.closest(groupSelector)
      &&!groups.some(group=>section.contains(group)));
  const candidates=new Set([...sections,...groups.flatMap(group=>[...group.children])]);
  const observer=new IntersectionObserver(entries=>{
    const groupCounts=new Map();
    const entering=entries.filter(entry=>entry.isIntersecting)
      .sort((a,b)=>a.target.compareDocumentPosition(b.target)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
    for(const {target} of entering){
      if(!target.classList.contains('catalogue-reveal-pending'))continue;
      const group=target.parentElement;
      const index=groupCounts.get(group)||0;
      groupCounts.set(group,index+1);
      target.style.setProperty('--catalogue-reveal-delay',index*80+'ms');
      target.classList.replace('catalogue-reveal-pending','catalogue-reveal-enter');
      observer.unobserve(target);
    }
  },{threshold:0});
  for(const element of candidates){
    if(element.matches(':focus-within')||element.parentElement.closest('.catalogue-reveal-pending'))continue;
    element.classList.add('catalogue-reveal-pending');
    observer.observe(element);
  }
  // Reveal once, even if focus interrupts the delay or the animation.
  function finishReveal(section){
    observer.unobserve(section);
    section.classList.remove('catalogue-reveal-pending','catalogue-reveal-enter');
    section.style.removeProperty('--catalogue-reveal-delay');
  }
  document.addEventListener('focusin',event=>{
    const section=event.target.closest('.catalogue-reveal-pending,.catalogue-reveal-enter');
    if(section)finishReveal(section);
  });
  function endAnimation(event){
    if(event.animationName==='catalogue-scroll-enter'&&event.target.classList.contains('catalogue-reveal-enter')){
      finishReveal(event.target);
    }
  }
  document.addEventListener('animationend',endAnimation);
  document.addEventListener('animationcancel',endAnimation);
}
