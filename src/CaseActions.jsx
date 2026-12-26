import React from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { resumeDownloadUrl, resumeDownloadName } from './resumeAsset';
import './CaseActions.css';

export default function CaseActions({ nextProject, onNextProject }) {
  return <nav className="caseActions" aria-label="看完项目后">
    {nextProject && <button type="button" onClick={onNextProject} aria-label={`下一个项目：${nextProject.name || nextProject.title}`}>下个项目 <ArrowUpRight size={15}/></button>}
    <a href={new URL(resumeDownloadUrl, document.baseURI).href} download={resumeDownloadName}>下载简历 <ArrowDown size={15}/></a>
    <a href={new URL('#contact', location.href).href} target="_top">联系我 <ArrowUpRight size={15}/></a>
  </nav>;
}
