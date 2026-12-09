// 견줄 방안을 판의 그림자 안에 덧씌웁니다. scripts/shots-cast.mjs가 문자열로 읽어 page.evaluate로 부릅니다.
// 조연의 이름과 그림, 말은 제품이 위 띠에 그린 줄(.cues .cue)에서 읽습니다. variant는 'a' 또는 'b'이고, 그 밖의 값이면 덧씌운 것을 걷습니다.
(variant, css) => {
  const shadow = document.querySelector('zeta-dice-stage').shadowRoot;
  const root = shadow.querySelector('.root');
  shadow.querySelector('style[data-proto]')?.remove();
  shadow.querySelector('.proto')?.remove();
  delete root.dataset.proto;
  if (variant !== 'a' && variant !== 'b') return 0;
  const style = document.createElement('style');
  style.dataset.proto = 'true';
  style.textContent = css;
  shadow.append(style);
  root.dataset.proto = variant;
  const cues = [...shadow.querySelectorAll('.cues .cue')].map((row) => ({
    name: row.querySelector('.who')?.textContent ?? '',
    src: row.querySelector('img')?.getAttribute('src') ?? '',
    empty: row.querySelector('.card')?.dataset.empty === 'true',
    line: row.querySelector('.said')?.textContent ?? '',
  }));
  const px = (name) => parseFloat(getComputedStyle(root).getPropertyValue(name));
  const [edge, top, pw, ph] = [px('--px'), px('--pt'), px('--pw'), px('--ph')];
  const layer = document.createElement('div');
  layer.className = 'proto';
  // 상대의 눈 명판이 패널 아래 가장자리에 걸치므로 그 아래부터 둡니다.
  const below = top + ph + Math.max(48, ph * 0.16);
  const ch = Math.round(ph * (variant === 'a' ? 0.46 : 0.36));
  const cw = Math.round(ch * 0.66);
  cues.forEach((cue, i) => {
    const cam = document.createElement('div');
    cam.className = 'cam';
    cam.style.cssText = '--ch:' + ch + 'px;--cw:' + cw + 'px;--cs:' + Math.round(cw * 0.16) + 'px;';
    const left = variant === 'a' ? edge + i * (cw + 14) : edge;
    const y = variant === 'a' ? below : below + i * (ch + 18);
    cam.style.left = left + 'px';
    cam.style.top = y + 'px';
    cam.innerHTML = '<div class="edge"></div><figure class="card" data-empty="' + cue.empty + '"><img alt=""></figure>';
    if (cue.src) cam.querySelector('img').setAttribute('src', cue.src);
    const tag = document.createElement('b');
    tag.className = 'tag';
    tag.textContent = cue.name;
    if (variant === 'a') cam.append(tag);
    layer.append(cam);
    if (variant === 'b') {
      const bub = document.createElement('div');
      bub.className = 'bub';
      bub.style.left = left + cw + 16 + 'px';
      bub.style.top = y + 6 + 'px';
      const p = document.createElement('p');
      const who = document.createElement('b');
      who.className = 'who';
      who.textContent = cue.name;
      who.style.marginRight = '0.5em';
      p.append(who, document.createTextNode(cue.line));
      bub.append(p);
      layer.append(bub);
    }
  });
  shadow.querySelector('.full').append(layer);
  return cues.length;
}

