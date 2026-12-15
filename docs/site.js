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
const mobile = matchMedia('(max-width: 600px)');

function updateNavigation() {
  if (mobile.matches) {
    links.popover = 'auto';
    menu.hidden = false;
  } else {
    links.removeAttribute('popover');
    menu.hidden = true;
  }
}

if (links && 'popover' in links) {
  updateNavigation();
  mobile.addEventListener('change', updateNavigation);
}
