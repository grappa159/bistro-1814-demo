import { readFile, writeFile } from 'node:fs/promises';

const [restaurantData, menuData, template] = await Promise.all(
  ['./content/restaurant.json', './content/menu.json', './src/index.html'].map((path) =>
    readFile(new URL(path, import.meta.url), 'utf8'),
  ),
);
const content = JSON.parse(restaurantData);
const menu = JSON.parse(menuData);

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (value) => value.replace(/[&<>"']/g, (character) => entities[character]);
const fields = Object.fromEntries(
  Object.entries(content).filter(([, value]) => typeof value === 'string').map(([key, value]) => [key, escape(value)]),
);
fields.menuNote = escape(menu.menuNote);

const categories = [{ id: 'all', label: 'Все блюда' }, ...menu.categories];
const labels = new Map(categories.map(({ id, label }) => [id, label]));

fields.categoryButtons = categories.map(({ id, label }) =>
  `          <button type="button" data-filter="${escape(id)}" aria-controls="dish-list" aria-pressed="${id === 'all'}">${escape(label)}</button>`,
).join('\n');

fields.dishItems = menu.dishes.map(({ category, name }) =>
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
