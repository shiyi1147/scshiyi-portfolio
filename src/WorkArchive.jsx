import React, { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight, ChevronDown } from 'lucide-react';
import { resumeDownloadUrl, resumeDownloadName } from './resumeAsset';
import InternshipAvailability from './InternshipAvailability';
import './WorkArchive.css';
import useProjectIntent from './useProjectIntent';

const categories = [['all','全部'],['interface','智能表盘'],['motion','AI 影像'],['illustration','系列插画'],['brand','品牌设计'],['web','网页设计'],['spatial','3D 建模'],['wallpaper','壁纸作品']];
const pad = value => String(value).padStart(2,'0');
const featured = new Map([
  ['archive-vcg', { title:'视觉中国 · vivo 壁纸', role:'搭建视频生成流程，独立制作并优化静态与动态壁纸。' }],
  ['archive-shengsi', { title:'嵊泗商事', role:'独立设计「东海打工豚」角色、盲盒包装、展架与售卖机外观。' }],
  ['archive-watchfaces', { title:'腕间万象', role:'设计表盘信息层级，完成方形、圆形和跑道形适配。' }],
  ['archive-nutrition', { title:'营养快线', role:'带领 4 人团队，负责问卷、主题推导与主视觉（KV）。' }],
]);

function ArchiveCover({ project, priority }) {
  const loading = priority ? 'eager' : 'lazy';
  if (project.id === 'archive-vcg') {
    const trio = ['圆窗茶影', '雪山云光', '鲸跃云海'].map(label => project.items.find(item => item.label === label)?.thumb);
    if (trio.every(Boolean)) return <div className="archiveWallpaperTrio">
      {trio.map(src => <img key={src} src={src} loading={loading} decoding="async" width="360" height="640" alt="" />)}
    </div>;
  }
  return <img loading={loading} decoding="async" src={project.preview || project.cover} alt="" width="640" height="400"/>;
}

export default function WorkArchive({ projects, visible, category, counts, onCategoryChange, hidden, onOpen }) {
  const pane = useRef(null);
  const intent=useProjectIntent(!hidden);
  useEffect(() => { if (pane.current) pane.current.scrollTop = 0; }, [category]);
  const highlights = category === 'all'
    ? [...featured.keys()].map(id => projects.find(project => project.id === id)).filter(Boolean)
    : [];
  const remaining = category === 'all' ? visible.filter(project => !featured.has(project.id)) : visible;
  const sequence = [...highlights, ...remaining].map(project => project.id);
  const renderCard = (project, priority = false) => {
    const entry = featured.get(project.id);
    return <button type="button" className="archiveCard" key={project.id} data-project={project.id} data-group={project.group} onPointerEnter={intent.enter} onPointerLeave={intent.leave} onPointerDown={intent.down} onFocus={intent.focus} onClick={()=>onOpen(project.id, sequence)} aria-label={`查看${project.title}`} aria-description={[entry?.role,project.contextLabel,project.achievementLabel,project.watchfaceCount?`${project.watchfaceCount} 款表盘`:null].filter(Boolean).join('，')||undefined} style={{'--card-accent':project.accent}}>
      <div className="archiveCardImage"><ArchiveCover project={project} priority={priority}/>{project.watchfaceCount>0&&<span className="archiveCollectionCount">{project.watchfaceCount} 款表盘</span>}<span className="archiveCardExplore">查看项目 <ArrowUpRight size={19} aria-hidden="true"/></span></div>
      <div className="archiveCardCaption"><div><h3>{entry?.title||project.name||project.title}</h3>{entry ? <p className="archiveCardRole">{entry.role}</p> : <span>{categories.find(([id])=>id===project.group)?.[1]}</span>}{(project.achievementLabel||project.contextLabel)&&<span className={`archiveProjectContext${project.achievementLabel?' is-achievement':''}`}>{project.achievementLabel||project.contextLabel}</span>}</div><ArrowUpRight size={19} aria-hidden="true"/></div>
    </button>;
  };
  return <section id="work-overview" hidden={hidden} ref={pane} className="workArchive" aria-label="作品总览">
    <div className="archiveHeading">
      <div><h1>石宜</h1><p className="archiveIntro">AI 视觉设计师</p><InternshipAvailability /></div>
      <a className="archiveHeadingResume archiveResumeDownload" href={resumeDownloadUrl} download={resumeDownloadName}>下载简历 PDF <ArrowDown size={15} aria-hidden="true"/></a>
    </div>
    {highlights.length > 0 && <section className="archiveHighlights" aria-label="精选案例">
      <h2>精选案例</h2>
      <div className="archiveGrid">{highlights.map(project=>renderCard(project,true))}</div>
    </section>}
    <h2 className="archiveAllTitle">全部作品</h2>
    <div className="archiveToolbar">
      <div className="archiveFilters" aria-label="总览作品分类">{categories.map(([id,label]) => <button key={id} type="button" aria-pressed={category===id} onClick={()=>onCategoryChange(id)}>{label}<span>{pad(counts[id])}</span></button>)}</div>
      <label className="archiveMobileSelect"><span>作品分类</span><select aria-label="总览作品分类" value={category} onChange={event=>onCategoryChange(event.target.value)}>{categories.map(([id,label])=><option key={id} value={id}>{label} · {counts[id]}</option>)}</select><ChevronDown size={15} aria-hidden="true"/></label>
      <div className="archiveResultCount" role="status">{pad(visible.length)} <span>个项目与系列</span></div>
    </div>
    <div className="archiveGrid">{remaining.map(project=>renderCard(project))}</div>
    <div className="archiveEnd">
      <span>SHI YI / DESIGN & EXPLORATION</span>
      <div className="archiveEndActions">
        <a className="archiveResumeDownload" href={resumeDownloadUrl} download={resumeDownloadName}>下载简历 PDF <ArrowDown size={15} aria-hidden="true"/></a>
        <a href="#contact">聊聊新的可能 <ArrowUpRight size={15} aria-hidden="true"/></a>
      </div>
      <span className="archiveEndNote"><ArrowDown size={12} aria-hidden="true"/> 已展示当前分类全部项目</span>
    </div>
  </section>;
}
