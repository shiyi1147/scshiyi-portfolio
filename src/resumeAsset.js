const resumes = {
  brand: ['品牌设计师', 'e8d89f38de87'],
  visual: ['创意视觉设计师', '837165149f1b'],
  trainee: ['设计管培生', '68402eb80208'],
};
const query = new URLSearchParams(window.location.search).get('role');
export const applicationRole = query === 'ai' || Object.hasOwn(resumes, query) ? query : '';
const key = applicationRole === 'ai' ? 'visual' : applicationRole;
const [title, version] = resumes[key] || ['创意视觉与品牌设计', '50fcfaf8427c'];
export const resumeDownloadUrl = `${import.meta.env.BASE_URL}assets/documents/shi-yi-resume${key ? '-' + key : ''}.pdf?v=${version}`;
export const resumeDownloadName = `石宜_2027校招_${title}${key ? '' : '_简历'}.pdf`;
