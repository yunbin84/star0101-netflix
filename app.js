const API_KEY = '51d515b8566eb352044616d313bd4402';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/';

let allMovies = [];

// 헤더 스크롤 효과
window.addEventListener('scroll', () => {
  document.getElementById('header').classList.toggle('scrolled', window.scrollY > 50);
});

// 스켈레톤 렌더링
function renderSkeletons(containerId, count = 10) {
  const row = document.getElementById(containerId);
  row.innerHTML = Array(count).fill(0).map(() =>
    `<div class="skeleton skeleton-card"></div>`
  ).join('');
}

// 영화 카드 생성
function createCard(movie) {
  const card = document.createElement('div');
  card.className = 'movie-card';
  card.onclick = () => openModal(movie);

  const posterUrl = movie.poster_path
    ? `${IMG_BASE}w342${movie.poster_path}`
    : 'https://via.placeholder.com/342x513/2a2a2a/888?text=No+Image';

  const score = Math.round(movie.vote_average * 10);

  card.innerHTML = `
    <img src="${posterUrl}" alt="${movie.title}" loading="lazy" />
    <div class="movie-card-info">
      <div class="movie-card-title">${movie.title}</div>
      <div class="movie-card-score">일치 ${score}%</div>
    </div>
  `;
  return card;
}

// 히어로 배너 설정
function setHero(movie) {
  const bg = document.getElementById('hero-bg');
  if (movie.backdrop_path) {
    bg.style.backgroundImage = `url(${IMG_BASE}original${movie.backdrop_path})`;
  }
  document.getElementById('hero-title').textContent = movie.title;
  document.getElementById('hero-rating').innerHTML =
    `<span class="star">★</span> ${movie.vote_average.toFixed(1)} / 10`;
  document.getElementById('hero-overview').textContent =
    movie.overview || '줄거리 정보가 없습니다.';
  document.getElementById('hero-btn').onclick = () => openModal(movie);
}

// 영화 목록 렌더링
function renderMovies(movies, containerId) {
  const row = document.getElementById(containerId);
  row.innerHTML = '';
  movies.forEach(m => row.appendChild(createCard(m)));
}

// 슬라이드 버튼
function slide(rowId, dir) {
  const row = document.getElementById(rowId);
  const cardWidth = row.querySelector('.movie-card')?.offsetWidth || 180;
  row.scrollBy({ left: dir * (cardWidth + 8) * 3, behavior: 'smooth' });
}

// 모달 열기
function openModal(movie) {
  document.getElementById('modal-overlay').classList.add('active');

  const backdropUrl = movie.backdrop_path
    ? `${IMG_BASE}w780${movie.backdrop_path}`
    : (movie.poster_path ? `${IMG_BASE}w780${movie.poster_path}` : '');

  document.getElementById('modal-img').src = backdropUrl;
  document.getElementById('modal-img').alt = movie.title;
  document.getElementById('modal-title').textContent = movie.title;

  const score = Math.round(movie.vote_average * 10);
  const year = movie.release_date?.slice(0, 4) || '';
  document.getElementById('modal-meta').innerHTML = `
    <span class="green">일치 ${score}%</span>
    <span>${year}</span>
    <span>★ ${movie.vote_average.toFixed(1)}</span>
    <span>투표 수: ${movie.vote_count.toLocaleString()}</span>
  `;
  document.getElementById('modal-overview').textContent =
    movie.overview || '줄거리 정보가 없습니다.';
}

// 모달 닫기
function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
}

document.getElementById('modal-overlay').addEventListener('click', e => {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
});

// API 호출
async function fetchMovies() {
  renderSkeletons('movie-row');
  renderSkeletons('top-row');

  try {
    const res = await fetch(
      `${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=1`
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    allMovies = data.results;

    if (!allMovies.length) throw new Error('영화 데이터가 없습니다.');

    const withBackdrop = allMovies.filter(m => m.backdrop_path);
    const heroMovie = withBackdrop.length
      ? withBackdrop[Math.floor(Math.random() * withBackdrop.length)]
      : allMovies[0];
    setHero(heroMovie);

    renderMovies(allMovies, 'movie-row');

    const sorted = [...allMovies].sort((a, b) => b.vote_average - a.vote_average);
    renderMovies(sorted, 'top-row');

  } catch (err) {
    console.error(err);
    ['movie-row', 'top-row'].forEach(id => {
      document.getElementById(id).innerHTML =
        `<p class="error-msg">영화를 불러오는 데 실패했습니다: ${err.message}</p>`;
    });
  }
}

fetchMovies();
