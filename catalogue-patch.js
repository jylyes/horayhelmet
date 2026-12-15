const filter=document.querySelector('.catalogue-filters');
if(filter){
  const buttons=[...filter.querySelectorAll('button')];
  const entries=[...document.querySelectorAll('[data-model-category]')];
  for(const button of buttons)button.addEventListener('click',()=>{
    for(const candidate of buttons)candidate.setAttribute('aria-pressed',String(candidate===button));
    for(const entry of entries)entry.hidden=button.dataset.modelFilter!=='all'&&entry.dataset.modelCategory!==button.dataset.modelFilter;
    const count=entries.filter(entry=>!entry.hidden&&entry.matches('article')).length;
    document.querySelector('#catalogue-result').textContent=count+(count===1?' model':' models');
  });
}
const photo=document.querySelector('.catalogue-main-photo');
if(photo)for(const button of document.querySelectorAll('.catalogue-swatches button'))button.addEventListener('click',()=>{
  for(const other of button.parentElement.children)other.setAttribute('aria-pressed',String(other===button));
  photo.src=button.dataset.photo;
  photo.alt=button.querySelector('img').alt;
});
const selectedModel=new URLSearchParams(location.search).get('model');
if(selectedModel&&document.documentElement.dataset.models.split(',').includes(selectedModel)){
  for(const form of document.querySelectorAll('form[data-replica-form=enquiries]')){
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
    document.documentElement.style.setProperty('--catalogue-header-height',bar.offsetHeight+'px');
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
    const entering=entries.filter(entry=>entry.isIntersecting&&entry.intersectionRatio>=.15)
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
  },{threshold:.15});
  for(const element of candidates){
    if(element.parentElement.closest('.catalogue-reveal-pending'))continue;
    element.classList.add('catalogue-reveal-pending');
    observer.observe(element);
  }
  document.addEventListener('focusin',event=>{
    const section=event.target.closest('.catalogue-reveal-pending');
    if(section){
      section.classList.remove('catalogue-reveal-pending');
      observer.unobserve(section);
    }
  });
}
