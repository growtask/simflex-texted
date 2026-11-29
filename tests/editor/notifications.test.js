import { group, test, eq, ok, wait } from '../harness.js';
import { make } from '../helpers.js';
import { Toaster } from '../../resources/js/ui/widgets.js';
import { buildAudioPlayer } from '../../blocks/media/audio-player.js';

group("Уведомления и воспроизведение статьи", () => {
  test('у кнопки «Отменить» в уведомлении нет шеврона', () => {
    const t = new Toaster();
    const el = t.show('Блок удалён', { action: 'Отменить', timeout: 50 });
    const btn = el.querySelector('.ted-ui-toast__action');
    ok(btn && btn.textContent === 'Отменить', 'кнопка есть');
    eq(btn.querySelectorAll('svg').length, 0, 'значка нет');
    t.close(el);
    t.stack.remove();
  });
  test('удалённый аудиоблок не продолжает играть', () => {
    const audio = document.createElement('audio');
    audio.muted = true;
    let paused = false;
    const player = buildAudioPlayer(audio, { name: 'x' });
    Object.defineProperty(audio, 'paused', { get: () => paused, configurable: true });
    audio.pause = () => { paused = true; };
    audio.dispatchEvent(new Event('timeupdate'));   // аудио не в документе и «играет»
    ok(paused, 'остановлено');
    player.dispatchEvent(new Event('ted-audio-destroy'));
  });
  test('полоса прогресса чтения прилипает к верху прокручиваемой области статьи с отступом 8', async () => {
    ok(globalThis.TedContent?.mount, 'content.js подключён');
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:0;top:100px;width:600px;height:300px;overflow:auto;';
    box.innerHTML = '<div class="ted-content"><nav class="ted-toc"><div class="ted-toc__progress"><div class="ted-toc__bar"></div></div><div class="ted-toc__panel"><p class="ted-toc__title">Содержание</p><ul class="ted-toc__list"><li><a href="#a">А</a></li></ul></div></nav>' + '<p>текст</p>'.repeat(80) + '</div>';
    document.body.appendChild(box);
    try {
      TedContent.mount(box);
      box.scrollTop = 600;
      box.dispatchEvent(new Event('scroll'));
      await wait(80);
      const toc = box.querySelector('.ted-toc');
      ok(toc.hasAttribute('data-ted-stuck'), 'прилипла');
      eq(Math.round(box.querySelector('.ted-toc__progress').getBoundingClientRect().top), 108, 'верх области + 8');
    } finally { box.remove(); }
  });
});

group("Таймер тоста при касании и наведении", () => {
  test('касание тоста не ставит таймер на паузу навсегда; мышь — ставит и снимает', () => {
    const ed = make('<p>текст</p>', { toasts: true });
    try {
      const toast = ed.toast('Проверка');
      const timer = toast.lastElementChild;   // полоса таймера
      toast.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }));
      ok(timer.style.animationPlayState !== 'paused', 'касание — таймер идёт');
      toast.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      eq(timer.style.animationPlayState, 'paused', 'мышь над тостом — пауза');
      toast.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
      eq(timer.style.animationPlayState, 'running', 'мышь ушла — таймер снова идёт');
    } finally {
      ed.destroy();
    }
  });
});
