'use strict';
(()=>{
 const page=id=>document.getElementById('page-'+id);
 function organize(){
  const dashboard=page('dashboard');
  const academy=page('academy');
  const health=dashboard.querySelector(':scope > #connect-qa-panel');
  if(health)dashboard.append(health);
  const title=dashboard.querySelector(':scope > .hub-page-title');
  const today=dashboard.querySelector(':scope > #desk-today');
  const launcher=dashboard.querySelector(':scope > #desk-launch');
  if(title&&today&&launcher)dashboard.prepend(title,today,launcher);
  const hero=academy.querySelector(':scope > .lms-hero');
  if(hero)academy.prepend(hero);
  for(const key of ['offers','community','account','studios','play']){
   const lead=page(key).querySelector(':scope > :is(.page-header,.hub-page-title,.ent-page-intro)');
   if(lead)page(key).prepend(lead);
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',organize,{once:true});
 else organize();
})();
