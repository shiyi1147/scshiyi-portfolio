import {useCallback,useEffect,useState} from 'react';
const pageHash=()=>location.hash.slice(1).split('?')[0] || 'top';
export default function useProjectLink(validIds,onHistory) {
 const read=useCallback(()=>{
  const id=new URLSearchParams(location.hash.split('?')[1]||'').get('work');
  return {
   id:validIds.has(id)?id:null,
   overview:pageHash()==='top' && new URLSearchParams(location.search).get('view')==='overview',
   category:history.state?.portfolioCategory || 'all',
  };
 },[validIds]);
 const [route,setRoute]=useState(read);
 const sync=useCallback(()=>{setRoute(read());onHistory();},[read,onHistory]);
 useEffect(()=>{window.addEventListener('popstate',sync);window.addEventListener('hashchange',sync);return()=>{window.removeEventListener('popstate',sync);window.removeEventListener('hashchange',sync);};},[sync]);
 const select=(next,category=route.category)=>{
  if(next===null){
   if(history.state?.portfolioProject){history.back();return;}
   history.replaceState(null,'','#'+pageHash());setRoute(read());return;
  }
  if(!validIds.has(next))return;
  const url='#'+pageHash()+'?work='+encodeURIComponent(next);
  // Keep the filter with this browser history entry, out of shared project URLs.
  const state={...history.state,portfolioCategory:category};
  if(route.id)history.replaceState(state,'',url);
  else history.pushState({...state,portfolioProject:true},'',url);
  setRoute(read());
 };
 return [route,select,sync];
}
