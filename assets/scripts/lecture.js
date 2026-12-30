for (const quiz of document.querySelectorAll('[data-demo="oop-quiz"]')) {
  const feedback = quiz.querySelector('[data-feedback]');

  for (const button of quiz.querySelectorAll('[data-choice]')) {
    button.addEventListener('click', () => {
      feedback.textContent = button.dataset.choice === quiz.dataset.answer
        ? `Верно. ${quiz.dataset.explanation}`
        : 'Попробуйте ещё раз. Повторите материал главы и выберите другой ответ.';
    });
  }
}

for (const demo of document.querySelectorAll('[data-demo="list"]')) {
  const values = [3, 7, 1];
  const input = demo.querySelector('input');
  const chain = demo.querySelector('.chain');

  function drawList() {
    // В цепочку добавляются только числа из поля ввода.
    const nodes = values.map((value) => `<span>→</span><span class="node">${value}</span>`);
    chain.innerHTML = `<span>head</span>${nodes.join('')}<span>→</span><span>null</span>`;
  }

  demo.querySelector('[data-action="head"]').addEventListener('click', () => {
    values.unshift(Number(input.value) || 0);
    drawList();
  });
  demo.querySelector('[data-action="tail"]').addEventListener('click', () => {
    values.push(Number(input.value) || 0);
    drawList();
  });
  demo.querySelector('[data-action="remove"]').addEventListener('click', () => {
    values.shift();
    drawList();
  });

  drawList();
  demo.hidden = false;
}

const cppKeywords = new Set(`
  alignas alignof asm auto bool break case catch char char8_t char16_t char32_t
  class concept const consteval constexpr constinit const_cast continue
  co_await co_return co_yield decltype default delete do double dynamic_cast
  else enum explicit export extern false float for friend goto if inline int
  long mutable namespace new noexcept nullptr operator override private
  protected public register reinterpret_cast requires return short signed
  sizeof static static_assert static_cast struct switch template this
  thread_local throw true try typedef typeid typename union unsigned using
  virtual void volatile wchar_t while final and and_eq bitand bitor compl
  not not_eq or or_eq xor xor_eq
`.trim().split(/\s+/));

// Считываем литералы и комментарии целиком, прежде чем искать ключевые слова.
const cppTokens = new RegExp([
  String.raw`(?<comment>\/\/[^\r\n]*|\/\*[\s\S]*?\*\/)`,
  String.raw`(?<directive>^[ \t]*#[ \t]*\w+(?:[ \t]*<[^>\r\n]+>)?)`,
  String.raw`(?<string>(?:u8|[uUL])?(?:R"(?<delimiter>[^ ()\\\t\r\n]{0,16})\([\s\S]*?\)\k<delimiter>"|"(?:\\[\s\S]|[^"\\\r\n])*"|'(?:\\[\s\S]|[^'\\\r\n])*'))`,
  String.raw`(?<number>(?:0[xX][\da-fA-F']+|0[bB][01']+|(?:\d[\d']*(?:\.[\d']*)?|\.\d[\d']*)(?:[eE][+-]?[\d']+)?)[fFlLuUzZ]*)`,
  String.raw`(?<word>[_\p{ID_Start}][_\p{ID_Continue}]*)`,
].join('|'), 'gmu');

function highlightCode(code, source) {
  const content = document.createDocumentFragment();
  let position = 0;

  for (const match of source.matchAll(cppTokens)) {
    const category = Object.keys(match.groups).find((name) => match.groups[name] !== undefined);
    if (category === 'word' && !cppKeywords.has(match[0])) continue;

    content.append(source.slice(position, match.index));
    const token = document.createElement('span');
    token.className = `syntax-${category === 'word' ? 'keyword' : category}`;
    token.textContent = match[0];
    content.append(token);
    position = match.index + match[0].length;
  }

  content.append(source.slice(position));
  code.replaceChildren(content);
}

function makeCopyButton(source) {
  const button = document.createElement('button');
  let resetLabel;

  button.className = 'copy';
  button.type = 'button';
  button.textContent = 'Копировать';
  button.setAttribute('aria-live', 'polite');

  button.addEventListener('click', async () => {
    clearTimeout(resetLabel);

    try {
      await navigator.clipboard.writeText(source);
      button.textContent = 'Скопировано';
      button.dataset.state = 'success';
    } catch {
      button.textContent = 'Не удалось скопировать';
      button.dataset.state = 'error';
    }

    resetLabel = setTimeout(() => {
      button.textContent = 'Копировать';
      delete button.dataset.state;
    }, 2000);
  });

  return button;
}

for (const code of document.querySelectorAll('.lecture pre > code')) {
  const pre = code.parentElement;
  const source = code.textContent;
  const wrapper = document.createElement('div');
  const toolbar = document.createElement('div');
  const label = document.createElement('span');

  highlightCode(code, source);
  wrapper.className = 'code-example';
  toolbar.className = 'code-toolbar';
  label.className = 'code-label';
  label.textContent = pre.dataset.codeLabel || 'Пример';
  toolbar.append(label);
  if (navigator.clipboard?.writeText) {
    toolbar.append(makeCopyButton(source));
  }

  pre.before(wrapper);
  wrapper.append(toolbar, pre);
}

const structuresSidebar = document.querySelector('.structures-sidebar');
const currentLecture = structuresSidebar?.querySelector('[aria-current="page"]');

if (currentLecture && currentLecture.offsetTop + currentLecture.offsetHeight > structuresSidebar.clientHeight) {
  structuresSidebar.scrollTop = currentLecture.offsetTop - (structuresSidebar.clientHeight - currentLecture.offsetHeight) / 2;
}

const sectionLinks = document.querySelectorAll('[data-section-link]');
const sectionHeadings = [...document.querySelectorAll('.lecture h2[id]')].reverse();

if (sectionLinks.length && sectionHeadings.length) {
  const root = document.documentElement;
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
