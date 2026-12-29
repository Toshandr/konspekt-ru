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

if (navigator.clipboard?.writeText) {
  for (const code of document.querySelectorAll('.lecture pre > code')) {
    const pre = code.parentElement;
    const wrapper = document.createElement('div');
    const button = document.createElement('button');
    let resetLabel;

    wrapper.className = 'code-example';
    button.className = 'copy';
    button.type = 'button';
    button.textContent = 'Копировать';
    pre.before(wrapper);
    wrapper.append(button, pre);

    button.addEventListener('click', async () => {
      clearTimeout(resetLabel);

      try {
        await navigator.clipboard.writeText(code.textContent.trim());
        button.textContent = 'Скопировано';
      } catch {
        button.textContent = 'Не удалось скопировать';
      }

      resetLabel = setTimeout(() => {
        button.textContent = 'Копировать';
      }, 1800);
    });
  }
}

const sectionLinks = document.querySelectorAll('[data-section-link]');

if (sectionLinks.length && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      for (const link of sectionLinks) {
        if (link.hash === `#${entry.target.id}`) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    }
  }, { rootMargin: '-15% 0px -75% 0px' });

  for (const heading of document.querySelectorAll('.lecture h2[id]')) {
    observer.observe(heading);
  }
}
