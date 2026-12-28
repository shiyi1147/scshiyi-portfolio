const defaultFeatured = new Map([
  ['archive-vcg', { title:'视觉中国 · vivo 壁纸', role:'搭建 AI 视频生成流程，独立制作壁纸，优化构图与动态节奏。', result:'vivo 项目组 · AI 视觉设计实习' }],
  ['archive-shengsi', { title:'嵊泗商事', role:'独立设计盲盒角色与包装，参与鱼类插画和现场陈列。', result:'含实物落地' }],
  ['archive-watchfaces', { title:'腕间万象', role:'梳理时间与健康数据的显示层级，适配方形、圆形和跑道形屏幕。' }],
  ['archive-nutrition', { title:'营养快线', role:'担任 4 人团队领队，负责问卷调研、主题推导与主视觉设计。', result:'团队获全国优秀奖 · 收录大赛年鉴' }],
]);

const applications = {
  brand: {
    title:'品牌设计师', order:['shengsi','nutrition','vcg','watchfaces'],
    bio:'从调研中提炼品牌主题，将海岛文化融入盲盒角色与包装设计。',
  },
  visual: {
    title:'创意视觉设计师', order:['vcg','shengsi','watchfaces','nutrition'],
    bio:'用构图和动效引导视线，也把角色设计延展到包装与线下陈列。',
  },
  trainee: {
    title:'设计管培生', order:['nutrition','shengsi','vcg','watchfaces'],
    bio:'曾带队完成品牌提案，也为海岛文创设计角色与包装，参与现场陈列。',
  },
  ai: {
    title:'AI 视觉设计', order:['vcg','film','watchfaces','nutrition'],
    bio:'在 vivo 壁纸与幻想影像中，结合 AI 生成和后期剪辑，调整构图、视角与动态节奏。',
  },
};
const filmFeature = {
  title:'幻想影像', role:'用横屏展现建筑群，用竖屏引导视线上移，完成生成与剪辑。', result:'AI 影像探索',
};

const requestedRole = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('role');
export const applicationRole = Object.hasOwn(applications, requestedRole) ? requestedRole : '';
export const profile = applications[applicationRole] || {
  title:'创意视觉与品牌设计',
  bio:'为 vivo 壁纸设计动态画面，梳理小米表盘的信息层级，也将海岛文化融入角色与包装。',
};

export const featured = profile.order ? new Map(profile.order.map(key => {
  const id = 'archive-' + key;
  return [id, key === 'film' ? filmFeature : defaultFeatured.get(id)];
})) : defaultFeatured;

// The inline landing script needs the same order before React starts.
export const featuredOrders = {
  default: [...defaultFeatured.keys()],
  ...Object.fromEntries(Object.entries(applications).map(([role, { order }]) =>
    [role, order.map(key => 'archive-' + key)])),
};

// Keep the loading text in the overview font while the viewer downloads.
export const viewerLoading = { status: '正在打开作品…', back: '返回作品' };
export const motionReviewLabel = '雪山云光';

export function overviewCovers(project) {
  if (project.id === 'archive-vcg') {
    const trio = ['圆窗茶影', motionReviewLabel, '鲸跃云海'].map(label => project.items.find(item => item.label === label)?.thumb);
    if (trio.every(Boolean)) return trio;
  }
  return [project.preview || project.cover];
}

export function overviewSections(projects) {
  const highlights = [...featured.keys()].map(id => projects.find(project => project.id === id)).filter(Boolean);
  const remaining = projects.filter(project => !featured.has(project.id));
  return { highlights, remaining };
}
