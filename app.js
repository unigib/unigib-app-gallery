const grid = document.querySelector('#app-grid');
const feedback = document.querySelector('#feedback');
const count = document.querySelector('#app-count');
const search = document.querySelector('#search');
const topicFilters = document.querySelector('#topic-filters');
let apps = [];
let selectedCategory = '';

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function validateApps(data) {
  if (!Array.isArray(data)) throw new Error('The app list must be an array.');
  data.forEach((app, index) => {
    if (!app || typeof app !== 'object' ||
        !['name', 'category', 'description', 'url', 'repository', 'image'].every(
          key => typeof app[key] === 'string' && app[key].trim()
        ) || !isHttpUrl(app.url) || !isHttpUrl(app.repository)) {
      throw new Error(`App ${index + 1} has missing fields or invalid links.`);
    }
  });
  return data;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function externalLink(href, className, text) {
  const link = element('a', className, text);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function createCard(app, index) {
  const card = element('article', 'app-card');
  const preview = externalLink(app.url, 'preview', '');
  preview.setAttribute('aria-label', `Open ${app.name}`);
  const image = element('img', 'preview-image');
  image.src = app.image;
  image.alt = `Screenshot of ${app.name}`;
  image.loading = 'lazy';
  image.addEventListener('error', () => {
    image.remove();
    preview.append(element('span', 'image-fallback', 'Screenshot unavailable'));
  });
  preview.append(image, element('span', 'preview-arrow', '↗'));

  const content = element('div', 'card-content');
  const meta = element('div', 'card-meta');
  meta.append(element('span', '', app.category), element('span', '', String(index + 1).padStart(2, '0')));
  const heading = element('h3', '', app.name);
  const description = element('p', 'card-description', app.description);
  const actions = element('div', 'card-actions');
  actions.append(
    externalLink(app.url, 'open-app', 'Open app ↗'),
    externalLink(app.repository, 'source-link', 'View source ↗')
  );
  content.append(meta, heading, description, actions);
  card.append(preview, content);
  return card;
}

function render() {
  const query = search.value.trim().toLowerCase();
  const matches = apps.filter(app =>
    (!selectedCategory || app.category === selectedCategory) &&
    [app.name, app.category, app.description].some(value => value.toLowerCase().includes(query))
  );
  grid.replaceChildren(...matches.map(app => createCard(app, apps.indexOf(app))));
  count.textContent = String(matches.length).padStart(2, '0');
  feedback.textContent = matches.length ? '' : (query || selectedCategory ? 'No tools match your search and topic. Try another search or topic.' : 'No learning tools have been added yet.');
  feedback.hidden = matches.length > 0;
}

function renderTopics() {
  const categories = ['', ...new Set(apps.map(app => app.category))];
  topicFilters.replaceChildren(...categories.map(category => {
    const button = element('button', 'topic-filter', category || 'All topics');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(category === selectedCategory));
    button.addEventListener('click', () => {
      selectedCategory = category;
      topicFilters.querySelectorAll('button').forEach(item => {
        item.setAttribute('aria-pressed', String(item === button));
      });
      render();
    });
    return button;
  }));
}

search.addEventListener('input', render);
document.addEventListener('keydown', event => {
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey &&
      !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    search.focus();
  }
});

async function loadApps() {
  try {
    const response = await fetch('apps.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Unable to load apps.json (HTTP ${response.status}).`);
    apps = validateApps(await response.json());
    search.disabled = false;
    renderTopics();
    render();
  } catch (error) {
    console.error('Unable to load the app gallery:', error);
    feedback.hidden = false;
    feedback.textContent = 'Could not load the collection. Please check apps.json and try again.';
  }
}

loadApps();
