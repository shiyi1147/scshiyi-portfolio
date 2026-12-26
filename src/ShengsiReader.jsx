import React, { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import ProjectLinkButton from './ProjectLinkButton';
import './ShengsiReader.css';
import { createPortal } from 'react-dom';
import actionStyles from './CaseActions.css?inline';

const validRoute = value => /^[a-z0-9-]+(?:\/[a-z0-9-]+)?$/.test(value || '') ? value : '';
export function islandRoute() {
  return validRoute(new URLSearchParams(location.hash.split('?')[1]).get('island'));
}

export default function ShengsiReader({onClose,directoryToggle,children}) {
  const dialog = useRef(null);
  const frame = useRef(null);
  const [start] = useState(islandRoute);
  const [island,setIsland] = useState(start);
  const [attempt,retry] = useState(0);
  const [failed,fail] = useState(false);
  const [ready,setReady] = useState(false);
  const source = import.meta.env.BASE_URL + 'assets/shengsi/index.html' +
    (attempt ? '?retry=' + attempt : '') + (start ? '#case-' + start : '');

  useLayoutEffect(() => {
    const modal = dialog.current;
    const receive = event => {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === 'shengsi-route') {
        setIsland(validRoute(event.data.slug));
        setReady(true);
      }
      if (event.data?.type === 'shengsi-exit') modal.close();
    };
    window.addEventListener('message',receive);
    modal.showModal();
    return () => {
      window.removeEventListener('message',receive);
      modal.close();
    };
  },[]);
  useLayoutEffect(() => {
    if (ready || failed) return;
    const timeout = setTimeout(() => fail(true), 20000);
    return () => clearTimeout(timeout);
  },[ready,failed]);

  function exit() {
    if (dialog.current?.open) return;
    if (start) history.replaceState(history.state,'',location.hash.split('&island=')[0]);
    onClose();
  }

  return <dialog className="shengsiReader" ref={dialog} aria-label="嵊泗商事" onClose={exit}>
    <header>
      <button type="button" onClick={()=>dialog.current.close()}><ArrowLeft size={16}/>项目封面</button>
      <button type="button" disabled={!ready} onClick={()=>{
        frame.current?.contentWindow.postMessage({type:'shengsi-directory'},location.origin);
      }}>项目目录</button>
      {directoryToggle}
      <ProjectLinkButton key={island} projectId="archive-shengsi" island={island}/>
    </header>
    {ready && !island && !failed && <nav className="islandSections" aria-label="专题分组">
      {['精选项目','风物与包装','海岛印象','趣味与互动'].map((title,index)=><button type="button" key={title} onClick={()=>frame.current?.contentWindow.postMessage({type:'shengsi-section',index},location.origin)}>{title}</button>)}
    </nav>}
    {failed ? <button type="button" onClick={()=>{fail(false);retry(Date.now());}}>重新加载</button> :
      <iframe ref={frame} title="嵊泗商事作品集" src={source} aria-busy={!ready}/>}
    {ready && !failed && frame.current?.contentDocument?.body &&
      createPortal(<><style>{actionStyles}</style>{children}</>, frame.current.contentDocument.body)}
  </dialog>;
}
