/* ==========================================================================
   main.js —— 所有页面共用的脚本
   --------------------------------------------------------------------------
     1. 图标库 ICONS
     2. 顶部悬浮导航栏（菜单 = 功能分区 + 相册 + 关于）
     3. 页脚、返回顶部
     4. 深色 / 浅色模式
     5. 卡片模板 featureCard() / postItem()
     6. 元素进入屏幕时的淡入动画
   每个页面都要在 <body> 末尾引入，且放在 config.js 之后。
   ========================================================================== */

/* ---------- 1. 图标库 ----------
   24x24 线条图标，颜色跟随文字。新增：名字: '<path d="..."/>'
   （可以去 https://lucide.dev 复制 path） */
const ICONS = {
  game:  '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r=".8"/><circle cx="18" cy="13.5" r=".8"/>',
  quiz:  '<circle cx="12" cy="12" r="10"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><circle cx="12" cy="17.5" r=".6"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  book:  '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
  tool:  '<path d="M14.7 6.3a4 4 0 0 0 5 5L22 14l-8 8-2.3-2.3a4 4 0 0 0-5-5L2 10l8-8z"/>',
  star:  '<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/>',
  heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>',
  spark: '<path d="M12 2v6M12 16v6M2 12h6M16 12h6M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  arrow: '<path d="M7 17L17 7M8 7h9v9"/>',
  play:  '<path d="M7 4v16l13-8z" fill="currentColor"/>',
};
const icon = name => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.star}</svg>`;

/* ---------- 2. 导航栏 ----------
   菜单 = CATEGORIES 自动生成 + EXTRA_NAV 里的固定页面 */
const EXTRA_NAV = [
  ["相册", "gallery.html"],
  ["关于", "about.html"],
];
const NAV = [...CATEGORIES.map(c => [c.name, `category.html?c=${c.id}`]), ...EXTRA_NAV];
const here = (location.pathname.split('/').pop() || 'index.html') + location.search;

document.body.insertAdjacentHTML('afterbegin', `
<header class="nav">
  <a class="logo" href="index.html"><span class="logo-badge">${SITE.short}</span><b>${SITE.name}</b></a>
  <ul id="menu">
    ${NAV.map(([t, h]) => `<li><a href="${h}" class="${h === here ? 'active' : ''}">${t}</a></li>`).join('')}
  </ul>
  <div class="nav-right">
    <button id="theme" class="pill-btn" aria-label="切换深色模式">深色</button>
    <!-- 手机端菜单按钮 -->
    <button class="pill-btn menu-btn" onclick="document.getElementById('menu').classList.toggle('open')">菜单</button>
  </div>
</header>`);

/* ---------- 3. 页脚 + 返回顶部 ---------- */
document.body.insertAdjacentHTML('beforeend', `
<footer class="foot">
  <div class="foot-big">${SITE.name}</div>
  <div class="foot-row">
    <span>© ${new Date().getFullYear()} ${SITE.author}</span>
    <span><a href="archive.html">文章归档</a><a href="gallery.html">相册</a><a href="about.html">关于</a><a href="feedback.html">写反馈</a></span>
  </div>
</footer>
<button id="top" aria-label="返回顶部" onclick="scrollTo({top: 0, behavior: 'smooth'})">↑</button>`);
addEventListener('scroll', () => {
  document.getElementById('top').classList.toggle('show', scrollY > 500);
  document.querySelector('.nav').classList.toggle('scrolled', scrollY > 20);   // 滚动后导航栏加阴影
});

/* ---------- 4. 深色模式（<html class="dark">，颜色在 style.css 第 01 节） ---------- */
const root = document.documentElement;
const themeBtn = document.getElementById('theme');
function applyTheme(dark) {
  root.classList.toggle('dark', dark);
  themeBtn.textContent = dark ? '浅色' : '深色';
  try { localStorage.theme = dark ? 'dark' : 'light'; } catch (e) {}
}
let savedTheme; try { savedTheme = localStorage.theme; } catch (e) {}
applyTheme(savedTheme === 'dark');
themeBtn.onclick = () => applyTheme(!root.classList.contains('dark'));

/* ---------- 5. 卡片模板 ---------- */
const postUrl = p => `post.html?p=${encodeURIComponent(p.file)}`;
const catOf = id => CATEGORIES.find(c => c.id === id) || { name: '未分区', icon: 'star' };

// 功能卡片（首页“全部功能”、分区页）
const featureCard = f => `
<a class="fcard reveal" href="${f.url}">
  <div class="fcard-cover">
    ${icon(catOf(f.cat).icon)}
    ${f.cover ? `<img src="${f.cover}" alt="" loading="lazy" onerror="this.remove()">` : ''}
    ${f.hot ? '<span class="badge">推荐</span>' : ''}
  </div>
  <div class="fcard-body">
    <div class="fcard-meta"><span class="chip-sm">${catOf(f.cat).name}</span><time>${f.date}</time></div>
    <h3>${f.name}</h3>
    <p>${f.desc || ''}</p>
  </div>
  <span class="fcard-go">${icon('arrow')}</span>
</a>`;

// 文章条目（首页折叠区）
const postItem = p => `
<li><a href="${postUrl(p)}"><time>${p.date}</time><span>${p.title}</span><small>${p.tags.join(' / ')}</small></a></li>`;

/* ---------- 6. 进入屏幕时淡入 ----------
   给任何元素加 class="reveal"，滚动到它时会从下往上淡入。
   动态生成的元素调用 observeReveal() 重新扫描一次。 */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealObserver.unobserve(e.target); } });
}, { threshold: 0.12 });
function observeReveal() { document.querySelectorAll('.reveal:not(.in)').forEach(el => revealObserver.observe(el)); }
observeReveal();
