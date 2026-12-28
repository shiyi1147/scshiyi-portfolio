import PreviewImage from './PreviewImage';
import { motionReviewLabel } from './featuredProjects';
import { wallpaperSelection } from './archiveContent';
import SectionNav from './SectionNav';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import './ProjectBrief.css';
import WallpaperComparison from './WallpaperComparison';

const chapters = [['项目概览','.projectBriefHeading'],['优化对照','.projectBriefComparison'],['AI 流程','.projectBriefProcess'],['成片复盘','.projectBriefReview']];

export default function ProjectBrief({ project, onBrowse, entryMotion, children }) {
  const brief = project.brief;
  const comparisonRef = useRef(null);
  const reviewRef = useRef(null);
  const [loadComparison, setLoadComparison] = useState(false);
  const [loadReview, setLoadReview] = useState(false);
  const samplesSettled = event => {
    const row = event.currentTarget.closest('.projectBriefSelectionPreview');
    if (row && [...row.querySelectorAll('img')].every(image => image.hasAttribute('src') && image.complete)) setLoadComparison(true);
  };
  useEffect(() => {
    if (!loadComparison || loadReview || !reviewRef.current) return;
    if (!window.IntersectionObserver) { setLoadReview(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setLoadReview(true);
    }, { root: reviewRef.current.closest('.exhibitionBrief'), rootMargin: '480px 0px' });
    observer.observe(reviewRef.current);
    return () => observer.disconnect();
  }, [loadComparison, loadReview]);
  const [comparisonIndex, setComparisonIndex] = useState(0);
  const comparisons = brief.comparisons || [];
  const comparison = comparisons[comparisonIndex] || comparisons[0];
  const motionIndex = project.items.findIndex(item => item.video);
  const reviewIndex = project.items.findIndex(item => item.video && item.label === motionReviewLabel);
  const motionCount = project.items.filter(item => item.video).length;
  const featured = [[0, '静态壁纸'], [reviewIndex >= 0 ? reviewIndex : motionIndex, '动态壁纸']].filter(([index]) => index >= 0);
  return <section className="exhibitionBrief" aria-label="实习项目概览" tabIndex={0}
    onScroll={loadComparison ? undefined : () => setLoadComparison(true)}
    onClickCapture={event => {
      // Start fetching before a chapter jump, including keyboard activation.
      if (event.target.closest('.sectionNav button:last-child')) setLoadReview(true);
    }}>
    {comparison && <SectionNav sections={chapters}/>}
    <div className="projectBriefOverview">
    <header className="projectBriefHeading"><p>{brief.role}<span>{brief.period}</span></p><h3>{brief.headline}</h3><p className="projectBriefIntro">{brief.intro}</p>
      <p className="projectBriefOutcome">作品选览　{wallpaperSelection}</p>
    </header>
    <div className="projectBriefLead">
      <div className="projectBriefSelection">
        <div className="projectBriefSelectionPreview">{featured.map(([index, kind]) => {
          const item = project.items[index];
          return <button key={item.src} type="button" className="projectBriefSample" onClick={()=>onBrowse(index)} aria-label={`查看${item.label}，${kind}`}>
            <PreviewImage src={item.thumb || item.src} alt="" fetchPriority="high" onLoad={samplesSettled} onError={samplesSettled}/>
            <span><small>{kind}</small><strong>{item.label}</strong></span>
            {item.video ? <Play size={14} aria-hidden="true"/> : <ArrowUpRight size={14} aria-hidden="true"/>}
          </button>;
        })}</div>
        <div className="projectBriefActions"><button type="button" onClick={()=>onBrowse(0)}>浏览静态壁纸 <ArrowUpRight size={16} aria-hidden="true"/></button>{motionIndex>=0&&<button className="projectBriefMotion" type="button" onClick={()=>onBrowse(motionIndex)}><Play size={14} aria-hidden="true"/>观看动态壁纸<span>{motionCount} 条</span></button>}{comparison&&<button type="button" onClick={()=>comparisonRef.current?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}>查看优化示意 <ArrowUpRight size={16} aria-hidden="true"/></button>}{entryMotion}</div>
      </div>
    </div>
    </div>
    {comparison&&<section className="projectBriefComparison" ref={comparisonRef} aria-labelledby="project-comparison-title">
      <header><div><p>VISUAL REFINEMENT / {String(comparisons.length).padStart(2,'0')} STUDIES</p><h3 id="project-comparison-title">从生成到成品</h3><p>模拟示意</p></div></header>
      <div className="projectBriefComparisonPicker" role="group" aria-label="选择优化示意">{comparisons.map((item,index)=><button key={item.id} type="button" aria-pressed={comparisonIndex===index} aria-controls="project-comparison-panel" aria-label={`查看${item.label}优化示意`} onClick={()=>{setLoadComparison(true);setComparisonIndex(index);}}><PreviewImage src={loadComparison ? item.thumb : undefined} alt="" loading="lazy" fetchPriority="low" width="36" height="64"/><span><b>{item.label}</b><small>{item.focus}</small></span></button>)}</div>
      <p className="projectBriefComparisonCase" aria-live="polite">{String(comparisonIndex+1).padStart(2,'0')} / {String(comparisons.length).padStart(2,'0')}<span>{comparison.label} · {comparison.focus}</span></p>
      <div className="projectBriefComparisonBody" id="project-comparison-panel" role="region" aria-label={`${comparison.label}优化示意`}>
        <WallpaperComparison key={comparison.id} comparison={comparison} enabled={loadComparison}/>
        <aside className="projectBriefComparisonNotes"><h4>示意优化方向</h4><ol>{comparison.notes.map(([title,description],index)=><li key={title}><h5><span>{String(index+1).padStart(2,'0')}</span>{title}</h5><p>{description}</p></li>)}</ol></aside>
      </div>
    </section>}
    <section className="projectBriefProcess" aria-label="AI 制作流程">
      <h3>从生成测试到成片</h3>
      <ol className="projectBriefWorkflow">{brief.workflow.map(([title,description],index)=><li key={title}><span>{String(index+1).padStart(2,'0')}</span><div><h4>{title}</h4><p>{description}</p></div></li>)}</ol>
    </section>
        {brief.motionReview && <div className="projectBriefReview" ref={reviewRef}>
          <h4>{brief.motionReview.title}</h4>
          <p>{brief.motionReview.text}</p>
          <div className="projectBriefReviewFrames" role="group" aria-label="雪山云光成片截帧">
            {brief.motionReview.frames.map(({src,time,caption}) => <figure key={src}>
              <img src={loadReview ? src : undefined} alt="" width="360" height="640" decoding="async"/>
              <figcaption><span>{time}</span><span>{caption}</span></figcaption>
            </figure>)}
          </div>
          {reviewIndex >= 0 && <div className="projectBriefActions"><button type="button" onClick={() => onBrowse(reviewIndex)}><Play size={14} aria-hidden="true"/>观看《雪山云光》成片</button></div>}
        </div>}


    {children}
  </section>;
}
