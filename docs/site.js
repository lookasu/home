document.querySelector("#copyright-year").textContent = new Date().getFullYear();

const logo = document.querySelector('.logo');
const surprise = document.querySelector('#surprise');

function setDarkMode(dark) {
  document.body.classList.toggle('dark', dark);
  logo.setAttribute('aria-pressed', String(dark));
  if (surprise) surprise.hidden = !dark;
}

logo.disabled = false;
logo.addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark');
  setDarkMode(dark);
  try {
    sessionStorage.setItem('dark', String(dark));
  } catch { /* The toggle still works when storage is blocked. */ }
});

window.addEventListener('pageshow', () => {
  try {
    setDarkMode(sessionStorage.getItem('dark') === 'true');
  } catch { /* Keep the current theme. */ }
});

const menu = document.querySelector('.menu');
const links = document.querySelector('#links');
const overflow = document.querySelector('#overflow');
const mobile = matchMedia('(max-width: 600px)');
const items = Array.from(document.querySelectorAll('#links > *'));
const shortcuts = items.filter(item => item.dataset.priority)
  .sort((a, b) => a.dataset.priority - b.dataset.priority);
const otherLinks = items.filter(item => item.matches('a:not([data-priority])'));

function updateNavigation() {
  menu.hidden = !mobile.matches;
  surprise.tabIndex = mobile.matches ? -1 : 0;
  if (mobile.matches) {
    links.replaceChildren(...shortcuts);
    overflow.replaceChildren(...otherLinks, surprise);
  } else {
    if (overflow.matches(':popover-open')) overflow.hidePopover();
    links.replaceChildren(...items);
  }
}

if (overflow && 'popover' in overflow) {
  updateNavigation();
  mobile.addEventListener('change', updateNavigation);
}
