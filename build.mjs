import { readFile, writeFile } from 'node:fs/promises';

const content = JSON.parse(await readFile(new URL('./content/restaurant.json', import.meta.url), 'utf8'));
const template = await readFile(new URL('./src/index.html', import.meta.url), 'utf8');

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (value) => value.replace(/[&<>"']/g, (character) => entities[character]);
const fields = Object.fromEntries(
  Object.entries(content).filter(([, value]) => typeof value === 'string').map(([key, value]) => [key, escape(value)]),
);

const categories = [{ id: 'all', label: 'Все блюда' }, ...content.categories];
const labels = new Map(categories.map(({ id, label }) => [id, label]));

fields.categoryButtons = categories.map(({ id, label }) =>
  `          <button type="button" data-filter="${escape(id)}" aria-controls="dish-list" aria-pressed="${id === 'all'}">${escape(label)}</button>`,
).join('\n');

fields.dishItems = content.dishes.map(({ category, name }) =>
  `          <li class="dish" data-category="${escape(category)}"><span class="dish-category">${escape(labels.get(category))}</span><span class="dish-name">${escape(name)}</span></li>`,
).join('\n');

const route = new URL('https://yandex.ru/maps/2/saint-petersburg/');
route.searchParams.set('mode', 'routes');
route.searchParams.set('rtext', `~${content.coordinates}`);
fields.route = escape(route.href);

const page = template.replace(/{{(\w+)}}/g, (_, field) => {
  if (!Object.hasOwn(fields, field)) throw new Error(`Unknown content field: ${field}`);
  return fields[field];
});

await writeFile(new URL('./docs/index.html', import.meta.url), page);
