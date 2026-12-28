// The same content files supply a light catalog for navigation and the full
// records in the lazy project viewer. No second, hand-maintained index.
const navigationKeys = [
  'id', 'title', 'name', 'number', 'group', 'category', 'en', 'eyebrow', 'note',
  'color', 'accent', 'surface', 'cover', 'coverPortrait', 'stageCover', 'preview',
  'islandCount', 'contextLabel', 'achievementLabel',
];
const carousels = new Set([
  'archive-vcg', 'archive-solar', 'archive-solar-life', 'archive-solar-nature', 'archive-summer-3d',
]);

function previewRecord(project) {
  const record = Object.fromEntries(navigationKeys.map(key => [key, project[key]]));
  if (project.strategyDecision?.image) record.strategyDecision = { image: project.strategyDecision.image };
  // Only the first version of each face is shown in the carousel. All
  // variants, captions and originals stay available through the full import.
  const firstVideo = project.items.find(item => item.video);
  const items = carousels.has(project.id) ? project.items : project.items.filter((item, index) =>
    !index || (project.group !== 'interface' && (item.src === project.cover || item === firstVideo)));
  record.items = items.map(({src, thumb, label, video, still, detail}) => ({
    src, thumb, label, video, still, detail,
  }));
  return record;
}

export default function projectCatalog() {
  return {
    name: 'portfolio-catalog',
    enforce: 'pre',
    transform(source, id) {
      if (!/\/(archive|portfolio)Content\.js\?catalog$/.test(id)) return;
      const start = source.indexOf('[');
      const end = source.lastIndexOf('];') + 1;
      const records = JSON.parse(source.slice(start, end));
      return { code: source.slice(0, start) + JSON.stringify(records.map(previewRecord)) + source.slice(end), map: null };
    },
  };
}
