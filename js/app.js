// ========================================
// StreamFlix — App Logic
// ========================================

// ---- Navbar scroll effect ----
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ---- Hamburger menu ----
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

// ---- Search toggle ----
const searchToggle = document.getElementById('searchToggle');
const searchBox = document.getElementById('searchBox');
const searchInput = document.getElementById('searchInput');

searchToggle.addEventListener('click', () => {
  searchBox.classList.toggle('active');
  if (searchBox.classList.contains('active')) searchInput.focus();
  else searchInput.value = '';
});

searchInput.addEventListener('input', debounce(filterContent, 300));

function filterContent() {
  const q = searchInput.value.toLowerCase().trim();
  document.querySelectorAll('.card').forEach(card => {
    const title = card.dataset.title.toLowerCase();
    card.style.display = (!q || title.includes(q)) ? '' : 'none';
  });
}

// ---- Build cards ----
function buildCard(item) {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.title = item.title;

  const inList = myList.some(m => m.id === item.id);

  card.innerHTML = `
    <div class="card-img-wrap">
      <img src="${item.img}" alt="${item.title}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x170/141414/e50914?text=StreamFlix'" />
      ${item.top10 ? '<span class="top10-badge">TOP 10</span>' : ''}
      <div class="card-hover">
        <button class="hover-play" onclick="playContent('${item.title.replace(/'/g,"\\'")}')"><i class="fas fa-play"></i></button>
        <button class="hover-add ${inList ? 'in-list' : ''}" onclick="toggleList(${item.id})" id="list-btn-${item.id}">
          <i class="fas ${inList ? 'fa-check' : 'fa-plus'}"></i>
        </button>
        <button class="hover-like"><i class="fas fa-thumbs-up"></i></button>
        <button class="hover-info" onclick="showModal('${item.title.replace(/'/g,"\\'")}','${item.desc.replace(/'/g,"\\'")}','${item.img}','${item.duration}','${item.rating}','${item.genre}')">
          <i class="fas fa-chevron-down"></i>
        </button>
        <div class="hover-meta">
          <div class="hover-title">${item.title}</div>
          <div class="hover-tags">
            <span class="match">⭐ ${item.rating}</span>
            <span class="cert">${item.type}</span>
          </div>
          <div class="hover-genre">${item.genre}</div>
        </div>
      </div>
    </div>
    <div class="card-label">${item.title}</div>
  `;
  card.addEventListener('click', (e) => {
    if (!e.target.closest('button')) {
      showModal(item.title, item.desc, item.img, item.duration, item.rating, item.genre);
    }
  });
  return card;
}

function populateRow(rowId, items) {
  const row = document.getElementById(rowId);
  if (!row) return;
  row.innerHTML = '';
  items.forEach(item => row.appendChild(buildCard(item)));
}

// ---- Populate all rows ----
populateRow('trending-row', CONTENT.trending);
populateRow('movies-row', CONTENT.movies);
populateRow('tvshows-row', CONTENT.tvshows);
populateRow('new-row', CONTENT.new);

// ---- My List ----
function toggleList(id) {
  const allContent = [...CONTENT.trending, ...CONTENT.movies, ...CONTENT.tvshows, ...CONTENT.new];
  const item = allContent.find(c => c.id === id);
  if (!item) return;

  const idx = myList.findIndex(m => m.id === id);
  if (idx === -1) {
    myList.push(item);
    showToast(`"${item.title}" added to My List`);
  } else {
    myList.splice(idx, 1);
    showToast(`"${item.title}" removed from My List`);
  }

  // Refresh all add buttons
  document.querySelectorAll(`[id="list-btn-${id}"]`).forEach(btn => {
    const inList = myList.some(m => m.id === id);
    btn.classList.toggle('in-list', inList);
    btn.querySelector('i').className = `fas ${inList ? 'fa-check' : 'fa-plus'}`;
  });

  // Refresh My List row
  const myListRow = document.getElementById('mylist-row');
  if (myList.length === 0) {
    myListRow.innerHTML = `<div class="empty-list"><i class="fas fa-plus-circle"></i><p>Add shows &amp; movies to build your list</p></div>`;
  } else {
    populateRow('mylist-row', myList);
  }
}

// ---- Scroll rows ----
function scrollRow(rowId, dir) {
  const row = document.getElementById(rowId);
  if (row) row.scrollBy({ left: dir * 320, behavior: 'smooth' });
}

// ---- Modal ----
let currentModalTitle = '';
function showModal(title, desc, img, duration, rating, genre) {
  currentModalTitle = title;
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalDesc').textContent = desc;
  document.getElementById('modalImg').src = img;
  document.getElementById('modalImg').alt = title;
  document.getElementById('modalDuration').textContent = duration || '';
  document.getElementById('modalRating').textContent = rating || '';
  document.getElementById('modalGenres').textContent = genre || '';
  document.getElementById('modalPlay').onclick = () => playContent(title);

  const tags = document.getElementById('modalTags');
  tags.innerHTML = `<span class="tag-new">NEW</span><span class="tag-rating">⭐ ${rating}/10</span>`;

  document.getElementById('modal').classList.add('open');
  document.getElementById('modalBackdrop').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal').classList.remove('open');
  document.getElementById('modalBackdrop').classList.remove('open');
  document.body.style.overflow = '';
}

// Close modal on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closePlayer();
  }
});

// ---- Video Player (simulated) ----
let playerInterval = null;
let playerSeconds = 0;
let isPaused = false;

function playContent(title) {
  closeModal();

  // Pick a poster image from trending
  const allContent = [...CONTENT.trending, ...CONTENT.movies, ...CONTENT.tvshows, ...CONTENT.new];
  const item = allContent.find(c => c.title === title) || allContent[0];

  document.getElementById('playerTitle').textContent = title;
  document.getElementById('playerPoster').src = item ? item.img : '';
  document.getElementById('playerBackdrop').classList.add('open');
  document.body.style.overflow = 'hidden';

  playerSeconds = 0;
  isPaused = false;
  document.getElementById('playPauseBtn').querySelector('i').className = 'fas fa-pause';
  clearInterval(playerInterval);
  playerInterval = setInterval(() => {
    if (!isPaused) {
      playerSeconds++;
      updateProgress();
    }
  }, 1000);
}

function closePlayer() {
  document.getElementById('playerBackdrop').classList.remove('open');
  document.body.style.overflow = '';
  clearInterval(playerInterval);
  playerSeconds = 0;
  document.getElementById('progressFill').style.width = '0%';
  document.getElementById('progressThumb').style.left = '0%';
}

function togglePlayPause() {
  isPaused = !isPaused;
  const icon = document.getElementById('playPauseBtn').querySelector('i');
  icon.className = isPaused ? 'fas fa-play' : 'fas fa-pause';
}

function updateProgress() {
  const totalSeconds = 45 * 60;
  const pct = Math.min((playerSeconds / totalSeconds) * 100, 100);
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('progressThumb').style.left = `calc(${pct}% - 6px)`;
  document.getElementById('timeDisplay').textContent =
    `${formatTime(playerSeconds)} / 45:00`;
}

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
}

let isMuted = false;
function toggleMute() {
  isMuted = !isMuted;
  document.getElementById('volumeIcon').className = isMuted ? 'fas fa-volume-mute' : 'fas fa-volume-up';
  document.getElementById('volumeSlider').value = isMuted ? 0 : 80;
}

// ---- Progress bar drag (simulated) ----
const progressBar = document.querySelector('.progress-bar');
if (progressBar) {
  progressBar.addEventListener('click', (e) => {
    const rect = progressBar.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    playerSeconds = Math.floor(pct * 45 * 60);
    updateProgress();
  });
}

// ---- Toast ----
let toastTimeout;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('visible'), 3000);
}

// ---- Utility ----
function debounce(fn, delay) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

// ---- Smooth scroll for nav links ----
document.querySelectorAll('.nav-links a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth' });
    navLinks.classList.remove('open');
  });
});

// ---- Hero "More Info" ----
// (already inline in HTML via onclick)

// ---- Lazy hero parallax ----
window.addEventListener('scroll', () => {
  const heroImg = document.querySelector('.hero-img');
  if (heroImg) {
    heroImg.style.transform = `translateY(${window.scrollY * 0.4}px)`;
  }
}, { passive: true });

