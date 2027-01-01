// info.txt를 읽어서 페이지를 채워 줘. 내용을 바꿀 땐 이 파일 말고 info.txt를 고치면 돼.
const $ = (selector) => document.querySelector(selector);

// [제목]별로 줄을 모으고, 줄은 | 로 나눠.
function read(text) {
  const info = {};
  let lines = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const title = line.match(/^\[(.+)\]$/);
    if (title) lines = info[title[1].trim()] = [];
    else lines.push(line.split('|').map((part) => part.trim()));
  }
  return (name) => info[name] || [];
}

function add(parent, tag, text, className) {
  if (!text) return;
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  parent.append(element);
}

function show(get) {
  // 첫 화면
  $('.tagline').textContent = get('한 줄 소개').map((line) => line.join(' | ')).join(' ');

  // 소개
  for (const line of get('소개')) add($('.about-text'), 'p', line.join(' | '));
  $('.about').hidden = !get('소개').length;

  // 여는 시간 (운영 상태는 첫 줄 요일 앞에 붙어)
  const status = get('운영 상태').flat().join(' ');
  const hours = get('여는 시간');
  if (!hours.length) add($('.hours'), 'h2', status);
  hours.forEach(([day, time, note], n) => {
    add($('.hours'), 'h2', [n === 0 && status, day].filter(Boolean).join(' · '));
    add($('.hours'), 'p', time, 'time');
    add($('.hours'), 'p', note);
  });
  $('.hours').hidden = !$('.hours').children.length;

  // 입장 방법
  const ways = document.createElement('ul');
  for (const [name, note] of get('입장 방법')) {
    if (note === undefined) {
      add($('.enter'), 'h2', name);
      continue;
    }
    const way = document.createElement('li');
    add(way, 'b', name);
    add(way, 'span', note);
    ways.append(way);
  }
  if (ways.children.length) $('.enter').append(ways);
  $('.enter').hidden = !$('.enter').children.length;
  $('.info').hidden = $('.hours').hidden && $('.enter').hidden;

  // 링크
  for (const [name, url] of get('링크')) {
    if (!/^https?:\/\/\S+$/i.test(url || '')) continue;
    for (const link of document.querySelectorAll('[data-link]')) {
      if (link.dataset.link !== name) continue;
      link.href = url;
      link.hidden = false;
    }
  }

  showEnd(get('맨 끝 문구').map((line) => line.join(' | ')).join(' '));
}

// 맨 아래 링크를 지나 더 내리면 서서히 까매지고, 끝에 닿을 때 문구가 나타나.
const end = $('.end');
function darken() {
  const { top, height } = end.getBoundingClientRect();
  const progress = (innerHeight - top) / height;      // 0: 막 지나침, 1: 맨 끝
  const between = (from, to) => Math.min(1, Math.max(0, (progress - from) / (to - from)));
  end.style.setProperty('--dark', between(0, 0.65));
  end.style.setProperty('--words', between(0.85, 0.99));
}
function showEnd(words) {
  if (!words) return;
  end.firstElementChild.textContent = words;
  end.hidden = false;
  addEventListener('scroll', darken, { passive: true });
  addEventListener('resize', darken);
  darken();
}

fetch('info.txt', { cache: 'no-cache' })
  .then((file) => {
    if (!file.ok) throw new Error(`info.txt ${file.status}`);
    return file.text();
  })
  .then((text) => show(read(text)))
  .catch(() => { $('.tagline').textContent = '내용을 불러오지 못했습니다. 새로고침해 주세요.'; });
