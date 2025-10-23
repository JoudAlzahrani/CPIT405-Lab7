// CPIT-405 Lab 7 — Unsplash API via XHR, fetch (Promises), and fetch (async/await)
const UI = {
  accessKey: document.getElementById('accessKey'),
  query: document.getElementById('query'),
  perPage: document.getElementById('perPage'),
  methodRadios: document.querySelectorAll('input[name="method"]'),
  btnSearch: document.getElementById('btnSearch'),
  btnPrev: document.getElementById('btnPrev'),
  btnNext: document.getElementById('btnNext'),
  btnSaveKey: document.getElementById('btnSaveKey'),
  btnClearKey: document.getElementById('btnClearKey'),
  grid: document.getElementById('grid'),
  status: document.getElementById('status'),
  cardTpl: document.getElementById('card-template')
};

const API_BASE = 'https://api.unsplash.com/search/photos';

let state = {
  page: 1,
  totalPages: 0,
  method: 'xhr',
  lastQuery: ''
};

// Restore saved key (optional)
(function init() {
  const saved = localStorage.getItem('unsplash_access_key');
  if (saved) UI.accessKey.value = saved;

  UI.methodRadios.forEach(r => {
    r.addEventListener('change', () => state.method = r.value);
    if (r.checked) state.method = r.value;
  });

  // Buttons
  UI.btnSearch.addEventListener('click', () => search(1));
  UI.btnPrev.addEventListener('click', () => changePage(-1));
  UI.btnNext.addEventListener('click', () => changePage(+1));
  UI.btnSaveKey.addEventListener('click', () => {
    if (UI.accessKey.value.trim()) {
      localStorage.setItem('unsplash_access_key', UI.accessKey.value.trim());
      toast('Access Key saved locally ✅');
    } else {
      toast('Paste your Access Key first.');
    }
  });
  UI.btnClearKey.addEventListener('click', () => {
    localStorage.removeItem('unsplash_access_key');
    UI.accessKey.value = '';
    toast('Access Key cleared.');
  });

  // Keyboard events
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); search(1); }
    else if (e.key === 'Escape') { UI.query.value = ''; UI.query.focus(); }
    else if (e.key === 'ArrowRight') { changePage(+1); }
    else if (e.key === 'ArrowLeft') { changePage(-1); }
  });

  // Simple mouse event: highlight selected card
  UI.grid.addEventListener('click', (e) => {
    const card = e.target.closest('.card');
    if (!card) return;
    UI.grid.querySelectorAll('.card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
  });

  // Placeholder intro
  toast('Paste your Access Key, type a query, then press Enter.');
})();

function headers(key) {
  return {
    'Authorization': `Client-ID ${key}`,
    'Accept-Version': 'v1'
  };
}

function buildURL(q, page, perPage) {
  const url = new URL(API_BASE);
  url.searchParams.set('query', q);
  url.searchParams.set('page', page);
  url.searchParams.set('per_page', perPage);
  return url.toString();
}

function search(resetToPage=1){
  const key = UI.accessKey.value.trim();
  const q = UI.query.value.trim();
  const perPage = Math.max(1, Math.min(30, Number(UI.perPage.value) || 12));

  if (!key) return toast('Please paste your Unsplash Access Key.');
  if (!q) return toast('Type a search term.');

  if (resetToPage === 1) state.page = 1;
  const url = buildURL(q, state.page, perPage);

  UI.status.textContent = `Searching "${q}" via ${state.method.toUpperCase()}…`;
  UI.grid.innerHTML = '';
  disablePaging(true);

  if (state.method === 'xhr') {
    xhrRequest(url, key).then(renderResults).catch(handleError);
  } else if (state.method === 'fetch') {
    fetchRequest(url, key).then(renderResults).catch(handleError);
  } else {
    fetchAsync(url, key).then(renderResults).catch(handleError);
  }

  state.lastQuery = q;
}

function changePage(delta){
  const next = state.page + delta;
  if (next < 1 || (state.totalPages && next > state.totalPages)) return;
  state.page = next;
  search(0);
}

function xhrRequest(url, key){
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url);
    const h = headers(key);
    Object.keys(h).forEach(k => xhr.setRequestHeader(k, h[k]));
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try { resolve(JSON.parse(xhr.responseText)); }
        catch(e){ reject(e); }
      } else {
        reject(new Error(`XHR error ${xhr.status}: ${xhr.responseText}`));
      }
    };
    xhr.onerror = () => reject(new Error('Network error (XHR).'));
    xhr.send();
  });
}

function fetchRequest(url, key){
  return fetch(url, { headers: headers(key) })
    .then(res => {
      if (!res.ok) throw new Error(`Fetch error ${res.status}`);
      return res.json();
    });
}

async function fetchAsync(url, key){
  const res = await fetch(url, { headers: headers(key) });
  if (!res.ok) throw new Error(`Async fetch error ${res.status}`);
  return res.json();
}

function renderResults(data){
  const { total, total_pages, results } = data;
  state.totalPages = total_pages || 0;
  UI.status.textContent = `Found ${total} photos • Page ${state.page} / ${state.totalPages || '?'}`;
  disablePaging(false);

  if (!results || results.length === 0){
    UI.grid.innerHTML = '<p style="opacity:.8">No results. Try another keyword.</p>';
    return;
  }

  const frag = document.createDocumentFragment();
  for (const photo of results){
    const card = UI.cardTpl.content.firstElementChild.cloneNode(true);

    const link = card.querySelector('.imgwrap');
    const img = card.querySelector('img');
    const author = card.querySelector('.author');
    const open = card.querySelector('.download');

    // Set attributes
    link.href = photo.links && photo.links.html ? photo.links.html : photo.urls?.full || '#';
    img.src = photo.urls && (photo.urls.small || photo.urls.thumb || photo.urls.regular);
    img.alt = photo.alt_description || `Photo by ${photo.user?.name || 'Unknown'} on Unsplash`;
    img.loading = 'lazy';

    author.textContent = photo.user?.name || 'Unknown';
    author.href = photo.user?.links?.html || '#';
    open.href = photo.links?.html || '#';

    frag.appendChild(card);
  }
  UI.grid.appendChild(frag);
}

function handleError(err){
  console.error(err);
  UI.status.textContent = `Error: ${err.message}`;
  disablePaging(true);
}

function disablePaging(isDisabled){
  UI.btnPrev.disabled = isDisabled || state.page <= 1;
  UI.btnNext.disabled = isDisabled || (state.totalPages && state.page >= state.totalPages);
}

function toast(msg){
  UI.status.textContent = msg;
}
