import { featured, overviewSections, profile } from './featuredProjects';
import { readingPreview } from './readingPreview';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, ChevronDown } from 'lucide-react';
import { resumeDownloadUrl, resumeDownloadName } from './resumeAsset';
import { portfolioDownloadUrl, portfolioDownloadName } from './portfolioAsset';
import InternshipAvailability from './InternshipAvailability';
import './WorkArchive.css';
import useProjectIntent from './useProjectIntent';

const categories = [['all','全部'],['interface','智能表盘'],['motion','AI 影像'],['illustration','系列插画'],['brand','品牌设计'],['web','网页设计'],['spatial','3D 建模'],['wallpaper','壁纸作品']];
const pad = value => String(value).padStart(2,'0');


function CoverImage({ src, priority, ...props }) {
  const frame = useRef(null);
  const [near, setNear] = useState(false);
  const small = readingPreview(src);
  const pending = priority && window.__portfolioLandingImages?.get(new URL(small, document.baseURI).href);
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (!pending) return;
    let active = true;
    pending.then(url => { if (active) setPreview({ small, url: url || small }); });
    return () => { active = false; };
  }, [pending, small]);
  useEffect(() => {
    if (priority || near) return;
    if (!window.IntersectionObserver) { setNear(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNear(true);
    }, { root: frame.current.closest('.workArchive'), rootMargin: '220px 0px' });
    observer.observe(frame.current.closest('.archiveCardImage'));
    return () => observer.disconnect();
  }, [priority, near, src]);
  if ((!priority && !near) || (pending && preview?.small !== small)) return <picture className="archiveCover" ref={frame}/>;
  return <picture className="archiveCover" key={src}>
    {small !== src && <source media="(max-width: 760px)" srcSet={pending ? preview.url : small}/>}
    <img src={src} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'low'} decoding="async" alt=""
      onLoad={event => { event.currentTarget.parentElement.dataset.state = 'ready'; }}
      onError={event => { event.currentTarget.parentElement.dataset.state = 'failed'; }} {...props}/>
  </picture>;
}

function ArchiveActions() {
  return <div className="archiveEndActions">
    <a className="archiveResumeDownload" href={resumeDownloadUrl} download={resumeDownloadName}>下载简历<ArrowDown size={15} aria-hidden="true"/></a>
    <a className="archivePortfolioDownload" href={portfolioDownloadUrl} download={portfolioDownloadName}>
      下载作品集 <small>PDF · 4.1 MB</small><ArrowDown size={15} aria-hidden="true"/>
    </a>
    <a href="#contact">联系我<ArrowUpRight size={15} aria-hidden="true"/></a>
  </div>;
}

function ArchiveCover({ project, priority }) {
  if (project.id === 'archive-vcg') {
    const trio = ['圆窗茶影', '雪山云光', '鲸跃云海'].map(label => project.items.find(item => item.label === label)?.thumb);
    if (trio.every(Boolean)) return <div className="archiveWallpaperTrio">
      {trio.map(src => <CoverImage key={src} src={src} priority={priority} width="360" height="640" />)}
    </div>;
  }
  return <CoverImage priority={priority} src={project.preview || project.cover} width="640" height="400"/>;
}

export default function WorkArchive({ visible, category, counts, onCategoryChange, hidden, onOpen }) {
  const pane = useRef(null);
  const filterHeading = useRef(null);
  const changingCategory = useRef(false);
  const intent=useProjectIntent(!hidden);
  const changeCategory = next => {
    if (next === category) return;
    changingCategory.current = true;
    onCategoryChange(next);
  };
  useLayoutEffect(() => {
    const container = pane.current;
    if (changingCategory.current || category !== 'all') {
      // Anchor the controls before paint, even when the featured section reappears.
      container.scrollTop += filterHeading.current.getBoundingClientRect().top - container.getBoundingClientRect().top - 12;
    } else {
      container.scrollTop = 0;
    }
    changingCategory.current = false;
  }, [category]);
  const { highlights, remaining } = category === 'all'
    ? overviewSections(visible)
    : { highlights: [], remaining: visible };
  const renderCard = (project, priority = false) => {
    const entry = featured.get(project.id);
    const result = project.islandCount && entry?.result ? `${project.islandCount} 个文创项目 · ${entry.result}` : entry?.result || project.achievementLabel || project.contextLabel;
    return <button type="button" className="archiveCard" key={project.id} data-project={project.id} data-group={project.group} onPointerEnter={intent.enter} onPointerLeave={intent.leave} onPointerDown={intent.down} onFocus={intent.focus} onClick={()=>onOpen(project.id)} aria-label={`查看${project.title}`} aria-description={[entry?.role,result,project.watchfaceCount?`${project.watchfaceCount} 款表盘`:null].filter(Boolean).join('，')||undefined} style={{'--card-accent':project.accent}}>
      <div className="archiveCardImage"><ArchiveCover project={project} priority={priority}/>{project.watchfaceCount>0&&<span className="archiveCollectionCount">{project.watchfaceCount} 款表盘</span>}<span className="archiveCardExplore">查看项目 <ArrowUpRight size={19} aria-hidden="true"/></span></div>
      <div className="archiveCardCaption"><div><h3>{entry?.title||project.name||project.title}</h3>{entry ? <p className="archiveCardRole">{entry.role}</p> : <span>{categories.find(([id])=>id===project.group)?.[1]}</span>}{result&&<span className={`archiveProjectContext${project.achievementLabel?' is-achievement':''}`}>{result.split(' · ').map(part => <span key={part}>{part}</span>)}</span>}</div><ArrowUpRight size={19} aria-hidden="true"/></div>
    </button>;
  };
  return <section id="work-overview" hidden={hidden} ref={pane} className="workArchive" aria-label="作品总览">
    <div className="archiveHeading">
      <div><h1>石宜</h1><p className="archiveIntro">{profile.title}</p><InternshipAvailability />
        <p className="archiveBio">{profile.bio}</p>
      </div>
      <ArchiveActions />
    </div>
    {highlights.length > 0 && <section className="archiveHighlights" aria-label="精选案例">
      <h2>精选案例</h2>
      <div className="archiveGrid">{highlights.map(project=>renderCard(project,true))}</div>
    </section>}
    <div className="archiveResults">
      <div className="archiveAllHeading" ref={filterHeading}>
        <h2 className="archiveAllTitle">全部作品</h2>
        <span className="archiveResultCount" role="status">
          {highlights.length ? `共 ${visible.length} 个，含上方 ${highlights.length} 个精选` : `当前分类 ${remaining.length} 个`}
        </span>
      </div>
      <div className="archiveToolbar">
        <div className="archiveFilters" aria-label="总览作品分类">{categories.map(([id,label]) => <button key={id} type="button" aria-pressed={category===id} onClick={()=>changeCategory(id)}>{label}<span>{pad(counts[id])}</span></button>)}</div>
        <label className="archiveMobileSelect"><span>作品分类</span><select aria-label="总览作品分类" value={category} onChange={event=>changeCategory(event.target.value)}>{categories.map(([id,label])=><option key={id} value={id}>{label} · {counts[id]}</option>)}</select><ChevronDown size={15} aria-hidden="true"/></label>
      </div>
      <div className="archiveGrid">{remaining.map(project=>renderCard(project))}</div>
      <div className="archiveEnd">
        <span>SHI YI / DESIGN & EXPLORATION</span>
        <ArchiveActions />
        <span className="archiveEndNote"><ArrowDown size={12} aria-hidden="true"/> 已展示当前分类全部项目</span>
      </div>
    </div>
  </section>;
}
