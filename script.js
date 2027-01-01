// links.txt를 읽어서 버튼을 만들어 줘. 프로젝트를 바꿀 땐 이 파일 말고 links.txt를 고치면 돼.
const groups = document.querySelector('.groups');

function showLinks(text) {
  let title = '';
  let list;

  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;

    const group = line.match(/^\[(.+)\]$/);
    if (group) {
      title = group[1];
      list = null;
      continue;
    }

    const [name, url, note] = line.split('|').map((part) => part.trim());
    if (!name || !/^https?:\/\/\S+$/i.test(url || '')) continue;

    if (!list) {                                // 묶음의 첫 버튼이 나올 때 제목도 만들기
      if (title) {
        const heading = document.createElement('h2');
        heading.textContent = title;
        groups.append(heading);
      }
      list = document.createElement('nav');
      list.className = 'links';
      list.setAttribute('aria-label', title || '프로젝트');
      groups.append(list);
    }

    const button = document.createElement('a');
    button.className = 'button';
    button.href = url;
    button.textContent = name;
    if (note) {
      const small = document.createElement('small');
      small.textContent = note;
      button.append(small);
    }
    list.append(button);
  }
}

fetch('links.txt', { cache: 'no-cache' })
  .then((file) => (file.ok ? file.text() : ''))
  .then(showLinks)
  .catch(() => {})
  .finally(() => {
    if (!groups.querySelector('.button')) groups.textContent = '프로젝트를 준비하고 있어용!';
  });

// 배경 방울을 누르면 터지고, 잠시 뒤 아래에서 새로 올라와.
const bubbles = document.querySelector('.bubbles');
bubbles.addEventListener('click', ({ target: bubble }) => {
  if (!bubble.matches('i')) return;

  const { left, top, width } = bubble.getBoundingClientRect();
  const burst = document.createElement('div');
  burst.className = 'burst';
  burst.style.cssText = `left:${left}px; top:${top}px; width:${width}px; height:${width}px`;
  const drops = 9;
  for (let n = 0; n < drops; n++) {
    const angle = ((n + Math.random() * 0.6) / drops) * Math.PI * 2;
    const far = width * 0.6 + 18 + Math.random() * 22;
    const drop = document.createElement('b');
    drop.style.setProperty('--x', `${Math.cos(angle) * far}px`);
    drop.style.setProperty('--y', `${Math.sin(angle) * far}px`);
    burst.append(drop);
  }
  bubbles.append(burst);
  setTimeout(() => burst.remove(), 700);

  const [rise] = bubble.getAnimations();
  if (rise) {
    // 1~4초 기다렸다가 맨 아래에서 다시 출발
    rise.effect.updateTiming({ delay: 1000 + Math.random() * 3000 });
    rise.currentTime = 0;
  } else {
    // "움직임 줄이기"를 켠 경우: 잠깐 사라졌다가 돌아오기
    bubble.style.visibility = 'hidden';
    setTimeout(() => (bubble.style.visibility = ''), 3000);
  }
});

// 감자를 누르면 폴짝 뛰면서 눈웃음을 짓고 하트가 나와.
const potato = document.querySelector('.potato');
const potatoBody = potato.querySelector('button');
const heartColors = ['var(--pink)', 'var(--lilac)', 'var(--sky)'];
let smileTimer;

potatoBody.addEventListener('click', () => {
  potato.classList.add('happy');
  clearTimeout(smileTimer);
  smileTimer = setTimeout(() => potato.classList.remove('happy'), 1100);

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const tilt = Math.random() < 0.5 ? -10 : 10;
  potatoBody.getAnimations().forEach((old) => old.cancel());
  potatoBody.animate([
    { scale: '1', translate: '0 0', rotate: '0deg' },
    { scale: '1.22 .72', translate: '0 0', rotate: '0deg', offset: 0.16 },
    { scale: '.88 1.14', translate: '0 -26px', rotate: `${tilt}deg`, offset: 0.42 },
    { scale: '1.16 .82', translate: '0 0', rotate: '0deg', offset: 0.66 },
    { scale: '.96 1.05', translate: '0 -3px', rotate: '0deg', offset: 0.82 },
    { scale: '1', translate: '0 0', rotate: '0deg' },
  ], { duration: 750, easing: 'ease-out' });

  for (let n = 0; n < 6; n++) {
    const heart = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    heart.setAttribute('class', 'heart');
    heart.setAttribute('viewBox', '0 0 24 22');
    heart.setAttribute('aria-hidden', 'true');
    heart.innerHTML = '<path d="M12 21C4 15 1 11 1 7a5.5 5.5 0 0 1 11-2 5.5 5.5 0 0 1 11 2c0 4-3 8-11 14Z"/>';
    heart.style.fill = heartColors[n % heartColors.length];
    potato.append(heart);

    const x = (n - 2.5) * 17 + Math.random() * 10 - 5;
    const y = -48 - Math.random() * 30;
    const turn = Math.random() * 50 - 25;
    heart.animate([
      { translate: '0 0', scale: '0', opacity: 1 },
      { translate: `${x * 0.8}px ${y * 0.75}px`, scale: '1.1', rotate: `${turn}deg`, opacity: 1, offset: 0.45 },
      { translate: `${x}px ${y}px`, scale: '.7', rotate: `${-turn}deg`, opacity: 0 },
    ], { duration: 950, delay: 90 + n * 35, easing: 'ease-out', fill: 'both' }).onfinish = () => heart.remove();
  }
});

const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');

// 감자를 누르면 말도 해.
const speech = document.querySelector('.speech');
let speechTimer;
potatoBody.addEventListener('click', () => {
  speech.textContent = "I'm a potato!";
  clearTimeout(speechTimer);
  speechTimer = setTimeout(() => (speech.textContent = ''), 2000);
});

// 버튼에 마우스를 올리거나 눌렀다 떼면 젤리처럼 출렁여.
function wobble(button, power) {
  if (lessMotion.matches) return;
  const sway = [1, -0.75, 0.5, -0.3, 0.15, 0];
  button.jelly = button.animate(
    [...(power < 0.15 ? [0] : []), ...sway].map((s) => ({ scale: `${1 + s * power * 0.5} ${1 - s * power}` })),
    { duration: 800, easing: 'ease-in-out' },
  );
}
document.addEventListener('pointerover', ({ target, relatedTarget, pointerType }) => {
  const button = target.closest('.button');
  if (!button || pointerType !== 'mouse' || button.contains(relatedTarget)) return;
  if (button.jelly?.playState !== 'running') wobble(button, 0.12);
});
document.addEventListener('pointerdown', ({ target }) => {
  target.closest('.button')?.jelly?.cancel();   // 누르는 동안은 납작하게
});
document.addEventListener('pointerup', ({ target }) => {
  const button = target.closest('.button');
  if (button) wobble(button, 0.18);
});

// "처음으로"는 브라우저의 뒤로가기처럼 움직여. 돌아갈 곳이 없으면(주소로 바로 들어온 경우) 버튼에 적힌 주소로 가.
// 이 탭에서 처음 연 페이지라고 표시해 두면, 다른 데 갔다가 돌아온 뒤에도 알 수 있어.
if (history.length === 1) history.replaceState({ first: true }, '');
document.querySelector('.home').addEventListener('click', (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;   // 새 탭으로 열기는 그대로
  if (history.state?.first) return;
  event.preventDefault();
  history.back();
});
