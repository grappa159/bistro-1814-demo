'use strict';

const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('#main-nav');

function setNavigationOpen(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}

toggle.hidden = false;
toggle.addEventListener('click', () => setNavigationOpen(!nav.classList.contains('open')));

nav.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !nav.classList.contains('open')) return;

  setNavigationOpen(false);
  const section = document.querySelector(link.hash);
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !nav.classList.contains('open')) return;
  setNavigationOpen(false);
  toggle.focus();
});

document.addEventListener('click', (event) => {
  if (!nav.contains(event.target) && !toggle.contains(event.target)) setNavigationOpen(false);
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach((section) => {
    section.classList.add('watch');
    observer.observe(section);
  });
}

const filters = document.querySelector('.filters');
const dishList = document.querySelector('#dish-list');
const menuStatus = document.querySelector('#menu-status');
const buttons = [...filters.querySelectorAll('button')];
const dishes = [...dishList.querySelectorAll('.dish')];

filters.hidden = false;
filters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-filter]');
  if (!button || button.getAttribute('aria-pressed') === 'true') return;

  const category = button.dataset.filter;
  let visibleCount = 0;

  for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
  for (const dish of dishes) {
    dish.hidden = category !== 'all' && dish.dataset.category !== category;
    if (!dish.hidden) visibleCount += 1;
  }

  menuStatus.textContent = `${button.textContent.trim()}. Показано ${visibleCount} из ${dishes.length} блюд.`;
  if (!reducedMotion.matches) {
    dishList.classList.remove('is-changing');
    void dishList.offsetWidth;
    dishList.classList.add('is-changing');
  }
});

const form = document.querySelector('.booking-form');
const date = document.querySelector('#date');
const time = document.querySelector('#time');
const guests = document.querySelector('#guests');
const bookingStatus = document.querySelector('#booking-status');
const bistroDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' });
const readableDate = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

date.min = bistroDate.format(new Date());

form.addEventListener('input', () => {
  date.min = bistroDate.format(new Date());
  bookingStatus.textContent = '';
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  date.min = bistroDate.format(new Date());
  if (!form.reportValidity()) return;

  const selectedDate = readableDate.format(date.valueAsDate);
  const selectedGuests = guests.selectedOptions[0].textContent;
  bookingStatus.textContent = `${selectedDate} в ${time.value}, ${selectedGuests}. Это демонстрация. Столик можно забронировать по телефону.`;
});

form.querySelector('button[type="submit"]').disabled = false;
