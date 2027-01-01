// 첫 화면의 런처에서 고를 수 있는 프로필이야. running은 실행 중인 프로필.
const profiles = {
  '메인': { num: 0, mode: '창 모드', width: 1280, height: 720, fps: 144, monitor: 1, extra: '' },
  '녹화용': { num: 1, mode: '전체 화면', width: 1920, height: 1080, fps: 60, monitor: 2, extra: '', running: true },
  '테스트': { num: 2, mode: '창 모드', width: 1600, height: 900, fps: 90, monitor: 1, extra: '--enable-debug-gui' },
};
const launcher = document.querySelector('.hero .window');
const panel = launcher.querySelector('.profile');
const buttons = launcher.querySelectorAll('[data-profile]');

function choose(name) {
  const values = { ...profiles[name], name, letter: name[0] };
  for (const spot of launcher.querySelectorAll('[data-show]')) {
    spot.textContent = values[spot.dataset.show];
  }
  for (const button of buttons) {
    button.setAttribute('aria-pressed', button.dataset.profile === name);
  }
  panel.classList.toggle('playing', Boolean(values.running));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    panel.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 180, easing: 'ease-out' });
  }
}
for (const button of buttons) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') !== 'true') choose(button.dataset.profile);
  });
}

// 다운로드 버튼을 최신 설치 파일로 바로 연결해. 새 버전을 올려도 고칠 게 없어.
// 못 찾으면 index.html에 적힌 릴리스 페이지가 그대로 열려.
const files = 'https://github.com/roshikeymusica/vrocket-releases/releases/download/';
fetch('https://api.github.com/repos/roshikeymusica/vrocket-releases/releases/latest')
  .then((answer) => (answer.ok ? answer.json() : { assets: [] }))
  .then(({ assets }) => {
    const setup = assets.map((file) => file.browser_download_url)
      .find((url) => url.startsWith(files) && url.endsWith('setup.exe'));
    if (!setup) return;
    for (const link of document.querySelectorAll('[data-download]')) link.href = setup;
  })
  .catch(() => {});
