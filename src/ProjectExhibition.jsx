import PreviewImage from './PreviewImage';
import CaseActions from './CaseActions';
import { featured } from './featuredProjects';
import ProjectDirectory from './ProjectDirectory';
import RefractiveBackdrop from './DeferredBackdrop';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { ArrowDown, ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Eye, EyeOff, List, Play, X } from 'lucide-react';
import { useReducedMotion } from './ImmersiveWork';
import './ProjectExhibition.css';
import ImageLightbox from './ImageLightbox';
import WatchfaceExhibition from './WatchfaceExhibition';
import ShengsiReader, { islandRoute } from './ShengsiReader';
import ExhibitionTransition from './ExhibitionTransition';
import ProjectBrief from './ProjectBrief';
import ProjectStrategy from './ProjectStrategy';
import PlanReader from './PlanReader';
import { getPlanReader } from './planReaderContent';
import { withSelectedVisuals } from './selectedVisuals';
import SelectedVisualArt from './SelectedVisualArt';
import ProjectLinkButton from './ProjectLinkButton';
import retryMediaUrl from './retryMediaUrl';
import ScreenEntrySurface from './ScreenEntrySurface';
import projectCoverPreview from './projectCoverPreview';
import { readingPreview } from './readingPreview';
import { archiveProjects } from './archiveContent';
import { portfolioProjects } from './portfolioContent';
import { withBoboPoster } from './boboPoster';
import { withWatchfaceCollection } from './watchfaceCollection';

const completeProjects = new Map([
  ...archiveProjects,
  ...withWatchfaceCollection(withBoboPoster(archiveProjects), import.meta.env.BASE_URL),
  ...withBoboPoster(portfolioProjects),
].map(project => [project.id, project]));

const exhibitionAccents = {
  'archive-shanhai':'#f4ce94', 'archive-vcg':'#a6dffe', 'archive-shengsi':'#81e6dc',
  'archive-watchfaces':'#bff3df', 'archive-nutrition':'#ffb378', 'archive-film':'#d4b8ff'
};

const pad = n => String(n).padStart(2, '0');

function ExhibitionVideo({ item, paused, onError, attempt }) {
  const videoRef = useRef(null);
  useEffect(() => {
    const video = videoRef.current;
    return () => { video.pause(); video.removeAttribute('src'); video.load(); };
  }, [item.video]);
  useEffect(() => { if (paused) videoRef.current?.pause(); }, [paused]);
  return <video ref={videoRef} src={retryMediaUrl(item.video, attempt)} poster={item.src} controls playsInline loop={Boolean(item.wallpaperMotion)} muted={Boolean(item.wallpaperMotion)} preload="metadata" tabIndex={0} aria-label={`${item.label}播放器`} onError={onError} />;
}

function ExhibitionImage({ item, src, title, attempt, onError }) {
  const [loaded, setLoaded] = useState(false);
  const preview = item.thumb && item.thumb !== src;
  const reveal = async event => {
    const image = event.currentTarget;
    try { await image.decode(); } catch { if (!image.naturalWidth) return; }
    if (image.isConnected) setLoaded(true);
  };
  return <>
    <img className={loaded ? "artworkReady" : "artworkWaiting"} src={retryMediaUrl(src, attempt)} alt={`${title} · ${item.label}`} fetchPriority="high" decoding="async" draggable="false" onLoad={reveal} onError={onError} />
    {preview && <img onError={e=>{e.currentTarget.hidden=true;}} className="exhibitionImagePreview" src={item.thumb} decoding="async" alt="" aria-hidden="true" draggable="false" />}
  </>;
}

function StandardProjectExhibition({ directoryToggle, directoryOpen, project, coverPreview, nextProject, onClose, onNextProject, entryRect, seamlessEntry, flight }) {
  const [clean, setClean] = useState(false);
  const cleanButton = useRef(null);
  const restoreButton = useRef(null);
  const restore = () => {
    setClean(false);
    requestAnimationFrame(()=>cleanButton.current?.focus({preventScroll:true}));
  };
  useLayoutEffect(()=>{ if (clean) restoreButton.current?.focus({preventScroll:true}); },[clean]);
  const [view, setView] = useState('intro');
  const caseActions = featured.has(project.id) && <CaseActions/>;
  const isShengsi = project.id === 'archive-shengsi';
  const [islandOpen,setIslandOpen] = useState(() => isShengsi && !!islandRoute());
  const [frame, setFrame] = useState(0);
  const [previous, setPrevious] = useState(null);
  const [direction, setDirection] = useState(1);
  const [infoOpen, setInfoOpen] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomArtwork, setZoomArtwork] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [mediaAttempt, setMediaAttempt] = useState(0);
  const [galleryReady, setGalleryReady] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);
  const [entryMotionPaused,setEntryMotionPaused]=useState(()=>flight?.entry.motionAllowed===false);
  const readerScroll = useRef(0);
  const rootRef = useRef(null);
  const imageRef = useRef(null);
  const previousRef = useRef(null);
  const warmedImages = useRef(new Set());
  const infoRef = useRef(null);
  const infoButtonRef = useRef(null);
  const thumbRefs = useRef([]);
  const chapterRailRef = useRef(null);
  const gesture = useRef(null);
  const navigation = useRef(null);
  const closing = useRef(false);
  const reduced = useReducedMotion();
  const item = project.items[frame];
  const artworkSrc = (reduced && item.still) || item.src;
  const zoomItem = item.artworks?.[zoomArtwork];
  const openZoom = (index = 0) => { setZoomArtwork(index); setZoomOpen(true); };
  const plan = getPlanReader(project);
  const openReader = () => setReaderOpen(true);
  const isIntro = view === 'intro';
  const showThumbnails = galleryReady || imageError;
  const entryMotion=flight?.entry.videos?.length&&!reduced ? <button type="button" aria-pressed={entryMotionPaused} onClick={()=>setEntryMotionPaused(value=>!value)}>{entryMotionPaused?'播放动态背景':'暂停动态背景'}</button> : null;
  const notes = !isIntro && item.sourceProjectId ? { ...project, title:item.sourceTitle, summary:item.sourceSummary, details:item.sourceDetails, eyebrow:item.sourceEyebrow } : project;
  const chapters = project.items.reduce((list, image, index) => {
    if (image.chapter && !list.some(chapter => chapter.label === image.chapter)) list.push({ label: image.chapter, index });
    return list;
  }, []);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    if (reduced || seamlessEntry) { onClose(); return; }
    gsap.to(rootRef.current, { opacity: 0, duration: .38, ease: 'power2.in', onComplete: onClose });
  }, [onClose, reduced, seamlessEntry]);

  const select = (index) => {
    if (isShengsi && index >= 0) { setIslandOpen(true); return; }
    if (index < 0) { if (clean) return; setView('intro'); return; }
    const next = Math.min(project.items.length - 1, index);
    if (!isIntro && next === frame) return;
    setDirection(next >= frame ? 1 : -1);
    setPrevious(isIntro ? null : frame);
    setFrame(next); setView('gallery'); setImageError(false); setMediaAttempt(0);
  };
  const step = delta => {
    if (isIntro) { if (delta > 0) select(0); }
    else select(frame + delta);
  };
  const zoomNavigation = project.zoomPaging
    ? { index:frame, total:project.items.length, onChange:select, kind:'spread' }
    : item.artworks?.length > 1
      ? { index:zoomArtwork, total:item.artworks.length, onChange:setZoomArtwork, kind:'artwork' }
      : undefined;
  navigation.current = { step, clean, restore, infoOpen, zoomOpen, readerOpen: readerOpen || islandOpen, close };

  useLayoutEffect(() => {
    if (reduced || seamlessEntry) return;
    const ctx = gsap.context(() => {
      const origin=entryRect ? `inset(${Math.max(0,entryRect.top)}px ${Math.max(0,innerWidth-entryRect.left-entryRect.width)}px ${Math.max(0,innerHeight-entryRect.top-entryRect.height)}px ${Math.max(0,entryRect.left)}px)` : 'inset(5% 4% 5% 4%)';
      gsap.fromTo(rootRef.current, { opacity: entryRect ? 1 : 0, clipPath: origin }, { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: .85, ease: 'power3.inOut', clearProps: 'clipPath' });
    }, rootRef);
    return () => ctx.revert();
  }, [reduced, entryRect, seamlessEntry]);

  // The title introduces the project, then leaves the artwork unobstructed.
  // The controls remain available throughout; reduced motion skips the title.
  useLayoutEffect(() => {
    if (!isIntro || reduced || project.poster || project.brief || project.strategy || (flight && !flight.revealed)) return;
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline();
      timeline.fromTo('.exhibitionTitle span', { yPercent: 95, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .85, stagger: .1, delay: .15, ease: 'power3.out' });
      timeline.to('.exhibitionTitle', { opacity: 0, duration: .75, ease: 'power2.inOut' }, 2.25);
    }, rootRef);
    return () => ctx.revert();
  }, [isIntro, reduced, project.poster, project.brief, project.strategy, flight?.revealed]);

  useLayoutEffect(() => {
    if (isIntro || reduced || !imageRef.current) return;
    const ctx = gsap.context(() => {
      if (previousRef.current) gsap.to(previousRef.current, { xPercent: direction * -7, scale: .96, opacity: 0, duration: .65, ease: 'power2.inOut' });
      gsap.fromTo(imageRef.current, { xPercent: direction * 9, scale: 1.04, opacity: 0, clipPath: direction > 0 ? 'inset(0 0 0 12%)' : 'inset(0 12% 0 0)' }, { xPercent: 0, scale: 1, opacity: 1, clipPath: 'inset(0 0 0 0)', duration: .8, ease: 'power3.out', clearProps: 'transform,opacity,clipPath' });
    }, rootRef);
    return () => ctx.revert();
  }, [frame, isIntro, reduced, direction]);

  // Keep the active thumbnail visible without scrolling the locked document.
  useEffect(() => {
    const node = thumbRefs.current[frame];
    if (!node || isIntro) return;
    const rail = node.parentElement;
    rail.scrollTo({ left: node.offsetLeft - rail.clientWidth / 2 + node.clientWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
  }, [frame, isIntro, reduced, showThumbnails]);

  useEffect(() => {
    if (isIntro) return;
    const rail = chapterRailRef.current;
    const chapter = rail?.querySelector('[aria-current="step"]');
    if (chapter) rail.scrollTo({ left:chapter.offsetLeft - (rail.clientWidth - chapter.offsetWidth) / 2, behavior:reduced ? 'auto' : 'smooth' });
  }, [frame, isIntro, reduced]);

  // Give the current artwork the connection before thumbnails, effects or neighbors.
  useEffect(() => {
    if(isIntro){setGalleryReady(false);return;}
    const current=rootRef.current?.querySelector('.exhibitionCurrent');
    const images=[...(current?.querySelectorAll('img:not(.exhibitionImagePreview)')||[])],video=current?.querySelector('video');
    if(!images.length&&!video)return;
    let cancelled=false,idle,timer,release=()=>{};
    const loaded=video ? new Promise(resolve=>{
      if(video.readyState>=2){resolve(true);return;}
      const ready=()=>resolve(true),failed=()=>resolve(false);
      const metadata=()=>{if(!cancelled)setGalleryReady(true);};
      if(video.readyState>=1)metadata();
      else video.addEventListener('loadedmetadata',metadata,{once:true});
      video.addEventListener('loadeddata',ready,{once:true});video.addEventListener('error',failed,{once:true});
      release=()=>{video.removeEventListener('loadedmetadata',metadata);video.removeEventListener('loadeddata',ready);video.removeEventListener('error',failed);resolve(false);};
    }) : Promise.all(images.map(image=>image.decode().then(()=>true,()=>false))).then(results=>results.every(Boolean));
    const warm=()=>{
      if(cancelled||document.hidden)return;
      [frame-1,frame+1].filter(index=>index>=0&&index<project.items.length).forEach(index=>{
        const next=project.items[index];
        // Curated artwork owns separate extracted images, not the original plan page.
        if(next.artworks)return;
        const src=new URL((reduced && next.still) || next.src,document.baseURI).href;if(warmedImages.current.has(src))return;
        warmedImages.current.add(src);const image=new Image();image.fetchPriority='low';image.decoding='async';
        image.onerror=()=>warmedImages.current.delete(src);image.src=src;
      });
    };
    loaded.then(async ready=>{
      if(cancelled||!ready)return;
      setGalleryReady(true);
      if(navigator.connection?.saveData)return;
      await document.fonts.ready;
      if(cancelled)return;
      warmedImages.current.add(new URL(artworkSrc,document.baseURI).href);
      if(window.requestIdleCallback)idle=requestIdleCallback(warm,{timeout:2000});else timer=setTimeout(warm,350);
    });
    return()=>{cancelled=true;release();if(idle)cancelIdleCallback(idle);clearTimeout(timer);};
  }, [isIntro,frame,project.items,mediaAttempt,artworkSrc,reduced]);

  useEffect(() => {
    const root = rootRef.current;
    const previousFocus = document.activeElement;
    const pageRoot = document.getElementById('root');
    const wasInert = pageRoot.inert;
    const previousOverflow = document.body.style.overflow;
    pageRoot.inert = true;
    document.body.style.overflow = 'hidden';
    root.querySelector('button')?.focus({ preventScroll: true });
    const handleKey = event => {
      const current = navigation.current;
      if (current.zoomOpen || current.readerOpen || document.fullscreenElement) return;
      if (event.target.closest?.('input') && !['Escape', 'Tab'].includes(event.key)) return;
      if (event.target.closest?.('video') && !['Escape', 'Tab'].includes(event.key)) return;
      if (event.target.closest?.('.exhibitionBrief') && !['Escape', 'Tab'].includes(event.key)) return;
      if (event.key === 'Escape' && current.clean) {event.preventDefault(); current.restore(); return;}
      if (event.key === 'Escape') { event.preventDefault(); current.infoOpen ? setInfoOpen(false) : current.close(); }
      if (!current.infoOpen && ['ArrowRight', 'ArrowDown', 'PageDown', 'ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) {
        event.preventDefault(); current.step(['ArrowRight', 'ArrowDown', 'PageDown'].includes(event.key) ? 1 : -1);
      }
      if (event.key === 'Tab') {
        const scope = current.infoOpen ? infoRef.current : root;
        const nodes = Array.from(scope.querySelectorAll('button:not(:disabled), a[href], input, [tabindex="0"]')).filter(node => node.getClientRects().length > 0);
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    let lastWheel = 0, amount = 0;
    const handleWheel = event => {
      if (event.ctrlKey || navigation.current.readerOpen || navigation.current.zoomOpen || navigation.current.infoOpen || event.target.closest('.exhibitionThumbnails, video, .exhibitionBrief')) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastWheel < 800) return;
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      amount += delta * (event.deltaMode === 1 ? 16 : 1);
      if (Math.abs(amount) < 45) return;
      navigation.current.step(amount > 0 ? 1 : -1); amount = 0; lastWheel = now;
    };
    root.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKey);
    return () => {
      root.removeEventListener('wheel', handleWheel); window.removeEventListener('keydown', handleKey);
      pageRoot.inert = wasInert; document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (infoOpen) infoRef.current?.querySelector('button')?.focus();
    else if (infoButtonRef.current && document.activeElement === document.body) infoButtonRef.current.focus();
  }, [infoOpen]);

  const pointerMove = event => {
    if (zoomOpen || readerOpen || event.pointerType !== 'mouse' || reduced) return;
    const r = rootRef.current.getBoundingClientRect();
    rootRef.current.style.setProperty('--ex', ((event.clientX - r.left) / r.width - .5).toFixed(3));
    rootRef.current.style.setProperty('--ey', ((event.clientY - r.top) / r.height - .5).toFixed(3));
  };
  const pointerDown = event => {
    if (event.button !== 0 || event.target.closest('button,a,video,.exhibitionReadingNote,.exhibitionBrief')) return;
    gesture.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const pointerUp = event => {
    const start = gesture.current; gesture.current = null;
    if (!start) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(delta) > 45) step(delta < 0 ? 1 : -1);
    else if (clean && Math.abs(delta) < 9) restore();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return createPortal(<section ref={rootRef} data-project={project.id} data-clean={clean || undefined} className={`exhibition ${project.id?.startsWith('archive-') ? 'is-archive' : ''} ${isIntro ? 'is-intro' : 'is-gallery'} ${project.poster ? 'has-poster' : ''} ${project.brief || project.strategy ? 'has-brief' : ''} ${infoOpen ? 'has-info' : ''} ${chapters.length ? 'has-narrative' : ''} ${!isIntro && item.video ? 'has-video' : ''} ${project.visualSurface ? 'has-selected-art' : ''} ${nextProject ? 'has-next-preview' : ''} ${flight ? 'has-screen-entry' : ''} ${flight && !flight.revealed ? 'is-entering' : ''}`} role="dialog" aria-modal="true" aria-label={project.title} style={{ '--highlight': exhibitionAccents[project.id] || '#bff3df', '--ex-accent': project.accent || '#c5f9e9' }} onPointerMove={pointerMove}>
    <div className="exhibitionBackdrop" aria-hidden="true">{isIntro && flight ? <ScreenEntrySurface entry={flight.entry} active={!directoryOpen&&!entryMotionPaused&&!reduced&&!infoOpen&&!zoomOpen&&!readerOpen} dim={(project.brief||project.strategy) ? .75 : .28} onBlocked={()=>setEntryMotionPaused(true)}/> : <RefractiveBackdrop src={isIntro ? (project.poster?.backgroundLandscape || coverPreview) : (item.thumb || item.src)} mobileSrc={isIntro ? (project.poster?.backgroundPortrait || project.coverPortrait) : undefined} ready={isIntro || galleryReady} reduced={reduced} />}</div>
    <div className="exhibitionVignette" aria-hidden="true" />
    <div className="exhibitionGrain" aria-hidden="true" />
    <header className="exhibitionHeader">
      <div className="exhibitionProjectMark"><span>SHI YI / {project.number || '06'}</span><h2>{project.title}</h2></div>
      <button type="button" className="exhibitionClose" onClick={close} aria-label="关闭展厅"><X size={20}/><span>返回作品</span></button>
      <div className="exhibitionHeaderActions"><ProjectLinkButton projectId={project.id}/>{directoryToggle}<button ref={infoButtonRef} type="button" className="exhibitionInfoButton" onClick={() => setInfoOpen(true)} aria-expanded={infoOpen} aria-controls="exhibition-info">项目说明 <span>+</span></button></div>
    </header>
    <div className="exhibitionGestureArea" onPointerDown={pointerDown} onPointerUp={pointerUp} onPointerCancel={() => { gesture.current = null; }}>
      {isIntro ? <div className="exhibitionIntroBody">
        {project.brief ? <ProjectBrief project={project} onBrowse={index=>select(index??0)} entryMotion={entryMotion}>{caseActions}</ProjectBrief> : project.strategy ? <ProjectStrategy project={project} coverPreview={coverPreview} onBrowse={()=>select(0)} onReadPlan={plan ? openReader : undefined}>{caseActions}</ProjectStrategy> : <>
        {project.poster ? <picture className="exhibitionPoster"><source media="(max-aspect-ratio: 4/5)" srcSet={project.poster.portrait}/><img src={project.poster.landscape} alt={project.poster.alt} draggable="false" fetchPriority="high"/></picture> : <div className="exhibitionTitle" aria-hidden="true">{project.displayTitle.map((line,index)=><div key={index}><span>{line}</span></div>)}</div>}
        <div className="exhibitionIntroCopy"><span>{project.eyebrow}</span><p>{project.summary}</p><div className="exhibitionIntroActions"><button type="button" onClick={() => select(0)}>浏览作品 <ArrowDown size={14}/></button>{plan ? <button type="button" onClick={openReader} aria-haspopup="dialog">完整策划案 <ArrowDown size={14}/></button> : project.document && <a href={project.document} target="_blank" rel="noreferrer">{project.documentLabel || '完整策划案'} <ArrowUpRight size={14}/></a>}{entryMotion}</div></div>
        <span className="exhibitionScrollHint">SCROLL TO DISCOVER <i /></span>
        </>}
      </div> : <div className="exhibitionGalleryBody">
        {chapters.length > 0 && <nav ref={chapterRailRef} className="exhibitionChapters" aria-label="案例阅读章节">{chapters.map((chapter,index)=><button key={chapter.label} type="button" aria-current={item.chapter === chapter.label ? 'step' : undefined} onClick={() => select(chapter.index)}><span>{pad(index+1)}</span>{chapter.label}</button>)}</nav>}
        <div className="exhibitionFrameMeta" key={frame} aria-live="polite"><span>{notes.eyebrow}</span><h3>{item.label}</h3>{item.caption && <p className="exhibitionReadingNote">{item.caption}</p>}</div>
        <div className="exhibitionImageStage">
          {!reduced && previous !== null && previous !== frame && <div className="exhibitionFrame exhibitionPrevious" ref={previousRef} aria-hidden="true" inert>{project.items[previous].artworks ? <SelectedVisualArt item={project.items[previous]} surface={project.visualSurface}/> : <img src={project.items[previous].src} alt="" />}</div>}
          <div className="exhibitionFrame exhibitionCurrent" key={frame} ref={imageRef}>
            <React.Fragment key={`${mediaAttempt}:${artworkSrc}`}>{item.artworks ? <SelectedVisualArt item={item} surface={project.visualSurface} onOpen={openZoom} onStep={step} attempt={mediaAttempt} onError={() => setImageError(true)}/> : item.video ? <ExhibitionVideo item={item} paused={infoOpen || directoryOpen} attempt={mediaAttempt} onError={() => setImageError(true)} /> : <ExhibitionImage item={item} src={artworkSrc} title={project.title} attempt={mediaAttempt} onError={() => setImageError(true)} />}</React.Fragment>
            {imageError && <div className="exhibitionImageError" role="status"><span>{item.video ? '视频暂时无法载入' : '图片暂时无法载入'}</span><button type="button" onClick={() => { setImageError(false); setMediaAttempt(Date.now()); }}>重新加载</button><a href={item.video || item.src} target="_blank" rel="noreferrer">{item.video ? '打开视频' : '打开大图'} <ArrowUpRight size={14}/></a></div>}
          </div>
        </div>
        <div className="exhibitionFrameCaption"><span>{project.browseLabel || 'FRAME'} {pad(frame + 1)} / {pad(project.items.length)}<i>{item.video ? '播放 / 全屏观看' : '拖动 / 滚动切换'}</i></span><div className="exhibitionFrameActions"><button ref={cleanButton} className="cleanToggle" type="button" aria-label="纯净观看" title="纯净观看" onClick={()=>setClean(true)}><EyeOff size={15} aria-hidden="true"/><span>纯净观看</span></button>{project.browseLabel && plan && <button type="button" onClick={openReader} aria-haspopup="dialog">完整策划案 <ArrowDown size={13}/></button>}{item.video ? <a href={item.video} target="_blank" rel="noreferrer">打开视频 <ArrowUpRight size={13}/></a> : <button type="button" onClick={() => openZoom()} aria-haspopup="dialog">放大查看 <ArrowUpRight size={13}/></button>}</div></div>
      </div>}
    </div>
    {clean && <button ref={restoreButton} className="restoreGallery" type="button" onClick={restore} aria-label="恢复界面" title="恢复界面 (Esc)"><Eye size={18} aria-hidden="true"/></button>}
    <aside className="exhibitionProgress" aria-label="展厅画面导航"><button type="button" className={isIntro ? 'is-active' : ''} onClick={() => setView('intro')} aria-label="返回项目封面" aria-current={isIntro ? 'step' : undefined}><i/><span>INTRO</span></button>{project.items.map((image,index)=><button key={image.src} type="button" className={!isIntro && frame === index ? 'is-active' : ''} onClick={() => select(index)} aria-label={`转到${image.label}`} aria-current={!isIntro && frame === index ? 'step' : undefined}><i/><span>{pad(index+1)}</span></button>)}</aside>
    {!isIntro && <nav className="exhibitionThumbnails" aria-label="选择作品图片">{project.items.map((image,index)=><button ref={node=>{thumbRefs.current[index]=node;}} type="button" key={image.src} className={frame===index?'is-active':''} aria-pressed={frame===index} aria-label={`查看${image.label}${image.video?'，播放视频':''}`} onClick={() => select(index)}>{showThumbnails && <img src={image.thumb || image.src} alt="" loading="lazy" fetchPriority="low" draggable="false"/>}{image.video&&<Play className="exhibitionThumbnailPlay" size={12} aria-hidden="true"/>}<span>{pad(index+1)}</span></button>)}</nav>}
    <footer className="exhibitionFooter">
      <button type="button" className="exhibitionBack" onClick={isIntro ? close : () => setView('intro')}><ArrowLeft size={13}/>{isIntro ? '全部作品' : '项目封面'}</button>
      <div className="exhibitionControls"><button type="button" onClick={() => step(-1)} disabled={isIntro} aria-label="上一张作品"><ChevronLeft size={18}/></button><span aria-live="polite">{isIntro ? 'OVERVIEW' : `${pad(frame+1)} / ${pad(project.items.length)}`}</span><button type="button" onClick={() => step(1)} disabled={!isIntro && frame === project.items.length - 1} aria-label="下一张作品"><ChevronRight size={18}/></button></div>
      {nextProject && <button type="button" className="exhibitionNextProject" onClick={onNextProject} aria-label={`下个项目：${nextProject.name || nextProject.title}`} title={nextProject.title}>
        <PreviewImage src={readingPreview(nextProject.preview || nextProject.items[0]?.thumb || nextProject.cover)} alt="" width="58" height="40" decoding="async" fetchPriority="low" loading="lazy"/>
        <span><small>下个项目</small><strong>{nextProject.name || nextProject.title}</strong></span><ArrowUpRight size={15}/>
      </button>}
    </footer>
    {zoomOpen && <ImageLightbox src={zoomItem?.src || (reduced && item.still) || item.detail || item.src} label={zoomItem?.label || item.label} surface={zoomItem ? project.visualSurface : undefined} navigation={zoomNavigation} backgroundRef={rootRef} onClose={() => setZoomOpen(false)} />}
    {infoOpen && <div className="exhibitionInfoScrim" onClick={event=>{if(event.target===event.currentTarget)setInfoOpen(false);}}>
      <aside ref={infoRef} id="exhibition-info" className="exhibitionInfoPanel" aria-label="项目说明">
        <div className="exhibitionInfoHeader"><span>PROJECT NOTES</span><button type="button" onClick={() => setInfoOpen(false)} aria-label="关闭项目说明"><X size={20}/></button></div>
        <p className="exhibitionEyebrow">{notes.eyebrow}</p>
        <h3>{notes.title}</h3>
        <p className="exhibitionSummary">{notes.summary}</p>
        <dl>{notes.details.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        {plan ? <button type="button" className="exhibitionDocument" onClick={openReader} aria-haspopup="dialog">阅读完整策划案 <ArrowDown size={16}/></button> : project.document && <a className="exhibitionDocument" href={project.document} target="_blank" rel="noreferrer">{project.documentLabel || '查看完整策划案 PDF'} <ArrowUpRight size={16}/></a>}
        {!project.brief && !project.strategy && !isShengsi && caseActions}
      </aside>
    </div>}
    {islandOpen && <ShengsiReader directoryToggle={directoryToggle} onClose={() => setIslandOpen(false)}><CaseActions nextProject={nextProject} onNextProject={onNextProject}/></ShengsiReader>}
    {readerOpen && <PlanReader project={project} plan={plan} backgroundRef={rootRef} initialScroll={readerScroll.current} onClose={scroll => { readerScroll.current = scroll; setReaderOpen(false); }}/>}
  </section>, document.body);
}

export default function ProjectExhibition({ project: card, ...props }) {
  const fullProject = useMemo(() => ({ ...completeProjects.get(card.id), number: card.number }), [card]);
  const project = useMemo(() => withSelectedVisuals(fullProject), [fullProject]);
  const [directoryOpen,setDirectoryOpen] = useState(false);
  const directoryToggle = <button type="button" className="projectDirectoryToggle" aria-label="切换项目" aria-haspopup="dialog" aria-expanded={directoryOpen} onClick={()=>setDirectoryOpen(true)}><List size={17} aria-hidden="true"/><span>切换项目</span></button>;
  return <>
    {directoryOpen && <ProjectDirectory projects={props.directoryProjects} current={project} onSelect={props.onSwitchProject} onDismiss={()=>setDirectoryOpen(false)}/>}
    <ExhibitionTransition entry={props.entryRect} onClose={props.onClose}>{(close,innerFlight) => {
    const flight=props.screenFlight || innerFlight;
    return <ExhibitionReady onReady={flight?.onContentReady}>{project.id === "archive-watchfaces" ? <WatchfaceExhibition directoryToggle={directoryToggle} {...props} project={project} onClose={close}/> : <StandardProjectExhibition directoryOpen={directoryOpen} directoryToggle={directoryToggle} {...props} project={project} coverPreview={props.entryRect?.src || projectCoverPreview(fullProject)} entryRect={null} seamlessEntry={Boolean(flight)} flight={flight} onClose={close}/>}</ExhibitionReady>;
  }}</ExhibitionTransition></>;
}

function ExhibitionReady({onReady,children}) {
  useLayoutEffect(()=>{onReady?.();},[onReady]);
  return children;
}
