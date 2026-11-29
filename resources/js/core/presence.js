// Один документ в нескольких вкладках браузера: вкладки узнают друг о друге через BroadcastChannel.
// 22.11: в другой вкладке сохранили — сохранение здесь сначала спрашивает подтверждение, чтобы не перезаписать чужое молча.
// 29.11, «Правит одна» (решение заказчика): править может только одна вкладка. Новая вкладка, пока в другой правят,
// открывается в просмотре с надписью «Статьёй правят в другой вкладке» и кнопкой «Править здесь»; по ней прежняя вкладка
// уходит в просмотр и передаёт свои несохранённые правки. Без BroadcastChannel (старый браузер) — ничего не делает.

// своя страница: редакторы на одной странице (и тесты) друг для друга не «другая вкладка»
const PAGE_ID = Math.random().toString(36).slice(2);

export class Presence {
  /**
   * key — документ (то же, что ключ черновика). onEvent(type, data):
   *   'other'    — появилась другая вкладка;
   *   'saved'    — в другой вкладке сохранили;
   *   'busy'     — в другой вкладке правят (эта уходит в просмотр), 'free' — там больше не правят;
   *   'take'     — другая вкладка забирает правку (data.from): отдать правки (handover) и уйти в просмотр;
   *   'handover' — правки переданы сюда: data = { html, saved }.
   * isEditing() — правит ли эта вкладка сейчас.
   */
  constructor(key, onEvent, isEditing = () => false) {
    this.id = Math.random().toString(36).slice(2);
    this.others = new Map();   // id → { editing, since }
    this.otherSaved = false;
    this.onEvent = onEvent;
    this.isEditing = isEditing;
    this.since = Date.now();   // с какого времени эта вкладка правит: при одновременном открытии уступает более поздняя
    if (!key || typeof BroadcastChannel === 'undefined') return;
    this.channel = new BroadcastChannel(`ted-doc:${key}`);
    this.channel.onmessage = (e) => this.receive(e.data || {});
    this.send('hello');
  }

  send(type, data = {}) {
    if (this.channel) this.channel.postMessage({ type, from: this.id, page: PAGE_ID, editing: this.isEditing(), since: this.since, ...data });
  }

  /** В другой вкладке сейчас правят. */
  get otherEditing() {
    for (const o of this.others.values()) if (o.editing) return true;
    return false;
  }

  receive(msg) {
    const { type, from, page } = msg;
    if (!from || from === this.id || page === PAGE_ID) return;
    if (type === 'bye') {
      const was = this.otherEditing;
      this.others.delete(from);
      if (was && !this.otherEditing) this.onEvent('free');
      return;
    }
    if (type === 'take') { if (this.isEditing()) this.onEvent('take', msg); return; }
    if (type === 'handover') { if (msg.to === this.id) this.onEvent('handover', msg); return; }
    if (type === 'hello') this.send('here');
    if (type === 'saved') { this.otherSaved = true; this.onEvent('saved'); }

    // состояние другой вкладки (hello, here, state, saved)
    const first = !this.others.size;
    const wasBusy = this.otherEditing;
    this.others.set(from, { editing: !!msg.editing, since: msg.since || 0 });
    if (first) this.onEvent('other');
    if (msg.editing) {
      // правят обе: уступает та, что начала позже (при равенстве — по id), чтобы не уступили обе
      const yieldHere = !this.isEditing() || msg.since < this.since || (msg.since === this.since && from < this.id);
      if (yieldHere) this.onEvent('busy', msg);
    } else if (wasBusy && !this.otherEditing) {
      this.onEvent('free');
    }
  }

  /** Эта вкладка начала или закончила править — сообщить остальным. */
  state(editing) {
    if (editing) this.since = Date.now();
    this.send('state');
  }

  /** Забрать правку себе: правящая вкладка ответит handover. Promise — данные handover или null (не ответила за timeout). */
  take(timeout = 1500) {
    if (!this.channel || !this.otherEditing) return Promise.resolve(null);
    return new Promise((resolve) => {
      const prev = this.onEvent;
      let timer = null;
      const done = (data) => { clearTimeout(timer); this.onEvent = prev; resolve(data); };
      timer = setTimeout(() => done(null), timeout);
      this.onEvent = (type, data) => (type === 'handover' ? done(data) : prev(type, data));
      this.send('take');
    });
  }

  /** Отдать правки вкладке, которая их забрала. */
  handover(to, data) {
    this.send('handover', { to, ...data });
  }

  /** Здесь сохранили: другим вкладкам — сигнал, у себя — чужое сохранение уже учтено. */
  saved() {
    this.otherSaved = false;
    this.send('saved');
  }

  destroy() {
    this.send('bye');
    if (this.channel) this.channel.close();
    this.channel = null;
  }
}
