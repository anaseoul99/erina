globalThis.Find = (() => {
  const palette = [
    { en: 'Hanji blue', ko: '한지에 스며든 소라빛', hex: '#B7C2CC', sold: true, keys: ['한지', '소라', '블루', 'blue', '파랑', '하늘'] },
    { en: 'Violet ash', ko: '재를 머금은 연보라', hex: '#B9ADBF', sold: true, keys: ['보라', 'violet', '연보라'] },
    { en: 'Pale mugwort', ko: '우윳빛이 감도는 쑥색', hex: '#C2C5AD', sold: true, keys: ['쑥', 'mugwort'] },
    { en: 'White peach', ko: '복숭아빛 백색', hex: '#E6D7CF', sold: true, keys: ['복숭아', 'peach', '피치'] },
    { en: 'Ink veil', ko: '물에 번진 연한 먹빛', hex: '#A8AAB3', sold: true, keys: ['먹', 'ink', '먹빛'] },
    { en: 'Porcelain', ko: '빛을 머금은 백자', hex: '#E4E0D4', sold: true, keys: ['백자', 'porcelain', '아이보리'] },
    { en: 'Celadon milk', ko: '우유를 탄 청자', hex: '#C4D1CB', sold: true, keys: ['청자', 'celadon'] },
    { en: 'Reed paper', ko: '마른 갈대빛', hex: '#D2C6B4', sold: true, keys: ['갈대', 'reed', '베이지'] },
    { en: 'Dried persimmon', ko: '볕에 마른 감', hex: '#C9A08C', sold: true, keys: ['감', 'persimmon'] },
    { en: 'Faded plum', ko: '물이 빠진 자두', hex: '#CDB8B6', sold: true, keys: ['자두', 'plum', '분홍'] },
    { en: 'Window water', ko: '창가의 물빛', hex: '#C9D4D6', sold: true, keys: ['물빛', '창가'] },
    { en: 'Lifted fog', ko: '걷힌 안개', hex: '#D5D8DA', sold: true, keys: ['안개'] },
    { en: 'Shallow breath', ko: '얕은 숨', hex: '#C3C8CE', keys: ['숨'] },
    { en: 'Rain stone', ko: '비 갠 돌', hex: '#B7BCC2', sold: true, keys: ['비 갠', '돌빛'] },
    { en: 'Early dawn', ko: '이른 새벽', hex: '#D8DDE2', sold: true, keys: ['새벽'] },
    { en: 'Cooled tea', ko: '식은 차', hex: '#C2BEB4', keys: ['식은 차'] },
    { en: 'Wet sand', ko: '젖은 모래', hex: '#D4CBBE', keys: ['모래'] },
    { en: 'Shade grass', ko: '그늘의 풀', hex: '#B7C0AE', sold: true, keys: ['그늘'] },
    { en: 'Pale apricot', ko: '옅은 살구', hex: '#E4CFC4', sold: true, keys: ['살구'] },
    { en: 'Dried rose', ko: '마른 장미', hex: '#CDB4B0', sold: true, keys: ['장미'] },
    { en: 'Evening smoke', ko: '저녁 연기', hex: '#B4AEB6', sold: true, keys: ['연기'] },
    { en: 'Glass milk', ko: '유리 우유', hex: '#E7E4DC', keys: ['우유'] },
    { en: 'Deep celadon', ko: '깊은 청자', hex: '#A9BDB6', keys: [] },
    { en: 'Paper shadow', ko: '종이 그림자', hex: '#C8C6C0', keys: ['그림자'] },
    { en: 'Warm ash', ko: '따뜻한 재', hex: '#CDBFB6', keys: ['따뜻한 재'] },
    { en: 'Sea fog', ko: '바다 안개', hex: '#B9C7C9', sold: true, keys: ['바다'] },
    { en: 'Loose ink', ko: '풀린 잉크', hex: '#9AA0A8', keys: ['잉크', '회색'] },
    { en: 'Spring moss', ko: '봄 이끼', hex: '#C5CBB4', sold: true, keys: ['이끼', '초록', '녹색'] },
    { en: 'Peach pit', ko: '복숭아 씨', hex: '#E0C8BC', sold: true, keys: ['복숭아 씨'] },
    { en: 'Moon soil', ko: '달빛 흙', hex: '#D9D0C4', keys: ['흙', '달'] },
    { en: 'Cloudy lilac', ko: '흐린 라일락', hex: '#C8BFC8', sold: true, keys: ['라일락'] },
    { en: 'Washed sky', ko: '씻긴 하늘', hex: '#C3D0D8', sold: true, keys: ['씻긴'] },
    { en: 'Low voice', ko: '낮은 목소리', hex: '#A7A9B0', keys: [] },
    { en: 'Sun edge', ko: '햇살 가장자리', hex: '#E6D9C8', sold: true, keys: ['햇살', '가장자리'] },
    { en: 'Old linen', ko: '오래된 린넨', hex: '#DDD6CB', sold: true, keys: ['린넨'] },
    { en: 'Green milk', ko: '초록 우유', hex: '#D2D8C8', keys: [] },
    { en: 'Dust light', ko: '먼지 빛', hex: '#D2CDC6', keys: ['먼지'] },
    { en: 'Night white', ko: '밤의 흰', hex: '#D9D6E0', keys: ['밤'] },
    { en: 'Cooled blush', ko: '식은 홍조', hex: '#C9B0B0', keys: ['홍조'] },
    { en: 'Dew stone', ko: '돌 위 이슬', hex: '#D5DDD8', keys: ['이슬'] }
  ];

  function hsl(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    const l = (max + min) / 2;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    if (d) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    return { h, s: s * 100, l: l * 100 };
  }

  function dist(a, b) {
    const dh = Math.min(Math.abs(a.h - b.h), 360 - Math.abs(a.h - b.h)) / 180;
    return dh * 1.15 + Math.abs(a.s - b.s) / 100 * 0.65 + Math.abs(a.l - b.l) / 100 * 1.45;
  }

  function nearest(target) {
    return palette
      .map(color => ({ color, d: dist(target, hsl(color.hex)) }))
      .sort((a, b) => a.d - b.d)[0].color;
  }

  function sense(text) {
    const groups = [
      ['weight', ['무기력', '무겁', '무거', '힘들', '지치', '피곤', '처지']],
      ['lift', ['기분전환', '산뜻', '가벼운', '가볍게', '환기', '상쾌', '환하게']],
      ['relief', ['기분이 좋아', '기분 좋아', '기분좋아', '좋아지', '기분을 풀', '기분 풀', '풀어주', '풀어달', '위로해', '달래', '나아지', '벗어나고', '살맛']],
      ['express', ['느낌 그대로', '기분 그대로', '이 기분', '표현', '담고 싶', '담아']],
      ['low', ['우울', '침체', '공허']],
      ['quiet', ['차분', '고요', '잔잔', '조용']],
      ['warm', ['따뜻', '포근', '온기']],
      ['cool', ['차갑', '시원', '서늘']],
      ['bright', ['깨끗한', '맑은', '밝은', '환한']],
      ['rain', ['흐린', '흐림', '잿빛', '비가']],
      ['deep', ['깊은', '진한', '짙은']],
      ['turkey', ['터키석', '이스탄불', '터키']],
      ['may', ['5월', '오월']],
      ['wedding', ['결혼식', '결혼', '웨딩', '신부']],
      ['white', ['화이트', '흰색', '하얀', '하양', 'white', '흰빛']],
      ['gift', ['선물', '어울리', '추천']]
    ];
    const phrases = groups.flatMap(([name, words]) => words.map(word => ({ name, word })));
    phrases.sort((a, b) => b.word.length - a.word.length);
    let rest = text;
    const on = {};
    phrases.forEach(item => {
      if (rest.includes(item.word)) {
        on[item.name] = true;
        rest = rest.split(item.word).join(' ');
      }
    });
    const named = palette
      .flatMap(color => (color.keys || []).map(key => ({ color, key })))
      .sort((a, b) => b.key.length - a.key.length)
      .find(item => rest.includes(item.key));
    return { on, named: named && named.color };
  }

  const things = [
    {
      keys: ['d&p e9', 'd&p e-9', 'dp e9', 'e9향수', 'e-9향수'],
      hex: '#CDB8B6',
      why: 'D&P E9은 자두와 캐러멜로 열리는 달콤한 꽃향이라, 물이 빠진 자두에 맞췄습니다.'
    }
  ];

  function applyStored() {
    let list = null;
    try { list = JSON.parse(localStorage.getItem('erina-colors') || 'null'); } catch (e) { list = null; }
    if (!Array.isArray(list) || !list.length) return;
    const sold = new Set();
    list.forEach(item => {
      if (!item || !/^#[0-9a-fA-F]{6}$/.test(item.hex || '')) return;
      const hex = item.hex.toUpperCase();
      const found = palette.find(color => color.hex.toUpperCase() === hex);
      const keys = [item.en, item.ko].filter(Boolean).map(name => String(name).toLowerCase());
      if (found) {
        found.en = item.en || found.en;
        found.ko = item.ko || found.ko;
        found.sold = item.sold !== false;
        found.keys = [...new Set([...(found.keys || []), ...keys])];
      } else if (item.sold !== false) {
        palette.push({ en: item.en, ko: item.ko, hex: item.hex, sold: true, keys });
      }
      if (item.sold !== false) sold.add(hex);
    });
    palette.forEach(color => {
      if (color.sold && !sold.has(color.hex.toUpperCase())) color.sold = false;
    });
  }

  function read(text) {
    applyStored();
    const q = (text || '').trim().toLowerCase();
    if (!q) return null;
    const thing = things.find(item => item.keys.some(key => q.includes(key)));
    if (thing) {
      const color = palette.find(item => item.hex.toLowerCase() === thing.hex.toLowerCase());
      return { ...color, why: thing.why };
    }
    const { on, named } = sense(q);
    if (on.white && !named) {
      const ivory = palette.find(color => color.hex === '#E4E0D4');
      const why = (on.wedding ? '웨딩은 흰 기 위주라 ' : '흰 기 위주라 ') + ivory.ko + '를 골랐습니다.';
      return { ...ivory, why };
    }
    const weight = on.weight, lift = on.lift, low = on.low, quiet = on.quiet, warm = on.warm, cool = on.cool, bright = on.bright, rain = on.rain, deep = on.deep;
    const relieve = (on.relief || lift) && !on.express;
    const felt = weight || lift || low || quiet || warm || cool || bright || rain || deep || on.relief || on.express || on.turkey || on.may || on.wedding;
    if (named && !felt) return { ...named, why: named.ko };
    const marks = [];
    if (named) {
      const base = hsl(named.hex);
      if (weight || deep) base.l -= weight ? 12 : 8;
      if (lift) base.l += 8;
      if (bright) { base.l += 8; base.s = Math.max(6, base.s - 4); }
      if (low) base.l -= 6;
      marks.push(base);
    } else {
      const heavy = weight || low || deep;
      const heavyMark = weight ? { h: 214, s: 8, l: 50 } : low ? { h: 226, s: 10, l: 56 } : { h: 220, s: 12, l: 46 };
      if (heavy && relieve) marks.push({ h: (heavyMark.h + 180) % 360, s: 24, l: 82 });
      else if (weight) marks.push(heavyMark);
      else if (low) marks.push({ h: 226, s: 10, l: 56 });
      else if (lift || on.relief) marks.push({ h: 32, s: 16, l: 80 });
      else if (deep) marks.push(heavyMark);
      if (quiet) marks.push({ h: 200, s: 8, l: 70 });
      if (warm) marks.push({ h: 32, s: 18, l: 72 });
      if (cool) marks.push({ h: 206, s: 12, l: 68 });
      if (bright) marks.push({ h: 40, s: 8, l: 84 });
      if (rain) marks.push({ h: 210, s: 7, l: 66 });
      if (deep && !weight && !relieve) marks.push({ h: 220, s: 12, l: 46 });
      if (!marks.length && (on.turkey || on.may || on.wedding)) {
        let h = 168, s = 16, l = 76;
        if (on.turkey) h = 174;
        if (on.may) h = on.turkey ? 158 : 96;
        if (on.wedding || on.gift) l = 82;
        marks.push({ h, s, l });
      }
    }
    if (!marks.length) {
      return {
        en: 'Unread mood',
        ko: '읽히지 않은 기분',
        hex: '#C9C8C6',
        sold: false,
        why: '이 문장에서는 기분을 읽지 못해, 알 수 없는 색으로 골랐습니다.'
      };
    }
    const target = marks.reduce((sum, mark) => ({ h: sum.h + mark.h, s: sum.s + mark.s, l: sum.l + mark.l }), { h: 0, s: 0, l: 0 });
    const n = marks.length;
    const spot = { h: target.h / n, s: target.s / n, l: target.l / n };
    const color = nearest(spot);
    const bits = [];
    if (weight) bits.push('무거운 몸은 낮고 흐리게');
    if (low) bits.push('가라앉은 기분은 차갑게');
    if (quiet) bits.push('차분함은 채도를 낮춰');
    if (warm) bits.push('따뜻함은 데워');
    if (cool) bits.push('차가움은 식혀');
    if (rain) bits.push('흐린 공기는 회색으로');
    if (bright) bits.push('맑음은 한 톤 밝게');
    if (deep) bits.push('깊이는 아래로');
    if (relieve && (weight || low || deep)) bits.length = 0, bits.push('기분을 풀도록 그 반대편, 따뜻하고 밝은 색');
    else if (on.express && (weight || low || deep)) bits.length = 0, bits.push('그 기분을 그대로 낮고 흐리게');
    else if (lift) bits.push('기분전환은 그 자리에서 한 톤 열어');
    if (!weight && !low && !deep && (on.turkey || on.may || on.wedding)) {
      const parts = [];
      if (on.turkey) parts.push('터키의 청록');
      if (on.may) parts.push('5월의 봄');
      if (on.wedding) parts.push('결혼 선물');
      bits.length = 0;
      bits.push(parts.join(', ') + '에 맞춰 밝게');
    }
    const why = (bits.join(', ') || color.ko) + ' 골랐습니다.';
    return { ...color, why };
  }

  let handBase;
  let handMask;
  let handReady;

  function loadHand() {
    if (handReady) return handReady;
    handReady = new Promise(resolve => {
      handBase = new Image();
      handMask = new Image();
      let left = 2;
      const done = () => { if (--left === 0) resolve(); };
      handBase.onload = done;
      handMask.onload = done;
      handBase.src = 'hands/porcelain.jpg';
      handMask.src = 'hands/nails.png?v=2';
    });
    return handReady;
  }

  function finish(hex) {
    const tone = hsl(hex);
    if (tone.s < 14) return { id: 'matte', name: '무광', why: '투명도가 탁해 무광입니다.' };
    return { id: 'gloss', name: '유광', why: '투명도가 맑아 유광입니다.' };
  }

  function paint(hex, img, kind) {
    const n = parseInt(hex.slice(1), 16);
    const tr = (n >> 16) & 255, tg = (n >> 8) & 255, tb = n & 255;
    loadHand().then(() => {
      const canvas = document.createElement('canvas');
      canvas.width = handBase.naturalWidth;
      canvas.height = handBase.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(handBase, 0, 0);
      const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = canvas.width;
      maskCanvas.height = canvas.height;
      const maskCtx = maskCanvas.getContext('2d');
      maskCtx.drawImage(handMask, 0, 0);
      const mask = maskCtx.getImageData(0, 0, canvas.width, canvas.height).data;
      const data = frame.data;
      let sum = 0, count = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (mask[i] < 80 || data[i] < 170) continue;
        sum += data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
        count += 1;
      }
      const base = sum / Math.max(count, 1);
      for (let i = 0; i < data.length; i += 4) {
        const a = mask[i] / 255;
        if (a < 0.05) continue;
        const y = data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
        const scale = kind === 'matte'
          ? Math.min(1.02, Math.max(0.9, 0.97 + (y / base - 1) * 0.12))
          : Math.min(1.22, Math.max(0.78, y / base));
        data[i] = data[i] * (1 - a) + Math.min(255, tr * scale) * a;
        data[i + 1] = data[i + 1] * (1 - a) + Math.min(255, tg * scale) * a;
        data[i + 2] = data[i + 2] * (1 - a) + Math.min(255, tb * scale) * a;
      }
      ctx.putImageData(frame, 0, 0);
      img.src = canvas.toDataURL('image/jpeg', 0.86);
    });
  }

  function bottle(c) {
    return '<span class="bottle"><svg viewBox="0 0 220 320" role="img" aria-label="erina concept bottle"><rect x="76" y="18" width="68" height="118" rx="2" fill="#f3f3ef" stroke="#e5e5e0"/>' + Array.from({ length: 180 }, (_, i) => '<circle cx="' + (79 + i % 12 * 5.6) + '" cy="' + (22 + Math.floor(i / 12) * 7.5) + '" r=".5" fill="#cfd2c8"/>').join('') + '<rect x="44" y="132" width="132" height="148" rx="5" fill="#f6f8fa" stroke="#cdd4dc"/><rect x="52" y="140" width="116" height="132" rx="3" fill="' + c + '"/><g transform="translate(84 165) scale(.14)" fill="none" stroke="#5c6066" stroke-width="5" stroke-linecap="round"><path d="M110 220 L245 220 C278 220 285 208 268 183 C240 145 210 105 175 115 C135 125 75 174 65 210 C50 260 120 290 177 300 C235 310 270 290 300 230 C335 155 320 90 285 62 C245 30 205 52 150 76 C75 109 20 158 16 218 C10 277 80 300 145 320 C220 345 275 350 315 270 C355 190 365 92 350 40 C340 5 310 0 275 12 C200 38 100 80 55 135 C25 175 35 215 60 245"/><path d="M145 320 C205 340 265 335 300 320 C335 320 350 300 362 278 L375 284"/></g><text x="110" y="238" text-anchor="middle" font-family="Georgia,serif" font-size="17" letter-spacing="4" fill="#555">erina</text><text x="110" y="252" text-anchor="middle" font-size="5.5" letter-spacing="2" fill="#555">NAIL COLOUR</text></svg></span>';
  }

  return { read, bottle, paint, finish };
})();
