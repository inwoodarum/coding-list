const store = {
  data: null,
  selectedId: null,
  searchQuery: '',
  statusFilter: '',
  categoryFilter: '',
};

const RECENT_KEY = 'coding-list:recent-pages';
const RECENT_MAX = 5;

const saveRecentPage = (id) => {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const ids = raw ? JSON.parse(raw) : [];
    const filtered = ids.filter(i => i !== id);
    filtered.unshift(id);
    localStorage.setItem(RECENT_KEY, JSON.stringify(filtered.slice(0, RECENT_MAX)));
  } catch (e) {
    console.warn('[CodingList] 최근 본 페이지 저장 실패:', e);
  }
};

const getRecentPages = () => {
  if (!store.data) return [];
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const ids = JSON.parse(raw);
    return ids
      .map(id => store.data.pages.find(p => p.id === id))
      .filter(Boolean);
  } catch (e) {
    console.warn('[CodingList] 최근 본 페이지 로드 실패:', e);
    return [];
  }
};

const fetchData = async () => {
  const res = await fetch(__BASE_PATH__ + '/data/pages.json');
  if (!res.ok) throw new Error('데이터 로드 실패');
  store.data = await res.json();
};

const getCategories = () => {
  if (!store.data) return [];
  return [...new Set(store.data.pages.map(p => p.category))];
};

const getFilteredPages = () => {
  if (!store.data) return [];
  return store.data.pages.filter(page => {
    const matchSearch = page.name.toLowerCase().includes(store.searchQuery.toLowerCase());
    const matchStatus = !store.statusFilter || page.status === store.statusFilter;
    const matchCategory = !store.categoryFilter || page.category === store.categoryFilter;
    return matchSearch && matchStatus && matchCategory;
  });
};

const getPageById = (id) => store.data?.pages.find(p => p.id === id) ?? null;

const getStats = () => {
  if (!store.data) return { total: 0, done: 0, progress: 0, review: 0, fix: 0, wait: 0, pct: 0 };
  const pages = store.data.pages;
  const total    = pages.length;
  const done     = pages.filter(p => p.status === '완료').length;
  const progress = pages.filter(p => p.status === '진행중').length;
  const review   = pages.filter(p => p.status === '검수중').length;
  const fix      = pages.filter(p => p.status === '수정중').length;
  const wait     = pages.filter(p => p.status === '대기').length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return { total, done, progress, review, fix, wait, pct };
};

export { store, fetchData, getCategories, getFilteredPages, getPageById, getStats, saveRecentPage, getRecentPages };
