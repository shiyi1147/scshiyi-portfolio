import React, { useEffect, useRef, useState } from 'react';
import './SectionNav.css';

export default function SectionNav({ sections }) {
  const nav = useRef(null);
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const bar = nav.current;
    const pane = bar.closest('.exhibitionBrief');
    const targets = sections.map(([, selector]) => pane.querySelector(selector));
    const update = () => {
      const edge = bar.getBoundingClientRect().bottom + 26;
      const atEnd = pane.scrollTop > 0 && pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 2;
      const index = atEnd ? targets.length - 1 : targets.findLastIndex(el => el && el.getBoundingClientRect().top <= edge);
      setCurrent(Math.max(0, index));
    };
    update();
    pane.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      pane.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [sections]);
  function jump(index, selector) {
    const bar = nav.current;
    const pane = bar.closest('.exhibitionBrief');
    const target = pane.querySelector(selector);
    if (!target) return;
    const top = index === 0 ? 0 : pane.scrollTop + target.getBoundingClientRect().top - pane.getBoundingClientRect().top - bar.offsetHeight - 12;
    pane.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return <nav ref={nav} className="sectionNav" aria-label="项目章节">
    {sections.map(([label,selector],index) => <button key={label} type="button" aria-current={index===current?'location':undefined} onClick={()=>jump(index,selector)}>{label}</button>)}
  </nav>;
}
