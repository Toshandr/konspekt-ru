function keepLinkVisible(container, link) {
  if (!link || !container.clientHeight) return;

  const viewport = container.getBoundingClientRect();
  const item = link.getBoundingClientRect();
  if (item.top < viewport.top || item.bottom > viewport.bottom) {
    container.scrollTop += item.top - viewport.top - (container.clientHeight - item.height) / 2;
  }
}

function makeCourseOutline(lists) {
  const nav = document.createElement('nav');
  nav.className = 'sidebar';
  nav.setAttribute('aria-label', 'Оглавление курса');
  const outline = document.createElement('ul');
  nav.append(outline);

  for (const list of lists) {
    const heading = list.closest('section')?.querySelector('h2[id]');
    let destination = outline;
    if (heading) {
      const group = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'lecture-group';
      link.href = `#${heading.id}`;
      link.dataset.sectionLink = '';
      link.textContent = heading.textContent;
      destination = document.createElement('ul');
      group.append(link, destination);
      outline.append(group);
    }

    for (const lesson of list.querySelectorAll('a.lesson')) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = lesson.href;
      link.textContent = `${lesson.querySelector('.lesson-number').textContent}. ${lesson.querySelector('strong').textContent}`;
      item.append(link);
      destination.append(item);
    }
  }

  return nav;
}

const root = document.documentElement;
const sidebar = document.querySelector('.lecture-layout > .sidebar');
const header = document.querySelector('.site-header > .wrap');
const title = document.querySelector('main h1');
const courseLists = document.querySelectorAll('.course .lessons');
const mobileScreen = matchMedia('(max-width: 860px)');
let mobilePosition;

if (header && title && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
  const bar = document.createElement('div');
  bar.className = 'mobile-bar';
  bar.innerHTML = `
    <button class="mobile-menu-button" type="button" aria-label="Открыть меню"
            aria-haspopup="dialog" aria-controls="mobile-menu" aria-expanded="false">
      <span class="burger-icon" aria-hidden="true"></span>
    </button>
    <div class="mobile-context">
      <span class="mobile-title"></span>
      <span class="mobile-position"></span>
    </div>`;
  bar.querySelector('.mobile-title').textContent = title.textContent;
  mobilePosition = bar.querySelector('.mobile-position');
  const toggle = bar.querySelector('button');

  const drawer = document.createElement('dialog');
  drawer.id = 'mobile-menu';
  drawer.className = 'mobile-drawer';
  drawer.setAttribute('aria-labelledby', 'mobile-menu-title');
  drawer.innerHTML = `
    <div class="mobile-drawer-header">
      <h2 id="mobile-menu-title">Меню</h2>
      <button class="mobile-menu-button" type="button" aria-label="Закрыть меню" autofocus>
        <span aria-hidden="true">×</span>
      </button>
    </div>
    <div class="mobile-drawer-body"></div>`;
  if (sidebar || courseLists.length) drawer.querySelector('h2').textContent = 'Оглавление';
  const menu = drawer.querySelector('.mobile-drawer-body');
  menu.append(header.querySelector('.brand').cloneNode(true), header.querySelector('.tabs').cloneNode(true));
  if (sidebar) {
    menu.append(sidebar.cloneNode(true));
  } else if (courseLists.length) {
    menu.append(makeCourseOutline(courseLists));
  }

  header.prepend(bar);
  document.body.append(drawer);
  root.classList.add('mobile-navigation');

  toggle.addEventListener('click', () => {
    drawer.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    const current = menu.querySelector('.sidebar [aria-current="location"]')
      ?? menu.querySelector('.sidebar [aria-current="page"]');
    keepLinkVisible(menu, current);
  });
  drawer.querySelector('button').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', (event) => {
    if (event.target === drawer || event.target.closest('a[href]')) drawer.close();
  });
  drawer.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));
  mobileScreen.addEventListener('change', () => {
    if (!mobileScreen.matches && drawer.open) drawer.close();
    if (!mobileScreen.matches && sidebar) keepLinkVisible(sidebar, sidebar.querySelector('[aria-current="page"]'));
  });
}

if (sidebar?.classList.contains('structures-sidebar')) {
  keepLinkVisible(sidebar, sidebar.querySelector('[aria-current="page"]'));
}

const sectionLinks = document.querySelectorAll('[data-section-link]');
const sectionHeadings = [...document.querySelectorAll('.lecture h2[id], .course section > h2[id]')].reverse();

if (sectionLinks.length && sectionHeadings.length) {
  const firstHeading = sectionHeadings[sectionHeadings.length - 1];
  let activeSection;

  function updateActiveSection() {
    const scrollPadding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const atBottom = window.scrollY > 0 &&
      window.scrollY + window.innerHeight >= root.scrollHeight - 1;
    // У последнего раздела может не хватить места, чтобы подняться к шапке.
    const readingLine = atBottom ? window.innerHeight : scrollPadding + 2;
    const heading = sectionHeadings.find((item) =>
      item.getBoundingClientRect().top <= readingLine
    ) ?? firstHeading;

    if (activeSection === heading.id) return;
    activeSection = heading.id;
    if (mobilePosition) mobilePosition.textContent = heading.textContent;

    for (const link of sectionLinks) {
      if (link.hash === `#${activeSection}`) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }

  window.addEventListener('scroll', updateActiveSection, { passive: true });
  window.addEventListener('resize', updateActiveSection);
  updateActiveSection();
}
