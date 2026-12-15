// 站点栏目配置。首页按这里的顺序为每个栏目显示一个方块，导航栏也用这份列表。
// 新增栏目时：在 sections 里登记，在 src/sections/ 下建对应页面，再在 src/main.jsx 里加路由。
export const sections = [
  { id: 'novels', title: '小说', href: '/novels/', image: '/tiles/fiction.svg', english: 'Fiction' },
  { id: 'projects', title: '项目', href: '/projects/', image: '/tiles/projects.svg', english: 'Projects' },
];

// 「小说」页面列出的作品，按显示顺序排列。新写一部作品时在这里加一项。
export const novels = [
  { id: 'trilogy', title: '科幻三部曲', href: '/trilogy/', description: '《黄道314.159号》《无岸之海》《视界》' },
];

// 「项目」页面展示的仓库，按显示顺序排列。列表为空时显示「暂无内容」。description 和 language 可省略。
export const projects = [
  // 示例：
  // { name: 'repo-name', url: 'https://github.com/physics31415926/repo-name', description: '一句话简介', language: 'Python' },
];
