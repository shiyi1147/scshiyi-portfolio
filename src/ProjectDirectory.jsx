import { readingPreview } from './readingPreview';
import { featured } from './featuredProjects';
import React, { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, X } from 'lucide-react';
import './ProjectDirectory.css';

export default function ProjectDirectory({ projects, current, onSelect, onDismiss }) {
  const dialog = useRef(null);
  const swipe = useRef(null);
  const dismiss = () => {
    const node = dialog.current;
    if (!node || node.dataset.closing) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return onDismiss();
    node.dataset.closing = 'true';
    const animation = node.firstElementChild.animate(
      [{transform:'translateX(0)'},{transform:'translateX(100%)'}],
      {duration:180,easing:'ease-in',fill:'forwards'}
    );
    animation.onfinish = () => { if (node.open) onDismiss(); };
  };
  const active = current.group === 'interface' ? 'archive-watchfaces' : current.id;
  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    const row = node.querySelector('[aria-current]');
    if (row) {
      const list = row.parentElement;
      list.scrollTop = row.getBoundingClientRect().top - list.getBoundingClientRect().top - (list.clientHeight-row.clientHeight)/2;
    }
    return () => node.close();
  }, []);
  return createPortal(
    <dialog ref={dialog} className="projectDirectoryDialog" aria-labelledby="directory-title"
      onCancel={event=>{event.preventDefault();dismiss();}}
      onKeyDown={event=>event.stopPropagation()}
      onClick={event=>{if(event.target===event.currentTarget)dismiss();}}>
      <div className="projectDirectoryPanel"
        onPointerDown={e=>{swipe.current=e.pointerType==='touch' && e.isPrimary ? {x:e.clientX,y:e.clientY,id:e.pointerId} : null;}}
        onPointerCancel={()=>{swipe.current=null;}}
        onPointerUp={e=>{
          const start=swipe.current;
          swipe.current=null;
          if (!start || start.id!==e.pointerId) return;
          const dx=e.clientX-start.x;
          if (dx>65 && dx>Math.abs(e.clientY-start.y)*1.6) dismiss();
        }}
        onClickCapture={e=>{if(dialog.current?.dataset.closing)e.stopPropagation();}}>
        <header>
          <h2 id="directory-title">切换项目 <small>{projects.length}</small></h2>
          <button type="button" aria-label="关闭项目目录" onClick={dismiss}><X size={21}/></button>
        </header>
        <nav aria-label="全部项目">
          {projects.map(project=>{
            const selected = project.id === active;
            return <button type="button" key={project.id} data-project={project.id}
              aria-current={selected?'page':undefined} onClick={()=>selected ? dismiss() : onSelect(project.id)}>
              <small>{project.number}</small>
              <img src={readingPreview(project.preview || project.cover)} alt="" loading="lazy" decoding="async" fetchPriority="low"/>
              <span>{project.name || project.title}{featured.has(project.id) && <small className="directoryFeatured">精选</small>}</span>
              {selected ? <em>当前</em> : <ArrowUpRight size={15}/>}
            </button>;
          })}
        </nav>
      </div>
    </dialog>, document.body);
}
