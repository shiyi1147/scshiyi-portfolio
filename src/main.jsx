import { featured, profile, overviewSections, viewerLoading, motionReviewLabel } from './featuredProjects';
import useProjectLink from './useProjectLink';
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { gsap } from 'gsap';

import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Mail,
  Menu,
  Sparkles,
} from 'lucide-react';

import './styles.css';
import './fontFaces.css';
import ImmersiveWork from './ImmersiveWork';
import ContactActions from './ContactActions';
import InternshipAvailability from './InternshipAvailability';
import SiteEntrance from './SiteEntrance';
import ScreenFlight from './ScreenFlight';
import { resumeDownloadUrl, resumeDownloadName } from './resumeAsset';
import { portfolioDownloadUrl, portfolioDownloadName } from './portfolioAsset';
import { loadProjectExhibition } from './projectExhibitionLoader';
const ProjectExhibition = lazy(loadProjectExhibition);
import { portfolioProjects as sourcePortfolioProjects } from './portfolioContent.js?catalog';
import { archiveProjects as sourceArchiveProjects, wallpaperSelection } from './archiveContent.js?catalog';
import { withBoboPoster } from './boboPoster';
import { withWatchfaceCollection } from './watchfaceCollection';
import watchfaceCover from './watchfaceCover';
import projectCoverPreview from './projectCoverPreview';
import { NavigationTransition, usePortfolioNavigation } from './NavigationMotion';

const portfolioProjects = withBoboPoster(sourcePortfolioProjects);
const collectedProjects = withWatchfaceCollection(withBoboPoster(sourceArchiveProjects), import.meta.env.BASE_URL);
const openingIds = ['archive-shanhai', 'archive-vcg', 'archive-shengsi', 'archive-watchfaces', 'archive-nutrition', 'archive-film'];
const archiveProjects = [...collectedProjects].sort((a,b) => {
  const rank = project => openingIds.includes(project.id) ? openingIds.indexOf(project.id) : openingIds.length;
  return rank(a) - rank(b);
}).map((project,index) => ({ ...project, number: String(index+1).padStart(2,'0') }));
const spatialShowcase = archiveProjects.slice(0,openingIds.length);
const { highlights, remaining } = overviewSections(archiveProjects);
const overviewProjects = [...highlights, ...remaining];
const watchfaceTotal = archiveProjects.find(p => p.id === 'archive-watchfaces').watchfaceCount;
const islandTotal = archiveProjects.find(p => p.id === 'archive-shengsi').islandCount;



const asset = (file) => `${import.meta.env.BASE_URL}assets/${file}`;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const lerp = (start, end, amount) => start + (end - start) * amount;

const scenes = [
  {
    key: 'venice',
    label: 'Visual',
    index: '01',
    title: ['Shi Yi', 'Portfolio'],
    workWords: ['AI Visual', 'UX/UI', 'Brand Strategy'],
    caption: '石宜的个人作品集首页，聚焦 AI 视觉设计、用户体验与交互设计、品牌视觉策略设计。',
    eyebrow: 'Shi Yi / AI Visual Designer',
    screenTitle: 'Portfolio overview',
    video: asset('hero-visual-0804.mp4'),
    ambient: asset('project-scene.mp4'),
    tint: '#74ffef',
    bloom: '#0a3734',
    fog: '#020506',
    signal: { amplitude: 0.09, speed: 1, spread: 180, ribbonWidth: 2.4, density: 96 },
  },
  {
    key: 'canal',
    label: 'Motion',
    index: '02',
    title: ['AI Visual', 'Designer'],
    workWords: ['Motion', 'Rhythm', 'Narrative'],
    caption: '探索 AI 与视觉创意的更多可能，用沉浸式网页框架承载个人表达与作品展示。',
    eyebrow: 'AI Visual / Interaction / Branding',
    screenTitle: 'Visual direction focus',
    video: asset('project-campaign.mp4'),
    ambient: asset('project-brand.mp4'),
    tint: '#8cd8ff',
    bloom: '#0d243f',
    fog: '#03060a',
    signal: { amplitude: 0.06, speed: 0.82, spread: 150, ribbonWidth: 1.9, density: 82 },
  },
  {
    key: 'studio',
    label: 'Brand',
    index: '03',
    title: ['Creative', 'Explorer'],
    workWords: ['Creative', 'Direction', 'Digital Portfolio'],
    caption: '网站用于求职与作品展示，希望让招聘方快速看到我的审美判断、设计能力与创意潜力。',
    eyebrow: 'Personal Website / Job Seeking',
    screenTitle: 'Creative profile overview',
    video: asset('hero-visual.mp4'),
    ambient: asset('project-scene.mp4'),
    tint: '#b6ffcf',
    bloom: '#163225',
    fog: '#030705',
    signal: { amplitude: 0.11, speed: 1.18, spread: 205, ribbonWidth: 2.9, density: 112 },
  },
];

const indexCards = [
  ['AI 视觉设计', '结合生成式工具与画面控制能力，探索更高效也更有辨识度的视觉表达。'],
  ['用户体验与交互', '关注信息层级、浏览节奏和交互反馈，让视觉展示也具备清晰的阅读体验。'],
  ['品牌视觉策略', '从风格、情绪、场景适配到传播表达，建立更完整的品牌画面方向。'],
  ['求职作品集', '通过网页与 PDF 双载体，让招聘方可以快速浏览，也能完整查看作品资料。'],
];

const workCategories = ['Featured', 'AI Visual', 'UX/UI', 'Branding', 'Strategy', 'Experiments'];
const workNav = ['Work', 'About', 'Resume'];
const titleSlots = [
  'workTitleFrontier',
  'workTitleWithin',
  'workTitleRick',
  'workTitleMorty',
  'workTitleCurrents',
  'workTitleVr',
  'workTitleMuseum',
  'workTitleOf',
  'workTitleWeed',
];
const makeWorkItems = (labels, solidIndexes, sceneOffset = 0) => labels.map((label, index) => ({
  label,
  href: index < 2 ? '#indexContent' : index < 6 ? '#top' : '#contactContent',
  className: titleSlots[index],
  sceneIndex: (index + sceneOffset) % scenes.length,
  tone: solidIndexes.includes(index) ? 'solid' : 'outline',
}));
const workBoards = [
  {
    category: 'Featured',
    focusIndex: 2,
    items: makeWorkItems(['Selected', 'Works', 'Portfolio', 'Update', 'Coming', 'Soon', 'Visual', 'Cases', 'Archive'], [2, 3], 0),
  },
  {
    category: 'AI Visual',
    focusIndex: 6,
    items: makeWorkItems(['AI Concepts', 'Image Prompt', 'Scene Draft', 'Visual Tone', 'Look Dev', 'Style Frame', 'AI Poster', 'Key Shot', 'Mood Board'], [6], 1),
  },
  {
    category: 'UX/UI',
    focusIndex: 4,
    items: makeWorkItems(['UX Flow', 'Interface', 'User Path', 'Wireframe', 'Interaction', 'Prototype', 'Journey', 'Scenario', 'Testing'], [4], 2),
  },
  {
    category: 'Branding',
    focusIndex: 3,
    items: makeWorkItems(['Brand World', 'Identity Kit', 'KV System', 'Visual Language', 'Launch Frame', 'Poster Grid', 'Social Pack', 'Brand Motion', 'Campaign Page'], [2, 3], 0),
  },
  {
    category: 'Strategy',
    focusIndex: 5,
    items: makeWorkItems(['Brand Audit', 'Visual Map', 'Narrative', 'System View', 'Positioning', 'Strategy', 'Tone Board', 'Audience', 'Insight'], [5], 1),
  },
  {
    category: 'Experiments',
    focusIndex: 1,
    items: makeWorkItems(['Shader Test', 'Liquid Form', 'Noise Study', 'Signal Trails', 'Type Motion', 'Frame System', 'Realtime Loop', 'Visual Lab', 'Process Notes'], [1, 2], 2),
  },
];

const categoryWorkMap = workBoards.map((board) => board.focusIndex);
const systemSignals = [
  { value: '01', label: 'AI 视觉设计', text: '熟悉 AI 生成、风格探索、画面整合与视觉统一，适合概念表达与高效内容产出。' },
  { value: '02', label: '用户体验与交互', text: '关注页面浏览逻辑、信息层级和交互节奏，让展示型网站也具备良好可读性。' },
  { value: '03', label: '品牌视觉策略', text: '从视觉语言、调性判断到传播场景适配，建立更完整的品牌表达系统。' },
  { value: '04', label: '创意探索能力', text: '持续探索 AI 与视觉创意的更多可能，兼顾实验性、表达力与实际落地。' },
];
const sectionNotes = [
  ['求职定位', '2027 届校招全职，方向为创意视觉与品牌设计。'],
  ['工作方式', '擅长从参考拆解、风格探索到最终统一输出，把抽象需求转成更完整的视觉结果。'],
  ['项目能力', '适合参与视觉概念、网页氛围、品牌包装、数字内容和体验展示相关项目。'],
];
const profileRows = [
  { label: '姓名', value: '石宜', text: '个人网站将作为求职作品集首页与长期更新的展示入口。' },
  { label: '求职方向', value: '创意视觉与品牌设计', text: '希望进入更重视创意表达、品牌感知与数字体验的岗位。' },
  { label: '一句话介绍', value: '探索 AI 与视觉创意的更多可能', text: '把技术、视觉和叙事感结合成更有记忆点的作品表达。' },
  { label: '联系与材料', value: '1483399012@qq.com / PDF作品集', text: '网站负责快速浏览，PDF 适合投递、面试或完整查看项目资料。' },
];

const featuredProjects = [
  { id: 'shanhai', number: '01', title: '山海经视觉插画设计', period: '2026.9 - 2026.10', discipline: '主题插画 / 东方幻想视觉', description: '以《山海经》神话意象为灵感，构建具有幻想感与视觉张力的东方题材插画系列。', role: '主题设定、画面风格探索、角色与意象表现、系列视觉统一。', cover: asset('projects/shanhai-cover.jpg') },
  { id: 'nutrition', number: '02', title: '营养快线品牌创意提案', period: '2025.4 - 2025.9', discipline: '品牌策略 / 整合传播', description: '围绕品牌传播与年轻化表达展开创意策划，探索更具话题性与视觉识别度的品牌沟通方式。', role: '品牌洞察、创意概念、传播主题、视觉方向与提案整合。', document: asset('documents/nutrition-brand-plan.pdf'), documentLabel: '查看策划案 PDF' },
  { id: 'yunnan', number: '03', title: '云南白药品牌传播策划', period: '2024.4 - 2024.9', discipline: '品牌传播 / 视觉策略', description: '结合品牌特征与传播语境，提出更系统的品牌传播策略与视觉表达方向。', role: '品牌分析、传播策略、创意方向、视觉提案与项目整合。', document: asset('documents/yunnan-brand-plan.pdf'), documentLabel: '查看策划案 PDF' },
  { id: 'watchface', number: '04', title: '智能手表表盘视觉设计', period: '2025 - 2026', discipline: 'UI 视觉 / 智能穿戴', description: '围绕智能穿戴设备的使用场景，进行多风格表盘视觉设计探索，覆盖科技感、治愈系、像素风与萌趣主题。', role: '表盘主题设定、界面视觉设计、信息排版、色彩风格探索、多尺寸适配。', cover: asset('projects/watchface-cover.png') },
  { id: 'solar', number: '05', title: '岁时绮境 · 二十四节气插画', period: '2026.6 - 2026.7', discipline: '系列插画 / 东方自然美学', description: '以二十四节气为主题，通过插画语言表现四时变化、自然意象与东方审美氛围。', role: '主题梳理、插画创作、色彩系统、系列画面统一与延展。', cover: asset('projects/solar-terms-cover.jpg') },
];
const caseStudies = {
  shanhai: { eyebrow: 'SERIES ILLUSTRATION / 2026', title: '山海经视觉插画设计', summary: '以东方神话意象为起点，围绕角色、山川与异兽展开系列插画创作，在统一的色彩氛围中建立具有叙事感的幻想世界。', details: [['项目目标', '以现代视觉语言重新演绎《山海经》的神话想象与东方气质。'], ['我的职责', '主题设定、画面风格探索、角色与意象表现、系列视觉统一。'], ['设计过程', '从意象提取、构图实验到色彩与光影控制，逐步扩展为完整的系列画面。'], ['项目成果', '完成 17 幅横幅插画，形成可用于展陈、内容传播与视觉延展的系列作品。']], gallery: 'shanhai' },
  nutrition: { eyebrow: 'BRAND CAMPAIGN / 2025', title: '营养快线品牌创意策划', summary: '围绕品牌年轻化表达展开研究与整合传播提案，以统一的创意概念连接主视觉、海报与衍生物料。', details: [['项目目标', '探索更具话题性与视觉识别度的年轻化品牌沟通方式。'], ['我的职责', '品牌洞察、创意概念、传播主题、视觉方向与提案整合。'], ['设计过程', '完成品牌研究、策略梳理、主视觉及系列物料的完整设计路径。'], ['项目成果', '带领 4 人团队完成品牌调研及全案视觉设计，获第 17 届全国大学生广告艺术大赛全国优秀奖，作品收录大赛年鉴。']], document: asset('documents/nutrition-brand-plan.pdf') },
  watchface: { eyebrow: 'UI VISUAL / 2025 - 2026', title: '智能手表表盘视觉设计', summary: '面向智能穿戴场景进行多主题表盘视觉设计，让时间、健康数据与功能信息在有限界面中清晰呈现。', details: [['项目目标', '兼顾主题表达、信息可读性与智能穿戴设备的实际使用场景。'], ['我的职责', '使用 Figma 进行主题设定、界面视觉、信息排版、配色与多尺寸适配。'], ['设计过程', '围绕不同主题梳理时间、健康数据与功能信息的阅读优先级，再完成视觉方案与迭代交付。'], ['项目成果', '月均完成约 8 款表盘设计与交付，保持多主题方案的风格统一与阅读效率。']] },
  vcg: { eyebrow: 'AI VISUAL CONTENT / 2026', title: '视觉中国壁纸内容设计', summary: '使用 AI 工具参与静态与动态壁纸的规模化内容生产，在高频更新中维持主题的视觉一致性。', details: [['项目目标', '支持数字内容平台持续更新的静态与动态壁纸素材供给。'], ['我的职责', '参与提示词构建、素材生成、筛选、后期优化与动态节奏调整。'], ['设计过程', '围绕主题探索构图、色彩、光影与动态节奏，并通过人工筛选与优化控制成品质量。'], ['作品选览', wallpaperSelection]] },
};
const watchfaceGallery = [
  { label: '橙能引擎', src: asset('projects/watchfaces/orange-engine.png') },
  { label: '蓝境', src: asset('projects/watchfaces/blue-realm.png') },
  { label: '赤曜仪表', src: asset('projects/watchfaces/red-dial.png') },
  { label: '霓虹萌咪', src: asset('projects/watchfaces/neon-cat.png') },
  { label: '像素动物', src: asset('projects/watchfaces/pixel-animal.png') },
  { label: '月兔团圆', src: asset('projects/watchfaces/moon-rabbit.png') },
];
const wallpaperGallery = Array.from({ length: 8 }, (_, index) => ({
  label: `AI WALLPAPER / ${String(index + 1).padStart(2, '0')}`,
  src: asset(`projects/wallpapers/wallpaper-${String(index + 1).padStart(2, '0')}.webp`),
}));
const nutritionGallery = [
  { label: '封面', src: asset('projects/nutrition/nutrition-01.webp') },
  { label: '品牌洞察', src: asset('projects/nutrition/nutrition-06.webp') },
  { label: '传播策略', src: asset('projects/nutrition/nutrition-12.webp') },
  { label: '主视觉', src: asset('projects/nutrition/nutrition-18.webp') },
  { label: '物料延展', src: asset('projects/nutrition/nutrition-24.webp') },
  { label: '提案收束', src: asset('projects/nutrition/nutrition-29.webp') },
];
const shanhaiGallery = Array.from({ length: 17 }, (_, index) => {
  const fileName = `shanhai-${String(index + 1).padStart(2, '0')}.jpg`;
  return { label: `山海经系列 / ${String(index + 1).padStart(2, '0')}`, src: asset(`projects/shanhai/${fileName}`), thumb: asset(`projects/shanhai/thumbs/${fileName}`) };
});

// Start the visible artwork alongside the lazy viewer only on actual navigation.
// Hover/focus may warm code but must never request project media.
function preloadProjectIntro(project) {
  if (!project || navigator.connection?.saveData) return;
  const image = src => { if (src) window.__portfolioPreload?.(src, 'high'); };
  switch (project.id) {
    case 'archive-vcg':
      image(project.items[0]?.thumb);
      image(project.items.find(item => item.video && item.label === motionReviewLabel)?.thumb);
      break;
    case 'archive-nutrition':
      image(projectCoverPreview(project));
      if (project.strategyDecision?.image) window.__portfolioPreload?.(project.strategyDecision.image, 'low');
      break;
    case 'archive-shengsi':
      image(project.coverPortrait && matchMedia('(max-aspect-ratio: 4/5)').matches
        ? project.coverPortrait : projectCoverPreview(project));
      break;
    case 'archive-watchfaces':
      for (const item of project.items.slice(0, 3)) {
        const src = watchfaceCover(item);
        if (src.includes('/watchface-directory/')) image(src);
      }
      break;
  }
}

function IntroPreload({ project }) {
  React.useLayoutEffect(() => { preloadProjectIntro(project); }, [project]);
  return null;
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [entrance, setEntrance] = useState(() => Boolean(window.__portfolioEntrance?.play));

  const [caseEntryRect, setCaseEntryRect] = useState(null);
  const validProjectIds = useMemo(()=>new Set([...portfolioProjects,...archiveProjects,...sourceArchiveProjects].map(p=>p.id)),[]);
  const clearEntry = useCallback(()=>setCaseEntryRect(null),[]);
  const [route,setCaseId,syncProjectLink] = useProjectLink(validProjectIds,clearEntry);
  const { id: caseId, category, overview } = route;
  const { page, targetPage, navigating, shellRef, overlayRef, handleNavigationClick } = usePortfolioNavigation(() => {setMenuOpen(false);syncProjectLink();});

  const stages = portfolioProjects;
  const selectedCase = useMemo(() => {
    if (!caseId) return null;
    return [...stages, ...archiveProjects, ...sourceArchiveProjects].find(project => project.id === caseId) || null;
  }, [caseId]);
  const nextCase = useMemo(() => {
    if (!caseId) return null;
    let sequence = stages;
    if (caseId.startsWith('archive-')) {
      sequence = category !== 'all'
        ? archiveProjects.filter(project => project.group === category)
        : overview ? overviewProjects : archiveProjects;
    }
    const index = sequence.findIndex(project => project.id === caseId);
    return index >= 0 && sequence.length > 1 ? sequence[(index + 1) % sequence.length] : null;
  }, [caseId, category, overview]);
  const openResumeCase = id => setCaseId(id, 'all');
  const closeCase=()=>{setCaseId(null);setCaseEntryRect(null);};
  const entry = featured.get(caseId);
  const loading = selectedCase && <div className="exhibitionLoading">
    <IntroPreload project={selectedCase}/>
    <div role="status">
      <small>{viewerLoading.status}</small>
      <h2>{entry?.title || selectedCase.name || selectedCase.title}</h2>
      {entry && <p>{entry.role}</p>}
    </div>
    <button type="button" onClick={closeCase}>{viewerLoading.back}</button>
  </div>;
  const exhibition=(close,flight)=><Suspense fallback={flight ? <div className="screenFlightLoading" aria-busy="true"/> : loading}><ProjectExhibition key={caseId} project={selectedCase} nextProject={nextCase} directoryProjects={archiveProjects} onSwitchProject={id=>{
    setCaseEntryRect(null);
    const inFilter = archiveProjects.some(project => project.id === id && project.group === category);
    setCaseId(id, inFilter ? category : 'all');
  }} entryRect={flight ? null : caseEntryRect} screenFlight={flight} onClose={close} onNextProject={()=>{setCaseEntryRect(null);if(nextCase)setCaseId(nextCase.id);}}/></Suspense>;

  return (
    <main ref={shellRef} onClick={handleNavigationClick} className="workAtlas" data-page={page} aria-busy={navigating} style={{ '--accent': stages[0].accent, '--stage-surface': stages[0].surface }}>
      <div className="workAtlasPointerLight" aria-hidden="true" />
      <div className="workAtlasGrain" aria-hidden="true" />
      <NavigationTransition overlayRef={overlayRef} targetPage={targetPage} />
      <header className="workAtlasHeader">
        <a className="workAtlasBrand" href="#top" aria-label="返回作品集顶部">SHI YI<span>STUDIO</span></a>
        <nav className={`workAtlasNav ${menuOpen ? 'is-open' : ''}`} aria-label="主导航">
          <a href="#top" aria-current={targetPage === 'top' ? 'page' : undefined} onClick={() => setMenuOpen(false)}>WORK</a>
          <a href="#about" aria-current={targetPage === 'about' ? 'page' : undefined} onClick={() => setMenuOpen(false)}>ABOUT</a>
          <a href="#resume" aria-current={targetPage === 'resume' ? 'page' : undefined} onClick={() => setMenuOpen(false)}>RESUME</a>
          <a href="#contact" aria-current={targetPage === 'contact' ? 'page' : undefined} onClick={() => setMenuOpen(false)}>CONTACT</a>
        </nav>
        <button className="workAtlasMenu" type="button" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen} aria-label={menuOpen ? "关闭导航" : "打开导航"}><Menu size={18} /><span>MENU</span></button>
      </header>

      <ImmersiveWork hidden={page !== 'top'} suspended={Boolean(caseId) || page !== 'top'} stages={archiveProjects} featured={spatialShowcase} initialCategory={category} onCancelPending={() => {
        if (caseEntryRect?.kind === 'screen') setCaseId(null);
      }} onOpen={(id, filter, rect) => {
        setCaseEntryRect(rect);
        setCaseId(id, filter);
      }} />

      <section id="about" hidden={page !== 'about'} className="workAtlasAbout">
        <p className="workAtlasEyebrow">ABOUT ME</p>
        <div className="workAtlasAboutGrid">
          <div>
            <h2>石宜<br/><span className="aboutJobTitle">{profile.title}</span></h2>
            <p>吉首大学 · 视觉传达设计本科<br/>2027 届｜校招全职</p>
            <p>做「东海打工豚」时，我把角色从盲盒包装带到门店展架。做营养快线提案时，我和团队把出游的故事画进四座城市的海报。</p>
            <a className="aboutExperienceLink" href="#resume">实习经历与设计工具 <ArrowUpRight size={15} aria-hidden="true"/></a>
          </div>
          <div className="aboutPractice">
            <h3>设计方向与代表作</h3>
            {[
              ['品牌与文创设计', '独立设计盲盒角色、包装、展架与售卖机外观。带领 4 人团队完成营养快线提案，获全国优秀奖。', [['archive-shengsi','嵊泗商事'],['archive-nutrition','营养快线']]],
              ['AI 辅助视觉创作', '在视觉中国，我用小云雀搭建视频生成流程，独立制作和优化 vivo 静态与动态壁纸。', [['archive-vcg','视觉中国 · vivo 壁纸'],['archive-shanhai','山海幻兽']]],
              ['数字产品设计', '用 Figma 设计智能表盘，根据方形、圆形和跑道形屏幕调整时间与健康数据的位置。', [['archive-watchfaces','腕间万象']]],
            ].map(([title, description, cases]) => <section key={title}>
              <h4>{title}</h4><p>{description}</p>
              <div>{cases.map(([id,label]) => <button key={id} type="button" onClick={() => openResumeCase(id)}>{label}<ArrowUpRight size={14} aria-hidden="true"/></button>)}</div>
            </section>)}
          </div>
        </div>
        <div className="aboutFigures" role="group" aria-label="代表经历与作品">
          <a href="#resume"><b>02</b><span>段设计实习</span><ArrowUpRight aria-hidden="true"/></a>
          <button type="button" onClick={() => openResumeCase('archive-watchfaces')}><b>{watchfaceTotal}</b><span>款表盘设计</span><ArrowUpRight aria-hidden="true"/></button>
          <button type="button" onClick={() => openResumeCase('archive-shengsi')}><b>{islandTotal}</b><span>个海岛文创项目</span><ArrowUpRight aria-hidden="true"/></button>
          <button type="button" onClick={() => openResumeCase('archive-nutrition')}><b>01</b><span>项全国优秀奖 · 团队</span><ArrowUpRight aria-hidden="true"/></button>
        </div>
      </section>
      <section id="resume" hidden={page !== 'resume'} aria-label="经历与教育">
      <div className="workAtlasResume">
        <p className="workAtlasEyebrow">SELECTED EXPERIENCE</p>
        <div className="workAtlasResumeHeading"><span>2025 - 2026</span><h2>实习经历</h2></div>
        <nav className="workAtlasResumeCases" aria-label="代表实习案例">
          <button type="button" onClick={() => openResumeCase('archive-vcg')}>视觉中国 · vivo 壁纸 <ArrowUpRight size={15} aria-hidden="true"/></button>
          <button type="button" onClick={() => openResumeCase('archive-watchfaces')}>腕间万象 · 智能表盘 <ArrowUpRight size={15} aria-hidden="true"/></button>
        </nav>
        <div className="workAtlasExperienceGrid">
          <article><p className="workAtlasResumeDate">2026.05 - 2026.08</p><h3>视觉中国</h3><p className="workAtlasResumeRole">AI VISUAL DESIGN INTERN / vivo 项目组 · 静态与动态壁纸</p><ul><li>围绕 vivo 壁纸主题调整构图、色彩与光影，优化动态节奏与视觉连贯性。</li><li>使用小云雀搭建视频生成工作流，参与工具配置与模型选择；整理可复用提示词模板，结合可灵 AI、Seedance、Gemini 开展生成测试、素材筛选与后期优化。</li><li>本次选展 <strong>{wallpaperSelection}</strong>。</li></ul><button className="workAtlasInlineCase" type="button" onClick={() => openResumeCase('archive-vcg')}>查看 vivo 壁纸案例 <ArrowUpRight size={15} /></button></article>
          <article><p className="workAtlasResumeDate">2025.12 - 2026.04</p><h3>吉林变刻科技有限公司</h3><p className="workAtlasResumeRole">UI DESIGN INTERN / 小米智能穿戴表盘外包项目</p><ul><li>使用 Figma 完成表盘界面、配色、图形与信息层级方案。</li><li>梳理时间、健康数据与功能信息的阅读优先级，兼顾视觉表现与使用效率。</li><li>月均完成约 <strong>8 款表盘</strong> 的设计与交付，配合需求迭代保持多主题方案的统一性。</li></ul><button className="workAtlasInlineCase" type="button" onClick={() => openResumeCase('archive-watchfaces')}>查看腕间万象 <ArrowUpRight size={15} /></button></article>
        </div>
      </div>
      <div id="credentials" className="workAtlasCredentials">
        <p className="workAtlasEyebrow">PROJECTS / EDUCATION / TOOLS</p>
        <div className="workAtlasCredentialsGrid">
          <article className="workAtlasCredentialProjects">
            <p className="workAtlasCredentialLabel">SELECTED PROJECTS</p><h2>项目与荣誉</h2>
            <div><b>嵊泗商事 · 海岛文创设计</b><span>独立完成「东海打工豚」角色、盲盒包装、展架与售卖机外观设计。</span><span>参与「来摸鱼吧！」鱼类插画、实体造型、证书设计与现场陈列。</span><button className="workAtlasInlineCase" type="button" onClick={() => openResumeCase('archive-shengsi')}>查看嵊泗商事 <ArrowUpRight size={15} /></button></div>
            <div><b>营养快线品牌创意策划</b><span>2025.09｜4 人团队领队，亲自负责问卷、主题推导和主视觉（KV）</span><span>第 17 届全国大学生广告艺术大赛</span><span className="workAtlasProjectAward">团队获全国优秀奖｜作品收录大赛年鉴</span><button className="workAtlasInlineCase" type="button" onClick={() => openResumeCase('archive-nutrition')}>查看营养快线案例 <ArrowUpRight size={15} /></button></div>
            <div><b>广告艺术大赛命题创作</b><span>2024.09｜队员，参与命题创意、系列海报及宣传物料设计</span><span>第 15 届湖南省大学生广告艺术大赛</span><span className="workAtlasProjectAward">湖南省三等奖</span></div>
            <div><b>校学生会主席</b><span>2023.09 - 2025.06｜主导活动主视觉及传播物料设计，累计完成 20 余件设计内容</span><span>统筹校级活动 30 余场，累计服务 5,000 余名师生</span></div>
          </article>
          <article><p className="workAtlasCredentialLabel">EDUCATION</p><h3>吉首大学</h3><span>视觉传达设计｜本科｜2025 - 至今</span><h3>长沙民政职业技术大学</h3><span>视觉传达设计｜专科｜2022 - 2025</span></article>
          <article><p className="workAtlasCredentialLabel">TOOLS</p><p className="workAtlasTools">ChatGPT · Procreate · Figma<br />Illustrator · Photoshop<br />After Effects · Premiere Pro · 剪映<br />InDesign · C4D<br />AI 图像生成与辅助设计</p></article>
        </div>
      </div>
      </section>
      <footer id="contact" hidden={page !== 'contact'} className="workAtlasContact">
        <p className="workAtlasEyebrow">START A CONVERSATION</p>
        <h2 className="contactStatement"><span>期待下一次，</span><span>把想法变成看得见的作品。</span></h2>
        <div className="workAtlasContactAvailability"><p className="workAtlasContactRole">{profile.title}</p><InternshipAvailability /><p className="contactCities">意向城市　北京、上海、深圳、杭州</p></div>
        <div className="workAtlasContactPrimary">
          <a href="mailto:1483399012@qq.com">发邮件 <ArrowUpRight size={16} aria-hidden="true"/></a>
          <a href={resumeDownloadUrl} download={resumeDownloadName}>下载简历 <ArrowDown size={16} aria-hidden="true"/></a>
          <a href={portfolioDownloadUrl} download={portfolioDownloadName}>下载作品集 <ArrowDown size={16} aria-hidden="true"/></a>
        </div>
        <ContactActions />
      </footer>
      {selectedCase && (caseEntryRect?.kind==='screen' ? <ScreenFlight key={caseId} entry={caseEntryRect} onClose={closeCase}>{exhibition}</ScreenFlight> : exhibition(closeCase))}
      {entrance && <SiteEntrance onComplete={() => setEntrance(false)}/>}
    </main>
  );
}

// Reuse the root during Vite updates so preview edits do not remount it twice.
const portfolioRoot = import.meta.hot?.data.portfolioRoot || createRoot(document.getElementById('root'));
if (import.meta.hot) import.meta.hot.data.portfolioRoot = portfolioRoot;
portfolioRoot.render(<App />);
