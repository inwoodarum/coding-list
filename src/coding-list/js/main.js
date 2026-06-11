import { fetchData, store } from './store.js';
import { renderStats, renderCategoryFilter, renderPageNav, renderRecentPages, selectPage } from './render.js';
import { bindFilters } from './filter.js';
import { bindPreviewActions } from './preview.js';

const init = async () => {
  try {
    await fetchData();
    renderStats();
    renderCategoryFilter();
    renderRecentPages();
    renderPageNav();
    bindFilters();
    bindPreviewActions();
    if (store.data?.pages.length > 0) {
      selectPage(store.data.pages[0].id);
    }
  } catch (err) {
    console.error('[CodingList] 초기화 실패:', err);
    const nav = document.getElementById('pageNav');
    if (nav) nav.innerHTML = '<p class="no-result">데이터를 불러올 수 없습니다.</p>';
  }
};

init();
