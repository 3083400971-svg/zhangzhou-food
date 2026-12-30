const filters = document.querySelectorAll('.filter');
const cards = document.querySelectorAll('article[data-category]');
const count = document.getElementById('result-count');
const searchInput = document.getElementById('food-search');
const searchForm = document.getElementById('search-form');
const emptyMessage = document.getElementById('empty-message');

let currentCategory = '全部';
let currentKeyword = '';

function updateResults() {
  let visible = 0;

  cards.forEach(card => {
    const name = card.querySelector('h2').textContent;
    const note = card.querySelector('.info p').textContent;
    const searchText = `${name} ${note}`.toLowerCase();

    const matchesCategory =
      currentCategory === '全部' ||
      card.dataset.category === currentCategory;

    const matchesSearch = searchText.includes(currentKeyword);

    card.hidden = !(matchesCategory && matchesSearch);

    if (!card.hidden) {
      visible++;
      card.querySelector('.num').textContent =
        String(visible).padStart(2, '0');
    }
  });

  const title =
    currentCategory === '全部' ? '全部美食' : currentCategory;

  count.textContent = `${title} · ${visible} 条`;
  emptyMessage.hidden = visible !== 0;
}

filters.forEach(button => {
  button.addEventListener('click', () => {
    currentCategory = button.dataset.category;

    filters.forEach(filter => {
      const selected = filter === button;
      filter.classList.toggle('active', selected);
      filter.setAttribute('aria-pressed', String(selected));
    });

    updateResults();
  });
});

const searchField = document.querySelector('.search-field');
const historyPanel = document.getElementById('search-history');
const historyKey = 'zhangzhou-food-search-history';

let searchHistory = [];

try {
  const saved = JSON.parse(localStorage.getItem(historyKey) || '[]');
  if (Array.isArray(saved)) {
    searchHistory = saved
      .filter(item => typeof item === 'string' && item.trim())
      .slice(0, 10);
  }
} catch {
  searchHistory = [];
}

function closeHistory() {
  historyPanel.hidden = true;
  searchField.classList.remove('history-open');
  searchInput.setAttribute('aria-expanded', 'false');
}

function showHistory() {
  const keyword = searchInput.value.trim().toLowerCase();
  const matches = searchHistory.filter(text =>
    text.toLowerCase().includes(keyword)
  );

  historyPanel.replaceChildren();

  matches.forEach(text => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'history-item';
    button.textContent = text;
    button.addEventListener('click', () => {
      searchInput.value = text;
      searchInput.focus();
      closeHistory();
    });
    historyPanel.appendChild(button);
  });

  const open = matches.length > 0;
  historyPanel.hidden = !open;
  searchField.classList.toggle('history-open', open);
  searchInput.setAttribute('aria-expanded', String(open));
}

function saveHistory(text) {
  if (!text) return;
  searchHistory = [
    text,
    ...searchHistory.filter(
      item => item.toLowerCase() !== text.toLowerCase()
    )
  ].slice(0, 10);

  try {
    localStorage.setItem(historyKey, JSON.stringify(searchHistory));
  } catch {
    // 存储不可用时，仍保留本次页面内的搜索记录。
  }
}

searchInput.addEventListener('focus', showHistory);
searchInput.addEventListener('input', showHistory);

document.addEventListener('click', event => {
  if (!searchField.contains(event.target)) closeHistory();
});

searchField.addEventListener('focusout', event => {
  if (!searchField.contains(event.relatedTarget)) closeHistory();
});

searchField.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeHistory();
});

searchForm.addEventListener('submit', event => {
  event.preventDefault();
  const text = searchInput.value.trim();
  currentKeyword = text.toLowerCase();
  saveHistory(text);
  closeHistory();
  updateResults();
});
