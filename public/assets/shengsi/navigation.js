// Keep navigation within the collection from adding entries to the site's back stack.
if (window.parent !== window) {
  const notify = () => parent.postMessage({
    type:'shengsi-route', slug:location.hash.startsWith('#case-') ? location.hash.slice(6) : ''
  }, location.origin);
  window.addEventListener('hashchange',notify);
  const mounted = () => {
    const heading = document.querySelector('.caseNav span');
    if (!heading) return;
    heading.closest('.caseNav').style.display = 'none';
    observer.disconnect();
    notify();
  };
  const observer = new MutationObserver(mounted);
  observer.observe(document.documentElement,{childList:true,subtree:true});
  mounted();
  function navigate(hash) {
    const restoreCard = hash === '#materials' && location.hash.startsWith('#case-') &&
      document.querySelector('.projectDirectory');
    history.replaceState(null,'',hash);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    if (!restoreCard && !hash.startsWith('#case-')) requestAnimationFrame(()=>{
      if (hash === '#preview-top') window.scrollTo(0,0);
      else document.getElementById(hash.slice(1))?.scrollIntoView();
    });
  }
  window.addEventListener('message',event=>{
    if (event.origin !== location.origin || event.source !== parent) return;
    if (event.data?.type === 'shengsi-section') {
      const groups = [...document.querySelectorAll('.projectDirectory > section')];
      groups[event.data.index]?.scrollIntoView({block:'start'});
    }
    if (event.data?.type === 'shengsi-directory') navigate('#materials');
  });
  document.addEventListener('click',event => {
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(anchor.hash);
  });
  window.addEventListener('keydown',event=>{
    if (event.key==='Escape' && !event.defaultPrevented && !document.querySelector('[role="dialog"],dialog[open]')) {
      event.preventDefault();
      parent.postMessage({type:'shengsi-exit'},location.origin);
    }
  },true);
}

