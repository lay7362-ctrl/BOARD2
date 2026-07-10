const submitBtn   = document.getElementById('submitBtn');
const titleInput  = document.getElementById('titleInput');
const contentInput= document.getElementById('contentInput');
const board       = document.getElementById('board');
const postCount   = document.getElementById('postCount');

let posts = JSON.parse(localStorage.getItem('posts') || '[]');

function formatDate(isoString) {
  const d = new Date(isoString);
  const now = new Date();
  const diff = Math.floor((now - d) / 1000);
  if (diff < 60)  return '방금 전';
  if (diff < 3600) return `${Math.floor(diff/60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff/3600)}시간 전`;
  return `${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())}`;
}
const pad = n => String(n).padStart(2, '0');

function escapeHtml(str) {
  return str
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function updateCount() {
  postCount.textContent = `${posts.length}개의 게시글`;
}

function renderPosts() {
  board.innerHTML = '';
  updateCount();

  if (posts.length === 0) {
    board.innerHTML = `
      <div class="flex flex-col items-center justify-center py-20 text-slate-300 space-y-3">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-14 h-14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-3-3v6M3 8l1.5-1.5A2 2 0 016 6h12a2 2 0 011.414.586L21 8M3 8v10a2 2 0 002 2h14a2 2 0 002-2V8M3 8h18"/>
        </svg>
        <p class="text-sm font-medium">아직 작성된 게시글이 없습니다</p>
        <p class="text-xs">첫 번째 글을 남겨 보세요!</p>
      </div>`;
    return;
  }

  posts.slice().reverse().forEach((post, idx) => {
    const card = document.createElement('article');
    card.className = 'post-card bg-white/80 backdrop-blur-sm border border-white rounded-2xl shadow-md shadow-indigo-50 p-5 hover:shadow-lg hover:shadow-indigo-100/60 transition-shadow duration-200';
    card.style.animationDelay = `${idx * 40}ms`;
    card.innerHTML = `
      <div class="flex items-start justify-between gap-3">
        <div class="flex-1 min-w-0">
          <h3 class="text-base font-semibold text-slate-800 truncate">${escapeHtml(post.title)}</h3>
          <p class="mt-2 text-sm text-slate-500 leading-relaxed whitespace-pre-wrap">${escapeHtml(post.content)}</p>
        </div>
      </div>
      <div class="mt-4 flex items-center justify-between">
        <span class="text-xs text-slate-300 font-medium">${formatDate(post.date)}</span>
        <button
          class="delete-btn text-xs text-slate-300 hover:text-red-400 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors duration-150 flex items-center gap-1"
          data-id="${post.id}"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7h6m2 0a1 1 0 00-1-1h-4a1 1 0 00-1 1m-4 0h10"/>
          </svg>
          삭제
        </button>
      </div>`;
    board.appendChild(card);
  });

  board.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => deletePost(Number(btn.dataset.id)));
  });
}

function showToast(msg) {
  const t = document.createElement('div');
  t.className = 'toast fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-sm font-medium px-5 py-2.5 rounded-full shadow-xl z-50';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

function addPost() {
  const title   = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (!title || !content) {
    showToast('제목과 내용을 모두 입력해 주세요 ✏️');
    return;
  }

  posts.push({ id: Date.now(), title, content, date: new Date().toISOString() });
  savePosts();
  renderPosts();
  titleInput.value = '';
  contentInput.value = '';
  showToast('게시글이 등록됐습니다 🎉');
}

function deletePost(id) {
  posts = posts.filter(p => p.id !== id);
  savePosts();
  renderPosts();
  showToast('게시글을 삭제했습니다');
}

function savePosts() {
  localStorage.setItem('posts', JSON.stringify(posts));
}

submitBtn.addEventListener('click', addPost);

// Enter(Ctrl+Enter) 단축키
contentInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.ctrlKey) addPost();
});

renderPosts();
