import PreviewImage from './PreviewImage';
import SectionNav from './SectionNav';
import React from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import './ProjectStrategy.css';

const chapters = [['项目概览','.projectStrategyHeading'],['创意推导','.projectStrategyDecision'],['核心策略','.projectStrategyCopy']];

export default function ProjectStrategy({ project, coverPreview, onBrowse, onReadPlan, children }) {
  const decision = project.strategyDecision;
  const strategy = decision ? project.strategy.filter(([title])=>title!=='主题切入') : project.strategy;
  const actions = <div className="projectStrategyActions"><button type="button" onClick={onBrowse}>{project.browseLabel || '浏览作品'} <ArrowDown size={14} aria-hidden="true"/></button>{onReadPlan ? <button type="button" onClick={onReadPlan} aria-haspopup="dialog">完整策划案 <ArrowDown size={14} aria-hidden="true"/></button> : project.document&&<a href={project.document} target="_blank" rel="noreferrer">完整策划案 <ArrowUpRight size={14} aria-hidden="true"/></a>}</div>;
  return <section className="exhibitionBrief projectStrategy" aria-label="项目核心策略" tabIndex={0}>
    {decision && <SectionNav sections={chapters}/>}
    <header className="projectStrategyHeading"><p>{project.eyebrow}</p><h3>{project.strategyTitle || project.items[0].label}</h3>
      {project.strategyOverview ? <dl className="projectStrategyOverview">{project.strategyOverview.map(([label, text])=><div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl> : project.achievementLabel && <span>{project.achievementLabel}</span>}
      {decision&&actions}
    </header>
    <div className="projectStrategyLayout">
      <div className="projectStrategyVisual">
        <figure><PreviewImage src={coverPreview} alt={`${project.name}策划案主视觉`} width="1500" height="1061" fetchPriority="high"/><figcaption>{project.strategyCaption || '品牌策划提案 · 方案展示'}</figcaption></figure>
        {!decision&&actions}
        {decision&&<section className="projectStrategyDecision">
          <h4>{decision.title}</h4>
          {decision.evidence && <p className="projectDecisionEvidence">{decision.evidence}</p>}
          <p>{decision.description}</p>
          <figure><PreviewImage src={decision.image} alt={decision.caption} width="900" height="636" loading="lazy" decoding="async"/><figcaption>{decision.caption}</figcaption></figure>
        </section>}
      </div>
      <div className="projectStrategyCopy"><p className="projectStrategyLabel">核心策略</p><ol>{strategy.map(([title,text],index)=><li key={title}><span>{String(index+1).padStart(2,'0')}</span><div><h4>{title}</h4><p>{text}</p></div></li>)}</ol>
      </div>
    </div>
    {children}
  </section>;
}
