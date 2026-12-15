// 站点栏目配置。新增栏目时：在 sections 里登记，在 src/sections/ 下建对应文件夹，
// 再在 src/pages/HomePage.jsx 里加一个板块。
export const sections = [
  { id: 'trilogy', title: '三部曲', href: '/trilogy/' },
  { id: 'projects', title: '项目', href: '/#projects' },
];

// 首页「项目」板块展示的仓库。按显示顺序排列，description 为空时不显示简介。
export const projects = [
  {
    name: 'fl-plugin-upgrade-workflow',
    url: 'https://github.com/physics31415926/fl-plugin-upgrade-workflow',
    description: 'Configurable vLLM Plugin FL upgrade workflow with parallel backend validation and local dashboard',
    language: 'Python',
  },
  {
    name: 'DD2437_ANN',
    url: 'https://github.com/physics31415926/DD2437_ANN',
    description: 'ANN_group',
    language: 'Jupyter Notebook',
  },
];
