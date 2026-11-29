// 首页渲染与交互。修改资料、分区和功能，请编辑 js/config.js。
const $ = id => document.getElementById(id);

/* ---------- 首屏介绍 ---------- */
// 大标题：{...} 包成 <mark>，样式里是高亮色块
$('label').textContent = SITE.label;
$('headline').innerHTML = SITE.headline.map(l => l.replace(/\{(.+?)\}/g, '<mark>$1</mark>')).join('<br>');
$('slogan').textContent = SITE.slogan;

// 个人简介
$('initial').textContent = Array.from(SITE.author.trim())[0] || '我';
$('avatar').onload = () => { $('avatar').hidden = false; };
if (SITE.avatar) $('avatar').src = SITE.avatar;
$('author').textContent = SITE.author;
$('role').textContent = SITE.role;
$('bio').textContent = SITE.bio;
$('social').innerHTML = Object.entries(SITE.social)
  .map(([t, u]) => `<a href="${u}" target="_blank">${t} ${icon('arrow')}</a>`).join('');

// 数据：功能数 / 分区数 / 运行天数
const days = Math.max(0, Math.floor((Date.now() - new Date(SITE.since)) / 864e5));
$('stats').innerHTML = [
  [FEATURES.length, '个功能'],
  [CATEGORIES.length, '个分区'],
  [days, '天运行'],
].map(([n, t]) => `<div><b data-to="${n}">0</b><span>${t}</span></div>`).join('');
// 数字从 0 滚动到目标值的小动画
document.querySelectorAll('[data-to]').forEach(el => {
  const to = +el.dataset.to, start = performance.now();
  (function step(now) {
    const k = Math.min((now - start) / 900, 1);
    el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  })(start);
});

// 分区快捷入口
$('cats').innerHTML = CATEGORIES.map(c => {
  const n = FEATURES.filter(f => f.cat === c.id).length;
  return `<a href="category.html?c=${c.id}" class="cat">${icon(c.icon)}<b>${c.name}</b><small>${n}</small></a>`;
}).join('');

$('marquee').textContent = SITE.marquee.join('　 /　 ');

/* ---------- 3. 全部功能：筛选 + 搜索 ---------- */
let curCat = 'all', keyword = '';
$('filters').innerHTML = [{ id: 'all', name: '全部' }, ...CATEGORIES]
  .map(c => `<button class="chip ${c.id === 'all' ? 'on' : ''}" data-c="${c.id}">${c.name}</button>`).join('');
$('filters').onclick = e => {
  const c = e.target.dataset.c; if (!c) return;
  curCat = c;
  document.querySelectorAll('.chip').forEach(b => b.classList.toggle('on', b.dataset.c === c));
  renderFeatures();
};
$('search').oninput = e => {
  keyword = e.target.value.trim().toLowerCase();
  renderFeatures();
};
$('search').onkeydown = e => { if (e.key === 'Enter') $('all').scrollIntoView({ behavior: 'smooth' }); };
// 按 / 键聚焦搜索框（在输入框里打字时不触发）
addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('search').focus(); }
});

function renderFeatures() {
  const list = FEATURES
    .filter(f => curCat === 'all' || f.cat === curCat)
    .filter(f => !keyword || (f.name + f.desc + catOf(f.cat).name).toLowerCase().includes(keyword))
    // 排序：推荐（hot）在前，其余按日期新→旧
    .sort((a, b) => (b.hot ? 1 : 0) - (a.hot ? 1 : 0) || b.date.localeCompare(a.date));
  $('feature-count').textContent = list.length;
  $('features').innerHTML = list.map(featureCard).join('')
    || '<p class="empty">这里还空着，敬请期待</p>';
  observeReveal();
}
renderFeatures();

/* ---------- 4. 文章 ---------- */
$('post-count').textContent = POSTS.length;
$('posts').innerHTML = [...POSTS].sort((a, b) => b.date.localeCompare(a.date)).map(postItem).join('');
const fold = document.querySelector('.fold');
fold.addEventListener('toggle', () => fold.querySelector('.fold-btn').textContent = fold.open ? '收起' : '展开');

