import { getPageById, store } from './store.js';

const showToast = (msg) => {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('is-show');
  setTimeout(() => toast.classList.remove('is-show'), 2000);
};

const copyUrl = () => {
  const page = getPageById(store.selectedId);
  if (!page) return;
  const url = `${location.origin}${__BASE_PATH__}${page.url}`;
  navigator.clipboard.writeText(url)
    .then(() => showToast('URL이 복사되었습니다.'))
    .catch(() => showToast('복사에 실패했습니다.'));
};

const openNewTab = () => {
  const page = getPageById(store.selectedId);
  if (!page) return;
  window.open(__BASE_PATH__ + page.url, '_blank');
};

const goPage = () => {
  const page = getPageById(store.selectedId);
  if (!page) return;
  location.href = __BASE_PATH__ + page.url;
};

const bindPreviewActions = () => {
  document.getElementById('btnCopyUrl').addEventListener('click', copyUrl);
  document.getElementById('btnNewTab').addEventListener('click', openNewTab);
  document.getElementById('btnGoPage').addEventListener('click', goPage);
};

export { bindPreviewActions };
