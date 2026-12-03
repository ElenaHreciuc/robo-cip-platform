
(() => {
  'use strict';
  const tasks=JSON.parse(document.getElementById('workshop-tasks').textContent);
  const workshop=document.body.dataset.workshop;
  const workshopTitle=document.body.dataset.title;
  const key='roboCip:explore:'+workshop+'.html';
  const qs = id => document.getElementById(id);
  let store = {};
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) store = saved;
  } catch {}
  let active = 0;
  let storageError = false;
  const cards = qs('cards'), steps = qs('steps'), answer = qs('answer');

  function record(index) {
    const saved = store[index];
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  }

  function persist() {
    const checked = [...steps.querySelectorAll('input')].map(input => input.checked);
    const previous = record(active);
    const unchanged = previous.answer === answer.value &&
      Array.isArray(previous.checked) && previous.checked.length === checked.length &&
      checked.every((value, index) => value === previous.checked[index]);
    store[active] = {
      ...previous,
      answer: answer.value,
      checked,
      finished: previous.finished === true && unchanged
    };
    store.student = qs('student').value;
    try {
      localStorage.setItem(key, JSON.stringify(store));
      storageError = false;
    } catch {
      storageError = true;
    }
    renderProgress();
    renderResult();
    return !storageError;
  }

  function renderProgress() {
    const done = [...steps.querySelectorAll('input')].filter(input => input.checked).length;
    qs('progress').textContent = 'Pași realizați: ' + done + ' din ' + tasks[active][2].length + '.' +
      (storageError ? ' Salvarea a eșuat. Păstrează o copie cu „Exportă produsul .txt”.' : '');
  }

  function renderResult() {
    const result = qs('result');
    result.hidden = record(active).finished !== true;
    if (!result.hidden) {
      const message = storageError
        ? 'Produs completat, dar salvarea a eșuat. Exportă produsul .txt.'
        : 'Produs completat pentru revizuire!';
      result.textContent = message + '\n\n' + compose();
    }
  }

  function select(index) {
    if (cards.dataset.started === 'yes') persist();
    active = index;
    cards.dataset.started = 'yes';
    [...cards.children].forEach((card, i) => {
      card.classList.toggle('active', index === i);
      card.setAttribute('aria-pressed', String(index === i));
    });
    const task = tasks[index], saved = record(index);
    qs('challenge').textContent = task[0];
    qs('question').textContent = task[1];
    steps.replaceChildren();
    task[2].forEach((text, i) => {
      const label = document.createElement('label');
      label.className = 'step';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = !!saved.checked?.[i];
      input.onchange = persist;
      const span = document.createElement('span');
      span.textContent = text;
      label.append(input, span);
      steps.append(label);
    });
    answer.value = typeof saved.answer === 'string' ? saved.answer : '';
    renderProgress();
    renderResult();
  }

  tasks.forEach((task, index) => {
    const button = document.createElement('button');
    button.className = 'tile';
    const title = document.createElement('b');
    title.textContent = task[0];
    const description = document.createElement('p');
    description.textContent = task[1];
    button.append(title, description);
    button.onclick = () => select(index);
    cards.append(button);
  });
  qs('student').value = typeof store.student === 'string' ? store.student : '';
  qs('student').oninput = persist;
  answer.oninput = persist;
  qs('save').onclick = () => {
    if (persist()) qs('progress').textContent += ' Progres salvat.';
  };

  function compose() {
    const task = tasks[active];
    const done = [...steps.querySelectorAll('input')].filter(input => input.checked).length;
    return [
      'INVENTOPIA · '+workshopTitle,
      'Explorator: ' + (qs('student').value || 'Anonim'),
      'Provocare: ' + task[0],
      'Întrebare: ' + task[1],
      'Produs propus: ' + task[3],
      'Pași realizați: ' + done + '/' + task[2].length,
      '', 'Soluție și dovezi:', answer.value.trim() || '(de completat)'
    ].join('\n');
  }

  qs('finish').onclick = () => {
    persist();
    if (!answer.value.trim() || [...steps.querySelectorAll('input')].some(input => !input.checked)) {
      qs('result').hidden = false;
      qs('result').textContent = 'Pentru finalizare, completează soluția și bifează toți pașii. Poți salva oricând o variantă în lucru.';
      return;
    }
    store[active].finished = true;
    persist();
  };

  qs('download').onclick = () => {
    persist();
    if (!answer.value.trim()) {
      qs('progress').textContent = 'Scrie mai întâi o soluție pentru export.';
      return;
    }
    const url = URL.createObjectURL(new Blob([compose()], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Inventopia_'+workshop+'_produs.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const stage = Number(new URLSearchParams(location.search).get('stage'));
  select(Number.isInteger(stage) && stage >= 0 && stage < tasks.length ? stage : 0);
})();
