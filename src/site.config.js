// 站点栏目配置。新增栏目时：在 sections 里登记，在 src/sections/ 下建对应文件夹，
// 再在 src/pages/HomePage.jsx 里加一个板块。
export const sections = [
  { id: 'novels', title: '小说', href: '/novels/' },
  { id: 'projects', title: '项目', href: '/#projects' },
];

// 「小说」页面列出的作品，按显示顺序排列。新写一部作品时在这里加一项。
export const novels = [
  { id: 'trilogy', title: '科幻三部曲', href: '/trilogy/', description: '《黄道314.159号》《无岸之海》《视界》' },
];

// 首页「项目」板块展示的仓库，按显示顺序排列。列表为空时板块显示「暂无内容」。description 和 language 可省略。
export const projects = [
  // 示例：
  // { name: 'repo-name', url: 'https://github.com/physics31415926/repo-name', description: '一句话简介', language: 'Python' },
];