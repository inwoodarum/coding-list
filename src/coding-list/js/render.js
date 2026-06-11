import { store, getCategories, getFilteredPages, getPageById, getStats, saveRecentPage, getRecentPages } from './store.js';

const el = (id) => document.getElementById(id);

const renderStats = () => {
  const { total, done, progress, review, fix, wait, pct } = getStats();
  el('headerProject').textContent = store.data?.project ?? '';
  el('headerStats').innerHTML = `
    <div class="stat-item">
      <span class="stat-label">전체</span>
      <span class="stat-value">${total}</span>
    </div>
    <div class="stat-item">
      <span class="stat-label">완료</span>
      <span class="stat-value done">${done}</span>
    </div>
    <div class="stat-item">
      <span class="stat-label">진행중</span>
      <span class="stat-value progress">${progress}</span>
    </div>
    <div class="stat-item">
      <span class="stat-label">검수중</span>
      <span class="stat-value review">${review}</span>
    </div>
    <div class="stat-item">
      <span class="stat-label">수정중</span>
      <span class="stat-value fix">${fix}</span>
    </div>
    <div class="stat-item">
      <span class="stat-label">대기</span>
      <span class="stat-value wait">${wait}</span>
    </div>
    <div class="progress-bar-wrap">
      <div class="progress-bar">
        <div class="progress-bar-fill" style="width:${pct}%"></div>
      </div>
      <span class="progress-pct">${pct}%</span>
    </div>
  `;
};

const renderCategoryFilter = () => {
  const categories = getCategories();
  const select = el('categoryFilter');
  const currentVal = select.value;
  const options = categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
  select.innerHTML = `<option value="">전체 카테고리</option>${options}`;
  select.value = currentVal;
};

const renderPageNav = () => {
  const filtered = getFilteredPages();
  const nav = el('pageNav');

  if (filtered.length === 0) {
    nav.innerHTML = '<p class="no-result">검색 결과가 없습니다.</p>';
    return;
  }

  const grouped = filtered.reduce((acc, page) => {
    if (!acc[page.category]) acc[page.category] = [];
    acc[page.category].push(page);
    return acc;
  }, {});

  nav.innerHTML = Object.entries(grouped).map(([cat, pages]) => `
    <div class="category-group">
      <div class="category-title">${cat}</div>
      ${pages.map(page => `
        <div
          class="page-item${page.id === store.selectedId ? ' is-active' : ''}"
          data-id="${page.id}"
          role="button"
          tabindex="0"
        >
          <span class="page-item-name">${page.name}</span>
          <span class="status-badge" data-status="${page.status}">${page.status}</span>
        </div>
      `).join('')}
    </div>
  `).join('');

  nav.querySelectorAll('.page-item').forEach(item => {
    item.addEventListener('click', () => selectPage(Number(item.dataset.id)));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') selectPage(Number(item.dataset.id));
    });
  });
};

const renderDetail = () => {
  const page = getPageById(store.selectedId);
  const detailWrap = el('detailPanelWrap');
  const emptyEl = el('mainEmpty');
  const frameEl = el('previewFrame');

  if (!page) {
    detailWrap.hidden = true;
    frameEl.hidden = true;
    return;
  }

  detailWrap.hidden = false;
  emptyEl.hidden = true;
  frameEl.hidden = false;

  el('detailName').textContent = page.name;
  const badge = el('detailBadge');
  badge.textContent = page.status;
  badge.dataset.status = page.status;

  el('detailMeta').innerHTML = [
    ['페이지명', page.name],
    ['파일명', page.filename],
    ['URL', page.url],
    ['상태', page.status],
    ['작업일', page.date || '-'],
    ['담당자', page.author || '-'],
    ['비고', page.note || '-'],
    ['카테고리', page.category],
  ].map(([label, value]) => `
    <div class="meta-item">
      <dt class="meta-label">${label}</dt>
      <dd class="meta-value${value === '-' ? ' empty' : ''}">${value}</dd>
    </div>
  `).join('');

  el('previewUrlText').textContent = page.url;
  el('previewFrame').src = __BASE_PATH__ + page.url;
};

const renderRecentPages = () => {
  const section = el('recentSection');
  if (!section) return;
  const pages = getRecentPages();

  if (pages.length === 0) {
    section.innerHTML = `
      <div class="recent-header">최근 본 페이지</div>
      <p class="recent-empty">최근 본 페이지가 없습니다.</p>
    `;
    return;
  }

  section.innerHTML = `
    <div class="recent-header">최근 본 페이지</div>
    <div class="recent-list">
      ${pages.map(page => `
        <div
          class="page-item${page.id === store.selectedId ? ' is-active' : ''}"
          data-id="${page.id}"
          role="button"
          tabindex="0"
        >
          <span class="page-item-name">${page.name}</span>
          <span class="status-badge" data-status="${page.status}">${page.status}</span>
        </div>
      `).join('')}
    </div>
  `;

  section.querySelectorAll('.page-item').forEach(item => {
    item.addEventListener('click', () => selectPage(Number(item.dataset.id)));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') selectPage(Number(item.dataset.id));
    });
  });
};

const selectPage = (id) => {
  store.selectedId = id;
  saveRecentPage(id);
  renderPageNav();
  renderRecentPages();
  renderDetail();
};

export { renderStats, renderCategoryFilter, renderPageNav, renderRecentPages, renderDetail, selectPage };
