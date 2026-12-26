(() => {
  'use strict';
  const search = document.getElementById('lesson-search');
  const topic = document.getElementById('topic-filter');
  const groups = [...document.querySelectorAll('.catalog-group')];
  const status = document.getElementById('catalog-status');
  const clear = document.getElementById('clear-catalog');
  const empty = document.getElementById('catalog-empty');
  const items = new Map(groups.map(group => [group, [...group.querySelectorAll('[data-lesson]')]]));
  const allItems = [...items.values()].flat();
  const text = new Map(allItems.map(item => [item, `${item.textContent} ${item.dataset.keywords}`.toLocaleLowerCase().replace(/\s+/g, ' ')]));
  let savedOpen = null;
  const params = new URLSearchParams(location.search);
  search.value = (params.get('q') || '').slice(0, 160);
  if ([...topic.options].some(option => option.value === params.get('topic'))) topic.value = params.get('topic');

  function filter(updateUrl = true) {
    const words = search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const active = words.length > 0 || topic.value !== '';
    if (active && savedOpen === null) savedOpen = new Map(groups.map(group => [group, group.open]));
    let count = 0, subjects = 0;
    groups.forEach(group => {
      const inTopic = topic.value === '' || group.dataset.topic === topic.value;
      let visible = 0;
      items.get(group).forEach(item => {
        item.hidden = !inTopic || !words.every(word => text.get(item).includes(word));
        if (!item.hidden) visible++;
      });
      group.hidden = visible === 0;
      if (visible > 0) { count += visible; subjects++; }
      const counter = group.querySelector('.catalog-group-count');
      const total = Number(counter.dataset.total);
      const noun = group.dataset.topic === 'ai' ? 'chapter' : 'lesson';
      counter.textContent = active ? `${visible} of ${total}` : `${total} ${noun}${total === 1 ? '' : 's'}`;
      if (active) group.open = visible > 0;
      else if (savedOpen !== null) group.open = savedOpen.get(group);
    });
    if (!active) savedOpen = null;
    status.textContent = active ? `${count} of ${allItems.length} lessons match${subjects ? ` across ${subjects} ${subjects === 1 ? 'topic' : 'topics'}` : ''}` : `${count} lessons across ${subjects} topics`;
    clear.hidden = !active;
    empty.hidden = count !== 0;
    document.getElementById('expand-topics').disabled = count === 0;
    document.getElementById('collapse-topics').disabled = count === 0;
    if (updateUrl) {
      const url = new URL(location.href);
      search.value.trim() ? url.searchParams.set('q', search.value.trim()) : url.searchParams.delete('q');
      topic.value ? url.searchParams.set('topic', topic.value) : url.searchParams.delete('topic');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
  }
  function reset() {
    search.value = '';
    topic.value = '';
    filter();
    search.focus({ preventScroll: true });
  }
  search.addEventListener('input', () => filter());
  topic.addEventListener('change', () => filter());
  clear.addEventListener('click', reset);
  document.getElementById('clear-empty').addEventListener('click', reset);
  document.getElementById('expand-topics').addEventListener('click', () => groups.forEach(group => { if (!group.hidden) group.open = true; }));
  document.getElementById('collapse-topics').addEventListener('click', () => groups.forEach(group => { if (!group.hidden) group.open = false; }));
  document.getElementById('catalog-tools').hidden = false;
  filter(false);
})();
