/*! Ted 1.5.11 — блочный редактор SimflexCMS, лицензия MIT. Собрано 2026-12-25 20:51 */
(function () {
'use strict';

// ---- загрузчик отдельных модулей (bin/build.json → lazy) ----
const TED_SCRIPT = document.currentScript ? document.currentScript.src : '';
function tedLazy(name) {
  const box = (window.TedLazy = window.TedLazy || {});
  if (box[name]) return Promise.resolve(box[name]);
  box['_' + name] = box['_' + name] || new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = TED_SCRIPT.replace(/ted(\.min)?\.js(\?.*)?$/, (m, min, q) => 'ted.' + name + (min || '') + '.js' + (q || ''));
    s.onload = () => (box[name] ? resolve(box[name]) : reject(new Error('texted: ' + name)));
    s.onerror = () => { delete box['_' + name]; s.remove(); reject(new Error('texted: не загрузился ' + s.src)); };
    document.head.appendChild(s);
  });
  return box['_' + name];
}
// ---- resources/js/core/i18n.js ----
// Язык интерфейса редактора (решение заказчика 22.11: английский, смена — в «Ещё»). Строки в коде — русские;
// t() возвращает перевод из словаря (lang/<язык>.js), а если его нет — русскую строку. Содержимое статьи не переводится.
// Элементы, созданные через h(), помнят русские подписи — relabel() переводит уже показанный интерфейс без перезагрузки.

const DICT = {};
let LANG = 'ru';

/** Словарь языка: { 'Русская строка': 'Перевод' }. Можно дополнять своими строками. */
function addLang(lang, map) {
  DICT[lang] = { ...(DICT[lang] || {}), ...map };
}

function setLang(lang) {
  LANG = lang === 'ru' || DICT[lang] ? lang : 'ru';
  return LANG;
}

function getLang() { return LANG; }

function langs() { return ['ru', ...Object.keys(DICT)]; }

/** Перевод строки интерфейса. */
function t(s) {
  if (LANG === 'ru' || typeof s !== 'string' || !s) return s;
  const d = DICT[LANG];
  return (d && (d[s] ?? d[s.trim()])) ?? s;
}

/** Перевод строки с подстановками: tf('Загружено файлов: {n}', { n: 3 }) — в словаре ключ с {n} (1.0.2) */
function tf(s, vars = {}) {
  return String(t(s)).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/** Дробное число по языку: 2,5 по-русски, 2.5 по-английски */
function num(x) {
  return LANG === 'ru' ? String(x).replace('.', ',') : String(x);
}

/** Атрибуты с текстом интерфейса — переводятся в h(). */
const I18N_ATTRS = ['title', 'placeholder', 'aria-label', 'data-tip'];

/** Запомнить русские подписи элемента и показать их на текущем языке (вызывает h()). */
function i18nMark(el, text, attrs) {
  if (text === undefined && !attrs) return;
  el.__ru = { text, attrs };
}

/** Перевести уже показанный интерфейс (после смены языка). */
function relabel(root) {
  for (const el of [root, ...root.querySelectorAll('*')]) {
    const ru = el.__ru;
    if (!ru) continue;
    if (ru.text !== undefined) el.textContent = t(ru.text);
    if (ru.attrs) for (const [k, v] of Object.entries(ru.attrs)) el.setAttribute(k, t(v));
  }
}

// ---- resources/lang/en.js ----
// Английский интерфейс редактора (решение заказчика 22.11). Ключ — русская строка из кода, значение — перевод.
// Новая строка интерфейса без перевода показывается по-русски; тест «Английский интерфейс» напоминает о ней.

addLang('en', {
  // панель, меню, общие действия
  'Панель редактора': 'Editor toolbar',
  'Стиль текста': 'Text style',
  'Выравнивание': 'Alignment',
  'Цветной фон': 'Background color',
  'Медиа': 'Media',
  'Все блоки': 'All blocks',
  'Форматировать текст': 'Format text',
  'Форматирование': 'Formatting',
  'Ещё': 'More',
  'Помощь': 'Help',
  'Во весь экран': 'Full screen',
  'Свернуть': 'Exit full screen',
  'Сохранить': 'Save',
  'Редактировать': 'Edit',
  'Жирный': 'Bold',
  'Курсив': 'Italic',
  'Подчёркнутый': 'Underline',
  'Зачёркнутый': 'Strikethrough',
  'Код в строке': 'Inline code',
  'Ссылка': 'Link',
  'Якорь': 'Anchor',
  'Слева': 'Left',
  'По центру': 'Center',
  'Справа': 'Right',
  'По левому краю': 'Align left',
  'По правому краю': 'Align right',
  'Удалить фон': 'Remove background',
  'Сбросить цвет': 'Reset color',
  'Цвет': 'Color',
  'Фон': 'Background',
  'Стандартный': 'Default',
  'Акцентный': 'Accent',
  'Дополнительный': 'Secondary',
  'Ошибка': 'Error',
  'Успех': 'Success',
  'Предупреждение': 'Warning',
  'Удалить блок': 'Delete block',
  'Очистить всё': 'Clear all',
  'Всё очищено': 'Everything cleared',
  'Удалить': 'Delete',
  'Дублировать': 'Duplicate',
  'Копировать ссылку': 'Copy link',
  'Удалить якорь': 'Remove anchor',
  'Превратить в…': 'Turn into…',
  'Отправить в начало': 'Move to top',
  'Отправить в конец': 'Move to bottom',
  'Меню блока, перетащить': 'Block menu, drag',
  'Перетащить': 'Drag',
  'Добавить блок': 'Add block',
  'Добавить блок ниже': 'Add block below',
  'Найти блок': 'Find block',
  'Ничего не найдено': 'Nothing found',
  'Меню блоков': 'Block menu',
  'Меню блока': 'Block menu',
  'Блок выше': 'Move block up',
  'Блок ниже': 'Move block down',
  'Выйти из текста к панели': 'Leave text for the toolbar',
  'Esc, затем Tab': 'Esc, then Tab',
  'Закрыть': 'Close',
  'Отмена': 'Cancel',
  'Отменить': 'Undo',
  'Готово': 'Done',
  'Добавить': 'Add',
  'Вставить': 'Insert',
  'Заменить': 'Replace',
  'Сбросить': 'Reset',
  'Повторить': 'Retry',
  'Убрать': 'Remove',
  'Открыть': 'Open',
  'Переименовать': 'Rename',
  'Предпросмотр': 'Preview',
  'Просмотр / редактирование': 'View / edit',
  'Печать': 'Print',
  'Печать и PDF': 'Print and PDF',
  'Для PDF выберите в окне печати «Сохранить как PDF»': 'For a PDF, choose “Save as PDF” in the print dialog',
  // группы и блоки
  'Текст': 'Text',
  'Обычный текст': 'Plain text',
  'Заголовок': 'Heading',
  'Заголовок 2': 'Heading 2',
  'Заголовок 3': 'Heading 3',
  'Заголовок 4': 'Heading 4',
  'Заголовок 5': 'Heading 5',
  'Заголовок 6': 'Heading 6',
  'Списки': 'Lists',
  'Список': 'Bulleted list',
  'Нумерованный список': 'Numbered list',
  'Чек-лист': 'Checklist',
  'Шаги': 'Steps',
  'Цитата': 'Quote',
  'Код': 'Code',
  'Акцент': 'Accent',
  'Выноска': 'Callout',
  'Ключевые цифры': 'Key figures',
  'Плюсы и минусы': 'Pros and cons',
  'Разделитель': 'Divider',
  'Линия': 'Line',
  'Макет': 'Layout',
  'Колонки': 'Columns',
  'Интерактив': 'Interactive',
  'Содержание': 'Contents',
  'Аккордеон': 'Accordion',
  'Вкладки': 'Tabs',
  'Действия': 'Actions',
  'Кнопка': 'Button',
  'Товар': 'Product',
  'Встраивание': 'Embed',
  'Файлы и таблицы': 'Files and tables',
  'Таблицы': 'Tables',
  'Таблица': 'Table',
  'Изображение': 'Image',
  'Галерея': 'Gallery',
  'Видео': 'Video',
  'Аудио': 'Audio',
  'Файл': 'File',
  'Файлы': 'Files',
  'Фото': 'Photo',
  // заглушки
  'Введите «/» для вызова меню или начните писать…': 'Type “/” for the menu or start writing…',
  'Введите «/» или текст': 'Type “/” or text',
  'Текст выноски': 'Callout text',
  'Заголовок выноски': 'Callout title',
  'Текст на цветном фоне': 'Text on background',
  'Пункт': 'Item',
  'Пункт списка': 'List item',
  'Вопрос': 'Question',
  'Ответ': 'Answer',
  'Вкладка': 'Tab',
  'Подпись': 'Caption',
  'Описание': 'Description',
  'Описание (alt)': 'Description (alt)',
  'Название': 'Name',
  'Название товара': 'Product name',
  'Цена': 'Price',
  'Старая цена': 'Old price',
  'Текст кнопки': 'Button text',
  'Текст ссылки': 'Link text',
  'Добавить подпись': 'Add caption',
  'Добавить автора': 'Add author',
  'Убрать автора': 'Remove author',
  // кнопки блоков
  'Добавить вкладку': 'Add tab',
  'Добавить вопрос': 'Add question',
  'Добавить главу': 'Add chapter',
  'Собрать из заголовков': 'Collect from headings',
  'Содержание собрано из заголовков': 'Contents collected from headings',
  'Добавить колонку': 'Add column',
  'Добавить строку': 'Add row',
  'Добавить столбец': 'Add column',
  'Добавить фото в галерею': 'Add photos to gallery',
  'Добавить шапку': 'Add header row',
  'Убрать шапку': 'Remove header row',
  'Показать границы': 'Show borders',
  'Убрать границы': 'Hide borders',
  'Границы показаны': 'Borders shown',
  'Границы убраны': 'Borders hidden',
  'Удалить строку': 'Delete row',
  'Удалить столбец': 'Delete column',
  'Перетащить строку': 'Drag row',
  'Перетащить столбец': 'Drag column',
  'Протянуть': 'Fill',
  'Скрыть': 'Hide',
  'Показать': 'Show',
  'Язык кода': 'Code language',
  'Язык кода…': 'Code language…',
  'Определить автоматически': 'Detect automatically',
  'Свой язык': 'Custom language',
  'Свой язык, например ruby': 'Custom language, e.g. ruby',
  'Скрыть номера строк': 'Hide line numbers',
  'Показать номера строк': 'Show line numbers',
  'Копировать код': 'Copy code',
  'Код скопирован': 'Code copied',
  'Не удалось скопировать код': 'Could not copy code',
  // окна
  'Настройки кнопки': 'Button settings',
  'Вторая кнопка': 'Second button',
  'Открывать в новой вкладке': 'Open in a new tab',
  'Баннер: заголовок и текст': 'Banner: title and text',
  'Настройки товара': 'Product settings',
  'Настройки встраивания': 'Embed settings',
  'Настройки iFrame': 'iFrame settings',
  'Глава содержания': 'Contents chapter',
  'Введите название главы': 'Enter chapter title',
  'Как глава показывается в содержании.': 'How the chapter appears in the contents.',
  'Первая глава': 'First chapter',
  'Якорь блока': 'Block anchor',
  'Название якоря': 'Anchor name',
  'Латиницей, без #.': 'Latin letters, without #.',
  'Латиницей, без #. Куда ведёт ссылка.': 'Latin letters, without #. Where the link leads.',
  'Адрес страницы': 'Page address',
  'Адрес страницы или код iframe': 'Page address or iframe code',
  'Адрес страницы или товара.': 'Page or product address.',
  'Адрес статьи или поста.': 'Article or post address.',
  'Полный адрес или путь на сайте.': 'Full address or site path.',
  'Подставится выделенный текст.': 'The selected text will be used.',
  'Куда ведёт кнопка «Перейти».': 'Where the “Go” button leads.',
  'Что встроить: ссылка или код <iframe>.': 'What to embed: a link or <iframe> code.',
  'Что на картинке: читают поисковики и экранные дикторы.': 'What is in the picture: read by search engines and screen readers.',
  'Так файл называется на странице.': 'How the file is named on the page.',
  'Показывается под волной.': 'Shown under the waveform.',
  'Коротко, глаголом.': 'Short, with a verb.',
  'Пропорции': 'Aspect ratio',
  'Ширина — по колонке, высота — по пропорции.': 'Width follows the column, height follows the ratio.',
  'Где стоят кнопки в колонке.': 'Where buttons sit in the column.',
  'Положение в записи': 'Position in the post',
  'В одну строку': 'Single line',
  'Встроить карточкой': 'Embed as a card',
  'Оставить ссылкой': 'Keep as a link',
  'Как показать ссылку?': 'How to show the link?',
  'Ссылка для встраивания': 'Link to embed',
  'Ссылка или название статьи': 'Link or article title',
  'Ссылка на статью или пост': 'Link to an article or post',
  'Статьи не найдены': 'No articles found',
  'Каталог': 'Catalog',
  'Перейти в каталог': 'Go to catalog',
  'Вручную, без каталога': 'Manually, without catalog',
  'Ввести вручную': 'Enter manually',
  'Начните вводить название или артикул.': 'Start typing a name or SKU.',
  'Выберите товар из списка': 'Choose a product from the list',
  'Перейти': 'Go',
  'Имя файла': 'File name',
  'Заменить файл': 'Replace file',
  'Скачать файл': 'Download file',
  'Красный диван, вид спереди': 'Red sofa, front view',
  // медиа
  'Выбрать изображение': 'Choose image',
  'Выбрать изображения для галереи': 'Choose images for the gallery',
  'Выбрать видео': 'Choose video',
  'Выбрать аудио': 'Choose audio',
  'Выбрать файлы': 'Choose files',
  'Из библиотеки': 'From library',
  'или перетащите сюда': 'or drag here',
  'Отпустите, чтобы загрузить': 'Drop to upload',
  'Вставить изображение': 'Insert image',
  'Вставить видео': 'Insert video',
  'Ссылка на видео': 'Video link',
  'Ссылка на картинку': 'Image link',
  'Ссылка на картинку: https://…': 'Image link: https://…',
  'YouTube, RuTube, VK Видео или MP4': 'YouTube, RuTube, VK Video or MP4',
  'Смотреть видео': 'Watch video',
  'Смотреть на YouTube': 'Watch on YouTube',
  'Смотреть на RuTube': 'Watch on RuTube',
  'Смотреть в VK Видео': 'Watch on VK Video',
  'Воспроизвести': 'Play',
  'Пауза': 'Pause',
  'Загрузка файла': 'Uploading file',
  'Загрузка…': 'Uploading…',
  'Загружено': 'Uploaded',
  'Не удалось загрузить': 'Upload failed',
  'Отменить загрузку': 'Cancel upload',
  'Загрузка отменена': 'Upload cancelled',
  'Загружаем по ссылке и сжимаем…': 'Downloading and compressing…',
  'Обрабатываем на сервере…': 'Processing on the server…',
  'Готовим постер…': 'Preparing poster…',
  'Постер задан: видео грузится по нажатию на плей': 'Poster set: the video loads on play',
  'Файл загружен': 'File uploaded',
  'Файл загружен, но страницу сохранить не удалось': 'File uploaded, but the page could not be saved',
  'Страница сохранена вместе с файлом': 'Page saved together with the file',
  'Файл не выбран': 'No file selected',
  'Не удалось загрузить файл': 'Could not upload the file',
  'Не удалось загрузить картинку': 'Could not upload the image',
  'Не удалось выбрать файл': 'Could not choose the file',
  'Не удалось удалить файлы': 'Could not delete files',
  'Картинка слишком большая — так настроено на сайте': 'The image is too large for this site',
  'Сервер не вернул адрес файла': 'The server did not return the file address',
  'Файловый менеджер не настроен': 'File manager is not set up',
  'Прямая загрузка не настроена': 'Direct upload is not set up',
  'Неизвестный тип медиа': 'Unknown media type',
  'Ссылка не подошла: нужен адрес https://…': 'Link rejected: an https://… address is needed',
  'Ссылка не подошла: нужна страница видео на YouTube, RuTube, VK Видео или прямой адрес MP4/WebM': 'Link rejected: a YouTube, RuTube or VK Video page or a direct MP4/WebM address is needed',
  'JPG, PNG, WEBP до 5 МБ (сохраним как WebP), GIF до 5 МБ (как есть)': 'JPG, PNG, WEBP up to 5 MB (saved as WebP), GIF up to 5 MB (as is)',
  'MP3, WAV, до 50 МБ': 'MP3, WAV, up to 50 MB',
  'PDF, DOCX, XLSX, ZIP, до 20 МБ': 'PDF, DOCX, XLSX, ZIP, up to 20 MB',
  'JPG, PNG, WEBP до 5 МБ (сохраним как WebP), GIF до 5 МБ (как есть), несколько файлов': 'JPG, PNG, WEBP up to 5 MB (saved as WebP), GIF up to 5 MB (as is), several files',
  'MP4, WebM, MOV, AVI, MKV и другие до 500 МБ. Постер из первого кадра, видео грузится по нажатию на плей': 'MP4, WebM, MOV, AVI, MKV and others up to 500 MB. The poster is the first frame; the video loads when you press play',
  'не изображение': 'not an image',
  'не видео': 'not a video',
  'не аудио': 'not an audio file',
  'не подходит': 'not supported',
  // уведомления
  'Блок вставлен': 'Block inserted',
  'Блок удалён': 'Block deleted',
  'Блок продублирован': 'Block duplicated',
  'Блок перенесён в начало': 'Block moved to top',
  'Блок перенесён в конец': 'Block moved to bottom',
  'Тип блока изменён': 'Block type changed',
  'Таблица вставлена': 'Table inserted',
  'Строка удалена': 'Row deleted',
  'Столбец удалён': 'Column deleted',
  'Шаг удалён': 'Step deleted',
  'Пункт удалён': 'Item deleted',
  'Плитка удалена': 'Tile deleted',
  'Вкладка удалена': 'Tab deleted',
  'Вопрос удалён': 'Question deleted',
  'Глава удалена': 'Chapter deleted',
  'Колонка удалена': 'Column deleted',
  'Удалить колонки': 'Delete columns',
  'Шапка добавлена': 'Header row added',
  'Шапка убрана': 'Header row removed',
  'Ссылка добавлена': 'Link added',
  'Ссылка обновлена': 'Link updated',
  'Ссылка удалена': 'Link removed',
  'Ссылка скопирована': 'Link copied',
  'Не удалось скопировать ссылку': 'Could not copy the link',
  'Якорь сохранён': 'Anchor saved',
  'Якорь удалён': 'Anchor removed',
  'Сначала введите название якоря': 'Enter an anchor name first',
  'Такой якорь уже есть на странице': 'This anchor already exists on the page',
  'Имя якоря начинается с буквы': 'An anchor name starts with a letter',
  'Якорь — латиницей, с буквы': 'Anchor: Latin letters, starting with a letter',
  'Сохранено': 'Saved',
  'Не удалось сохранить': 'Could not save',
  'Не задан onSave — сохранять некуда': 'onSave is not set — nowhere to save',
  'Черновик сохранён': 'Draft saved',
  'Черновик восстановлен': 'Draft restored',
  'Не удалось вставить': 'Could not paste',
  'Форматирование Word очищено': 'Word formatting cleaned',
  'Форматирование Google Docs очищено': 'Google Docs formatting cleaned',
  'Текст отформатирован': 'Text formatted',
  'Весь текст отформатирован': 'All text formatted',
  'Текст уже в порядке': 'Text is already fine',
  'Все правила выключены — текст не изменён.': 'All rules are off — text not changed.',
  'Карточка не получена': 'Card not received',
  'Не удалось получить карточку': 'Could not get the card',
  'У карточки нет ссылки': 'The card has no link',
  'Адрес не подошёл: нужна ссылка https:// или код <iframe>': 'Address rejected: an https:// link or <iframe> code is needed',
  'Нужна ссылка: https://… или адрес страницы сайта': 'A link is needed: https://… or a site page address',
  'Ссылка: https://… или адрес страницы сайта': 'Link: https://… or a site page address',
  'Ссылка: адрес страницы, https://, mailto: или tel:': 'Link: page address, https://, mailto: or tel:',
  'Статьёй правят в другой вкладке': 'The article is being edited in another tab',
  'Править здесь': 'Edit here',
  'Правку забрали в другую вкладку — несохранённое передано туда': 'Editing moved to another tab — unsaved changes went with it',
  'В другой вкладке правку закончили — можно править здесь': 'Editing in the other tab has ended — you can edit here',
  'В другой вкладке документ сохранён. Сохранение здесь перезапишет те правки': 'The document was saved in another tab. Saving here will overwrite those changes',
  'Документ сохранён в другой вкладке позже. Сохранить здесь и перезаписать те правки?': 'The document was saved later in another tab. Save here and overwrite those changes?',
  // типограф
  'Кавычки': 'Quotes',
  'Тире и диапазоны': 'Dashes and ranges',
  'Знаки препинания': 'Punctuation',
  'Лишние пробелы': 'Extra spaces',
  'Неразрывные пробелы': 'Non-breaking spaces',
  'Числа и валюта': 'Numbers and currency',
  'Телефоны': 'Phone numbers',
  'Символы и единицы': 'Symbols and units',
  'Термины': 'Terms',
  'Буква ё': 'Letter ё',
  // формулы таблицы
  'Сумма': 'Sum',
  'Среднее': 'Average',
  'Наибольшее': 'Maximum',
  'Наименьшее': 'Minimum',
  'Количество чисел': 'Count of numbers',
  'Округление': 'Rounding',
  // ширины предпросмотра
  'Ширина редактора': 'Editor width',
  'Как в редакторе': 'As in editor',
  'Десктоп': 'Desktop',
  'Ноутбук': 'Laptop',
  'Планшет': 'Tablet',
  'Телефон': 'Phone',
  // помощь
  'Горячие клавиши': 'Keyboard shortcuts',
  'Как работать с редактором': 'How to use the editor',
  'Статья с помощью нейросети': 'Writing with AI',
  'Новая строка в блоке': 'New line in a block',
  'Пустая первая строка': 'Empty first line',
  'Enter в начале документа': 'Enter at the start of the document',
  'Удалить выбранную секцию': 'Delete the selected block',
  'Вложить / вынести пункт': 'Indent / outdent an item',
  'Отметить пункт чек-листа': 'Check a checklist item',
  'Ctrl+Enter или клик по галочке': 'Ctrl+Enter or click the checkbox',
  'Выйти из кода': 'Leave the code block',
  'Enter на пустой строке': 'Enter on an empty line',
  'Добавить блок: нажмите «/» в пустой строке или «+» слева.': 'Add a block: press “/” on an empty line or “+” on the left.',
  'Все блоки с примерами: кнопка «Все блоки» на панели.': 'All blocks with examples: the “All blocks” button on the toolbar.',
  'Панель сверху меняется под выбранный блок. Выделите текст, чтобы его оформить.': 'The toolbar adapts to the selected block. Select text to format it.',
  'Поменять порядок: перетащите блок за ручку. Клик по ручке открывает меню с удалением.': 'Reorder: drag a block by its handle. Click the handle for a menu with delete.',
  '«Ещё» → «Скопировать промт». Вставьте промт в нейросеть (ChatGPT, YandexGPT, GigaChat…) и добавьте после него текст или тезисы статьи.': '“More” → “Copy prompt”. Paste it into an AI chat (ChatGPT, YandexGPT, GigaChat…) and add the article text or outline after it.',
  'Нейросеть вернёт статью в Markdown или JSON. Сохраните ответ файлом .md или .json и загрузите: «Ещё» → «Загрузить .md или .json». Статья заменится, вернуть прежнюю — «Отменить».': 'The AI returns the article in Markdown or JSON. Save the answer as a .md or .json file and load it: “More” → “Load .md or .json”. The article is replaced; “Undo” brings the old one back.',
  'Можно проще: скопируйте ответ нейросети и вставьте в редактор — заголовки, списки, таблицы и код станут блоками.': 'Even simpler: copy the AI answer and paste it into the editor — headings, lists, tables and code become blocks.',
  'Проверьте факты и ссылки: нейросеть может ошибаться. Картинки загрузите в блоки «Изображение» сами.': 'Check facts and links: AI can be wrong. Upload images into “Image” blocks yourself.',
  'Чтобы доработать статью в нейросети, «Ещё» → «Выгрузить в Markdown» и отправьте файл ей вместе с просьбой.': 'To improve the article with AI, use “More” → “Export to Markdown” and send the file with your request.',
  // перенос статьи
  'Скопировать промт': 'Copy AI prompt',
  'Загрузить .md или .json': 'Load .md or .json',
  'Выгрузить в Markdown': 'Export to Markdown',
  'Выгрузить в JSON': 'Export to JSON',
  'Загрузить из Word': 'Load from Word',
  'Выгрузить в Word': 'Export to Word',
  'Выгружено в Word. Картинок не удалось встроить: {n} — вместо них ссылки': 'Exported to Word. Images that could not be embedded: {n} — links instead',
  'Старый формат .doc не поддерживается — сохраните файл в Word как .docx': 'The old .doc format is not supported — save the file in Word as .docx',
  'Файл не похож на документ Word (.docx)': 'The file does not look like a Word document (.docx)',
  'Статья заменена. Картинок не загружено: {n}': 'Article replaced. Images not loaded: {n}',
  'Заменить статью?': 'Replace the article?',
  'Всё, что сейчас в редакторе, заменится загруженным. Вернуть можно кнопкой «Отменить» в уведомлении или Ctrl+Z.': 'Everything in the editor will be replaced. You can bring it back with “Undo” in the notification or Ctrl+Z.',
  'Промт скопирован — вставьте его в нейросеть вместе с текстом статьи': 'Prompt copied — paste it into the AI chat together with the article text',
  'Не удалось скопировать промт': 'Could not copy the prompt',
  'Буфер обмена недоступен в этом браузере': 'Clipboard is not available in this browser',
  'Файл не похож на JSON': 'The file does not look like JSON',
  'В JSON нет списка блоков (blocks)': 'The JSON has no list of blocks (blocks)',
  // выноски Markdown
  'Заметка': 'Note',
  'Совет': 'Tip',
  'Информация': 'Info',
  'Важно': 'Important',
  'Внимание': 'Warning',
  'Осторожно': 'Caution',
  // строки с подстановками — tf(строка, { n, size, … }) (1.0.2)
  'МБ': 'MB',
  'КБ': 'KB',
  'фото': 'photo',
  'изображение': 'image',
  'видео': 'video',
  'аудио': 'audio',
  'файл': 'file',
  'Загружается {what}': 'Uploading {what}',
  'Файл больше {size} — так настроено на сайте': 'The file is larger than {size} — this is the site setting',
  'Галерея · {n} фото. У каждого фото своя подпись; ⠿ — переставить, карандаш — alt': 'Gallery · {n} photos. Each photo has its own caption; ⠿ — reorder, pencil — alt',
  'Выбрать файл: {kind}': 'Choose a file: {kind}',
  'Переместить фото (Alt и стрелки)': 'Move photo (Alt and arrows)',
  'Переместить файл (Alt и стрелки)': 'Move file (Alt and arrows)',
  'Удалить фото': 'Delete photo',
  'Удалить файл': 'Delete file',
  'Загружено файлов: {n}': 'Files uploaded: {n}',
  'GIF сохранён без изменений{dims} · {kb}': 'GIF saved as is{dims} · {kb}',
  'без изменений': 'unchanged',
  ' (было {size}, −{pct}%)': ' (was {size}, −{pct}%)',
  'Изображение: {text}': 'Image: {text}',
  'Видео сконвертировано в {type} · {kb} (было {size})': 'Video converted to {type} · {kb} (was {size})',
  'Загружено · {type} · {kb}': 'Uploaded · {type} · {kb}',
  'постер из первого кадра': 'poster from the first frame',
  '{names} — {what}, пропущено': '{names} — {what}, skipped',
  'Статья заменена': 'Article replaced',
  'Статья заменена (пропущены неизвестные блоки: {types})': 'Article replaced (unknown blocks skipped: {types})',
  'Изменено мест: {n}. Выключите то, что не нужно.': 'Changes: {n}. Turn off what you do not need.',
  'Карточка не получена: {error}': 'Could not get the card: {error}',
  'Этот сайт нельзя встроить: разрешены {hosts}': 'This site cannot be embedded: allowed are {hosts}',
  'только сайты из настроек': 'only sites from the settings',
  'Не больше {n} строк': 'No more than {n} rows',
  'Не больше {n} столбцов': 'No more than {n} columns',
  'Не больше {n} вкладок': 'No more than {n} tabs',
  '{title}, {w}px': '{title}, {w}px',
  'vw-режим': 'vw mode',
  'px-режим': 'px mode',
});

// ---- resources/js/ui/icons.js ----
// Иконки из макета Figma (editor-icons). Сгенерировано автоматически, цвет — currentColor.
const ICONS = {
  // во весь экран (editor-icon style=maximize / minimize — «Симфлекс AI» maximize / minimize regular, 25.12)
  'maximize': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M2 19V16C2 15.4477 2.44772 15 3 15C3.55228 15 4 15.4477 4 16V19C4 19.2652 4.10543 19.5195 4.29297 19.707C4.48051 19.8946 4.73478 20 5 20H8C8.55228 20 9 20.4477 9 21C9 21.5523 8.55228 22 8 22H5C4.20435 22 3.44152 21.6837 2.87891 21.1211C2.3163 20.5585 2 19.7957 2 19ZM20 19V16C20 15.4477 20.4477 15 21 15C21.5523 15 22 15.4477 22 16V19C22 19.7957 21.6837 20.5585 21.1211 21.1211C20.5585 21.6837 19.7957 22 19 22H16C15.4477 22 15 21.5523 15 21C15 20.4477 15.4477 20 16 20H19C19.2652 20 19.5195 19.8946 19.707 19.707C19.8946 19.5195 20 19.2652 20 19ZM2 8V5C2 4.20435 2.3163 3.44152 2.87891 2.87891C3.44152 2.3163 4.20435 2 5 2H8C8.55228 2 9 2.44772 9 3C9 3.55228 8.55228 4 8 4H5C4.73478 4 4.4805 4.10543 4.29297 4.29297C4.10543 4.4805 4 4.73478 4 5V8C4 8.55228 3.55228 9 3 9C2.44772 9 2 8.55228 2 8ZM20 8V5C20 4.73478 19.8946 4.48051 19.707 4.29297C19.5195 4.10543 19.2652 4 19 4H16C15.4477 4 15 3.55228 15 3C15 2.44772 15.4477 2 16 2H19C19.7957 2 20.5585 2.3163 21.1211 2.87891C21.6837 3.44152 22 4.20435 22 5V8C22 8.55228 21.5523 9 21 9C20.4477 9 20 8.55228 20 8Z" fill="currentColor"/></svg>',
  'minimize': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M7 21V18C7 17.7348 6.89457 17.4805 6.70703 17.293C6.51949 17.1054 6.26522 17 6 17H3C2.44772 17 2 16.5523 2 16C2 15.4477 2.44772 15 3 15H6C6.79565 15 7.55849 15.3163 8.12109 15.8789C8.6837 16.4415 9 17.2044 9 18V21C9 21.5523 8.55228 22 8 22C7.44772 22 7 21.5523 7 21ZM15 21V18C15 17.2043 15.3163 16.4415 15.8789 15.8789C16.4415 15.3163 17.2043 15 18 15H21C21.5523 15 22 15.4477 22 16C22 16.5523 21.5523 17 21 17H18C17.7348 17 17.4805 17.1054 17.293 17.293C17.1054 17.4805 17 17.7348 17 18V21C17 21.5523 16.5523 22 16 22C15.4477 22 15 21.5523 15 21ZM7 6V3C7 2.44772 7.44772 2 8 2C8.55228 2 9 2.44772 9 3V6C9 6.79565 8.6837 7.55848 8.12109 8.12109C7.55848 8.6837 6.79565 9 6 9H3C2.44772 9 2 8.55228 2 8C2 7.44772 2.44772 7 3 7H6C6.26522 7 6.5195 6.89457 6.70703 6.70703C6.89457 6.5195 7 6.26522 7 6ZM15 6V3C15 2.44772 15.4477 2 16 2C16.5523 2 17 2.44772 17 3V6C17 6.26522 17.1054 6.51949 17.293 6.70703C17.4805 6.89457 17.7348 7 18 7H21C21.5523 7 22 7.44772 22 8C22 8.55228 21.5523 9 21 9H18C17.2044 9 16.4415 8.6837 15.8789 8.12109C15.3163 7.55849 15 6.79565 15 6Z" fill="currentColor"/></svg>',
  // editor-icon style=printer (копия Simflex AI printer, 29.11) — печать в просмотре и в «Ещё»
  'printer': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M7 15V21H17V15H7ZM19 17H20C20.2652 17 20.5195 16.8946 20.707 16.707C20.8946 16.5195 21 16.2652 21 16V11C21 10.7348 20.8946 10.4805 20.707 10.293C20.5195 10.1054 20.2652 10 20 10H4C3.73478 10 3.48051 10.1054 3.29297 10.293C3.10543 10.4805 3 10.7348 3 11V16C3 16.2652 3.10543 16.5195 3.29297 16.707C3.48051 16.8946 3.73478 17 4 17H5V15C5 13.8954 5.89543 13 7 13H17C18.1046 13 19 13.8954 19 15V17ZM7 3V8H17V3H7ZM19 8H20C20.7957 8 21.5585 8.3163 22.1211 8.87891C22.6837 9.44151 23 10.2043 23 11V16C23 16.7957 22.6837 17.5585 22.1211 18.1211C21.5585 18.6837 20.7957 19 20 19H19V21C19 22.1046 18.1046 23 17 23H7C5.89543 23 5 22.1046 5 21V19H4C3.20435 19 2.44151 18.6837 1.87891 18.1211C1.3163 17.5585 1 16.7956 1 16V11C1 10.2044 1.3163 9.44151 1.87891 8.87891C2.44151 8.3163 3.20435 8 4 8H5V3C5 2.46957 5.21087 1.96101 5.58594 1.58594C5.96101 1.21086 6.46957 1 7 1H17C17.5304 1 18.039 1.21086 18.4141 1.58594C18.7891 1.96101 19 2.46957 19 3V8Z" fill="currentColor"/></svg>',
  'bold': '<svg viewBox="24 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M42 40C42 39.2044 41.6837 38.4415 41.1211 37.8789C40.5585 37.3163 39.7956 37 39 37H31V43H39C39.7956 43 40.5585 42.6837 41.1211 42.1211C41.6837 41.5585 42 40.7956 42 40ZM44 40C44 41.3261 43.4728 42.5975 42.5352 43.5352C41.5975 44.4728 40.3261 45 39 45H31C30.4696 45 29.961 44.7891 29.5859 44.4141C29.2109 44.039 29 43.5304 29 43V29C29 28.4696 29.2109 27.961 29.5859 27.5859C29.961 27.2109 30.4696 27 31 27H38C39.3261 27 40.5975 27.5272 41.5352 28.4648C42.4728 29.4025 43 30.6739 43 32C43 33.3261 42.4728 34.5975 41.5352 35.5352C41.5016 35.5688 41.4661 35.6003 41.4316 35.6328C41.8327 35.8561 42.2048 36.1345 42.5352 36.4648C43.4728 37.4025 44 38.6739 44 40ZM31 35H38C38.7956 35 39.5585 34.6837 40.1211 34.1211C40.6837 33.5585 41 32.7956 41 32C41 31.2044 40.6837 30.4415 40.1211 29.8789C39.5585 29.3163 38.7956 29 38 29H31V35Z" fill="currentColor"/></svg>',
  'italic': '<svg viewBox="72 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M91 27C91.5523 27 92 27.4477 92 28C92 28.5523 91.5523 29 91 29H87.6934L82.4434 43H86C86.5523 43 87 43.4477 87 44C87 44.5523 86.5523 45 86 45H77C76.4477 45 76 44.5523 76 44C76 43.4477 76.4477 43 77 43H80.3066L85.5566 29H82C81.4477 29 81 28.5523 81 28C81 27.4477 81.4477 27 82 27H91Z" fill="currentColor"/></svg>',
  'underline': '<svg viewBox="120 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M140 43C140.552 43 141 43.4477 141 44C141 44.5523 140.552 45 140 45H124C123.448 45 123 44.5523 123 44C123 43.4477 123.448 43 124 43H140ZM125 34V28C125 27.4477 125.448 27 126 27C126.552 27 127 27.4477 127 28V34C127 35.3261 127.527 36.5975 128.465 37.5352C129.403 38.4728 130.674 39 132 39C133.326 39 134.597 38.4728 135.535 37.5352C136.473 36.5975 137 35.3261 137 34V28C137 27.4477 137.448 27 138 27C138.552 27 139 27.4477 139 28V34C139 35.8565 138.263 37.6374 136.95 38.9502C135.637 40.2629 133.857 41 132 41C130.143 41 128.363 40.2629 127.05 38.9502C125.737 37.6374 125 35.8565 125 34Z" fill="currentColor"/></svg>',
  'strike': '<svg viewBox="168 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M185 40C185 39.2044 184.684 38.4415 184.121 37.8789C183.558 37.3163 182.796 37 182 37H172C171.448 37 171 36.5523 171 36C171 35.4477 171.448 35 172 35H188C188.552 35 189 35.4477 189 36C189 36.5523 188.552 37 188 37H185.999C186.645 37.8605 187 38.9117 187 40C187 41.3261 186.473 42.5975 185.535 43.5352C184.597 44.4728 183.326 45 182 45H174C173.448 45 173 44.5523 173 44C173 43.4477 173.448 43 174 43H182C182.796 43 183.558 42.6837 184.121 42.1211C184.684 41.5585 185 40.7956 185 40ZM184 27C184.552 27 185 27.4477 185 28C185 28.5523 184.552 29 184 29H177C176.68 28.9998 176.364 29.0767 176.08 29.2236C175.796 29.3706 175.551 29.5836 175.366 29.8447C175.181 30.1059 175.062 30.4077 175.018 30.7246C174.974 31.0416 175.007 31.3652 175.113 31.667C175.297 32.1874 175.024 32.7581 174.504 32.9424C173.983 33.1265 173.412 32.8537 173.228 32.333C173.014 31.7297 172.948 31.084 173.036 30.4502C173.124 29.8162 173.364 29.212 173.733 28.6895C174.103 28.1671 174.593 27.7412 175.161 27.4473C175.73 27.1533 176.36 27.0007 177 27.001L184 27Z" fill="currentColor"/></svg>',
  'link': '<svg viewBox="216 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M226.425 32.0098C227.283 32.0712 228.118 32.317 228.873 32.7295C229.628 33.142 230.285 33.7124 230.801 34.4014C231.131 34.8435 231.041 35.47 230.599 35.8008C230.157 36.1316 229.53 36.0409 229.199 35.5986C228.855 35.1395 228.417 34.7593 227.914 34.4844C227.411 34.2095 226.854 34.0459 226.282 34.0049C225.71 33.9639 225.136 34.0467 224.598 34.2471C224.128 34.4225 223.695 34.6849 223.323 35.0195L223.167 35.167L220.179 38.1543L220.047 38.2988C219.402 39.0353 219.048 39.9854 219.056 40.9688C219.066 42.0174 219.487 43.0202 220.228 43.7617C220.97 44.5033 221.973 44.9244 223.021 44.9336C224.07 44.9427 225.081 44.5392 225.836 43.8106L227.533 42.1133C227.923 41.7228 228.556 41.7228 228.947 42.1133C229.337 42.5038 229.337 43.1369 228.947 43.5274L227.237 45.2373L227.009 45.4483C225.904 46.4153 224.48 46.9463 223.005 46.9336C221.431 46.9199 219.927 46.2882 218.814 45.1758C217.702 44.0633 217.07 42.5585 217.056 40.9854C217.044 39.5105 217.575 38.0861 218.542 36.9815L218.753 36.7529L221.753 33.7529L221.986 33.5313C222.545 33.0294 223.194 32.6362 223.899 32.3731C224.705 32.0724 225.566 31.9484 226.425 32.0098ZM232.996 25.0664C234.569 25.0801 236.074 25.7118 237.186 26.8242C238.299 27.9367 238.929 29.4416 238.943 31.0147C238.957 32.5876 238.352 34.1029 237.26 35.2344L234.247 38.2471C233.639 38.8554 232.907 39.3263 232.101 39.627C231.295 39.9277 230.433 40.0507 229.575 39.9893C228.717 39.9278 227.882 39.683 227.127 39.2705C226.372 38.858 225.714 38.2875 225.199 37.5986C224.868 37.1564 224.959 36.53 225.401 36.1992C225.843 35.8685 226.47 35.9591 226.801 36.4014C227.144 36.8606 227.582 37.2407 228.086 37.5156C228.589 37.7906 229.146 37.9542 229.718 37.9951C230.29 38.036 230.865 37.9534 231.402 37.7529C231.939 37.5525 232.427 37.2386 232.833 36.833L235.833 33.833C236.554 33.08 236.952 32.0743 236.943 31.0313C236.934 29.9827 236.514 28.9798 235.772 28.2383C235.031 27.4967 234.027 27.0755 232.978 27.0664C231.929 27.0573 230.919 27.4608 230.165 28.1895L230.164 28.1885L228.455 29.8887C228.063 30.2781 227.43 30.2764 227.041 29.8848C226.652 29.4931 226.653 28.8601 227.045 28.4707L228.765 26.7608L228.775 26.751C229.907 25.658 231.423 25.0527 232.996 25.0664Z" fill="currentColor"/></svg>',
  'code-inline': '<svg viewBox="264 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M271.293 29.293C271.683 28.9024 272.316 28.9024 272.707 29.293C273.097 29.6835 273.097 30.3165 272.707 30.707L267.414 36L272.707 41.293C273.097 41.6835 273.097 42.3165 272.707 42.707C272.316 43.0975 271.683 43.0975 271.293 42.707L265.293 36.707C264.902 36.3165 264.902 35.6835 265.293 35.293L271.293 29.293ZM279.293 29.293C279.683 28.9024 280.316 28.9024 280.707 29.293L286.707 35.293C287.097 35.6835 287.097 36.3165 286.707 36.707L280.707 42.707C280.316 43.0975 279.683 43.0975 279.293 42.707C278.902 42.3165 278.902 41.6835 279.293 41.293L284.586 36L279.293 30.707C278.902 30.3165 278.902 29.6835 279.293 29.293Z" fill="currentColor"/></svg>',
  'anchor': '<svg viewBox="312 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M325 28C325 27.4477 324.552 27 324 27C323.448 27 323 27.4477 323 28C323 28.5523 323.448 29 324 29C324.552 29 325 28.5523 325 28ZM327 28C327 29.3057 326.165 30.413 325 30.8252V34H327C327.552 34 328 34.4477 328 35C328 35.5523 327.552 36 327 36H325V43.9346C326.753 43.7137 328.395 42.9198 329.657 41.6572C330.747 40.5674 331.487 39.1944 331.812 37.7119L331.447 37.8945C330.953 38.1415 330.352 37.9412 330.105 37.4473C329.858 36.9533 330.059 36.3525 330.553 36.1055L332.553 35.1055C332.863 34.9505 333.231 34.9673 333.525 35.1494C333.82 35.3316 334 35.6534 334 36C334 38.6522 332.947 41.1959 331.071 43.0713C329.433 44.7094 327.285 45.7196 325 45.9492V46C325 46.5523 324.552 47 324 47C323.448 47 323 46.5523 323 46V45.9492C320.715 45.7196 318.567 44.7094 316.929 43.0713C315.053 41.1959 314 38.6522 314 36C314 35.6534 314.18 35.3316 314.475 35.1494C314.769 34.9673 315.137 34.9505 315.447 35.1055L317.447 36.1055C317.941 36.3525 318.142 36.9533 317.895 37.4473C317.648 37.9412 317.047 38.1415 316.553 37.8945L316.188 37.7119C316.512 39.1944 317.253 40.5673 318.343 41.6572C319.605 42.9198 321.247 43.7137 323 43.9346V36H321C320.448 36 320 35.5523 320 35C320 34.4477 320.448 34 321 34H323V30.8252C321.835 30.413 321 29.3057 321 28C321 26.3431 322.343 25 324 25C325.657 25 327 26.3431 327 28Z" fill="currentColor"/></svg>',
  'type': '<svg viewBox="360 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M379 31V29H373V43H375C375.552 43 376 43.4477 376 44C376 44.5523 375.552 45 375 45H369C368.448 45 368 44.5523 368 44C368 43.4477 368.448 43 369 43H371V29H365V31C365 31.5523 364.552 32 364 32C363.448 32 363 31.5523 363 31V29C363 28.4696 363.211 27.961 363.586 27.5859C363.961 27.2109 364.47 27 365 27H379C379.53 27 380.039 27.2109 380.414 27.5859C380.789 27.961 381 28.4696 381 29V31C381 31.5523 380.552 32 380 32C379.448 32 379 31.5523 379 31Z" fill="currentColor"/></svg>',
  'align-left': '<svg viewBox="408 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M425 42C425.552 42 426 42.4477 426 43C426 43.5523 425.552 44 425 44H411C410.448 44 410 43.5523 410 43C410 42.4477 410.448 42 411 42H425ZM423 35C423.552 35 424 35.4477 424 36C424 36.5523 423.552 37 423 37H411C410.448 37 410 36.5523 410 36C410 35.4477 410.448 35 411 35H423ZM429 28C429.552 28 430 28.4477 430 29C430 29.5523 429.552 30 429 30H411C410.448 30 410 29.5523 410 29C410 28.4477 410.448 28 411 28H429Z" fill="currentColor"/></svg>',
  'align-center': '<svg viewBox="456 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M475 42C475.552 42 476 42.4477 476 43C476 43.5523 475.552 44 475 44H461C460.448 44 460 43.5523 460 43C460 42.4477 460.448 42 461 42H475ZM473 35C473.552 35 474 35.4477 474 36C474 36.5523 473.552 37 473 37H463C462.448 37 462 36.5523 462 36C462 35.4477 462.448 35 463 35H473ZM477 28C477.552 28 478 28.4477 478 29C478 29.5523 477.552 30 477 30H459C458.448 30 458 29.5523 458 29C458 28.4477 458.448 28 459 28H477Z" fill="currentColor"/></svg>',
  'align-right': '<svg viewBox="504 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M525 42C525.552 42 526 42.4477 526 43C526 43.5523 525.552 44 525 44H511C510.448 44 510 43.5523 510 43C510 42.4477 510.448 42 511 42H525ZM525 35C525.552 35 526 35.4477 526 36C526 36.5523 525.552 37 525 37H513C512.448 37 512 36.5523 512 36C512 35.4477 512.448 35 513 35H525ZM525 28C525.552 28 526 28.4477 526 29C526 29.5523 525.552 30 525 30H507C506.448 30 506 29.5523 506 29C506 28.4477 506.448 28 507 28H525Z" fill="currentColor"/></svg>',
  'no-color': '<svg viewBox="552 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M571.997 39.5C572.469 39.499 572.878 39.8284 572.978 40.29C573.088 40.807 573.371 41.2717 573.779 41.6074H573.778C574.523 42.2153 574.996 43.0249 575 43.9629L574.988 44.2598C574.963 44.5553 574.894 44.846 574.782 45.1221C574.634 45.4903 574.414 45.8259 574.135 46.1084C573.856 46.391 573.523 46.6154 573.156 46.7686C572.79 46.9215 572.397 47 572 47C571.603 47 571.209 46.9217 570.843 46.7686C570.476 46.6155 570.144 46.3908 569.865 46.1084C569.586 45.8258 569.365 45.4904 569.217 45.1221C569.068 44.7539 568.995 44.3598 569 43.9629C569.004 43.0396 569.462 42.2158 570.223 41.6045C570.631 41.272 570.913 40.81 571.021 40.2949L571.043 40.209C571.17 39.7921 571.555 39.5011 571.997 39.5ZM556.963 30.623C557.353 30.2325 557.986 30.2325 558.377 30.623C558.767 31.0136 558.767 31.6467 558.377 32.0371L555.763 34.6514C555.655 34.7593 555.559 34.8768 555.473 35H570.585L570.94 34.6445C570.979 34.6061 571.001 34.5543 571.001 34.5C571.001 34.4456 570.979 34.3929 570.94 34.3545L563.645 27.0586C563.606 27.0204 563.554 26.9991 563.5 26.999C563.446 26.999 563.393 27.0202 563.354 27.0586L561.913 28.499L563.707 30.293C564.097 30.6835 564.097 31.3165 563.707 31.707C563.317 32.0975 562.684 32.0974 562.293 31.707L557.293 26.707C556.902 26.3165 556.902 25.6835 557.293 25.293C557.684 24.9026 558.317 24.9025 558.707 25.293L560.499 27.085L561.94 25.6445C562.354 25.2311 562.915 24.999 563.5 24.999C564.085 24.9991 564.645 25.2313 565.059 25.6445L572.354 32.9404C572.768 33.3539 573.001 33.9153 573.001 34.5C573.001 35.0847 572.768 35.6451 572.354 36.0586L564.763 43.6514C563.897 44.5165 562.724 45.0028 561.5 45.0029C560.276 45.0029 559.102 44.5167 558.236 43.6514L554.349 39.7627C553.483 38.8973 552.997 37.7238 552.997 36.5C552.997 35.2762 553.483 34.1027 554.349 33.2373V33.2363L556.963 30.623ZM572 42.6582C571.843 42.8366 571.672 43.0037 571.486 43.1553L571.479 43.1611C571.098 43.4664 571 43.7557 571 43.9746V43.9873C570.998 44.1197 571.023 44.2513 571.072 44.374C571.122 44.4968 571.195 44.609 571.288 44.7031C571.381 44.7972 571.492 44.8719 571.614 44.9229C571.736 44.9738 571.868 45 572 45C572.132 45 572.264 44.9739 572.386 44.9229C572.508 44.8719 572.618 44.797 572.711 44.7031C572.804 44.609 572.877 44.4967 572.927 44.374C572.976 44.2513 573.002 44.1197 573 43.9873V43.9746C573 43.7587 572.904 43.4743 572.513 43.1553L572.51 43.1523C572.326 43.001 572.155 42.8357 572 42.6582ZM555.046 37C555.145 37.5072 555.392 37.9779 555.763 38.3486L559.65 42.2363C560.141 42.7267 560.807 43.0029 561.5 43.0029C562.193 43.0028 562.858 42.7266 563.349 42.2363L568.585 37H555.046Z" fill="currentColor"/></svg>',
  'quote': '<svg viewBox="600 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M602 43V36C602 35.4477 602.448 35 603 35C603.552 35 604 35.4477 604 36V43C604 43.5523 603.552 44 603 44C602.448 44 602 43.5523 602 43ZM621 42C621.552 42 622 42.4477 622 43C622 43.5523 621.552 44 621 44H608C607.448 44 607 43.5523 607 43C607 42.4477 607.448 42 608 42H621ZM621 35C621.552 35 622 35.4477 622 36C622 36.5523 621.552 37 621 37H608C607.448 37 607 36.5523 607 36C607 35.4477 607.448 35 608 35H621ZM617 28C617.552 28 618 28.4477 618 29C618 29.5523 617.552 30 617 30H603C602.448 30 602 29.5523 602 29C602 28.4477 602.448 28 603 28H617Z" fill="currentColor"/></svg>',
  'text': '<svg viewBox="648 24 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M669 42C669.552 42 670 42.4477 670 43C670 43.5523 669.552 44 669 44H651C650.448 44 650 43.5523 650 43C650 42.4477 650.448 42 651 42H669ZM655 27C655.209 27 655.415 27.0434 655.604 27.127L655.788 27.2236L655.957 27.3447C656.117 27.4769 656.247 27.6416 656.341 27.8281C656.346 27.8381 656.351 27.8483 656.355 27.8584L659.908 35.582C660.139 36.0837 659.92 36.6774 659.418 36.9082C658.916 37.139 658.323 36.9196 658.092 36.418L657.439 35H652.561L651.908 36.418C651.677 36.9196 651.084 37.139 650.582 36.9082C650.08 36.6774 649.861 36.0837 650.092 35.582L650.996 33.6172C651 33.608 651.004 33.5989 651.008 33.5898L653.645 27.8584L653.659 27.8281C653.784 27.5793 653.975 27.3698 654.212 27.2236L654.396 27.127C654.585 27.0434 654.791 27 655 27ZM669 35C669.552 35 670 35.4477 670 36C670 36.5523 669.552 37 669 37H663C662.448 37 662 36.5523 662 36C662 35.4477 662.448 35 663 35H669ZM653.48 33H656.52L655 29.6982L653.48 33ZM669 28C669.552 28 670 28.4477 670 29C670 29.5523 669.552 30 669 30H663C662.448 30 662 29.5523 662 29C662 28.4477 662.448 28 663 28H669Z" fill="currentColor"/></svg>',
  'code-block': '<svg viewBox="24 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M37.5458 75.7021C37.7105 75.1751 38.2707 74.8813 38.7978 75.0459C39.3248 75.2106 39.6186 75.7708 39.454 76.2978L34.454 92.2978C34.2893 92.8249 33.7291 93.1186 33.2021 92.9541C32.675 92.7894 32.3813 92.2292 32.5458 91.7021L37.5458 75.7021ZM29.2929 79.293C29.6834 78.9024 30.3164 78.9024 30.707 79.293C31.0975 79.6835 31.0975 80.3165 30.707 80.707L27.414 84L30.707 87.293C31.0975 87.6835 31.0975 88.3165 30.707 88.707C30.3164 89.0975 29.6834 89.0975 29.2929 88.707L25.2929 84.707C24.9024 84.3165 24.9024 83.6835 25.2929 83.293L29.2929 79.293ZM41.2929 79.293C41.6834 78.9024 42.3164 78.9024 42.707 79.293L46.707 83.293C47.0975 83.6835 47.0975 84.3165 46.707 84.707L42.707 88.707C42.3164 89.0975 41.6834 89.0975 41.2929 88.707C40.9024 88.3165 40.9024 87.6835 41.2929 87.293L44.5859 84L41.2929 80.707C40.9024 80.3165 40.9024 79.6835 41.2929 79.293Z" fill="currentColor"/></svg>',
  'image': '<svg viewBox="72 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M92 87.4141L89.207 84.6211C89.0195 84.4336 88.7652 84.3281 88.5 84.3281C88.268 84.3281 88.0441 84.4089 87.8662 84.5547L87.793 84.6211L80.4141 92H91C91.5523 92 92 91.5523 92 91V87.4141ZM82 81C82 80.4477 81.5523 80 81 80C80.4477 80 80 80.4477 80 81C80 81.5523 80.4477 82 81 82C81.5523 82 82 81.5523 82 81ZM92 77C92 76.4477 91.5523 76 91 76H77C76.4477 76 76 76.4477 76 77V91C76 91.5523 76.4477 92 77 92H77.5859L86.3789 83.207L86.5986 83.0078C87.1325 82.5704 87.8038 82.3281 88.5 82.3281C89.2955 82.3281 90.0585 82.6446 90.6211 83.207L92 84.5859V77ZM84 81C84 82.6569 82.6569 84 81 84C79.3431 84 78 82.6569 78 81C78 79.3431 79.3431 78 81 78C82.6569 78 84 79.3431 84 81ZM94 91C94 92.6569 92.6569 94 91 94H77C75.3431 94 74 92.6569 74 91V77C74 75.3431 75.3431 74 77 74H91C92.6569 74 94 75.3431 94 77V91Z" fill="currentColor"/></svg>',
  'gallery': '<svg viewBox="120 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><g><path d="M133 80C133.552 80 134 79.5523 134 79C134 78.4477 133.552 78 133 78C132.448 78 132 78.4477 132 79C132 79.5523 132.448 80 133 80Z" fill="currentColor"/><path d="M121 92V82C121 81.2044 121.316 80.4415 121.879 79.8789C122.442 79.3163 123.204 79 124 79C124.552 79 125 79.4477 125 80C125 80.5523 124.552 81 124 81C123.735 81 123.481 81.1054 123.293 81.293C123.105 81.4805 123 81.7348 123 82V92C123 92.2652 123.105 92.5195 123.293 92.707C123.481 92.8946 123.735 93 124 93H134C134.265 93 134.519 92.8946 134.707 92.707C134.895 92.5195 135 92.2652 135 92C135 91.4477 135.448 91 136 91C136.552 91 137 91.4477 137 92C137 92.7957 136.684 93.5585 136.121 94.1211C135.558 94.6837 134.796 95 134 95H124C123.204 95 122.442 94.6837 121.879 94.1211C121.316 93.5585 121 92.7956 121 92ZM141 83.4141L139.994 82.4082C139.864 82.277 139.709 82.1726 139.538 82.1016C139.368 82.0306 139.185 81.9941 139 81.9941C138.815 81.9941 138.632 82.0306 138.462 82.1016C138.291 82.1726 138.136 82.277 138.006 82.4082L133.414 87H140C140.552 87 141 86.5523 141 86V83.4141ZM131 79C131 77.8954 131.895 77 133 77C134.105 77 135 77.8954 135 79C135 80.1046 134.105 81 133 81C131.895 81 131 80.1046 131 79ZM141 76C141 75.4477 140.552 75 140 75H130C129.448 75 129 75.4477 129 76V86C129 86.5523 129.448 87 130 87H130.586L136.589 80.9971C136.904 80.6798 137.279 80.428 137.692 80.2559C138.107 80.0832 138.551 79.9941 139 79.9941C139.449 79.9941 139.893 80.0832 140.308 80.2559C140.554 80.3583 140.786 80.4895 141 80.6455V76ZM143 86C143 87.6569 141.657 89 140 89H130C128.343 89 127 87.6569 127 86V76C127 74.3431 128.343 73 130 73H140C141.657 73 143 74.3431 143 76V86Z" fill="currentColor"/></g></svg>',
  'video': '<svg viewBox="168 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M183 80C183 79.4477 182.552 79 182 79H172C171.448 79 171 79.4477 171 80V88C171 88.5523 171.448 89 172 89H182C182.552 89 183 88.5523 183 88V80ZM185 83.0732V84.4639L189 87.1309V80.7402L185 83.0732ZM185 80.7578L188.744 78.5742L188.92 78.4863C189.101 78.4102 189.297 78.3708 189.495 78.3701L189.691 78.3818C189.822 78.3986 189.949 78.4325 190.07 78.4824L190.247 78.5693L190.411 78.6777C190.567 78.7972 190.699 78.9469 190.798 79.1182C190.93 79.3466 191 79.6062 191 79.8701V88.0664C191 88.3377 190.927 88.6042 190.787 88.8369C190.648 89.0696 190.447 89.2596 190.208 89.3877C189.969 89.5157 189.7 89.5764 189.429 89.5635C189.158 89.5505 188.895 89.4648 188.669 89.3145L188.668 89.3135L185 86.8682V88C185 89.6569 183.657 91 182 91H172C170.343 91 169 89.6569 169 88V80C169 78.3431 170.343 77 172 77H182C183.657 77 185 78.3431 185 80V80.7578Z" fill="currentColor"/></svg>',
  'audio': '<svg viewBox="216 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M224 90C224 88.8954 223.105 88 222 88C220.895 88 220 88.8954 220 90C220 91.1046 220.895 92 222 92C223.105 92 224 91.1046 224 90ZM236 88C236 86.8954 235.105 86 234 86C232.895 86 232 86.8954 232 88C232 89.1046 232.895 90 234 90C235.105 90 236 89.1046 236 88ZM226 77.8467V79.8193L236 78.1523V76.1797L226 77.8467ZM238 88C238 90.2091 236.209 92 234 92C231.791 92 230 90.2091 230 88C230 85.7909 231.791 84 234 84C234.729 84 235.412 84.1956 236 84.5361V80.1797L226 81.8467V90C226 92.2091 224.209 94 222 94C219.791 94 218 92.2091 218 90C218 87.7909 219.791 86 222 86C222.729 86 223.412 86.1956 224 86.5361V77C224 76.5112 224.354 76.094 224.836 76.0137L236.836 74.0137C237.126 73.9655 237.422 74.0474 237.646 74.2373C237.871 74.4273 238 74.7061 238 75V88Z" fill="currentColor"/></svg>',
  'file': '<svg viewBox="264 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M283.001 78.0004C283.001 77.2048 282.685 76.4419 282.122 75.8793C281.56 75.3168 280.797 75.0005 280.001 75.0004C279.205 75.0004 278.442 75.3167 277.879 75.8793L269.507 84.4232C269.503 84.4275 269.498 84.4318 269.494 84.4359C269.024 84.8987 268.65 85.45 268.394 86.058C268.137 86.6663 268.004 87.3199 268.001 87.9799C267.998 88.6398 268.127 89.2935 268.378 89.9037C268.629 90.514 268.999 91.0688 269.466 91.5356C269.933 92.0021 270.487 92.3721 271.097 92.6234C271.707 92.8748 272.362 93.0031 273.022 93.0004C273.681 92.9977 274.334 92.864 274.942 92.6078C275.551 92.3515 276.103 91.9768 276.565 91.5063L284.942 82.9574C285.329 82.563 285.962 82.5565 286.357 82.9428C286.751 83.3293 286.758 83.9624 286.371 84.3568L277.992 92.9076L277.991 92.9096C277.343 93.5683 276.57 94.0918 275.719 94.4506C274.867 94.8093 273.953 94.9966 273.029 95.0004C272.105 95.0041 271.189 94.8249 270.335 94.4731C269.481 94.1212 268.704 93.603 268.051 92.9496C267.398 92.2963 266.88 91.5197 266.528 90.6654C266.177 89.8111 265.997 88.8951 266.001 87.9711C266.005 87.0472 266.192 86.133 266.551 85.2816C266.91 84.4302 267.433 83.6581 268.092 83.0102L276.458 74.4721L276.465 74.4652C277.403 73.5275 278.675 73.0004 280.001 73.0004C281.327 73.0005 282.599 73.5276 283.536 74.4652C284.474 75.4029 285.001 76.6744 285.001 78.0004C285.001 79.3265 284.474 80.5988 283.536 81.5365L283.535 81.5356L275.129 90.1147L275.122 90.1225C274.56 90.6849 273.797 91.0013 273.001 91.0014C272.205 91.0014 271.442 90.685 270.879 90.1225C270.316 89.5598 270 88.7962 270 88.0004C270 87.208 270.314 86.4481 270.872 85.8861L279.286 77.3002C279.673 76.9058 280.306 76.899 280.7 77.2856C281.095 77.6721 281.1 78.3052 280.714 78.6996L272.3 87.2856L272.293 87.2934C272.106 87.4809 272 87.7352 272 88.0004C272 88.2656 272.106 88.5198 272.293 88.7074C272.481 88.895 272.736 89.0014 273.001 89.0014C273.233 89.0013 273.457 88.9205 273.635 88.7748L273.708 88.7074L282.115 80.1293L282.122 80.1215C282.685 79.5589 283.001 78.7959 283.001 78.0004Z" fill="currentColor"/></svg>',
  'iframe': '<svg viewBox="312 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M316.293 87.293C316.683 86.9024 317.316 86.9024 317.707 87.293C318.097 87.6835 318.097 88.3165 317.707 88.707L315.414 91L317.707 93.293C318.097 93.6835 318.097 94.3165 317.707 94.707C317.316 95.0976 316.683 95.0976 316.293 94.707L313.293 91.707C312.902 91.3165 312.902 90.6835 313.293 90.293L316.293 87.293ZM320.293 87.293C320.683 86.9024 321.316 86.9024 321.707 87.293L324.707 90.293C325.097 90.6835 325.097 91.3165 324.707 91.707L321.707 94.707C321.316 95.0976 320.683 95.0976 320.293 94.707C319.902 94.3165 319.902 93.6835 320.293 93.293L322.586 91L320.293 88.707C319.902 88.3165 319.902 87.6835 320.293 87.293ZM315 84.1504V76C315 75.2044 315.316 74.4415 315.879 73.8789C316.441 73.3163 317.204 73 318 73H326V73.001C326.448 73.0002 326.892 73.0875 327.306 73.2588C327.72 73.4302 328.096 73.6816 328.413 73.999L332 77.5859L332.116 77.707C332.38 77.9971 332.591 78.3314 332.741 78.6943C332.912 79.1084 333.001 79.552 333 80V92C333 92.7956 332.684 93.5585 332.121 94.1211C331.558 94.6837 330.796 95 330 95H326.65C326.098 95 325.65 94.5523 325.65 94C325.65 93.4477 326.098 93 326.65 93H330C330.265 93 330.519 92.8946 330.707 92.707C330.894 92.5195 331 92.2652 331 92V81H327C326.469 81 325.961 80.7891 325.586 80.4141C325.211 80.039 325 79.5304 325 79V75H318C317.735 75 317.48 75.1054 317.293 75.293C317.105 75.4805 317 75.7348 317 76V84.1504C317 84.7025 316.552 85.1504 316 85.1504C315.448 85.1504 315 84.7025 315 84.1504ZM330.586 79L327 75.4141V79H330.586Z" fill="currentColor"/></svg>',
  'separator': '<svg viewBox="360 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M379 83C379.552 83 380 83.4477 380 84C380 84.5523 379.552 85 379 85H365C364.448 85 364 84.5523 364 84C364 83.4477 364.448 83 365 83H379Z" fill="currentColor"/></svg>',
  'toc': '<svg viewBox="408 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M424 90C424.552 90 425 90.4477 425 91C425 91.5523 424.552 92 424 92H411C410.448 92 410 91.5523 410 91C410 90.4477 410.448 90 411 90H424ZM429.01 90C429.562 90 430.01 90.4477 430.01 91C430.01 91.5523 429.562 92 429.01 92H429C428.448 92 428 91.5523 428 91C428 90.4477 428.448 90 429 90H429.01ZM424 83C424.552 83 425 83.4477 425 84C425 84.5523 424.552 85 424 85H411C410.448 85 410 84.5523 410 84C410 83.4477 410.448 83 411 83H424ZM429.01 83C429.562 83 430.01 83.4477 430.01 84C430.01 84.5523 429.562 85 429.01 85H429C428.448 85 428 84.5523 428 84C428 83.4477 428.448 83 429 83H429.01ZM424 76C424.552 76 425 76.4477 425 77C425 77.5523 424.552 78 424 78H411C410.448 78 410 77.5523 410 77C410 76.4477 410.448 76 411 76H424ZM429.01 76C429.562 76 430.01 76.4477 430.01 77C430.01 77.5523 429.562 78 429.01 78H429C428.448 78 428 77.5523 428 77C428 76.4477 428.448 76 429 76H429.01Z" fill="currentColor"/></svg>',
  'magic': '<svg viewBox="456 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M477.003 76.5C477.003 76.4733 476.998 76.4465 476.987 76.4219C476.977 76.3973 476.962 76.3751 476.942 76.3564L475.652 75.0674L475.649 75.0635C475.63 75.0439 475.606 75.0283 475.581 75.0176C475.555 75.0069 475.528 75.001 475.5 75.001C475.472 75.001 475.445 75.0069 475.419 75.0176C475.393 75.0283 475.37 75.0438 475.351 75.0635L471.414 79L472.999 80.585L476.933 76.6523L476.942 76.6436L476.968 76.6123C476.975 76.6013 476.982 76.5894 476.987 76.5771C476.998 76.5527 477.003 76.5265 477.003 76.5ZM474 90V89H473C472.448 89 472 88.5523 472 88C472 87.4477 472.448 87 473 87H474V86C474 85.4477 474.448 85 475 85C475.552 85 476 85.4477 476 86V87H477C477.552 87 478 87.4477 478 88C478 88.5523 477.552 89 477 89H476V90C476 90.5523 475.552 91 475 91C474.448 91 474 90.5523 474 90ZM460 82V81H459C458.448 81 458 80.5523 458 80C458 79.4477 458.448 79 459 79H460V78C460 77.4477 460.448 77 461 77C461.552 77 462 77.4477 462 78V79H463C463.552 79 464 79.4477 464 80C464 80.5523 463.552 81 463 81H462V82C462 82.5523 461.552 83 461 83C460.448 83 460 82.5523 460 82ZM465 76C464.448 76 464 75.5523 464 75C464 74.4477 464.448 74 465 74C465 73.4477 465.448 73 466 73C466.552 73 467 73.4477 467 74C467.552 74 468 74.4477 468 75C468 75.5523 467.552 76 467 76C467 76.5523 466.552 77 466 77C465.448 77 465 76.5523 465 76ZM459.001 91.5C459.001 91.5277 459.007 91.5555 459.018 91.5811C459.023 91.5938 459.029 91.6058 459.037 91.6172L459.063 91.6494L459.067 91.6523L460.356 92.9424L460.387 92.9678C460.398 92.9754 460.409 92.9821 460.422 92.9873C460.446 92.9977 460.473 93.0029 460.5 93.0029C460.526 93.0029 460.553 92.9976 460.577 92.9873C460.602 92.9769 460.625 92.9615 460.644 92.9424L460.652 92.9326L471.585 81.999L470 80.4141L459.063 91.3506C459.044 91.3701 459.028 91.3934 459.018 91.4189C459.007 91.4446 459.001 91.4722 459.001 91.5ZM479.003 76.5C479.003 76.7938 478.944 77.0848 478.83 77.3555C478.717 77.6223 478.552 77.8633 478.346 78.0664L478.347 78.0674L462.067 94.3467L462.066 94.3457C461.863 94.552 461.622 94.7174 461.355 94.8301C461.085 94.9443 460.794 95.0029 460.5 95.0029C460.206 95.0029 459.915 94.9443 459.645 94.8301C459.378 94.7174 459.136 94.5521 458.933 94.3457L457.652 93.0674L457.653 93.0664C457.447 92.8616 457.284 92.6186 457.172 92.3506C457.059 92.081 457.001 91.7921 457.001 91.5C457.001 91.2079 457.059 90.918 457.172 90.6484C457.284 90.379 457.449 90.1341 457.656 89.9287L473.933 73.6523C474.137 73.4466 474.381 73.2837 474.648 73.1719C474.918 73.0594 475.208 73.001 475.5 73.001C475.792 73.001 476.081 73.0594 476.351 73.1719C476.619 73.2837 476.862 73.4474 477.066 73.6533L478.347 74.9326C478.553 75.1358 478.717 75.3776 478.83 75.6445C478.944 75.9152 479.003 76.2062 479.003 76.5Z" fill="currentColor"/></svg>',
  'plus': '<svg viewBox="504 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M515 91V85H509C508.448 85 508 84.5523 508 84C508 83.4477 508.448 83 509 83H515V77C515 76.4477 515.448 76 516 76C516.552 76 517 76.4477 517 77V83H523C523.552 83 524 83.4477 524 84C524 84.5523 523.552 85 523 85H517V91C517 91.5523 516.552 92 516 92C515.448 92 515 91.5523 515 91Z" fill="currentColor"/></svg>',
  'grip': '<svg viewBox="552 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M559 91C559 89.8954 559.895 89 561 89C562.105 89 563 89.8954 563 91C563 92.1046 562.105 93 561 93C559.895 93 559 92.1046 559 91ZM565 91C565 89.8954 565.895 89 567 89C568.105 89 569 89.8954 569 91C569 92.1046 568.105 93 567 93C565.895 93 565 92.1046 565 91ZM559 84C559 82.8954 559.895 82 561 82C562.105 82 563 82.8954 563 84C563 85.1046 562.105 86 561 86C559.895 86 559 85.1046 559 84ZM565 84C565 82.8954 565.895 82 567 82C568.105 82 569 82.8954 569 84C569 85.1046 568.105 86 567 86C565.895 86 565 85.1046 565 84ZM559 77C559 75.8954 559.895 75 561 75C562.105 75 563 75.8954 563 77C563 78.1046 562.105 79 561 79C559.895 79 559 78.1046 559 77ZM565 77C565 75.8954 565.895 75 567 75C568.105 75 569 75.8954 569 77C569 78.1046 568.105 79 567 79C565.895 79 565 78.1046 565 77Z" fill="currentColor"/></svg>',
  'trash': '<svg viewBox="600 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M618 79H606V92C606 92.2652 606.105 92.5195 606.293 92.707C606.481 92.8946 606.735 93 607 93H617C617.265 93 617.519 92.8946 617.707 92.707C617.895 92.5195 618 92.2652 618 92V79ZM609 89V83C609 82.4477 609.448 82 610 82C610.552 82 611 82.4477 611 83V89C611 89.5523 610.552 90 610 90C609.448 90 609 89.5523 609 89ZM613 89V83C613 82.4477 613.448 82 614 82C614.552 82 615 82.4477 615 83V89C615 89.5523 614.552 90 614 90C613.448 90 613 89.5523 613 89ZM615 76C615 75.7348 614.895 75.4805 614.707 75.293C614.519 75.1054 614.265 75 614 75H610C609.735 75 609.481 75.1054 609.293 75.293C609.105 75.4805 609 75.7348 609 76V77H615V76ZM617 77H621C621.552 77 622 77.4477 622 78C622 78.5523 621.552 79 621 79H620V92C620 92.7957 619.684 93.5585 619.121 94.1211C618.558 94.6837 617.796 95 617 95H607C606.204 95 605.442 94.6837 604.879 94.1211C604.316 93.5585 604 92.7956 604 92V79H603C602.448 79 602 78.5523 602 78C602 77.4477 602.448 77 603 77H607V76C607 75.2044 607.316 74.4415 607.879 73.8789C608.442 73.3163 609.204 73 610 73H614C614.796 73 615.558 73.3163 616.121 73.8789C616.684 74.4415 617 75.2044 617 76V77Z" fill="currentColor"/></svg>',
  'replace': '<svg viewBox="648 72 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M650 93V88C650 87.4477 650.448 87 651 87H656C656.552 87 657 87.4477 657 88C657 88.5523 656.552 89 656 89H653.414L653.955 89.541L654.266 89.8271C655.849 91.2168 657.886 91.9906 660.002 91.999C662.123 91.9985 664.157 91.1571 665.657 89.6572C667.158 88.1569 668 86.1217 668 84C668 83.4477 668.448 83 669 83C669.552 83 670 83.4477 670 84C670 86.6522 668.947 89.1959 667.071 91.0713C665.196 92.9467 662.652 94 660 94H659.996C657.395 93.9902 654.892 93.038 652.946 91.3301L652.553 90.9668L652 90.4141V93C652 93.5523 651.552 94 651 94C650.448 94 650 93.5523 650 93ZM650 84C650 81.3478 651.053 78.8041 652.929 76.9287C654.804 75.0533 657.348 74 660 74H660.004L660.522 74.0146C662.936 74.1403 665.237 75.0759 667.054 76.6699L667.447 77.0332L668 77.5859V75C668 74.4477 668.448 74 669 74C669.552 74 670 74.4477 670 75V80C670 80.5523 669.552 81 669 81H664C663.448 81 663 80.5523 663 80C663 79.4477 663.448 79 664 79H666.586L666.045 78.459L665.734 78.1729C664.151 76.783 662.114 76.0082 659.997 76C657.876 76.0008 655.842 76.8432 654.343 78.3428C652.842 79.8431 652 81.8783 652 84C652 84.5523 651.552 85 651 85C650.448 85 650 84.5523 650 84Z" fill="currentColor"/></svg>',
  'edit': '<svg viewBox="24 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M45 124.819C45.0001 124.336 44.8079 123.874 44.4668 123.533C44.1259 123.192 43.6638 123 43.1817 123C42.6995 122.999 42.2366 123.191 41.8955 123.532L40.4209 125.006L42.9932 127.579L44.4668 126.105L44.5879 125.971C44.853 125.648 44.9999 125.241 45 124.819ZM28.5479 136.882C28.4319 136.998 28.3459 137.141 28.2979 137.297L27.249 140.749L30.7061 139.701L30.8203 139.659C30.932 139.609 31.0341 139.539 31.1211 139.453L41.5781 128.993L39.0059 126.42L28.5479 136.882ZM47 124.819C46.9999 125.768 46.6462 126.682 46.0117 127.382L45.8809 127.519L43.793 129.606C43.7664 129.641 43.7388 129.676 43.707 129.708C43.6752 129.739 43.6403 129.767 43.6055 129.793L32.5332 140.869C32.1855 141.215 31.7578 141.472 31.2881 141.615L26.9346 142.935L26.9317 142.936C26.6725 143.014 26.3972 143.019 26.1348 142.954C25.8723 142.888 25.632 142.752 25.4404 142.561C25.2488 142.37 25.1124 142.129 25.0459 141.867C24.9796 141.604 24.9851 141.329 25.0625 141.07L25.0645 141.066L26.3848 136.713L26.3858 136.71C26.5299 136.24 26.7875 135.813 27.1358 135.465L38.209 124.389C38.2348 124.356 38.2624 124.323 38.293 124.292C38.3236 124.262 38.3563 124.234 38.3897 124.208L40.4805 122.118C41.1968 121.402 42.1688 120.999 43.1817 121C44.1944 121 45.1658 121.402 45.8818 122.119C46.5978 122.835 47.0001 123.806 47 124.819Z" fill="currentColor"/></svg>',
  'check': '<svg viewBox="72 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M91.2929 125.293C91.6834 124.902 92.3164 124.902 92.707 125.293C93.0975 125.683 93.0975 126.316 92.707 126.707L81.707 137.707C81.3164 138.098 80.6834 138.098 80.2929 137.707L75.2929 132.707C74.9024 132.316 74.9024 131.683 75.2929 131.293C75.6834 130.902 76.3164 130.902 76.707 131.293L80.9999 135.586L91.2929 125.293Z" fill="currentColor"/></svg>',
  'heading': '<svg viewBox="120 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M131 138V133H125V138C125 138.552 124.552 139 124 139C123.448 139 123 138.552 123 138V126C123 125.448 123.448 125 124 125C124.552 125 125 125.448 125 126V131H131V126C131 125.448 131.448 125 132 125C132.552 125 133 125.448 133 126V138C133 138.552 132.552 139 132 139C131.448 139 131 138.552 131 138ZM140 132C140 131.739 139.834 131.458 139.434 131.324C139.045 131.195 138.383 131.213 137.6 131.8C137.158 132.131 136.532 132.041 136.2 131.6C135.869 131.158 135.959 130.532 136.4 130.2C137.617 129.288 138.955 129.056 140.066 129.427C141.166 129.793 142 130.761 142 132C142 133.016 141.645 133.762 141.097 134.333C140.612 134.838 139.964 135.202 139.53 135.473C139.043 135.777 138.687 136.036 138.434 136.385C138.317 136.545 138.21 136.742 138.131 137H141C141.552 137 142 137.448 142 138C142 138.552 141.552 139 141 139H137C136.448 139 136 138.552 136 138C136 136.818 136.301 135.918 136.816 135.209C137.313 134.527 137.957 134.098 138.47 133.777C139.036 133.423 139.388 133.224 139.653 132.948C139.855 132.738 140 132.484 140 132Z" fill="currentColor"/></svg>',
  'heading-3': '<svg viewBox="120 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M131 138V133H125V138C125 138.552 124.552 139 124 139C123.448 139 123 138.552 123 138V126C123 125.448 123.448 125 124 125C124.552 125 125 125.448 125 126V131H131V126C131 125.448 131.448 125 132 125C132.552 125 133 125.448 133 126V138C133 138.552 132.552 139 132 139C131.448 139 131 138.552 131 138Z" fill="currentColor"/><path transform="translate(135.9 129)" d="M 3.7 10.01 C 2.99 10.01 2.35 9.89 1.8 9.65 C 1.25 9.4 0.81 9.06 0.49 8.63 C 0.17 8.19 0.01 7.69 0 7.12 L 2.07 7.12 C 2.09 7.36 2.17 7.57 2.31 7.75 C 2.45 7.93 2.65 8.07 2.89 8.17 C 3.13 8.26 3.4 8.31 3.7 8.31 C 4.02 8.31 4.29 8.26 4.53 8.15 C 4.78 8.04 4.96 7.88 5.1 7.69 C 5.24 7.49 5.31 7.26 5.31 7 C 5.31 6.74 5.23 6.51 5.09 6.31 C 4.94 6.11 4.74 5.95 4.47 5.84 C 4.2 5.72 3.88 5.67 3.52 5.67 L 2.61 5.67 L 2.61 4.15 L 3.52 4.15 C 3.83 4.15 4.1 4.1 4.34 3.99 C 4.58 3.88 4.77 3.74 4.9 3.55 C 5.03 3.35 5.1 3.13 5.1 2.87 C 5.1 2.63 5.04 2.41 4.93 2.23 C 4.81 2.04 4.65 1.89 4.44 1.79 C 4.23 1.68 3.99 1.63 3.72 1.63 C 3.44 1.63 3.18 1.68 2.95 1.78 C 2.72 1.88 2.53 2.02 2.39 2.21 C 2.25 2.39 2.18 2.61 2.17 2.86 L 0.2 2.86 C 0.2 2.29 0.36 1.8 0.68 1.37 C 0.99 0.94 1.41 0.61 1.93 0.37 C 2.46 0.12 3.06 0 3.73 0 C 4.4 0 4.99 0.12 5.49 0.37 C 6 0.61 6.39 0.94 6.67 1.36 C 6.95 1.77 7.09 2.23 7.09 2.75 C 7.09 3.29 6.92 3.75 6.58 4.11 C 6.24 4.48 5.79 4.71 5.25 4.81 L 5.25 4.88 C 5.97 4.97 6.51 5.22 6.89 5.63 C 7.26 6.03 7.45 6.54 7.45 7.14 C 7.45 7.7 7.29 8.19 6.97 8.62 C 6.65 9.05 6.2 9.39 5.64 9.64 C 5.07 9.89 4.43 10.01 3.7 10.01 Z" fill="currentColor"/></svg>',
  'heading-4': '<svg viewBox="120 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M131 138V133H125V138C125 138.552 124.552 139 124 139C123.448 139 123 138.552 123 138V126C123 125.448 123.448 125 124 125C124.552 125 125 125.448 125 126V131H131V126C131 125.448 131.448 125 132 125C132.552 125 133 125.448 133 126V138C133 138.552 132.552 139 132 139C131.448 139 131 138.552 131 138Z" fill="currentColor"/><path transform="translate(135.9 129)" d="M 0 8.03 L 0 6.41 L 4.07 0 L 5.47 0 L 5.47 2.25 L 4.64 2.25 L 2.07 6.31 L 2.07 6.38 L 7.86 6.38 L 7.86 8.03 L 0 8.03 Z M 4.68 9.75 L 4.68 7.54 L 4.72 6.82 L 4.72 0 L 6.65 0 L 6.65 9.75 L 4.68 9.75 Z" fill="currentColor"/></svg>',
  'heading-5': '<svg viewBox="120 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M131 138V133H125V138C125 138.552 124.552 139 124 139C123.448 139 123 138.552 123 138V126C123 125.448 123.448 125 124 125C124.552 125 125 125.448 125 126V131H131V126C131 125.448 131.448 125 132 125C132.552 125 133 125.448 133 126V138C133 138.552 132.552 139 132 139C131.448 139 131 138.552 131 138Z" fill="currentColor"/><path transform="translate(135.9 129)" d="M 3.53 9.88 C 2.85 9.88 2.25 9.75 1.73 9.51 C 1.2 9.26 0.79 8.92 0.48 8.48 C 0.17 8.05 0.01 7.55 0 6.99 L 2 6.99 C 2.02 7.37 2.18 7.67 2.47 7.91 C 2.77 8.14 3.12 8.26 3.53 8.26 C 3.85 8.26 4.14 8.19 4.38 8.05 C 4.63 7.9 4.83 7.7 4.97 7.44 C 5.11 7.18 5.18 6.88 5.18 6.55 C 5.18 6.21 5.11 5.9 4.96 5.64 C 4.82 5.38 4.62 5.18 4.37 5.03 C 4.11 4.89 3.82 4.81 3.5 4.81 C 3.21 4.81 2.93 4.87 2.66 4.99 C 2.4 5.1 2.19 5.26 2.04 5.47 L 0.21 5.14 L 0.67 0 L 6.63 0 L 6.63 1.68 L 2.37 1.68 L 2.12 4.13 L 2.17 4.13 C 2.35 3.88 2.6 3.68 2.95 3.53 C 3.3 3.37 3.68 3.29 4.11 3.29 C 4.7 3.29 5.22 3.43 5.68 3.7 C 6.14 3.98 6.5 4.36 6.77 4.84 C 7.04 5.32 7.17 5.87 7.17 6.5 C 7.17 7.15 7.02 7.74 6.71 8.25 C 6.4 8.75 5.98 9.15 5.43 9.45 C 4.88 9.73 4.25 9.88 3.53 9.88 Z" fill="currentColor"/></svg>',
  'heading-6': '<svg viewBox="120 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M131 138V133H125V138C125 138.552 124.552 139 124 139C123.448 139 123 138.552 123 138V126C123 125.448 123.448 125 124 125C124.552 125 125 125.448 125 126V131H131V126C131 125.448 131.448 125 132 125C132.552 125 133 125.448 133 126V138C133 138.552 132.552 139 132 139C131.448 139 131 138.552 131 138Z" fill="currentColor"/><path transform="translate(135.9 129)" d="M 3.89 10.01 C 3.39 10.01 2.91 9.92 2.44 9.76 C 1.98 9.59 1.56 9.33 1.19 8.96 C 0.83 8.58 0.53 8.09 0.32 7.48 C 0.11 6.87 0 6.12 0 5.22 C 0 4.41 0.1 3.68 0.28 3.03 C 0.47 2.38 0.73 1.84 1.08 1.38 C 1.43 0.93 1.85 0.59 2.33 0.36 C 2.82 0.12 3.36 0 3.96 0 C 4.61 0 5.19 0.13 5.69 0.38 C 6.18 0.63 6.58 0.97 6.89 1.4 C 7.19 1.84 7.37 2.32 7.44 2.86 L 5.41 2.86 C 5.33 2.52 5.16 2.25 4.91 2.06 C 4.65 1.86 4.34 1.77 3.96 1.77 C 3.33 1.77 2.85 2.04 2.52 2.59 C 2.19 3.15 2.02 3.9 2.02 4.84 L 2.08 4.84 C 2.23 4.56 2.43 4.31 2.67 4.11 C 2.92 3.9 3.21 3.74 3.53 3.64 C 3.85 3.52 4.18 3.47 4.54 3.47 C 5.12 3.47 5.63 3.61 6.08 3.88 C 6.53 4.15 6.89 4.52 7.15 4.99 C 7.41 5.46 7.54 6.01 7.54 6.61 C 7.54 7.27 7.38 7.86 7.08 8.38 C 6.77 8.89 6.34 9.29 5.8 9.58 C 5.25 9.87 4.62 10.02 3.89 10.01 Z M 3.88 8.39 C 4.2 8.39 4.48 8.32 4.73 8.17 C 4.99 8.01 5.18 7.81 5.32 7.55 C 5.47 7.29 5.54 7 5.54 6.67 C 5.54 6.35 5.47 6.06 5.32 5.8 C 5.19 5.54 4.99 5.34 4.74 5.19 C 4.5 5.03 4.21 4.96 3.9 4.96 C 3.66 4.96 3.44 5 3.24 5.09 C 3.04 5.18 2.86 5.3 2.71 5.46 C 2.56 5.62 2.44 5.81 2.36 6.01 C 2.27 6.22 2.23 6.44 2.23 6.68 C 2.23 6.99 2.3 7.28 2.44 7.54 C 2.59 7.8 2.78 8.01 3.03 8.16 C 3.28 8.32 3.57 8.39 3.88 8.39 Z" fill="currentColor"/></svg>',
  'list': '<svg viewBox="168 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M171.01 138C171.562 138 172.01 138.448 172.01 139C172.01 139.552 171.562 140 171.01 140H171C170.448 140 170 139.552 170 139C170 138.448 170.448 138 171 138H171.01ZM189 138C189.552 138 190 138.448 190 139C190 139.552 189.552 140 189 140H176C175.448 140 175 139.552 175 139C175 138.448 175.448 138 176 138H189ZM171.01 131C171.562 131 172.01 131.448 172.01 132C172.01 132.552 171.562 133 171.01 133H171C170.448 133 170 132.552 170 132C170 131.448 170.448 131 171 131H171.01ZM189 131C189.552 131 190 131.448 190 132C190 132.552 189.552 133 189 133H176C175.448 133 175 132.552 175 132C175 131.448 175.448 131 176 131H189ZM171.01 124C171.562 124 172.01 124.448 172.01 125C172.01 125.552 171.562 126 171.01 126H171C170.448 126 170 125.552 170 125C170 124.448 170.448 124 171 124H171.01ZM189 124C189.552 124 190 124.448 190 125C190 125.552 189.552 126 189 126H176C175.448 126 175 125.552 175 125C175 124.448 175.448 124 176 124H189Z" fill="currentColor"/></svg>',
  'callout': '<svg viewBox="216 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M237 125C237 124.735 236.895 124.481 236.707 124.293C236.519 124.105 236.265 124 236 124H220C219.735 124 219.481 124.105 219.293 124.293C219.105 124.481 219 124.735 219 125V140.586L220.707 138.879L220.927 138.68C221.46 138.242 222.132 138 222.828 138H236C236.265 138 236.519 137.895 236.707 137.707C236.895 137.519 237 137.265 237 137V125ZM228.01 134C228.562 134 229.01 134.448 229.01 135C229.01 135.552 228.562 136 228.01 136H228C227.448 136 227 135.552 227 135C227 134.448 227.448 134 228 134H228.01ZM227 131V127C227 126.448 227.448 126 228 126C228.552 126 229 126.448 229 127V131C229 131.552 228.552 132 228 132C227.448 132 227 131.552 227 131ZM239 137C239 137.796 238.684 138.558 238.121 139.121C237.558 139.684 236.796 140 236 140H222.828C222.563 140 222.309 140.105 222.121 140.293L219.919 142.495C219.68 142.734 219.375 142.897 219.044 142.963C218.712 143.029 218.368 142.996 218.056 142.866C217.743 142.737 217.476 142.517 217.288 142.236C217.1 141.955 217 141.624 217 141.286V125C217 124.204 217.316 123.442 217.879 122.879C218.442 122.316 219.204 122 220 122H236C236.796 122 237.558 122.316 238.121 122.879C238.684 123.442 239 124.204 239 125V137Z" fill="currentColor"/></svg>',
  'facts': '<svg viewBox="264 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M266 139V125C266 124.204 266.316 123.442 266.879 122.879C267.442 122.316 268.204 122 269 122H279V122.001C279.448 122 279.892 122.087 280.306 122.259C280.72 122.43 281.096 122.682 281.413 122.999L285 126.586L285.116 126.707C285.38 126.997 285.591 127.331 285.741 127.694C285.913 128.108 286.001 128.552 286 129V139C286 139.796 285.684 140.558 285.121 141.121C284.558 141.684 283.796 142 283 142H269C268.204 142 267.442 141.684 266.879 141.121C266.316 140.558 266 139.796 266 139ZM283.586 128L280 124.414V128H283.586ZM268 139C268 139.265 268.105 139.519 268.293 139.707C268.481 139.895 268.735 140 269 140H283C283.265 140 283.519 139.895 283.707 139.707C283.895 139.519 284 139.265 284 139V130H280C279.47 130 278.961 129.789 278.586 129.414C278.211 129.039 278 128.53 278 128V124H269C268.735 124 268.481 124.105 268.293 124.293C268.105 124.481 268 124.735 268 125V139Z" fill="currentColor"/></svg>',
  'proscons': '<svg viewBox="312 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M320.293 134.293C320.683 133.902 321.316 133.902 321.707 134.293C322.097 134.683 322.097 135.317 321.707 135.707L317.707 139.707C317.316 140.098 316.683 140.098 316.293 139.707L314.293 137.707C313.902 137.317 313.902 136.683 314.293 136.293C314.683 135.902 315.316 135.902 315.707 136.293L317 137.586L320.293 134.293ZM333 138C333.552 138 334 138.448 334 139C334 139.552 333.552 140 333 140H325C324.448 140 324 139.552 324 139C324 138.448 324.448 138 325 138H333ZM333 131C333.552 131 334 131.448 334 132C334 132.552 333.552 133 333 133H325C324.448 133 324 132.552 324 132C324 131.448 324.448 131 325 131H333ZM320.293 124.293C320.683 123.902 321.316 123.902 321.707 124.293C322.097 124.683 322.097 125.317 321.707 125.707L317.707 129.707C317.316 130.098 316.683 130.098 316.293 129.707L314.293 127.707C313.902 127.317 313.902 126.683 314.293 126.293C314.683 125.902 315.316 125.902 315.707 126.293L317 127.586L320.293 124.293ZM333 124C333.552 124 334 124.448 334 125C334 125.552 333.552 126 333 126H325C324.448 126 324 125.552 324 125C324 124.448 324.448 124 325 124H333Z" fill="currentColor"/></svg>',
  'checklist': '<svg viewBox="360 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M368.293 134.293C368.683 133.902 369.317 133.902 369.707 134.293C370.098 134.683 370.098 135.317 369.707 135.707L365.707 139.707C365.317 140.098 364.683 140.098 364.293 139.707L362.293 137.707C361.902 137.317 361.902 136.683 362.293 136.293C362.683 135.902 363.317 135.902 363.707 136.293L365 137.586L368.293 134.293ZM381 138C381.552 138 382 138.448 382 139C382 139.552 381.552 140 381 140H373C372.448 140 372 139.552 372 139C372 138.448 372.448 138 373 138H381ZM381 131C381.552 131 382 131.448 382 132C382 132.552 381.552 133 381 133H373C372.448 133 372 132.552 372 132C372 131.448 372.448 131 373 131H381ZM364 125V129H368V125H364ZM381 124C381.552 124 382 124.448 382 125C382 125.552 381.552 126 381 126H373C372.448 126 372 125.552 372 125C372 124.448 372.448 124 373 124H381ZM370 129C370 130.105 369.105 131 368 131H364C362.895 131 362 130.105 362 129V125C362 123.895 362.895 123 364 123H368C369.105 123 370 123.895 370 125V129Z" fill="currentColor"/></svg>',
  'steps': '<svg viewBox="408 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M413 136.5C413 136.399 412.969 136.301 412.913 136.218C412.856 136.135 412.776 136.071 412.682 136.034C412.589 135.998 412.486 135.99 412.388 136.013C412.29 136.035 412.202 136.087 412.133 136.16C411.758 136.565 411.125 136.588 410.72 136.213C410.315 135.837 410.291 135.205 410.667 134.8C411.008 134.431 411.453 134.174 411.943 134.062C412.433 133.951 412.945 133.989 413.413 134.173C413.88 134.356 414.283 134.677 414.566 135.092C414.849 135.507 415 135.998 415 136.5L414.987 136.751C414.928 137.322 414.674 137.798 414.393 138.172C414.157 138.485 413.874 138.763 413.609 139H414.5C415.052 139 415.5 139.448 415.5 140C415.499 140.552 415.052 141 414.5 141H411.4C410.882 141 410.456 140.607 410.405 140.103L410.4 140C410.4 139.329 410.822 138.832 411.087 138.558C411.376 138.259 411.768 137.946 412.052 137.704C412.372 137.432 412.622 137.198 412.794 136.97C412.96 136.749 412.999 136.603 413 136.5ZM429 138C429.553 138 430 138.448 430 139C430 139.552 429.553 140 429 140H419C418.448 140 418 139.552 418 139C418 138.448 418.448 138 419 138H429ZM429 131C429.553 131 430 131.448 430 132C430 132.552 429.553 133 429 133H419C418.448 133 418 132.552 418 132C418 131.448 418.448 131 419 131H429ZM413 123C413.553 123 414 123.448 414 124V128C414.553 128 415 128.448 415 129C415 129.552 414.553 130 414 130H412C411.448 130 411 129.552 411 129C411 128.482 411.394 128.056 411.898 128.005L412 128V125C411.448 125 411 124.552 411 124C411 123.448 411.448 123 412 123H413ZM429 124C429.553 124 430 124.448 430 125C430 125.552 429.553 126 429 126H419C418.448 126 418 125.552 418 125C418 124.448 418.448 124 419 124H429Z" fill="currentColor"/></svg>',
  'embed': '<svg viewBox="456 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M477 125C477 124.735 476.895 124.481 476.707 124.293C476.519 124.105 476.265 124 476 124H460C459.735 124 459.481 124.105 459.293 124.293C459.105 124.481 459 124.735 459 125V140.586L460.707 138.879L460.927 138.68C461.46 138.242 462.132 138 462.828 138H476C476.265 138 476.519 137.895 476.707 137.707C476.895 137.519 477 137.265 477 137V125ZM465.293 127.293C465.683 126.902 466.317 126.902 466.707 127.293C467.098 127.683 467.098 128.317 466.707 128.707L464.414 131L466.707 133.293C467.098 133.683 467.098 134.317 466.707 134.707C466.317 135.098 465.683 135.098 465.293 134.707L462.293 131.707C461.902 131.317 461.902 130.683 462.293 130.293L465.293 127.293ZM469.293 127.293C469.683 126.902 470.317 126.902 470.707 127.293L473.707 130.293C474.098 130.683 474.098 131.317 473.707 131.707L470.707 134.707C470.317 135.098 469.683 135.098 469.293 134.707C468.902 134.317 468.902 133.683 469.293 133.293L471.586 131L469.293 128.707C468.902 128.317 468.902 127.683 469.293 127.293ZM479 137C479 137.796 478.684 138.558 478.121 139.121C477.558 139.684 476.796 140 476 140H462.828C462.563 140 462.309 140.105 462.121 140.293L459.919 142.495C459.68 142.734 459.375 142.897 459.044 142.963C458.712 143.029 458.368 142.996 458.056 142.866C457.743 142.737 457.476 142.517 457.288 142.236C457.1 141.955 457 141.624 457 141.286V125C457 124.204 457.316 123.442 457.879 122.879C458.442 122.316 459.204 122 460 122H476C476.796 122 477.558 122.316 478.121 122.879C478.684 123.442 479 124.204 479 125V137Z" fill="currentColor"/></svg>',
  'table': '<svg viewBox="504 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M524 136H517V140H523C523.552 140 524 139.552 524 139V136ZM517 134H524V130H517V134ZM508 134H515V130H508V134ZM508 139C508 139.552 508.448 140 509 140H515V136H508V139ZM524 125C524 124.448 523.552 124 523 124H517V128H524V125ZM508 128H515V124H509C508.448 124 508 124.448 508 125V128ZM526 139C526 140.657 524.657 142 523 142H509C507.343 142 506 140.657 506 139V125C506 123.343 507.343 122 509 122H523C524.657 122 526 123.343 526 125V139Z" fill="currentColor"/></svg>',
  'add-row': '<svg viewBox="552 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M572 136C572 135.869 571.974 135.739 571.924 135.617C571.874 135.496 571.8 135.386 571.707 135.293C571.614 135.2 571.504 135.126 571.383 135.076C571.261 135.026 571.131 135 571 135H568V138H572V136ZM562 138H566V135H562V138ZM556 129C556.552 129 557 129.448 557 130C557 130.552 556.552 131 556 131H554C553.448 131 553 130.552 553 130C553 129.448 553.448 129 554 129H556ZM562 129C562.552 129 563 129.448 563 130C563 130.552 562.552 131 562 131H560C559.448 131 559 130.552 559 130C559 129.448 559.448 129 560 129H562ZM568 129C568.552 129 569 129.448 569 130C569 130.552 568.552 131 568 131H566C565.448 131 565 130.552 565 130C565 129.448 565.448 129 566 129H568ZM574 129C574.552 129 575 129.448 575 130C575 130.552 574.552 131 574 131H572C571.448 131 571 130.552 571 130C571 129.448 571.448 129 572 129H574ZM560 122C560 121.448 560.448 121 561 121C561.552 121 562 121.448 562 122V125H566V122C566 121.448 566.448 121 567 121C567.552 121 568 121.448 568 122V125H571C571.265 125 571.519 124.895 571.707 124.707C571.895 124.519 572 124.265 572 124V122C572 121.448 572.448 121 573 121C573.552 121 574 121.448 574 122V124C574 124.796 573.684 125.558 573.121 126.121C572.558 126.684 571.796 127 571 127H557C556.204 127 555.442 126.684 554.879 126.121C554.316 125.558 554 124.796 554 124V122C554 121.448 554.448 121 555 121C555.552 121 556 121.448 556 122V124C556 124.265 556.105 124.519 556.293 124.707C556.481 124.895 556.735 125 557 125H560V122ZM556 138H560V135H557C556.869 135 556.739 135.026 556.617 135.076C556.496 135.126 556.386 135.2 556.293 135.293C556.2 135.386 556.126 135.496 556.076 135.617C556.026 135.739 556 135.869 556 136V138ZM574 142C574 142.552 573.552 143 573 143C572.448 143 572 142.552 572 142V140H568V142C568 142.552 567.552 143 567 143C566.448 143 566 142.552 566 142V140H562V142C562 142.552 561.552 143 561 143C560.448 143 560 142.552 560 142V140H556V142C556 142.552 555.552 143 555 143C554.448 143 554 142.552 554 142V136C554 135.606 554.078 135.216 554.229 134.852C554.379 134.488 554.6 134.157 554.879 133.879C555.157 133.6 555.488 133.379 555.852 133.229C556.216 133.078 556.606 133 557 133H571C571.394 133 571.784 133.078 572.148 133.229C572.512 133.379 572.843 133.6 573.121 133.879C573.4 134.157 573.621 134.488 573.771 134.852C573.922 135.216 574 135.606 574 136V142Z" fill="currentColor"/></svg>',
  'add-column': '<svg viewBox="600 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M613 142V140C613 139.448 613.448 139 614 139C614.552 139 615 139.448 615 140V142C615 142.552 614.552 143 614 143C613.448 143 613 142.552 613 142ZM609 136H606V140H608C608.265 140 608.519 139.895 608.707 139.707C608.895 139.519 609 139.265 609 139V136ZM617 139V125C617 124.204 617.316 123.442 617.879 122.879C618.442 122.316 619.204 122 620 122H622C622.552 122 623 122.448 623 123C623 123.552 622.552 124 622 124H620C619.735 124 619.481 124.105 619.293 124.293C619.105 124.481 619 124.735 619 125V128H622C622.552 128 623 128.448 623 129C623 129.552 622.552 130 622 130H619V134H622C622.552 134 623 134.448 623 135C623 135.552 622.552 136 622 136H619V139C619 139.265 619.105 139.519 619.293 139.707C619.481 139.895 619.735 140 620 140H622C622.552 140 623 140.448 623 141C623 141.552 622.552 142 622 142H620C619.204 142 618.442 141.684 617.879 141.121C617.316 140.558 617 139.796 617 139ZM613 136V134C613 133.448 613.448 133 614 133C614.552 133 615 133.448 615 134V136C615 136.552 614.552 137 614 137C613.448 137 613 136.552 613 136ZM606 134H609V130H606V134ZM613 130V128C613 127.448 613.448 127 614 127C614.552 127 615 127.448 615 128V130C615 130.552 614.552 131 614 131C613.448 131 613 130.552 613 130ZM613 124V122C613 121.448 613.448 121 614 121C614.552 121 615 121.448 615 122V124C615 124.552 614.552 125 614 125C613.448 125 613 124.552 613 124ZM609 125C609 124.735 608.895 124.481 608.707 124.293C608.519 124.105 608.265 124 608 124H606V128H609V125ZM611 139C611 139.796 610.684 140.558 610.121 141.121C609.558 141.684 608.796 142 608 142H602C601.448 142 601 141.552 601 141C601 140.448 601.448 140 602 140H604V136H602C601.448 136 601 135.552 601 135C601 134.448 601.448 134 602 134H604V130H602C601.448 130 601 129.552 601 129C601 128.448 601.448 128 602 128H604V124H602C601.448 124 601 123.552 601 123C601 122.448 601.448 122 602 122H608C608.796 122 609.558 122.316 610.121 122.879C610.684 123.442 611 124.204 611 125V139Z" fill="currentColor"/></svg>',
  'columns': '<svg viewBox="648 120 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M668 130H658V140H667C667.552 140 668 139.552 668 139V130ZM652 139C652 139.552 652.448 140 653 140H656V130H652V139ZM668 125C668 124.448 667.552 124 667 124H658V128H668V125ZM652 128H656V124H653C652.448 124 652 124.448 652 125V128ZM670 139C670 140.657 668.657 142 667 142H653C651.343 142 650 140.657 650 139V125C650 123.343 651.343 122 653 122H667C668.657 122 670 123.343 670 125V139Z" fill="currentColor"/></svg>',
  'accordion': '<svg viewBox="24 168 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M26.2929 181.293C26.6834 180.902 27.3164 180.902 27.707 181.293L30.707 184.293C31.0975 184.683 31.0975 185.316 30.707 185.707L27.707 188.707C27.3164 189.098 26.6834 189.098 26.2929 188.707C25.9024 188.316 25.9024 187.683 26.2929 187.293L28.5859 185L26.2929 182.707C25.9024 182.316 25.9024 181.683 26.2929 181.293ZM44.9999 186C45.5522 186 45.9999 186.448 45.9999 187C45.9999 187.552 45.5522 188 44.9999 188H33.9999C33.4476 188 32.9999 187.552 32.9999 187C32.9999 186.448 33.4476 186 33.9999 186H44.9999ZM44.9999 179C45.5522 179 45.9999 179.448 45.9999 180C45.9999 180.552 45.5522 181 44.9999 181H33.9999C33.4476 181 32.9999 180.552 32.9999 180C32.9999 179.448 33.4476 179 33.9999 179H44.9999ZM26.2929 171.293C26.6834 170.902 27.3164 170.902 27.707 171.293L30.707 174.293C31.0975 174.683 31.0975 175.316 30.707 175.707L27.707 178.707C27.3164 179.098 26.6834 179.098 26.2929 178.707C25.9024 178.316 25.9024 177.683 26.2929 177.293L28.5859 175L26.2929 172.707C25.9024 172.316 25.9024 171.683 26.2929 171.293ZM44.9999 172C45.5522 172 45.9999 172.448 45.9999 173C45.9999 173.552 45.5522 174 44.9999 174H33.9999C33.4476 174 32.9999 173.552 32.9999 173C32.9999 172.448 33.4476 172 33.9999 172H44.9999Z" fill="currentColor"/></svg>',
  'tabs': '<svg viewBox="72 168 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M74 185V173C74 172.448 74.4477 172 75 172C75.5523 172 76 172.448 76 173V178C76 178.265 76.1054 178.519 76.293 178.707C76.4805 178.895 76.7348 179 77 179H80C80.5523 179 81 179.448 81 180C81 180.552 80.5523 181 80 181H77C76.6556 181 76.3186 180.937 76 180.824V185C76 185.265 76.1054 185.519 76.293 185.707C76.4805 185.895 76.7348 186 77 186H80C80.5523 186 81 186.448 81 187C81 187.552 80.5523 188 80 188H77C76.2043 188 75.4415 187.684 74.8789 187.121C74.3163 186.558 74 185.796 74 185ZM93 186C93.5523 186 94 186.448 94 187C94 187.552 93.5523 188 93 188H85C84.4477 188 84 187.552 84 187C84 186.448 84.4477 186 85 186H93ZM93 179C93.5523 179 94 179.448 94 180C94 180.552 93.5523 181 93 181H85C84.4477 181 84 180.552 84 180C84 179.448 84.4477 179 85 179H93ZM93 172C93.5523 172 94 172.448 94 173C94 173.552 93.5523 174 93 174H80C79.4477 174 79 173.552 79 173C79 172.448 79.4477 172 80 172H93Z" fill="currentColor"/></svg>',
  'button': '<svg viewBox="120 168 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M133 178V177C133 176.735 132.895 176.481 132.707 176.293C132.52 176.105 132.265 176 132 176C131.735 176 131.481 176.105 131.293 176.293C131.105 176.481 131 176.735 131 177V178C131 178.552 130.552 179 130 179C129.448 179 129 178.552 129 178V172C129 171.735 128.895 171.481 128.707 171.293C128.52 171.105 128.265 171 128 171C127.735 171 127.481 171.105 127.293 171.293C127.105 171.481 127 171.735 127 172V181.586L127.707 182.293C128.098 182.683 128.098 183.317 127.707 183.707C127.317 184.098 126.684 184.098 126.293 183.707L124.557 181.971C124.368 181.804 124.124 181.714 123.872 181.72C123.615 181.726 123.37 181.831 123.189 182.012C123.007 182.193 122.901 182.437 122.895 182.693C122.888 182.945 122.978 183.19 123.144 183.379L126.714 186.95C128.02 188.247 129.469 189 132 189H134C135.857 189 137.638 188.263 138.95 186.95C140.263 185.637 141 183.857 141 182V179C141 178.735 140.895 178.481 140.707 178.293C140.52 178.105 140.265 178 140 178C139.735 178 139.481 178.105 139.293 178.293C139.105 178.481 139 178.735 139 179C139 179.552 138.552 180 138 180C137.448 180 137 179.552 137 179V178C137 177.735 136.895 177.481 136.707 177.293C136.52 177.105 136.265 177 136 177C135.735 177 135.481 177.105 135.293 177.293C135.105 177.481 135 177.735 135 178C135 178.552 134.552 179 134 179C133.448 179 133 178.552 133 178ZM131 174.175C131.319 174.062 131.656 174 132 174C132.796 174 133.559 174.316 134.121 174.879C134.277 175.034 134.411 175.206 134.527 175.389C134.973 175.137 135.479 175 136 175C136.796 175 137.559 175.316 138.121 175.879C138.277 176.034 138.411 176.206 138.527 176.389C138.973 176.137 139.479 176 140 176C140.796 176 141.559 176.316 142.121 176.879C142.684 177.442 143 178.204 143 179V182C143 184.387 142.052 186.676 140.364 188.364C138.676 190.052 136.387 191 134 191H132C128.931 191 126.98 190.032 125.306 188.369L125.303 188.367L121.703 184.768C121.691 184.756 121.679 184.743 121.668 184.73C121.152 184.159 120.875 183.41 120.896 182.641C120.916 181.871 121.232 181.138 121.777 180.595C122.323 180.051 123.056 179.738 123.826 179.721C124.232 179.711 124.63 179.786 125 179.933V172C125 171.204 125.316 170.442 125.879 169.879C126.442 169.316 127.204 169 128 169C128.796 169 129.559 169.316 130.121 169.879C130.684 170.442 131 171.204 131 172V174.175Z" fill="currentColor"/></svg>',
  'product': '<svg viewBox="168 168 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M180 169.002C180.525 169.002 181.04 169.141 181.495 169.402L181.496 169.401L188.496 173.401L188.5 173.404C188.956 173.667 189.334 174.046 189.598 174.501C189.861 174.956 189.999 175.473 190 175.999V184.001C189.999 184.527 189.861 185.044 189.598 185.499C189.334 185.954 188.956 186.333 188.5 186.596L188.496 186.599L181.496 190.599L181.495 190.598C181.071 190.841 180.595 190.977 180.107 190.994C180.072 190.998 180.036 191 180 191C179.963 191 179.927 190.998 179.892 190.994C179.404 190.977 178.928 190.842 178.504 190.598V190.599L171.504 186.599L171.5 186.596C171.044 186.333 170.666 185.954 170.402 185.499C170.139 185.044 170.001 184.527 170 184.001V175.999L170.007 175.802C170.037 175.344 170.172 174.899 170.402 174.501C170.666 174.046 171.044 173.667 171.5 173.404L171.504 173.401L178.504 169.401V169.402C178.959 169.14 179.475 169.002 180 169.002ZM172 183.999L172.009 184.13C172.026 184.259 172.068 184.384 172.134 184.498C172.221 184.649 172.346 184.774 172.496 184.861L179 188.577V180.578L172 176.561V183.999ZM185.052 178.252C185.013 178.278 184.973 178.301 184.932 178.321L181 180.578V188.577L187.504 184.861C187.654 184.774 187.779 184.649 187.866 184.498C187.954 184.347 188 184.175 188 184V176.561L185.052 178.252ZM173.018 174.839L180 178.847L182.485 177.419L175.499 173.421L173.018 174.839ZM180 171.002C179.824 171.002 179.652 171.048 179.5 171.136L179.496 171.138L177.514 172.27L184.496 176.265L186.981 174.839L180.504 171.138L180.5 171.136C180.348 171.048 180.176 171.002 180 171.002Z" fill="currentColor"/></svg>',
  'help': '<svg viewBox="216 168 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M221.606 171.05C223.715 169.543 226.289 168.83 228.873 169.035C231.458 169.241 233.887 170.353 235.731 172.175C237.575 173.997 238.717 176.411 238.954 178.992C239.192 181.574 238.51 184.157 237.029 186.284C235.548 188.412 233.362 189.949 230.859 190.622C228.375 191.291 225.736 191.067 223.401 189.991C223.238 189.932 223.063 189.917 222.892 189.946L219.537 190.927C219.53 190.929 219.522 190.932 219.514 190.934C219.185 191.021 218.838 191.023 218.508 190.939C218.178 190.855 217.875 190.688 217.627 190.454C217.38 190.22 217.196 189.927 217.093 189.602C216.991 189.277 216.973 188.931 217.041 188.598L217.07 188.49L218.113 185.269C218.148 185.085 218.133 184.895 218.066 184.72C216.963 182.398 216.706 179.763 217.344 177.272C217.987 174.76 219.497 172.557 221.606 171.05ZM228.715 171.029C226.601 170.86 224.495 171.444 222.769 172.677C221.043 173.91 219.808 175.713 219.282 177.768C218.788 179.694 218.948 181.725 219.729 183.546L219.893 183.907L219.921 183.974C220.142 184.53 220.191 185.139 220.063 185.724C220.056 185.755 220.047 185.786 220.037 185.817L219.007 188.997L222.389 188.009C222.417 188.001 222.447 187.994 222.476 187.989C222.959 187.893 223.456 187.916 223.925 188.058L224.124 188.126L224.192 188.155C226.114 189.052 228.291 189.242 230.339 188.691C232.387 188.139 234.175 186.883 235.387 185.142C236.599 183.401 237.156 181.288 236.962 179.176C236.768 177.064 235.834 175.088 234.326 173.598C232.817 172.107 230.83 171.197 228.715 171.029ZM228.01 184C228.562 184 229.01 184.448 229.01 185C229.01 185.552 228.562 186 228.01 186H228C227.448 186 227 185.552 227 185C227 184.448 227.448 184 228 184H228.01ZM225.893 174.547C226.707 174.068 227.665 173.893 228.596 174.053C229.527 174.213 230.372 174.697 230.98 175.419C231.588 176.142 231.92 177.056 231.919 178L231.907 178.281C231.779 179.656 230.734 180.576 229.974 181.082C229.538 181.373 229.11 181.587 228.794 181.727C228.635 181.797 228.501 181.851 228.405 181.888C228.356 181.906 228.317 181.921 228.288 181.931C228.274 181.936 228.262 181.94 228.253 181.943C228.249 181.944 228.245 181.946 228.243 181.947C228.241 181.947 228.24 181.947 228.239 181.947L228.238 181.948H228.236C227.712 182.123 227.146 181.84 226.971 181.317C226.807 180.825 227.046 180.297 227.508 180.089L227.604 180.051C227.607 180.05 227.612 180.049 227.619 180.046C227.634 180.041 227.659 180.032 227.693 180.019C227.76 179.993 227.861 179.953 227.983 179.899C228.229 179.789 228.551 179.628 228.865 179.418C229.554 178.959 229.919 178.469 229.919 178V177.998C229.92 177.526 229.754 177.069 229.45 176.707C229.145 176.346 228.723 176.105 228.258 176.025C227.793 175.945 227.314 176.032 226.907 176.272C226.499 176.511 226.189 176.887 226.033 177.332C225.849 177.853 225.279 178.127 224.758 177.944C224.237 177.76 223.964 177.189 224.147 176.668C224.46 175.777 225.079 175.026 225.893 174.547Z" fill="currentColor"/></svg>',
  'close': '<svg viewBox="264 168 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M281.293 173.293C281.683 172.902 282.316 172.902 282.707 173.293C283.097 173.683 283.097 174.316 282.707 174.707L277.414 180L282.707 185.293C283.097 185.683 283.097 186.316 282.707 186.707C282.316 187.098 281.683 187.098 281.293 186.707L276 181.414L270.707 186.707C270.316 187.098 269.683 187.098 269.293 186.707C268.902 186.316 268.902 185.683 269.293 185.293L274.586 180L269.293 174.707C268.902 174.316 268.902 173.683 269.293 173.293C269.683 172.902 270.316 172.902 270.707 173.293L276 178.586L281.293 173.293Z" fill="currentColor"/></svg>',
  'more': '<svg viewBox="312 168 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M322 187C322 185.895 322.895 185 324 185C325.105 185 326 185.895 326 187C326 188.105 325.105 189 324 189C322.895 189 322 188.105 322 187ZM322 180C322 178.895 322.895 178 324 178C325.105 178 326 178.895 326 180C326 181.105 325.105 182 324 182C322.895 182 322 181.105 322 180ZM322 173C322 171.895 322.895 171 324 171C325.105 171 326 171.895 326 173C326 174.105 325.105 175 324 175C322.895 175 322 174.105 322 173Z" fill="currentColor"/></svg>',
  'copy': '<svg viewBox="360 168 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M381 178C381 177.448 380.552 177 380 177H370C369.448 177 369 177.448 369 178V188C369 188.552 369.448 189 370 189H380C380.552 189 381 188.552 381 188V178ZM375 172C375 171.452 374.548 171 374 171H364C363.452 171 363 171.452 363 172V182C363 182.548 363.452 183 364 183C364.552 183 365 183.448 365 184C365 184.552 364.552 185 364 185C362.348 185 361 183.652 361 182V172C361 170.348 362.348 169 364 169H374C375.652 169 377 170.348 377 172C377 172.552 376.552 173 376 173C375.448 173 375 172.552 375 172ZM383 188C383 189.657 381.657 191 380 191H370C368.343 191 367 189.657 367 188V178C367 176.343 368.343 175 370 175H380C381.657 175 383 176.343 383 178V188Z" fill="currentColor"/></svg>',
  'numbered': '<svg viewBox="408 168 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M429 185C429.552 185 430 185.448 430 186C430 186.552 429.552 187 429 187H417C416.448 187 416 186.552 416 186C416 185.448 416.448 185 417 185H429ZM429 179C429.552 179 430 179.448 430 180C430 180.552 429.552 181 429 181H417C416.448 181 416 180.552 416 180C416 179.448 416.448 179 417 179H429ZM412 179.5V175.266L411.015 175.857C410.541 176.142 409.927 175.988 409.643 175.515C409.359 175.041 409.512 174.427 409.985 174.143L412.485 172.643C412.794 172.457 413.18 172.452 413.493 172.63C413.807 172.807 414 173.14 414 173.5V179.5C414 180.052 413.552 180.5 413 180.5C412.448 180.5 412 180.052 412 179.5ZM429 173C429.552 173 430 173.448 430 174C430 174.552 429.552 175 429 175H417C416.448 175 416 174.552 416 174C416 173.448 416.448 173 417 173H429Z" fill="currentColor"/></svg>',
  'color': '<svg viewBox="456 168 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M470 189C470.552 189 471 189.448 471 190C471 190.552 470.552 191 470 191H458C457.448 191 457 190.552 457 190C457 189.448 457.448 189 458 189H470ZM463.293 169.293C463.684 168.903 464.317 168.902 464.707 169.293L472.575 177.161C472.762 177.347 472.945 177.529 473.086 177.695C473.235 177.87 473.393 178.092 473.488 178.382C473.618 178.784 473.618 179.216 473.488 179.618C473.393 179.908 473.235 180.13 473.086 180.305C472.945 180.471 472.762 180.653 472.575 180.839L467.97 185.444C467.586 185.829 467.256 186.16 466.962 186.409C466.66 186.666 466.331 186.893 465.927 187.024C465.324 187.22 464.675 187.22 464.072 187.024C463.669 186.893 463.341 186.666 463.038 186.409C462.745 186.16 462.415 185.829 462.031 185.444L458.556 181.97C458.172 181.585 457.84 181.255 457.591 180.962C457.334 180.66 457.106 180.331 456.975 179.927C456.779 179.324 456.779 178.676 456.975 178.073C457.106 177.669 457.334 177.34 457.591 177.038C457.84 176.745 458.172 176.415 458.556 176.03L463.586 171L463.293 170.707C462.903 170.317 462.903 169.683 463.293 169.293ZM476.969 183.882C476.939 183.796 476.889 183.686 476.816 183.556C476.667 183.292 476.457 183.001 476.226 182.719C476.151 182.627 476.074 182.539 476 182.455C475.927 182.539 475.85 182.627 475.775 182.719C475.544 183.002 475.332 183.292 475.184 183.556C475.11 183.686 475.06 183.796 475.031 183.882C475.005 183.957 475.001 183.994 475 184C475 184.552 475.448 185 476 185C476.552 185 477 184.552 477 184C477 184.007 477 183.971 476.969 183.882ZM459.42 180C459.567 180.153 459.747 180.333 459.97 180.556L463.445 184.03C463.852 184.438 464.116 184.701 464.332 184.885C464.54 185.061 464.638 185.106 464.691 185.123C464.891 185.188 465.108 185.188 465.309 185.123C465.362 185.106 465.46 185.061 465.667 184.885C465.884 184.701 466.148 184.438 466.556 184.03L470.585 180H459.42ZM459.97 177.444C459.747 177.667 459.567 177.847 459.42 178H470.585L465 172.414L459.97 177.444ZM479 184C479 185.657 477.657 187 476 187C474.343 187 473 185.657 473 184C473 183.461 473.229 182.95 473.441 182.574C473.667 182.172 473.957 181.782 474.226 181.453C474.498 181.12 474.767 180.828 474.967 180.62C475.067 180.516 475.151 180.431 475.211 180.372C475.241 180.343 475.265 180.319 475.282 180.303C475.291 180.295 475.298 180.288 475.303 180.283L475.312 180.274L475.387 180.21C475.773 179.91 476.326 179.932 476.688 180.274L476.697 180.283C476.701 180.288 476.708 180.294 476.717 180.303C476.734 180.319 476.758 180.342 476.788 180.372C476.848 180.431 476.933 180.516 477.033 180.62C477.233 180.828 477.503 181.12 477.775 181.453C478.043 181.782 478.332 182.172 478.559 182.574C478.77 182.95 479 183.461 479 184Z" fill="currentColor"/></svg>',
  'chevron-down': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><g><path d="M15.293 10.293C15.6835 9.90244 16.3165 9.90244 16.707 10.293C17.0976 10.6835 17.0976 11.3165 16.707 11.707L12.707 15.707C12.3165 16.0976 11.6835 16.0976 11.293 15.707L7.29297 11.707C6.90244 11.3165 6.90244 10.6835 7.29297 10.293C7.68349 9.90244 8.31651 9.90244 8.70703 10.293L12 13.5859L15.293 10.293Z" fill="currentColor"/></g></svg>',
  'chevron-right': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><g><path d="M9.29297 17.293C8.90244 17.6835 8.90244 18.3165 9.29297 18.707C9.68349 19.0976 10.3165 19.0976 10.707 18.707L16.707 12.707C17.0976 12.3165 17.0976 11.6835 16.707 11.293L10.707 5.29297C10.3165 4.90244 9.68349 4.90244 9.29297 5.29297C8.90244 5.68349 8.90244 6.31651 9.29297 6.70703L14.5859 12L9.29297 17.293Z" fill="currentColor"/></g></svg>',
  'chevron-left': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><g transform="matrix(-1 0 0 1 24 0)"><path d="M9.29297 17.293C8.90244 17.6835 8.90244 18.3165 9.29297 18.707C9.68349 19.0976 10.3165 19.0976 10.707 18.707L16.707 12.707C17.0976 12.3165 17.0976 11.6835 16.707 11.293L10.707 5.29297C10.3165 4.90244 9.68349 4.90244 9.29297 5.29297C8.90244 5.68349 8.90244 6.31651 9.29297 6.70703L14.5859 12L9.29297 17.293Z" fill="currentColor"/></g></svg>',
  // «Отправить в начало / в конец» (меню блока, 22.11): chevrons-up / chevrons-down из UI-кита rpm; в Figma editor-icon пока нет
  'to-top': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M11.37 12.22c.39-.32.97-.29 1.34.07l5 5c.39.39.39 1.03 0 1.42s-1.03.39-1.42 0L12 14.41l-4.29 4.3c-.39.39-1.03.39-1.42 0s-.39-1.03 0-1.42l5-5zm0-7c.39-.32.97-.29 1.34.07l5 5c.39.39.39 1.03 0 1.42s-1.03.39-1.42 0L12 7.41l-4.29 4.3c-.39.39-1.03.39-1.42 0s-.39-1.03 0-1.42l5-5z" fill="currentColor"/></svg>',
  'to-bottom': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M16.29 12.29c.39-.39 1.03-.39 1.42 0s.39 1.03 0 1.42l-5 5c-.39.39-1.03.39-1.42 0l-5-5c-.39-.39-.39-1.03 0-1.42s1.03-.39 1.42 0L12 16.59zm0-7c.39-.39 1.03-.39 1.42 0s.39 1.03 0 1.42l-5 5c-.39.39-1.03.39-1.42 0l-5-5c-.39-.39-.39-1.03 0-1.42s1.03-.39 1.42 0L12 9.59z" fill="currentColor"/></svg>',
  'plus-small': '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><g><path d="M7.33333 12.6667V8.66667H3.33333C2.96514 8.66667 2.66667 8.36819 2.66667 8C2.66667 7.63181 2.96514 7.33333 3.33333 7.33333H7.33333V3.33333C7.33333 2.96514 7.63181 2.66667 8 2.66667C8.36819 2.66667 8.66667 2.96514 8.66667 3.33333V7.33333H12.6667C13.0349 7.33333 13.3333 7.63181 13.3333 8C13.3333 8.36819 13.0349 8.66667 12.6667 8.66667H8.66667V12.6667C8.66667 13.0349 8.36819 13.3333 8 13.3333C7.63181 13.3333 7.33333 13.0349 7.33333 12.6667Z" fill="currentColor"/></g></svg>',
  'close-small': '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><g><path d="M11.5286 3.52865C11.789 3.2683 12.211 3.2683 12.4714 3.52865C12.7317 3.789 12.7317 4.211 12.4714 4.47135L8.94271 8L12.4714 11.5286C12.7317 11.789 12.7317 12.211 12.4714 12.4714C12.211 12.7317 11.789 12.7317 11.5286 12.4714L8 8.94271L4.47135 12.4714C4.211 12.7317 3.789 12.7317 3.52865 12.4714C3.2683 12.211 3.2683 11.789 3.52865 11.5286L7.05729 8L3.52865 4.47135C3.2683 4.211 3.2683 3.789 3.52865 3.52865C3.789 3.2683 4.211 3.2683 4.47135 3.52865L8 7.05729L11.5286 3.52865Z" fill="currentColor"/></g></svg>',
  'trash-danger': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><g><path d="M18 7H6V20C6 20.2652 6.10543 20.5195 6.29297 20.707C6.48051 20.8946 6.73478 21 7 21H17C17.2652 21 17.5195 20.8946 17.707 20.707C17.8946 20.5195 18 20.2652 18 20V7ZM9 17V11C9 10.4477 9.44772 10 10 10C10.5523 10 11 10.4477 11 11V17C11 17.5523 10.5523 18 10 18C9.44772 18 9 17.5523 9 17ZM13 17V11C13 10.4477 13.4477 10 14 10C14.5523 10 15 10.4477 15 11V17C15 17.5523 14.5523 18 14 18C13.4477 18 13 17.5523 13 17ZM15 4C15 3.73478 14.8946 3.48051 14.707 3.29297C14.5195 3.10543 14.2652 3 14 3H10C9.73478 3 9.48051 3.10543 9.29297 3.29297C9.10543 3.48051 9 3.73478 9 4V5H15V4ZM17 5H21C21.5523 5 22 5.44772 22 6C22 6.55228 21.5523 7 21 7H20V20C20 20.7957 19.6837 21.5585 19.1211 22.1211C18.5585 22.6837 17.7956 23 17 23H7C6.20435 23 5.44151 22.6837 4.87891 22.1211C4.3163 21.5585 4 20.7956 4 20V7H3C2.44772 7 2 6.55228 2 6C2 5.44772 2.44772 5 3 5H7V4C7 3.20435 7.3163 2.44151 7.87891 1.87891C8.44151 1.3163 9.20435 1 10 1H14C14.7956 1 15.5585 1.3163 16.1211 1.87891C16.6837 2.44152 17 3.20435 17 4V5Z" fill="currentColor"/></g></svg>',
'save': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M8 14V20H16V14H8ZM2 5C2 4.20435 2.3163 3.44152 2.87891 2.87891C3.44152 2.3163 4.20435 2 5 2H15.2139C16.0016 2.01122 16.7525 2.33302 17.3057 2.89355L17.3066 2.89258L21.1074 6.69336H21.1064C21.6673 7.2466 21.9888 7.99816 22 8.78613V19C22 19.7957 21.6837 20.5585 21.1211 21.1211C20.5585 21.6837 19.7957 22 19 22H5C4.20435 22 3.44152 21.6837 2.87891 21.1211C2.3163 20.5585 2 19.7957 2 19V5ZM4 19C4 19.2652 4.10543 19.5195 4.29297 19.707C4.48051 19.8946 4.73478 20 5 20H6V14C6 13.4696 6.21087 12.961 6.58594 12.5859C6.96101 12.2109 7.46957 12 8 12H16C16.5304 12 17.039 12.2109 17.4141 12.5859C17.7891 12.961 18 13.4696 18 14V20H19C19.2652 20 19.5195 19.8946 19.707 19.707C19.8946 19.5195 20 19.2652 20 19V8.81445L19.9941 8.71582C19.9684 8.48852 19.865 8.27577 19.7002 8.11426L19.6924 8.10742V8.10645L15.8857 4.2998C15.7242 4.13501 15.5115 4.03162 15.2842 4.00586L15.1855 4H8V7H15C15.5523 7 16 7.44772 16 8C16 8.55228 15.5523 9 15 9H8C7.46957 9 6.96101 8.78913 6.58594 8.41406C6.21086 8.03899 6 7.53043 6 7V4H5C4.73478 4 4.4805 4.10543 4.29297 4.29297C4.10543 4.4805 4 4.73478 4 5V19Z" fill="currentColor"/></svg>',
  'eraser': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M20.9995 11C20.9995 10.7349 20.894 10.4805 20.7065 10.293L14.7075 4.29297C14.6147 4.20015 14.5046 4.12642 14.3833 4.07617C14.262 4.0259 14.1318 4 14.0005 4C13.8692 4.00001 13.739 4.0259 13.6177 4.07617C13.4964 4.12643 13.3863 4.20014 13.2935 4.29297L6.49561 11.0898L13.9116 18.5059L20.7065 11.707C20.894 11.5195 20.9995 11.2652 20.9995 11ZM3.00049 15C3.00049 15.2652 3.10599 15.5195 3.29346 15.707L7.2876 19.7061V19.707C7.38072 19.8003 7.49198 19.8735 7.61377 19.9238C7.73552 19.9741 7.86583 20.0003 7.99756 20H12.4194L12.4976 19.9199L5.08154 12.5039L3.29346 14.293C3.106 14.4805 3.00051 14.7349 3.00049 15ZM22.9995 11C22.9995 11.7954 22.6839 12.5585 22.1216 13.1211L15.2476 20H21.0005C21.5526 20.0002 22.0004 20.4479 22.0005 21C22.0005 21.5521 21.5526 21.9998 21.0005 22H8.00049V21.999C7.60556 21.9997 7.2141 21.9233 6.84912 21.7725C6.48368 21.6214 6.15194 21.399 5.87256 21.1191V21.1201L1.87842 17.1211C1.31613 16.5585 1.00049 15.7954 1.00049 15C1.00051 14.2046 1.3161 13.4415 1.87842 12.8789H1.87939L11.8784 2.87988V2.87891C12.157 2.60025 12.4881 2.37935 12.8521 2.22852C13.2161 2.07769 13.6064 2.00001 14.0005 2C14.3946 2 14.7849 2.07768 15.1489 2.22852C15.513 2.37936 15.844 2.60021 16.1226 2.87891L22.1216 8.87891C22.6839 9.44147 22.9995 10.2046 22.9995 11Z" fill="currentColor"/></svg>',
  'save': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M8 14V20H16V14H8ZM2 5C2 4.20435 2.3163 3.44152 2.87891 2.87891C3.44152 2.3163 4.20435 2 5 2H15.2139C16.0016 2.01122 16.7525 2.33302 17.3057 2.89355L17.3066 2.89258L21.1074 6.69336H21.1064C21.6673 7.2466 21.9888 7.99816 22 8.78613V19C22 19.7957 21.6837 20.5585 21.1211 21.1211C20.5585 21.6837 19.7957 22 19 22H5C4.20435 22 3.44152 21.6837 2.87891 21.1211C2.3163 20.5585 2 19.7957 2 19V5ZM4 19C4 19.2652 4.10543 19.5195 4.29297 19.707C4.48051 19.8946 4.73478 20 5 20H6V14C6 13.4696 6.21087 12.961 6.58594 12.5859C6.96101 12.2109 7.46957 12 8 12H16C16.5304 12 17.039 12.2109 17.4141 12.5859C17.7891 12.961 18 13.4696 18 14V20H19C19.2652 20 19.5195 19.8946 19.707 19.707C19.8946 19.5195 20 19.2652 20 19V8.81445L19.9941 8.71582C19.9684 8.48852 19.865 8.27577 19.7002 8.11426L19.6924 8.10742V8.10645L15.8857 4.2998C15.7242 4.13501 15.5115 4.03162 15.2842 4.00586L15.1855 4H8V7H15C15.5523 7 16 7.44772 16 8C16 8.55228 15.5523 9 15 9H8C7.46957 9 6.96101 8.78913 6.58594 8.41406C6.21086 8.03899 6 7.53043 6 7V4H5C4.73478 4 4.4805 4.10543 4.29297 4.29297C4.10543 4.4805 4 4.73478 4 5V19Z" fill="currentColor"/></svg>',
  'layout-list': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M4 15V20H9V15H4ZM21 19C21.5523 19 22 19.4477 22 20C22 20.5523 21.5523 21 21 21H14C13.4477 21 13 20.5523 13 20C13 19.4477 13.4477 19 14 19H21ZM21 14C21.5523 14 22 14.4477 22 15C22 15.5523 21.5523 16 21 16H14C13.4477 16 13 15.5523 13 15C13 14.4477 13.4477 14 14 14H21ZM4 4V9H9V4H4ZM21 8C21.5523 8 22 8.44772 22 9C22 9.55228 21.5523 10 21 10H14C13.4477 10 13 9.55228 13 9C13 8.44772 13.4477 8 14 8H21ZM21 3C21.5523 3 22 3.44772 22 4C22 4.55228 21.5523 5 21 5H14C13.4477 5 13 4.55228 13 4C13 3.44772 13.4477 3 14 3H21ZM11 20C11 21.1046 10.1046 22 9 22H4C2.89543 22 2 21.1046 2 20V15C2 13.8954 2.89543 13 4 13H9C10.1046 13 11 13.8954 11 15V20ZM11 9C11 10.1046 10.1046 11 9 11H4C2.89543 11 2 10.1046 2 9V4C2 2.89543 2.89543 2 4 2H9C10.1046 2 11 2.89543 11 4V9Z" fill="currentColor"/></svg>',
  'dots-horizontal': '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M3 12C3 10.8954 3.89543 10 5 10C6.10457 10 7 10.8954 7 12C7 13.1046 6.10457 14 5 14C3.89543 14 3 13.1046 3 12ZM10 12C10 10.8954 10.8954 10 12 10C13.1046 10 14 10.8954 14 12C14 13.1046 13.1046 14 12 14C10.8954 14 10 13.1046 10 12ZM17 12C17 10.8954 17.8954 10 19 10C20.1046 10 21 10.8954 21 12C21 13.1046 20.1046 14 19 14C17.8954 14 17 13.1046 17 12Z" fill="currentColor"/></svg>',
};

// ---- resources/js/core/urls.js ----
// Ссылки и адреса — одно правило для всего редактора.
// Тот же код на сервере: src/Sanitizer.php → Sanitizer::urlOk. Общие примеры — tests/security/url-vectors.json
// (их проверяют оба теста: набор security в tests/run.html и tests/php/test-sanitize.php).
//
// Разрешено:
//   https:, http:                      — везде;
//   mailto:, tel:                      — только в ссылках (href);
//   data:image/png|jpeg|gif|webp|avif|bmp — только в src картинки (растровые картинки старых статей, решение 21.11);
//   без схемы: «/путь», «#якорь», «?запрос», «страница.html», «../папка/», «//сайт/путь» (решение 21.11).
// Всё остальное — javascript:, vbscript:, data: (в ссылке, SVG, HTML), file:, blob:, about:, любые другие схемы — нет.
// Схема определяется так же, как её видит браузер: пробелы, переводы строк, табуляция, невидимые знаки и
// управляющие символы внутри схемы игнорируются, регистр не важен; HTML-сущности (&#106;) раскрывает разбор HTML
// до проверки. Для подстраховки опасная схема ищется и после раскодирования %XX (%6Aavascript:).

const URL_KINDS = ['link', 'media', 'image'];
const IMAGE_DATA = /^data:image\/(?:png|jpe?g|gif|webp|avif|bmp)[;,]/;
const DANGER = /^(?:javascript|vbscript|livescript|mocha|data|file|blob|about|filesystem|jar|view-source|ms-[a-z-]+):/;
// пробелы, управляющие и невидимые знаки, которые браузер выбрасывает или которыми прячут схему
const HIDDEN = /[\u0000-\u0020\u007f-\u00a0\u00ad\u1680\u180e\u2000-\u200f\u2028-\u202f\u205f-\u2064\u3000\ufeff\ufffd]/g;

/** Строка без невидимых знаков, в нижнем регистре: так её схему видит браузер. */
function bare(value) {
  return String(value).replace(HIDDEN, '').toLowerCase();
}

/**
 * Адрес допустим? kind: 'link' — href ссылки (ещё mailto:, tel:); 'media' — src видео, аудио, фрейма, постер, адрес карточки;
 * 'image' — src картинки (ещё растровая data:image).
 */
function urlOk(value, kind = 'link') {
  if (typeof value !== 'string') return false;
  const v = bare(value);
  if (!v) return false;
  let decoded = v;
  try { decoded = decodeURIComponent(v); } catch (e) { decoded = v.replace(/%[0-9a-f]{2}/g, (m) => String.fromCharCode(parseInt(m.slice(1), 16))); }
  decoded = bare(decoded);
  if (kind === 'image' && IMAGE_DATA.test(v)) return true;
  if (DANGER.test(v) || DANGER.test(decoded)) return false;
  const scheme = /^([a-z][a-z0-9+.-]*):/.exec(v);
  if (!scheme) return true;   // без схемы: путь на сайте, якорь, запрос, «//сайт»
  if (scheme[1] === 'http' || scheme[1] === 'https') return true;
  return kind === 'link' && (scheme[1] === 'mailto' || scheme[1] === 'tel');
}

/** srcset: каждый адрес — по правилу картинки. */
function srcsetOk(value) {
  return typeof value === 'string' && value.split(',').every((part) => {
    const url = part.trim().split(/\s+/)[0] || '';
    return !!url && urlOk(url, 'image');
  });
}

// ---- resources/js/core/allowlist.js ----
// Белый список разметки — тот же, что на сервере (src/Sanitizer.php → Sanitizer).
// Им чистится «сырой» HTML старых статей (TinyMCE: таблицы, свои вставки, div со стилями), который редактор
// показывает нередактируемым блоком: в браузере остаётся ровно то, что оставит сервер.
// Списки между маркерами сверяет тест tests/php/test-sanitize.php (с константами Sanitizer). На этапе 5 они будут
// собираться из block.json блоков.


/* allowlist:begin — те же списки, что Sanitizer::ALLOWED, DROP_WITH_CONTENT, ATTRS в src/Sanitizer.php */
const ALLOWED_TAGS = [
  "div", "ul", "ol", "li", "code", "br",
  "strong", "em", "u", "s", "sub", "sup", "mark", "a", "span",
  "figure", "figcaption", "img", "picture", "source", "video", "audio",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption", "colgroup", "col",
  "dl", "dt", "dd", "details", "summary", "address", "iframe", "nav"
];
const DROP_WITH_CONTENT = [
  "script", "style", "link", "meta", "base", "template", "noscript", "object", "embed", "applet", "frame", "frameset",
  "form", "input", "button", "select", "option", "textarea", "svg", "math", "xmp", "listing", "plaintext", "title", "head",
  "canvas", "audio-worklet", "bgsound", "marquee", "noframes", "noembed"
];
const ALLOWED_ATTRS = {
  "a": ["href", "target", "rel", "download", "data-ted-video"],
  "img": ["src", "alt", "width", "height", "loading", "decoding", "srcset", "sizes"],
  "source": ["src", "srcset", "type", "media", "sizes"],
  "video": ["src", "controls", "preload", "playsinline", "poster", "width", "height", "loop", "muted"],
  "audio": ["src", "controls", "preload", "loop", "muted", "title"],
  "iframe": ["src", "width", "height", "allowfullscreen", "title", "loading", "referrerpolicy"],
  "td": ["colspan", "rowspan", "data-formula"],
  "th": ["colspan", "rowspan", "scope", "data-formula"],
  "table": ["data-cols"],
  "col": ["span"],
  "colgroup": ["span"],
  "ol": ["start", "reversed", "type"],
  "li": ["value"],
  "details": ["open", "itemscope", "itemprop", "itemtype"],
  "summary": ["itemprop"],
  "div": ["data-words", "data-chars", "data-minutes", "data-blocks", "itemscope", "itemprop", "itemtype"]
};
const VIDEO_HOSTS = ["www.youtube.com", "youtube.com", "www.youtube-nocookie.com", "player.vimeo.com", "rutube.ru", "vkvideo.ru", "vk.com"];
/* allowlist:end */
// Блоки из реестра (этап 5) приносят свои теги и атрибуты сами — block.json → html; сервер читает те же файлы (src/Blocks.php).

/** Тег разрешён: список ядра или блок из реестра. */
function tagAllowed(tag) {
  return ALLOWED_TAGS.includes(tag) || registeredBlocks().some((d) => Object.prototype.hasOwnProperty.call(d.html, tag));
}

/** Атрибуты тега: ядро + блоки реестра. */
function attrsAllowed(tag) {
  const out = [...(ALLOWED_ATTRS[tag] || [])];
  for (const d of registeredBlocks()) for (const a of d.html[tag] || []) if (!out.includes(a)) out.push(a);
  return out;
}

// Шаблоны: id — латиница, цифры, «_» и «-», с буквы, до 64 знаков; классы — только ted-* (оформление блоков).
const ID_PATTERN = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/;
const CLASS_PATTERN = /^ted-[a-z0-9_-]{1,40}$/;
const BLOCK_SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation';
const VIDEO_SANDBOX = 'allow-scripts allow-same-origin allow-presentation allow-popups';
const ALLOW_URL_ATTRS = ['href', 'src', 'poster'];

function frameUrl(value, hosts) {
  try {
    const v = String(value || '').trim();
    if (!v || /[\s<>"'`]/.test(v)) return false;
    const u = new URL(v);
    return u.protocol === 'https:' && !!u.hostname && !u.username && !u.password && !u.port && (!hosts || hosts.includes(u.hostname.toLowerCase()));
  } catch (e) { return false; }
}

/** Элемент блока с фреймом (block.json → frames: true, блок «iFrame»). */
function isFrameBlock(el) {
  return !!el && el.nodeType === 1 && registeredBlocks().some((d) => d.frames && d.match(el));
}

/** Песочница и правила фрейма — как на сервере; frameHosts — сайты блока «iFrame» (null — любой https). */
function frameOk(el, frameHosts) {
  const parent = el.parentElement;
  const block = isFrameBlock(parent);
  return block ? frameUrl(el.getAttribute('src'), frameHosts) : frameUrl(el.getAttribute('src'), VIDEO_HOSTS);
}

/** Атрибут-идентификатор CMS из block.json → ids (встраивание, товар). */
function idAttr(name) {
  return registeredBlocks().some((d) => d.ids && d.ids.includes(name));
}

function cleanAttributes(el, tag) {
  const allowed = attrsAllowed(tag);
  for (const attr of Array.from(el.attributes)) {
    const name = attr.name.toLowerCase();
    const value = attr.value;
    if (name === 'class') {
      const classes = [...new Set(value.trim().split(/\s+/).filter((c) => CLASS_PATTERN.test(c)))];
      if (classes.length) el.setAttribute('class', classes.join(' ')); else el.removeAttribute(attr.name);
      continue;
    }
    if (name === 'id') { if (!ID_PATTERN.test(value)) el.removeAttribute(attr.name); continue; }
    // направление письма (29.11): у любого тега, только auto / rtl / ltr — абзац на иврите или арабском, статья справа налево
    if (name === 'dir') { if (!/^(?:auto|rtl|ltr)$/.test(value)) el.removeAttribute(attr.name); continue; }
    if (!allowed.includes(name)) { el.removeAttribute(attr.name); continue; }
    if (ALLOW_URL_ATTRS.includes(name)) {
      const kind = name === 'href' ? 'link' : (name === 'src' && (tag === 'img' || (tag === 'source' && el.parentElement && el.parentElement.tagName === 'PICTURE'))) ? 'image' : 'media';
      if (!urlOk(value, kind)) { el.removeAttribute(attr.name); continue; }
    }
    if (name === 'srcset' && !srcsetOk(value)) { el.removeAttribute(attr.name); continue; }
    if (name === 'target' && value !== '_blank' && value !== '_self') el.removeAttribute(attr.name);
    if (idAttr(name) && !/^[\w-]{1,64}$/.test(value)) el.removeAttribute(attr.name);   // block.json → ids: id статьи, товара CMS
    if (name === 'data-cols' && !/^(?:[1-9]|10)$/.test(value)) el.removeAttribute(attr.name);
    if (name === 'itemscope' && value !== '' && value !== 'itemscope') el.setAttribute('itemscope', '');
    if (name === 'itemprop' && !['mainEntity', 'name', 'acceptedAnswer', 'text'].includes(value)) el.removeAttribute(attr.name);
    if (name === 'itemtype' && !['https://schema.org/FAQPage', 'https://schema.org/Question', 'https://schema.org/Answer'].includes(value)) el.removeAttribute(attr.name);
    if (name === 'data-formula' && !/^=[0-9A-Za-zА-Яа-яЁё$:;,.+\-−–—*/×÷()%#!\s]{0,499}$/u.test(value)) el.removeAttribute(attr.name);
    if (['width', 'height', 'colspan', 'rowspan', 'span', 'start', 'value'].includes(name) && !/^\d{1,5}%?$/.test(value)) el.removeAttribute(attr.name);
  }
  if (tag === 'a') {
    if (el.getAttribute('target') === '_blank') el.setAttribute('rel', 'noopener noreferrer');
    else el.removeAttribute('rel');
    const video = el.getAttribute('data-ted-video');
    if (video && !frameUrl(video, VIDEO_HOSTS)) el.removeAttribute('data-ted-video');
  }
  if (tag === 'iframe') {
    const inBlock = isFrameBlock(el.parentElement);
    const full = el.hasAttribute('allowfullscreen');
    for (const fixed of ['loading', 'sandbox', 'referrerpolicy', 'allowfullscreen']) el.removeAttribute(fixed);
    el.setAttribute('loading', 'lazy');
    el.setAttribute('sandbox', inBlock ? BLOCK_SANDBOX : VIDEO_SANDBOX);
    el.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    if (full) el.setAttribute('allowfullscreen', '');
  }
}

/**
 * Очистить содержимое элемента по белому списку (как Sanitizer::walk): опасные теги — с содержимым,
 * неизвестные — без обёртки (текст остаётся), атрибуты — по списку, адреса — по общему правилу, фреймы — в песочнице.
 */
function cleanByAllowlist(parent, frameHosts = null) {
  for (const node of Array.from(parent.childNodes)) {
    if (node.nodeType === 8 || node.nodeType === 7 || node.nodeType === 10) { node.remove(); continue; }
    if (node.nodeType !== 1) continue;
    const tag = node.localName.toLowerCase();
    if (DROP_WITH_CONTENT.includes(tag)) { node.remove(); continue; }
    if (!tagAllowed(tag) || node.namespaceURI !== 'http://www.w3.org/1999/xhtml') {
      cleanByAllowlist(node, frameHosts);
      while (node.firstChild) parent.insertBefore(node.firstChild, node);
      node.remove();
      continue;
    }
    if (tag === 'iframe' && !frameOk(node, frameHosts)) { node.remove(); continue; }
    cleanAttributes(node, tag);
    cleanByAllowlist(node, frameHosts);
  }
  return parent;
}

// ---- resources/js/core/highlight.js ----
// Подсветка синтаксиса кода — своя, без библиотек и внешних запросов.
// tokenize(text, lang) → [{ t: 'kw' | 'str' | 'num' | 'com' | 'fn' | 'tag' | 'attr' | 'prop' | 'var' | null, s }]
// В сохранённом HTML токены — <span class="ted-k"> (короткие классы); в правке — CSS Custom Highlight API (без изменения DOM).

const CODE_LANGS = [
  { id: 'html', label: 'HTML' }, { id: 'css', label: 'CSS' }, { id: 'js', label: 'JavaScript' }, { id: 'ts', label: 'TypeScript' },
  { id: 'php', label: 'PHP' }, { id: 'json', label: 'JSON' }, { id: 'sql', label: 'SQL' }, { id: 'python', label: 'Python' }, { id: 'bash', label: 'Bash' },
];

const ALIAS = { javascript: 'js', jsx: 'js', mjs: 'js', typescript: 'ts', tsx: 'ts', htm: 'html', xml: 'html', svg: 'html', scss: 'css', less: 'css', py: 'python', sh: 'bash', shell: 'bash', zsh: 'bash' };

/** Привести введённое название языка к коду: «JavaScript» → js; неизвестные оставляем как есть (буквы любого алфавита, в том числе кириллица, цифры и + # . -). */
function normalizeLang(v) {
  const s = String(v || '').trim().toLowerCase().replace(/[^\p{L}\p{N}+#.-]/gu, '').slice(0, 20);
  return ALIAS[s] || s;
}

function langLabel(id) {
  const f = CODE_LANGS.find((l) => l.id === id);
  return f ? f.label : id;
}

/** Определение языка по тексту (простые признаки); пустая строка — не определился. */
function detectCodeLang(text) {
  let t = String(text || '').trim();
  if (t.length > 20000) t = `${t.slice(0, 10000)}\n${t.slice(-2000)}`;   // большой код: смотрим начало и конец
  if (!t) return '';
  if (/^<\?php|<\?=/.test(t)) return 'php';
  if (/^<!doctype html|^<\/?[a-z][\w-]*[\s>/]/i.test(t) && />\s*$/.test(t.split('\n').pop() || '')) return 'html';
  if (/^[\[{]/.test(t)) { try { JSON.parse(t); return 'json'; } catch (e) { /* не JSON */ } }
  if (/^\s*(select|insert\s+into|update|delete\s+from|create\s+table|alter\s+table|drop\s+table)\b/i.test(t)) return 'sql';
  if (/^#!.*\b(ba|z)?sh\b|^\s*(\$ |sudo |apt |npm |git |cd |ls |echo |curl |chmod |mkdir )/m.test(t)) return 'bash';
  if (/^\s*(def |class \w+.*:|import \w+|from \w+ import|print\()/m.test(t) && !/[{};]\s*$/m.test(t)) return 'python';
  if (/^[^{}\n]*\{[^}]*:\s*[^;}]+;?[^}]*\}/m.test(t) && /[.#@]?[\w-]+\s*\{/.test(t) && !/\b(function|const|let|var|=>)\b/.test(t)) return 'css';
  if (/\b(interface |type \w+ =|: (string|number|boolean)\b|enum )/.test(t)) return 'ts';
  if (/\b(function|const|let|var|=>|console\.|document\.|import .* from|export )\b/.test(t)) return 'js';
  if (/\$\w+\s*=|->\w+|\bnamespace\b|echo\s/.test(t)) return 'php';
  return '';
}

const JS_KW = 'break|case|catch|class|const|continue|debugger|default|delete|do|else|export|extends|finally|for|from|function|if|import|in|instanceof|let|new|of|return|super|switch|this|throw|try|typeof|var|void|while|with|yield|async|await|static|get|set|null|undefined|true|false|interface|type|enum|implements|public|private|protected|readonly|as';
const PHP_KW = 'abstract|and|array|as|break|case|catch|class|clone|const|continue|declare|default|do|echo|else|elseif|empty|extends|final|finally|for|foreach|function|global|if|implements|include|include_once|interface|isset|list|namespace|new|or|print|private|protected|public|require|require_once|return|static|switch|throw|trait|try|use|var|while|null|true|false|self|parent';
const PY_KW = 'and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|None|True|False|self';
const SQL_KW = 'select|from|where|and|or|not|insert|into|values|update|set|delete|create|table|alter|drop|join|left|right|inner|outer|on|group|by|order|having|limit|offset|as|distinct|union|all|null|is|in|like|between|exists|case|when|then|else|end|primary|key|foreign|references|index|default|unique|count|sum|avg|min|max|asc|desc';
const SH_KW = 'if|then|else|elif|fi|for|while|do|done|case|esac|in|function|return|exit|export|local|echo|cd|ls|cat|grep|sed|awk|git|npm|sudo|apt|curl|chmod|mkdir|rm|cp|mv';

const kw = (list, flags = '') => new RegExp(`^(?:${list})\\b`, flags);

// Правила: [тип, регулярное выражение с ^]; первое подошедшее правило выигрывает
const RULES = {
  js: [
    ['com', /^\/\/[^\n]*|^\/\*[\s\S]*?(?:\*\/|$)/],
    ['str', /^`(?:\\[\s\S]|[^`\\])*(?:`|$)|^"(?:\\.|[^"\\\n])*(?:"|$)|^'(?:\\.|[^'\\\n])*(?:'|$)/],
    ['num', /^(?:0x[\da-f]+|\d+\.?\d*(?:e[+-]?\d+)?)\b/i],
    ['kw', kw(JS_KW)],
    ['fn', /^[A-Za-z_$][\w$]*(?=\s*\()/],
    ['var', /^[A-Z][\w$]*/],
  ],
  php: [
    ['com', /^\/\/[^\n]*|^#[^\n]*|^\/\*[\s\S]*?(?:\*\/|$)/],
    ['str', /^"(?:\\.|[^"\\])*(?:"|$)|^'(?:\\.|[^'\\])*(?:'|$)/],
    ['var', /^\$[A-Za-z_]\w*/],
    ['kw', /^<\?php|^\?>/],
    ['num', /^\d+\.?\d*\b/],
    ['kw', kw(PHP_KW, 'i')],
    ['fn', /^[A-Za-z_]\w*(?=\s*\()/],
  ],
  python: [
    ['com', /^#[^\n]*/],
    ['str', /^(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$))|^"(?:\\.|[^"\\\n])*(?:"|$)|^'(?:\\.|[^'\\\n])*(?:'|$)/],
    ['num', /^\d+\.?\d*\b/],
    ['kw', kw(PY_KW)],
    ['fn', /^[A-Za-z_]\w*(?=\s*\()/],
  ],
  sql: [
    ['com', /^--[^\n]*|^\/\*[\s\S]*?(?:\*\/|$)/],
    ['str', /^'(?:''|[^'])*(?:'|$)|^"[^"]*(?:"|$)/],
    ['num', /^\d+\.?\d*\b/],
    ['kw', kw(SQL_KW, 'i')],
    ['fn', /^[A-Za-z_]\w*(?=\s*\()/],
  ],
  bash: [
    ['com', /^#[^\n]*/],
    ['str', /^"(?:\\.|[^"\\])*(?:"|$)|^'[^']*(?:'|$)/],
    ['var', /^\$\{?[A-Za-z_]\w*\}?|^\$[0-9@#?]/],
    ['attr', /^--?[A-Za-z][\w-]*/],
    ['num', /^\d+\b/],
    ['kw', kw(SH_KW)],
  ],
  json: [
    ['prop', /^"(?:\\.|[^"\\\n])*"(?=\s*:)/],
    ['str', /^"(?:\\.|[^"\\\n])*(?:"|$)/],
    ['num', /^-?\d+\.?\d*(?:e[+-]?\d+)?\b/i],
    ['kw', /^(?:true|false|null)\b/],
  ],
  css: [
    ['com', /^\/\*[\s\S]*?(?:\*\/|$)/],
    ['str', /^"(?:\\.|[^"\\\n])*(?:"|$)|^'(?:\\.|[^'\\\n])*(?:'|$)/],
    ['kw', /^@[\w-]+/],
    ['num', /^#[\da-f]{3,8}\b|^-?\d*\.?\d+(?:px|em|rem|vw|vh|%|s|ms|deg|fr)?\b/i],
    ['prop', /^[a-z-]+(?=\s*:)/i],
    ['tag', /^[.#]?[A-Za-z_][\w-]*(?=[^{};]*\{)/],
    ['fn', /^[a-z-]+(?=\()/i],
  ],
};
RULES.ts = RULES.js;

function tokenizeHtml(text) {
  const out = [];
  const push = (t, s) => { if (s) out.push({ t, s }); };
  let i = 0;
  while (i < text.length) {
    if (text.startsWith('<!--', i)) {
      const e = text.indexOf('-->', i + 4);
      const end = e < 0 ? text.length : e + 3;
      push('com', text.slice(i, end));
      i = end;
    } else if (text[i] === '<' && /[A-Za-z!/?]/.test(text[i + 1] || '')) {
      const e = text.indexOf('>', i);
      const end = e < 0 ? text.length : e + 1;
      const tag = text.slice(i, end);
      const m = tag.match(/^(<\/?)([A-Za-z][\w:-]*|!doctype|[!?][\w-]*)?/i) || [tag, '<', ''];
      push('tag', m[0]);
      let rest = tag.slice(m[0].length);
      const re = /^(\s+)|^([\w:@.-]+)(\s*=\s*)?|^("[^"]*"|'[^']*')|^(\/?>)|^[\s\S]/;
      while (rest) {
        const a = rest.match(re);
        const s = a[0];
        if (a[1]) push(null, s);
        else if (a[2]) { push('attr', a[2]); if (a[3]) push(null, a[3]); }
        else if (a[4]) push('str', s);
        else if (a[5]) push('tag', s);
        else push(null, s);
        rest = rest.slice(s.length);
      }
      i = end;
    } else {
      const e = text.indexOf('<', i + 1);
      const end = e < 0 ? text.length : e;
      push(null, text.slice(i, end));
      i = end;
    }
  }
  return out;
}

/** Склеить соседние токены одного типа (и пробелы между ними): в сохранённом HTML меньше <span>, в правке меньше диапазонов. */
function compact(tokens) {
  const out = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const tk = tokens[i];
    const prev = out[out.length - 1];
    if (prev && prev.t === tk.t) { prev.s += tk.s; continue; }
    // пробелы между двумя одинаковыми токенами присоединяем к ним
    if (prev && prev.t && !tk.t && /^[ \t]+$/.test(tk.s) && tokens[i + 1] && tokens[i + 1].t === prev.t) {
      prev.s += tk.s + tokens[i + 1].s;
      i += 1;
      continue;
    }
    out.push({ t: tk.t, s: tk.s });
  }
  return out;
}

const SHORT = { kw: 'k', str: 's', num: 'n', com: 'c', fn: 'f', tag: 't', attr: 'a', prop: 'p', var: 'v' };

/** Разбить текст на токены. lang — код языка (см. CODE_LANGS), неизвестный язык — без подсветки. */
function tokenize(text, lang) {
  return compact(tokenizeRaw(text, lang));
}

function tokenizeRaw(text, lang) {
  const id = ALIAS[lang] || lang;
  if (text.length > 300000) return [{ t: null, s: text }];   // слишком длинный текст не подсвечиваем
  if (id === 'html') return tokenizeHtml(text);
  const rules = RULES[id];
  if (!rules) return [{ t: null, s: text }];
  const out = [];
  let plain = '';
  const flush = () => { if (plain) { out.push({ t: null, s: plain }); plain = ''; } };
  let i = 0;
  while (i < text.length) {
    const rest = text.slice(i);
    let hit = null;
    // слова целиком, чтобы ключевое слово не находилось внутри идентификатора
    if (/^[A-Za-z_$]/.test(rest) && plain && /[\w$]$/.test(plain)) { plain += rest[0]; i += 1; continue; }
    for (const [t, re] of rules) {
      const m = rest.match(re);
      if (m && m[0]) { hit = [t, m[0]]; break; }
    }
    if (hit) { flush(); out.push({ t: hit[0], s: hit[1] }); i += hit[1].length; } else { plain += rest[0]; i += 1; }
  }
  flush();
  return out;
}

/** Фрагмент с <span class="ted-k"> (k, s, n, c, f, t, a, p, v) для сохранённого HTML. */
function highlightFragment(text, lang, doc = document) {
  const frag = doc.createDocumentFragment();
  for (const tk of tokenize(text, lang)) {
    if (!tk.t) frag.appendChild(doc.createTextNode(tk.s));
    else {
      const sp = doc.createElement('span');
      sp.className = `ted-${SHORT[tk.t] || tk.t}`;
      sp.textContent = tk.s;
      frag.appendChild(sp);
    }
  }
  return frag;
}

// ---- Подсветка в правке: CSS Custom Highlight API (DOM не меняется, курсор не сбивается) ----
const store = new Map();   // корень редактора → { тип → [Range] }

function highlightSupported() {
  return typeof CSS !== 'undefined' && !!CSS.highlights && typeof Highlight !== 'undefined';
}

function applyEditorHighlight(root, getLang) {
  if (!highlightSupported()) return;
  const byType = {};
  for (const code of root.querySelectorAll(':scope > pre > code')) {
    const text = code.textContent;
    const pre = code.parentNode;
    const lang = getLang ? getLang(pre, text) : pre.getAttribute('data-lang') || detectCodeLang(text);
    const cache = `${lang}\u0000${text}`;
    if (code.__tedHl && code.__tedHl.key === cache) {
      for (const [t, rs] of Object.entries(code.__tedHl.ranges)) (byType[t] = byType[t] || []).push(...rs);
      continue;
    }
    const nodes = [];
    const starts = [];
    let total = 0;
    const w = document.createTreeWalker(code, 4);
    for (let n = w.nextNode(); n; n = w.nextNode()) { nodes.push(n); starts.push(total); total += n.data.length; }
    const ranges = {};
    let pos = 0;
    // позиция в тексте → (текстовый узел, смещение); двоичный поиск, чтобы большой код не считался квадратично
    const locate = (offset) => {
      if (!nodes.length) return null;
      let lo = 0;
      let hi = nodes.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (starts[mid] < offset) lo = mid; else hi = mid - 1;
      }
      return [nodes[lo], Math.min(nodes[lo].data.length, offset - starts[lo])];
    };
    for (const tk of tokenize(text, lang)) {
      const len = tk.s.length;
      if (tk.t) {
        const a = locate(pos);
        const b = locate(pos + len);
        if (a && b) {
          const r = document.createRange();
          r.setStart(a[0], a[1]);
          r.setEnd(b[0], b[1]);
          (ranges[tk.t] = ranges[tk.t] || []).push(r);
        }
      }
      pos += len;
    }
    code.__tedHl = { key: cache, ranges };
    for (const [t, rs] of Object.entries(ranges)) (byType[t] = byType[t] || []).push(...rs);
  }
  // в редакторе без кода глобальные подсветки не трогаем (иначе при многих редакторах на странице каждая правка пересобирала бы все)
  const had = store.has(root);
  if (!Object.keys(byType).length && !had) return;
  if (Object.keys(byType).length) store.set(root, byType); else store.delete(root);
  const all = {};
  for (const [r, m] of Array.from(store)) {
    if (!r.isConnected) { store.delete(r); continue; }
    for (const [t, rs] of Object.entries(m)) (all[t] = all[t] || []).push(...rs);
  }
  for (const t of ['kw', 'str', 'num', 'com', 'fn', 'tag', 'attr', 'prop', 'var']) {
    if (all[t] && all[t].length) CSS.highlights.set(`ted-${t}`, new Highlight(...all[t]));
    else CSS.highlights.delete(`ted-${t}`);
  }
}

/** Убрать подсветку уничтоженного редактора (общие ::highlight пересобираются из остальных). */
function releaseEditorHighlight(root) {
  if (!highlightSupported() || !store.delete(root)) return;
  const all = {};
  for (const [r, m] of Array.from(store)) {
    if (!r.isConnected) { store.delete(r); continue; }
    for (const [t, rs] of Object.entries(m)) (all[t] = all[t] || []).push(...rs);
  }
  for (const t of ['kw', 'str', 'num', 'com', 'fn', 'tag', 'attr', 'prop', 'var']) {
    if (all[t] && all[t].length) CSS.highlights.set(`ted-${t}`, new Highlight(...all[t]));
    else CSS.highlights.delete(`ted-${t}`);
  }
}

// ---- resources/js/core/sanitize.js ----
// Очистка HTML: из любого входа (старый контент TinyMCE, вставка из Word /
// Google Docs, DOM редактора) получаем чистую семантическую разметку.
//
// Разрешено:
//   блоки:   p, h2–h6, ul, ol, li, blockquote, pre, hr
//   строчные: strong, em, u, s, code, a[href], sub, sup, br
// Замены: b→strong, i→em, strike/del→s, ins→u, h1→h2, div→p,
//         span со стилями жирного/курсива/подчёркивания/зачёркивания → теги.
// Незнакомые блоки (таблицы, картинки, iframe…) не удаляются, а сохраняются
// как есть в «сыром» блоке — чтобы не потерять старый контент.




const BLOCK_TAGS = ['P', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'BLOCKQUOTE', 'PRE'];

/** Тег блочного элемента: ядро + блоки реестра (этап 5: тег из selector в block.json, например hr). Только у селектора
 *  без обязательного класса: figure.ted-iframe или div.ted-button не делают блоком любой <figure> / <div>. */
function isBlockTag(tag) {
  const t = String(tag).toUpperCase();
  return BLOCK_TAGS.includes(t) || registeredBlocks().some((d) => d.selector && /^[a-z0-9]+(?::not\([^)]*\))*$/.test(d.selector) && d.selector.split(/[.#[:\s]/)[0].toUpperCase() === t);
}
const HEADING_TAGS = ['H2', 'H3', 'H4', 'H5', 'H6'];

const INLINE_MAP = {
  STRONG: 'strong', B: 'strong',
  EM: 'em', I: 'em', CITE: 'em', DFN: 'em',
  U: 'u', INS: 'u',
  S: 's', STRIKE: 's', DEL: 's',
  CODE: 'code', KBD: 'code', SAMP: 'code', TT: 'code',
  SUB: 'sub', SUP: 'sup',
  A: 'a',
  MARK: 'mark',
};

const DROP_TAGS = new Set([
  'SCRIPT', 'STYLE', 'META', 'LINK', 'TITLE', 'HEAD', 'NOSCRIPT', 'TEMPLATE',
  'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'O:P', 'XML',
]);

// Блоки, которые пока не редактируем, но сохраняем без изменений
const RAW_TAGS = new Set([
  'TABLE', 'FIGURE', 'IMG', 'PICTURE', 'IFRAME', 'VIDEO', 'AUDIO', 'OBJECT', 'EMBED',
  'SVG', 'CANVAS', 'FORM', 'DETAILS', 'DL', 'ADDRESS', 'MAP',
]);

// Контейнеры, которые просто «разворачиваем»
const UNWRAP_BLOCK_TAGS = new Set([
  'DIV', 'SECTION', 'ARTICLE', 'MAIN', 'HEADER', 'FOOTER', 'ASIDE', 'NAV', 'CENTER',
  'BODY', 'HTML', 'FIELDSET',
]);

const ALIGN_CLASS = /^ted-align-(center|right)$/;
const BG_CLASS = /^ted-bg-(gray|color1|color2|error|alert|success)$/;
// цвет текста блока или части текста (меню «Цвет» → «Текст», 1.0.4); gray — «Стандартный» внутри цветного блока
const TC_CLASS = /^ted-tc-(gray|color1|color2|error|alert|success)$/;
const ID_RE = ID_PATTERN;   // id — как на сервере: с буквы, до 64 знаков (core/allowlist.js)

const isWhitespace = (s) => !/[^\t\n\r ]/.test(s);


// Подсветка в сохранённом HTML (<span class="ted-k"…>) нужна только при сохранении; при загрузке в редактор спаны сразу снимаются, поэтому их не создаём.
let emitTokens = true;
function withoutTokens(fn) {
  const prev = emitTokens;
  emitTokens = false;
  try { return fn(); } finally { emitTokens = prev; }
}
/** HTML-строка → чистый DocumentFragment (для редактора). */
function sanitizeHTML(html, doc = document) {
  const tpl = doc.createElement('template');
  tpl.innerHTML = String(html || '').replace(/<!--[\s\S]*?-->/g, '');
  const src = unwrapTedRoot(tpl.content);
  return sanitizeNodes(src.childNodes, doc);
}

/** Набор узлов → чистый DocumentFragment из блоков. */
function sanitizeNodes(nodes, doc = document) {
  const out = doc.createDocumentFragment();
  const ctx = { doc, out, para: null };
  const wordLists = [];
  let wordListId;
  for (const node of Array.from(nodes)) {
    const wordItem = readWordListItem(node);
    if (wordItem) {
      closePara(ctx);
      const { id, level, marker, tag } = wordItem;
      if (id !== wordListId) wordLists.length = 0;
      wordListId = id;
      while (wordLists.length && wordLists.at(-1).level > level) wordLists.pop();
      let entry = wordLists.at(-1);
      if (entry?.level === level && entry.list.tagName !== tag) {
        wordLists.pop();
        entry = wordLists.at(-1);
      }
      if (entry?.level !== level) {
        const list = doc.createElement(tag);
        const number = marker.textContent.trim().match(/^(\d+)[.)]$/)?.[1];
        if (tag === 'OL' && number && Number(number) !== 1) list.start = Number(number);
        (entry?.list.lastElementChild || out).appendChild(list);
        entry = { level, list };
        wordLists.push(entry);
      }
      const li = doc.createElement('li');
      cleanInlineChildren(node, li, doc, { skipNode: marker });
      trimBlock(li);
      if (li.firstChild) entry.list.appendChild(li);
      else if (!entry.list.firstChild) {
        entry.list.remove();
        wordLists.pop();
      }
      continue;
    }
    if (node.nodeType === 3 && isWhitespace(node.data)) {
      cleanBlockLevel(node, ctx);
      continue;
    }
    wordLists.length = 0;
    cleanBlockLevel(node, ctx);
  }
  return out;
}

function readWordListItem(node) {
  if (node.nodeName !== 'P' || isHiddenNode(node)) return null;
  const list = node.getAttribute('style')?.match(/(?:^|;)\s*mso-list\s*:\s*(l\d+)\s+level(\d+)\s+(lfo\d+)/i);
  if (!list) return null;
  const marker = Array.from(node.querySelectorAll('span[style]')).find((span) =>
    /(?:^|;)\s*mso-list\s*:\s*ignore\s*(?:;|$)/i.test(span.getAttribute('style')));
  if (!marker) return null;
  const tag = /^(?:\(?[\da-z]+[.)])+(?:\.)?$/i.test(marker.textContent.trim()) ? 'OL' : 'UL';
  return { id: `${list[1]} ${list[3]}`, level: Number(list[2]), marker, tag };
}

// Если на вход пришёл наш же вывод <div class="ted-content">…</div> — берём содержимое
function unwrapTedRoot(frag) {
  const els = Array.from(frag.childNodes).filter((n) => !(n.nodeType === 3 && isWhitespace(n.data)));
  if (els.length === 1 && els[0].nodeType === 1 && els[0].classList.contains('ted-content')) return els[0];
  return frag;
}

function closePara(ctx) {
  ctx.para = null;
}

function ensurePara(ctx) {
  if (!ctx.para) {
    ctx.para = ctx.doc.createElement('p');
    ctx.out.appendChild(ctx.para);
  }
  return ctx.para;
}

function cleanBlockLevel(node, ctx) {
  const { doc } = ctx;

  if (node.nodeType === 3) {
    if (isWhitespace(node.data)) {
      if (ctx.para && ctx.para.lastChild) ctx.para.appendChild(doc.createTextNode(' '));
      return;
    }
    ensurePara(ctx).appendChild(doc.createTextNode(collapse(node.data)));
    return;
  }
  if (node.nodeType !== 1) return;

  const tag = node.tagName.toUpperCase();
  if (DROP_TAGS.has(tag) || isHiddenNode(node)) return;

  // блок из реестра (этап 5): очистку делает сам блок — clean(node, doc, idOk) из blocks/<тип>/<тип>.js
  // обёртка правки (медиа, block.json → wrap): очищается блок внутри, якорь обёртки — его
  const inner = isWrap(node) && node.firstElementChild ? node.firstElementChild : null;
  // ... или чужой элемент, который блок забирает себе (block → adopt: аккордеон — одиночный <details>)
  const regDef = registeredBlocks().find((d) => d.clean && (d.match(inner || node) || (!inner && d.adopt && d.adopt(node))));
  const made = regDef ? regDef.clean(inner || node, doc, (id) => ID_RE.test(id || ''), inner ? node : null) : false;
  if (made !== false) {   // false — «не мой»: элемент очищается дальше как обычно (сложная таблица — «сырой» HTML)
    closePara(ctx);
    // цвет текста и фон блока (меню «Цвет», 1.0.4) переносит ядро — блоку не нужно знать о них
    if (made && made.nodeType === 1) for (const c of colorClasses(inner || node)) made.classList.add(c);
    if (made) ctx.out.appendChild(made);
    return;
  }

  // Наш «сырой» блок — сохраняем содержимое как есть
  if (node.classList && node.classList.contains('ted-ui-raw')) {
    closePara(ctx);
    const tpl = doc.createElement('template');
    tpl.innerHTML = node.getAttribute('data-ted-raw') || node.innerHTML;
    stripDangerous(tpl.content);
    for (const n of Array.from(tpl.content.childNodes)) {
      if (n.nodeType === 1) ctx.out.appendChild(makeRaw(n, doc));
    }
    return;
  }

  // картинка внутри абзаца (старые страницы TinyMCE): абзац режется — текст до, картинка отдельным блоком, текст после
  // (решение 22.11; раньше картинка пропадала). Блок делает тот, кто умеет (block → fromRaw: изображение)
  if ((tag === 'P' || (tag === 'DIV' && !hasBlockChild(node))) && node.querySelector('img')) {
    closePara(ctx);
    let seg = doc.createElement('div');
    const flush = () => {
      if (!seg.childNodes.length) return;
      const p = withAlign(doc.createElement('p'), node);
      cleanInlineChildren(seg, p, doc);
      trimBlock(p);
      if (p.firstChild) ctx.out.appendChild(p);
      seg = doc.createElement('div');
    };
    for (const child of Array.from(node.childNodes)) {
      const own = child.nodeType === 1 && (child.tagName === 'IMG' || (child.querySelectorAll('img').length === 1 && !child.textContent.trim()));
      const made = own ? registeredBlocks().map((d) => (d.fromRaw ? d.fromRaw(child, doc) : null)).find(Boolean) : null;
      if (made) { flush(); cleanBlockLevel(made, ctx); }
      else seg.appendChild(child.cloneNode(true));
    }
    flush();
    return;
  }

  if (tag === 'P' || (tag === 'DIV' && !hasBlockChild(node))) {
    closePara(ctx);
    const p = withAlign(doc.createElement('p'), node);
    cleanInlineChildren(node, p, doc);
    trimBlock(p);
    if (p.firstChild) ctx.out.appendChild(p);
    return;
  }

  if (tag === 'H1' || HEADING_TAGS.includes(tag)) {
    closePara(ctx);
    const h = withAlign(doc.createElement(tag === 'H1' ? 'h2' : tag.toLowerCase()), node);
    cleanInlineChildren(node, h, doc, { noStrong: true });
    trimBlock(h);
    if (h.firstChild) ctx.out.appendChild(h);
    return;
  }

  if (tag === 'UL' || tag === 'OL') {
    closePara(ctx);
    const list = cleanList(node, doc);
    if (list) ctx.out.appendChild(list);
    return;
  }

  if (tag === 'LI') {
    // li без списка — заворачиваем в ul
    closePara(ctx);
    const ul = doc.createElement('ul');
    const li = cleanListItem(node, doc);
    if (li) {
      ul.appendChild(li);
      ctx.out.appendChild(ul);
    }
    return;
  }

  if (tag === 'BLOCKQUOTE') {
    closePara(ctx);
    const bq = withAlign(doc.createElement('blockquote'), node);
    // блок из реестра на основе blockquote (выноска): его классы сохраняются — block.json → classes
    const regQuote = registeredBlocks().find((d) => d.classes && d.match(node));
    if (regQuote) bq.classList.add(...regQuote.classes);
    const inner = sanitizeNodes(node.childNodes, doc);
    // автор цитаты: последний абзац p.ted-author (имя жирным, должность после <br>)
    const lastSrc = Array.from(node.children).pop();
    const hasAuthor = !!(lastSrc && lastSrc.tagName === 'P' && lastSrc.classList.contains('ted-author'));
    const kids = Array.from(inner.childNodes);
    for (const child of kids) {
      // внутри цитаты — только абзацы
      if (child.tagName === 'P') {
        if (hasAuthor && kids.length > 1 && child === kids[kids.length - 1]) {
          child.className = 'ted-author';
          // нулевые пробелы и пустое имя при сохранении убираем
          const walker = doc.createTreeWalker(child, 4);
          for (let t = walker.nextNode(); t; t = walker.nextNode()) t.data = t.data.replace(/​/g, '');
          const nm = child.firstChild;
          if (nm && nm.nodeType === 1 && nm.tagName === 'STRONG' && !nm.textContent.trim()) {
            const nb = nm.nextSibling;
            nm.remove();
            if (nb && nb.nodeType === 1 && nb.tagName === 'BR') nb.remove();
          }
          while (child.lastChild && ((child.lastChild.nodeType === 1 && child.lastChild.tagName === 'BR') || (child.lastChild.nodeType === 3 && !child.lastChild.data.trim()))) child.lastChild.remove();
          const aid = node.lastElementChild && node.lastElementChild.getAttribute('data-author-id');
          if (aid && /^[\w.-]{1,64}$/.test(aid)) child.setAttribute('data-author-id', aid);
          const strongEl = child.querySelector('strong');
          child.setAttribute('data-initials', initialsOf(strongEl ? strongEl.textContent : child.textContent));
          if (!child.textContent.trim()) continue;   // пустого автора не сохраняем
        }
        bq.appendChild(child);
      }
      else if (child.textContent.trim()) {
        const p = doc.createElement('p');
        p.textContent = child.textContent;
        bq.appendChild(p);
      }
    }
    if (bq.firstChild) ctx.out.appendChild(bq);
    return;
  }

  if (tag === 'PRE') {
    closePara(ctx);
    const pre = doc.createElement('pre');
    const text = preText(node).replace(/\n$/, '');
    if (text.trim()) {
      // <pre data-lang="js"><code data-nums="1\n2">…<span class="ted-k">…</span>…</code></pre>
      const lang = normalizeLang(node.getAttribute('data-lang')) || detectCodeLang(text);
      const nums = !node.hasAttribute('data-nonums');   // номера строк по умолчанию; data-nonums — выключены явно
      const code = doc.createElement('code');
      if (emitTokens) code.appendChild(highlightFragment(text, lang, doc)); else code.appendChild(doc.createTextNode(text));
      pre.appendChild(code);
      applyCodeMeta(pre, lang, nums);
      // цветной фон кода (меню «Цвет» → «Фон», 1.0.4)
      const bg = node.classList && Array.from(node.classList).find((c) => BG_CLASS.test(c));
      if (bg) pre.className = bg;
      ctx.out.appendChild(pre);
    }
    return;
  }

  if (tag === 'BR') {
    if (ctx.para) closePara(ctx);
    return;
  }

  if (RAW_TAGS.has(tag)) {
    closePara(ctx);
    ctx.out.appendChild(makeRaw(node, doc));
    return;
  }

  if (UNWRAP_BLOCK_TAGS.has(tag) || hasBlockChild(node)) {
    closePara(ctx);
    for (const child of Array.from(node.childNodes)) cleanBlockLevel(child, ctx);
    closePara(ctx);
    return;
  }

  // Строчный элемент на верхнем уровне — в текущий абзац
  cleanInlineNode(node, ensurePara(ctx), doc, {});
}

function cleanList(node, doc) {
  const list = withAlign(doc.createElement(node.tagName.toLowerCase()), node);
  // чек-лист: <ul class="ted-checklist"> с пунктами <li class="ted-checked"> (галочка рисуется стилем, JS на сайте не нужен)
  for (const cls of ['ted-checklist', 'ted-facts', 'ted-proscons']) {
    if (list.tagName === 'UL' && node.classList && node.classList.contains(cls)) list.classList.add(cls);
  }
  // шаги: <ol class="ted-steps">, в пункте <strong>заголовок</strong><br>описание
  if (list.tagName === 'OL' && node.classList && node.classList.contains('ted-steps')) list.classList.add('ted-steps');
  const start = node.getAttribute('start');
  if (list.tagName === 'OL' && /^-?\d+$/.test(start || '')) list.start = Number(start);
  for (const child of Array.from(node.childNodes)) {
    if (child.nodeType === 1 && child.tagName === 'LI') {
      const li = cleanListItem(child, doc);
      if (li) list.appendChild(li);
    } else if (child.nodeType === 1 && (child.tagName === 'UL' || child.tagName === 'OL')) {
      // вложенный список без li — прикрепляем к предыдущему пункту
      const nested = cleanList(child, doc);
      if (nested) {
        if (list.lastElementChild) list.lastElementChild.appendChild(nested);
        else {
          const li = doc.createElement('li');
          li.appendChild(nested);
          list.appendChild(li);
        }
      }
    } else if (child.textContent && child.textContent.trim()) {
      const li = doc.createElement('li');
      cleanInlineNode(child, li, doc, {});
      trimBlock(li);
      if (li.firstChild) list.appendChild(li);
    }
  }
  if (list.classList.contains('ted-steps') || list.classList.contains('ted-facts')) tidySteps(list, doc);
  if (list.classList.contains('ted-proscons')) {
    for (const card of Array.from(list.children)) {
      const t = card.firstChild;
      if (t && t.nodeType === 1 && t.tagName === 'STRONG' && !t.textContent.trim()) t.remove();
      if (!card.textContent.trim()) card.remove();   // карточка без заголовка и пунктов
    }
  }
  return list.firstChild ? list : null;
}

/** Шаги при сохранении: без служебных нулевых пробелов и пустого заголовка (описание «поднимается» наверх). */
function tidySteps(list, doc) {
  for (const li of Array.from(list.children)) {
    const walker = doc.createTreeWalker(li, 4);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) n.data = n.data.replace(/​/g, '');
    const first = li.firstElementChild;
    if (first && first.tagName === 'STRONG' && first === li.firstChild && !first.textContent.trim()) {
      const br = first.nextSibling;
      first.remove();
      if (br && br.nodeType === 1 && br.tagName === 'BR') br.remove();
    }
    // хвостовые переносы после описания
    for (let n = li.lastChild; n && ((n.nodeType === 1 && n.tagName === 'BR') || (n.nodeType === 3 && !n.data.trim())); n = li.lastChild) n.remove();
    if (!li.textContent.trim() && !li.querySelector('ul, ol')) li.remove();
  }
}

function cleanListItem(node, doc) {
  const li = keepDir(doc.createElement('li'), node);
  for (const cls of ['ted-checked', 'ted-pros', 'ted-cons']) {
    if (node.classList && node.classList.contains(cls)) li.classList.add(cls);
  }
  // карточка плюсов или минусов красится отдельно (меню «Цвет», 1.0.4)
  if (li.classList.contains('ted-pros') || li.classList.contains('ted-cons')) for (const c of colorClasses(node)) li.classList.add(c);
  const nested = [];
  for (const child of Array.from(node.childNodes)) {
    if (child.nodeType === 1 && (child.tagName === 'UL' || child.tagName === 'OL')) {
      const l = cleanList(child, doc);
      if (l) nested.push(l);
    } else if (child.nodeType === 1 && isBlockish(child)) {
      if (hasInlineContent(li)) li.appendChild(doc.createElement('br'));
      cleanInlineChildren(child, li, doc);
    } else {
      cleanInlineNode(child, li, doc, {});
    }
  }
  trimBlock(li);
  for (const l of nested) li.appendChild(l);
  return li.firstChild ? li : null;
}

function cleanInlineChildren(src, dest, doc, opts = {}) {
  for (const child of Array.from(src.childNodes)) cleanInlineNode(child, dest, doc, opts);
}

function cleanInlineNode(node, dest, doc, opts) {
  if (node === opts.skipNode) return;
  if (node.nodeType === 3) {
    dest.appendChild(doc.createTextNode(collapse(node.data)));
    return;
  }
  if (node.nodeType !== 1) return;
  const tag = node.tagName.toUpperCase();
  if (DROP_TAGS.has(tag) || isHiddenNode(node)) return;

  if (tag === 'BR') {
    dest.appendChild(doc.createElement('br'));
    return;
  }

  if (tag === 'IMG' || RAW_TAGS.has(tag)) return; // внутри текста медиа не поддерживаем

  let target = dest;
  let mapped = INLINE_MAP[tag];

  // Google Docs оборачивает всё в <b style="font-weight:normal">
  if (tag === 'B' && /font-weight\s*:\s*(normal|[1-5]00)/i.test(node.getAttribute('style') || '')) mapped = null;
  if (mapped === 'strong' && opts.noStrong) mapped = null;

  if (mapped === 'a') {
    const href = (node.getAttribute('href') || '').trim();
    if (href && urlOk(href, 'link')) {   // общее правило ссылок (core/urls.js), то же на сервере
      const a = doc.createElement('a');
      a.setAttribute('href', href);
      if (node.getAttribute('target') === '_self') a.setAttribute('target', '_self');   // явно «в этой вкладке» (переключатель выключен)
      if (node.getAttribute('target') === '_blank') {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener');
      }
      dest.appendChild(a);
      target = a;
    }
  } else if (mapped === 'mark') {
    // подложка или цвет фрагмента текста: только с классом палитры, иначе <mark> без смысла — просто текст
    const bg = node.classList && Array.from(node.classList).find((c) => BG_CLASS.test(c) || TC_CLASS.test(c));
    if (bg) {
      const el = doc.createElement('mark');
      el.className = bg;
      dest.appendChild(el);
      target = el;
    }
  } else if (mapped) {
    if (!hasAncestorTag(dest, mapped)) {
      const el = doc.createElement(mapped);
      dest.appendChild(el);
      target = el;
    }
  }

  // Стили span / font / и любых тегов: жирный, курсив, подчёркнутый, зачёркнутый
  const style = node.getAttribute('style') || '';
  if (style) {
    const wraps = [];
    if (!opts.noStrong && /font-weight\s*:\s*(bold|[6-9]00)/i.test(style)) wraps.push('strong');
    if (/font-style\s*:\s*italic/i.test(style)) wraps.push('em');
    if (/text-decoration[^;]*underline/i.test(style)) wraps.push('u');
    if (/text-decoration[^;]*line-through/i.test(style)) wraps.push('s');
    if (/vertical-align\s*:\s*super/i.test(style)) wraps.push('sup');
    if (/vertical-align\s*:\s*sub/i.test(style)) wraps.push('sub');
    for (const w of wraps) {
      if (hasAncestorTag(target, w) || w === mapped) continue;
      const el = doc.createElement(w);
      target.appendChild(el);
      target = el;
    }
  }

  const blockish = isBlockish(node);
  if (blockish && hasInlineContent(dest) && dest.lastChild && dest.lastChild.nodeName !== 'BR') {
    dest.insertBefore(doc.createElement('br'), target === dest ? null : topChildOf(dest, target));
  }
  cleanInlineChildren(node, target, doc, opts);

  // пустые обёртки не нужны
  if (target !== dest) removeEmptyChain(target, dest);
}

function topChildOf(root, el) {
  let n = el;
  while (n && n.parentNode !== root) n = n.parentNode;
  return n;
}

function removeEmptyChain(el, stopAt) {
  let n = el;
  while (n && n !== stopAt && !n.textContent && !n.querySelector('br')) {
    const parent = n.parentNode;
    parent.removeChild(n);
    n = parent;
  }
}

function hasAncestorTag(el, tagLower) {
  for (let n = el; n && n.nodeType === 1; n = n.parentNode) {
    if (n.tagName.toLowerCase() === tagLower) return true;
    if (isBlockTag(n.tagName) || n.tagName === 'LI') return false;
  }
  return false;
}

function hasBlockChild(node) {
  for (const c of node.children || []) {
    const t = c.tagName.toUpperCase();
    if (isBlockTag(t) || t === 'H1' || t === 'LI' || RAW_TAGS.has(t) || UNWRAP_BLOCK_TAGS.has(t) || t === 'TABLE') return true;
  }
  return false;
}

function isBlockish(node) {
  const t = node.tagName.toUpperCase();
  return t === 'P' || t === 'DIV' || t === 'H1' || isBlockTag(t) || UNWRAP_BLOCK_TAGS.has(t) || t === 'LI';
}

function hasInlineContent(el) {
  return !!(el.textContent && el.textContent.length);
}

function isHiddenNode(node) {
  const style = node.getAttribute && node.getAttribute('style');
  return !!(style && /display\s*:\s*none/i.test(style));
}

/** Инициалы для аватара автора: первые буквы первых двух слов. */
function initialsOf(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return words.map((w) => (w.match(/[\p{L}\p{N}]/u) || [''])[0]).join('').toUpperCase();
}

const LANG_RE = /^[\p{L}\p{N}+#.-]{1,20}$/u;

/** Внутри <pre> всегда есть <code>: в нём текст (в правке) или токены подсветки (в сохранённом HTML). */
function ensureCode(pre, doc = document) {
  let code = pre.querySelector(':scope > code');
  if (!code) {
    code = doc.createElement('code');
    while (pre.firstChild) code.appendChild(pre.firstChild);
    pre.appendChild(code);
  }
  return code;
}


/** Колонка номеров растягивается по самому длинному номеру: data-nums-d — число цифр (только если больше одной). */
function setNumsAttrs(pre, n) {
  pre.setAttribute('data-nums', Array.from({ length: n }, (_, i) => i + 1).join('\n'));
  const d = String(n).length;
  if (d > 1) pre.setAttribute('data-nums-d', String(d)); else pre.removeAttribute('data-nums-d');
}
/** Язык кода и номера строк — атрибуты <pre>: data-lang, data-nums (число строк считается по тексту); номера выключены явно — data-nonums. */
function applyCodeMeta(pre, lang, nums) {
  const code = ensureCode(pre, pre.ownerDocument);
  code.removeAttribute('data-nums');
  if (lang && LANG_RE.test(lang)) pre.setAttribute('data-lang', lang.toLowerCase());
  else pre.removeAttribute('data-lang');
  if (nums) {
    const n = (code.textContent.match(/\n/g) || []).length + 1;
    setNumsAttrs(pre, n);
  } else { pre.removeAttribute('data-nums'); pre.removeAttribute('data-nums-d'); }
  if (nums) pre.removeAttribute('data-nonums'); else pre.setAttribute('data-nonums', '');
}

/** Направление письма (29.11): dir="auto" / "rtl" / "ltr" переносится в очищенный блок (абзац на иврите, статья справа налево). */
function keepDir(el, src) {
  const dir = src.getAttribute && src.getAttribute('dir');
  if (dir === 'auto' || dir === 'rtl' || dir === 'ltr') el.setAttribute('dir', dir);
  return el;
}

function withAlign(el, src) {
  keepDir(el, src);
  const align = (src.style && src.style.textAlign) || src.getAttribute('align') || '';
  let cls = '';
  let bg = '';
  let tc = '';
  if (src.classList) {
    for (const c of src.classList) { if (ALIGN_CLASS.test(c)) cls = c; if (BG_CLASS.test(c)) bg = c; if (TC_CLASS.test(c) && c !== 'ted-tc-gray') tc = c; }
  }
  if (!cls && /center/i.test(align)) cls = 'ted-align-center';
  if (!cls && /right|end/i.test(align)) cls = 'ted-align-right';
  // у чек-листа и шагов выравнивания нет
  if (src.classList && Array.from(src.classList).some((c) => /^ted-(checklist|steps)$/.test(c))) cls = '';
  // у чек-листа и шагов фона нет (плюсы и минусы красятся с 1.0.4)
  if (src.classList && Array.from(src.classList).some((c) => /^ted-(checklist|steps)$/.test(c))) bg = '';
  const all = [cls, bg, tc].filter(Boolean).join(' ');
  if (all) el.className = all;
  // якоря: id блока (латиница, цифры, дефис) сохраняется
  const id = src.getAttribute && src.getAttribute('id');
  if (id && ID_RE.test(id)) el.id = id;
  return el;
}

function collapse(text) {
  return text.replace(/[\t\n\r ]+/g, ' ').replace(/ /g, ' ');
}

function preText(node) {
  // <br> внутри <pre> → перенос строки
  let s = '';
  for (const c of node.childNodes) {
    if (c.nodeType === 3) s += c.data;
    else if (c.nodeName === 'BR') s += '\n';
    else if (c.nodeType === 1) {
      s += preText(c);
      if (c.tagName === 'DIV' || c.tagName === 'P') s += '\n';
    }
  }
  return s;
}

// Убираем пробелы и <br> по краям блока
function trimBlock(el) {
  const edge = (first) => {
    for (;;) {
      const n = first ? el.firstChild : el.lastChild;
      if (!n) return;
      if (n.nodeType === 3) {
        const t = first ? n.data.replace(/^[ \t\n\r]+/, '') : n.data.replace(/[ \t\n\r]+$/, '');
        if (!t) { el.removeChild(n); continue; }
        n.data = t;
        return;
      }
      if (n.nodeName === 'BR') { el.removeChild(n); continue; }
      if (n.nodeType === 1 && n.nodeName !== 'UL' && n.nodeName !== 'OL') {
        if (!n.textContent.trim() && !n.querySelector('br')) { el.removeChild(n); continue; }
      }
      return;
    }
  };
  edge(true);
  edge(false);
  // склеиваем соседние текстовые узлы
  el.normalize();
}

function makeRaw(node, doc = document) {
  // чистим внутри контейнера: корневой элемент блока тоже может оказаться запрещённым (<object>, <form>, чужой <iframe>)
  const holder = doc.createElement('div');
  holder.appendChild(node.cloneNode(true));
  stripDangerous(holder);
  const clone = holder.firstElementChild;
  if (!clone) return doc.createDocumentFragment();
  const wrap = doc.createElement('div');
  wrap.className = 'ted-ui-raw';
  wrap.setAttribute('contenteditable', 'false');
  wrap.setAttribute('data-ted-raw', holder.innerHTML);
  wrap.appendChild(clone);
  return wrap;
}


// Режим «сырого» HTML (старый контент TinyMCE: таблицы, картинки, iframe…). По умолчанию строгий: белый список сервера
// (core/allowlist.js) — iframe только с видеоплощадок (https) и в песочнице. Режим 'trusted' (опция rawHtml: 'trusted')
// оставляет теги как есть — только для доверенных авторов; сервер всё равно чистит по белому списку.
let strictRaw = true;
function setRawPolicy(mode) { strictRaw = mode !== 'trusted'; }
// Доверенный режим: атрибуты со ссылками — по общему правилу адресов (core/urls.js)
const URL_ATTRS = new Set(['href', 'src', 'data', 'action', 'formaction', 'poster', 'xlink:href', 'srcset', 'background', 'ping']);
const DROP_ATTRS = new Set(['srcdoc']);
const RAW_DROP_TAGS = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'BASE', 'TEMPLATE', 'NOSCRIPT']);

/** Адрес в «сыром» HTML доверенного режима: общее правило (core/urls.js); href — ссылка, остальное — как у картинки. */
function unsafeUrl(value, name = 'src') {
  return !urlOk(String(value), name === 'href' ? 'link' : 'image');
}

/**
 * Старый «сырой» HTML. Строгий режим (по умолчанию): чистится тем же белым списком, что на сервере (core/allowlist.js) —
 * в редакторе остаётся ровно то, что сохранит и покажет сайт. Доверенный (rawHtml: 'trusted', только для доверенных авторов):
 * теги остаются, убираются скрипты, стили, обработчики, опасные адреса, srcdoc; сервер всё равно чистит по белому списку.
 */
function stripDangerous(root) {
  if (strictRaw) { cleanByAllowlist(root); return; }
  const all = root.querySelectorAll ? root.querySelectorAll('*') : [];
  for (const el of [root, ...all]) {
    if (!el || el.nodeType !== 1) continue;
    if (RAW_DROP_TAGS.has(el.tagName.toUpperCase())) { el.remove(); continue; }
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on') || DROP_ATTRS.has(name)) el.removeAttribute(attr.name);
      else if (URL_ATTRS.has(name) && (name === 'srcset' ? !srcsetOk(attr.value) : unsafeUrl(attr.value, name))) el.removeAttribute(attr.name);
      else if (name === 'style' && /expression\s*\(|url\s*\(\s*['"]?\s*(javascript|vbscript):/i.test(attr.value)) el.removeAttribute(attr.name);
    }
  }
}

/** Классы цвета текста и фона блока (ted-tc-*, ted-bg-*): ted-tc-gray — только у части текста, у блока не нужен. */
function colorClasses(el) {
  return el && el.classList ? Array.from(el.classList).filter((c) => BG_CLASS.test(c) || (TC_CLASS.test(c) && c !== 'ted-tc-gray')) : [];
}

/** Классы цвета в первом теге HTML блока, если его serialize их не вывел. */
function withColorClasses(html, el) {
  const cls = colorClasses(el);
  if (!cls.length) return html;
  return html.replace(/^(\s*<[a-z0-9]+)([^>]*)>/i, (m, tag, attrs) => {
    const have = ((attrs.match(/\sclass="([^"]*)"/) || [])[1] || '').split(/\s+/);
    const add = cls.filter((c) => !have.includes(c));
    if (!add.length) return m;
    if (/\sclass="/.test(attrs)) return tag + attrs.replace(/\sclass="([^"]*)"/, (x, v) => ` class="${v} ${add.join(' ')}"`) + '>';
    return `${tag} class="${add.join(' ')}"${attrs}>`;
  });
}

/** Чистый фрагмент → аккуратная HTML-строка: один блок на строку. */
function serializeBlocks(frag) {
  const parts = [];
  for (const node of Array.from(frag.childNodes)) {
    if (node.nodeType !== 1) continue;
    const wrapped = isWrap(node) ? node.firstElementChild : null;   // обёртка правки (медиа): сохраняется блок внутри
    const sd = defOf(wrapped || node);   // блок из реестра сохраняет себя сам (blocks/<тип>/<тип>.js → serialize)
    if (sd && sd.serialize) { const out = sd.serialize(wrapped || node, wrapped ? node : null); if (out) parts.push(withColorClasses(out, wrapped || node)); continue; }
    if (isWrap(node)) continue;   // обёртка без блока внутри (всё вычищено) — не сохраняем
    if (node.classList.contains('ted-ui-raw')) {
      parts.push(node.getAttribute('data-ted-raw') || node.innerHTML);
    } else if (node.tagName === 'UL' || node.tagName === 'OL') {
      parts.push(serializeList(node, ''));
    } else if ((node.tagName === 'P' && !node.firstChild && !node.attributes.length)) {
      continue;   // <p></p> остаётся только от вычищенного (<base>, <math>…): очистка с первого раза даёт окончательный результат
    } else {
      parts.push(node.outerHTML);
    }
  }
  return parts.join('\n');
}

function serializeList(list, indent) {
  const tag = list.tagName.toLowerCase();
  const dirOf = (el) => (/^(?:auto|rtl|ltr)$/.test(el.getAttribute('dir') || '') ? ` dir="${el.getAttribute('dir')}"` : '');   // направление письма (29.11)
  const cls = (list.className ? ` class="${list.className}"` : '') + (list.id ? ` id="${list.id}"` : '') + dirOf(list);
  const items = [];
  for (const li of list.children) {
    const liCls = (li.className ? ` class="${li.className}"` : '') + dirOf(li);
    let inline = '';
    const nested = [];
    for (const c of li.childNodes) {
      if (c.nodeType === 1 && (c.tagName === 'UL' || c.tagName === 'OL')) nested.push(c);
      else inline += c.nodeType === 1 ? c.outerHTML : escapeText(c.data);
    }
    if (nested.length) {
      items.push(`${indent}  <li${liCls}>${inline}\n${nested.map((n) => serializeList(n, indent + '    ')).join('\n')}\n${indent}  </li>`);
    } else {
      items.push(`${indent}  <li${liCls}>${inline}</li>`);
    }
  }
  const start = tag === 'ol' && list.hasAttribute('start') ? ` start="${list.start}"` : '';
  return `${indent}<${tag}${cls}${start}>\n${items.join('\n')}\n${indent}</${tag}>`;
}

function escapeText(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ /g, '&nbsp;');
}

// ---- resources/js/core/selection.js ----
// Работа с выделением: сохранение/восстановление позиции курсора через
// «смещение в символах» от начала редактора. Так курсор переживает любые
// перестройки DOM (смена типа блока, undo/redo, нормализация).

/** Текущий Range, если он внутри root. */
function getRange(root) {
  const sel = root.ownerDocument.getSelection();
  if (!sel || !sel.rangeCount) return null;
  const range = sel.getRangeAt(0);
  if (!root.contains(range.commonAncestorContainer)) return null;
  return range;
}

// Каждый блок верхнего уровня добавляет 1 «символ»-разделитель, иначе позиция
// в конце одного блока и в начале следующего совпадала бы.
// служебные элементы интерфейса в поле правки (панели медиа, data-tedui-m: «Скрыть» у содержания, поля карточек) — их нет
// в снимках истории, поэтому и в позиции курсора они не считаются: иначе после Ctrl+Z выделение съезжало на их длину (28.11)
const isUi = (node) => node.nodeType === 1 && (node.hasAttribute('data-tedui-media-panel') || node.hasAttribute('data-tedui-m'));

function walkOffset(root, container, offset) {
  let count = 0;
  let found = -1;
  const visit = (node, isBlockStart) => {
    if (found >= 0) return;
    if (isUi(node)) return;
    if (node === container && node.nodeType !== 3) {
      // смещение указывает на дочерний узел
      for (let i = 0; i < offset && i < node.childNodes.length; i++) count += textLen(node.childNodes[i], node === root);
      found = count;
      return;
    }
    if (node.nodeType === 3) {
      if (node === container) {
        found = count + offset;
        return;
      }
      count += node.data.length;
      return;
    }
    const isRoot = node === root;
    for (const child of node.childNodes) {
      visit(child, isRoot);
      if (found >= 0) return;
      if (isRoot) count += 1;
    }
  };
  visit(root, false);
  return found < 0 ? count : found;
}

function textLen(node, isTopLevel) {
  if (isUi(node)) return isTopLevel ? 1 : 0;
  let len = node.nodeType === 3 ? node.data.length : node.textContent.length;
  if (node.nodeType === 1) {   // панели медиа и служебные элементы (data-tedui-m) не считаются
    for (const ui of node.querySelectorAll('[data-tedui-media-panel], [data-tedui-m]')) {
      if (!ui.parentElement.closest('[data-tedui-media-panel], [data-tedui-m]') || !node.contains(ui.parentElement.closest('[data-tedui-media-panel], [data-tedui-m]'))) len -= ui.textContent.length;
    }
  }
  return len + (isTopLevel ? 1 : 0);
}

function saveSelection(root) {
  const range = getRange(root);
  if (!range) return null;
  return {
    start: walkOffset(root, range.startContainer, range.startOffset),
    end: walkOffset(root, range.endContainer, range.endOffset),
  };
}

function findPoint(root, target) {
  let count = 0;
  let lastText = null;
  for (let i = 0; i < root.childNodes.length; i++) {
    const block = root.childNodes[i];
    const len = textLen(block, false);
    if (target <= count + len) {
      const walker = root.ownerDocument.createTreeWalker(block, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (node.nodeType === 3) return NodeFilter.FILTER_ACCEPT;
          return isUi(node) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
        },
      });
      let local = target - count;
      let t;
      while ((t = walker.nextNode())) {
        lastText = t;
        if (local <= t.data.length) return { node: t, offset: local };
        local -= t.data.length;
      }
      // пустой блок: курсор в его начало
      return { node: block, offset: 0 };
    }
    count += len + 1;
  }
  if (lastText) return { node: lastText, offset: lastText.data.length };
  const last = root.lastChild;
  return last ? { node: last, offset: last.childNodes.length } : { node: root, offset: 0 };
}

function restoreSelection(root, saved) {
  if (!saved) return;
  const a = findPoint(root, saved.start);
  const b = saved.end === saved.start ? a : findPoint(root, saved.end);
  const range = root.ownerDocument.createRange();
  try {
    range.setStart(a.node, a.offset);
    range.setEnd(b.node, b.offset);
  } catch (e) {
    range.selectNodeContents(root);
    range.collapse(false);
  }
  const sel = root.ownerDocument.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

/** Блок верхнего уровня, в котором находится узел. */
function topBlockOf(root, node) {
  let n = node;
  while (n && n.parentNode !== root) {
    const parent = n.parentNode;
    if (!parent) return null;
    // тело контейнера (ответ аккордеона и т. п.) — свой «корень» блоков: блок — его прямой ребёнок
    if (parent.nodeType === 1 && parent.classList && parent.classList.contains('ted-ui-host') && root.contains(parent)) return n;
    n = parent;
  }
  return n && n.parentNode === root ? n : null;
}

/** Все блоки верхнего уровня, задетые выделением. */
function selectedBlocks(root) {
  const range = getRange(root);
  if (!range) return [];
  const first = topBlockOf(root, range.startContainer === root ? root.childNodes[range.startOffset] || root.lastChild : range.startContainer);
  const last = topBlockOf(root, range.endContainer === root ? root.childNodes[Math.max(0, range.endOffset - 1)] || root.lastChild : range.endContainer);
  if (!first) return [];
  const out = [];
  for (let n = first; n; n = n.nextSibling) {
    if (n.nodeType === 1) out.push(n);
    if (n === last) break;
  }
  return out;
}

/** Курсор в самом начале элемента? */
function isAtStart(el, range) {
  if (!range || !range.collapsed) return false;
  const r = el.ownerDocument.createRange();
  r.selectNodeContents(el);
  r.setEnd(range.startContainer, range.startOffset);
  return r.toString().length === 0;
}

/** Курсор в самом конце элемента? */
function isAtEnd(el, range) {
  if (!range || !range.collapsed) return false;
  const r = el.ownerDocument.createRange();
  r.selectNodeContents(el);
  r.setStart(range.endContainer, range.endOffset);
  return r.toString().length === 0;
}

function placeCaret(el, atEnd = false) {
  const range = el.ownerDocument.createRange();
  range.selectNodeContents(el);
  range.collapse(!atEnd);
  const sel = el.ownerDocument.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

// ---- resources/js/core/clipboard.js ----
// Копирование в буфер обмена (1.0.4). Без https (и не на localhost) браузер не даёт Clipboard API — копируем запасным
// способом сразу, пока идёт нажатие (после await браузер его уже не разрешает). На https — Clipboard API, при отказе — запасной.
// Тот же порядок — у кнопки «Копировать код» на сайте (blocks/pre/pre.site.js).

/** Запасной способ: скрытое поле + execCommand('copy'); фокус возвращается туда, где был. */
function legacyCopy(text) {
  const active = document.activeElement;
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.appendChild(field);
  field.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  field.remove();
  if (active && active.focus) active.focus({ preventScroll: true });
  return ok;
}

/** Скопировать текст; Promise<boolean> — получилось ли. */
function copyText(text) {
  const api = window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText;
  if (!api) return Promise.resolve(legacyCopy(text));
  return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text));
}

// ---- resources/js/core/fullscreen.js ----
// Во весь экран (настройка fullscreen): редактор — в полноэкранный режим браузера. Если браузер не умеет (iPhone), не разрешил
// или молчит (встроенные браузеры программ), редактор занимает всю вкладку: верхний слой страницы (Popover API) — transform
// и overflow окна админки на него не действуют (заказчик 25.12).

const TAB = 'is-fulltab';
const WAIT = 1500;   // сколько ждём ответа браузера
let silent = false;   // браузер уже промолчал (встроенный в программу): дальше — сразу на всю вкладку

const real = () => document.fullscreenElement || document.webkitFullscreenElement || null;
const canReal = (ui) => !!((document.fullscreenEnabled || document.webkitFullscreenEnabled) && (ui.requestFullscreen || ui.webkitRequestFullscreen));
const canTab = (ui) => typeof ui.showPopover === 'function';

/** Развёрнутый редактор (во весь экран или на всю вкладку), в котором лежит узел, или null. */
function expandedBox(node) {
  const full = real();
  if (full && full.contains(node)) return full;
  return (node && node.closest && node.closest(`.ted-ui.${TAB}`)) || null;
}

const expandSupported = (ui) => canReal(ui) || canTab(ui);

function openTab(ui) {
  if (!canTab(ui) || !ui.isConnected || expandedBox(ui)) return false;
  ui.setAttribute('popover', 'manual');
  ui.classList.add(TAB);
  ui.showPopover();
  return true;
}

function closeTab(ui) {
  if (!ui.classList.contains(TAB)) return false;
  ui.classList.remove(TAB);
  if (ui.isConnected && ui.matches(':popover-open')) ui.hidePopover();
  ui.removeAttribute('popover');   // с атрибутом закрытый popover скрыт (display: none)
  return true;
}

/** Развернуть и свернуть редактор; onChange — после каждой смены. */
class Expander {
  constructor(ui, onChange) {
    this.ui = ui;
    this.timer = 0;
    // об одной и той же смене сообщают и событие, и ответ браузера: второй раз молчим (иначе закрывалось открытое меню)
    let was = false;
    this.onChange = () => { if (this.on !== was) { was = this.on; onChange(); } };
    this.onReal = () => {
      if (real() === ui) { clearTimeout(this.timer); closeTab(ui); }
      this.onChange();
    };
    document.addEventListener('fullscreenchange', this.onReal);
    document.addEventListener('webkitfullscreenchange', this.onReal);
  }

  get on() { return expandedBox(this.ui) === this.ui; }

  /** На всю вкладку (не полный экран): Esc браузер сам не обработает. */
  get tab() { return this.ui.classList.contains(TAB); }

  open() {
    if (this.on) return;
    clearTimeout(this.timer);
    if (!canReal(this.ui) || silent) { this.openTab(); return; }
    this.request(true);
  }

  openTab() {
    clearTimeout(this.timer);
    if (openTab(this.ui)) this.onChange();
  }

  /**
   * Просим полный экран. Медленный браузер отвечает, когда редактор уже на всю вкладку, и отказывает именно из-за этого
   * (popover нельзя развернуть) — тогда вкладку сворачиваем и просим ещё раз (Team, 26.12: в iframe редактор занимал
   * только iframe).
   */
  request(again) {
    let late = false;
    this.timer = setTimeout(() => { late = true; silent = true; this.openTab(); }, WAIT);
    const go = this.ui.requestFullscreen || this.ui.webkitRequestFullscreen;
    const p = go.call(this.ui, { navigationUI: 'hide' });
    if (!p || !p.then) return;
    p.then(() => { silent = false; this.onReal(); }, () => {
      if (!late) { this.openTab(); return; }
      silent = false;
      if (!again || !this.tab) return;   // автор уже свернул редактор
      closeTab(this.ui);
      this.request(false);
    });
  }

  /** Свернуть. Возвращает Promise: полноэкранный режим браузер закрывает не сразу. */
  close() {
    clearTimeout(this.timer);
    if (closeTab(this.ui)) this.onChange();
    if (real() !== this.ui) return Promise.resolve();
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    return Promise.resolve(exit.call(document)).catch(() => {});
  }

  destroy() {
    document.removeEventListener('fullscreenchange', this.onReal);
    document.removeEventListener('webkitfullscreenchange', this.onReal);
    this.onChange = () => {};
    this.close();
  }
}

// ---- resources/js/core/history.js ----
// Своя история изменений (Ctrl+Z / Ctrl+Y).
// Браузерный undo ломается, как только DOM меняется скриптом, поэтому
// храним снимки содержимого вместе с позицией курсора.
// Набор текста группируется: снимок делается после паузы.


const UI_ATTRS = / data-tedui-[a-z-]+="[^"]*"/g;

class History {
  constructor(root, { limit = 300, delay = 500, onRestore = null } = {}) {
    this.root = root;
    this.limit = limit;
    this.delay = delay;
    this.onRestore = onRestore;
    this.stack = [];
    this.index = -1;
    this.timer = null;
  }

  snapshot() {
    // обёртки правки (медиа) — без их панелей; служебные поля блоков (data-tedui-m: адрес, подпись) — тоже: их собирает интерфейс
    // заново, а восстановленные из снимка остались бы без обработчиков и лишний раз отличали бы снимки (22.11)
    // копия — в отдельном пустом документе, а не в странице: картинки копии не грузятся и не попадают в загрузки (30.11)
    let root = this.root;
    if (root.querySelector(wrapSelector() + ', [data-tedui-m]')) {
      if (!this.doc) this.doc = root.ownerDocument.implementation.createHTMLDocument('');
      root = this.doc.importNode(root, true);
    }
    if (root !== this.root) root.querySelectorAll('[data-tedui-media-panel], [data-tedui-m]').forEach(node => node.remove());
    return {
      html: root.innerHTML.replace(UI_ATTRS, ''),
      sel: saveSelection(this.root),
    };
  }

  reset() {
    clearTimeout(this.timer);
    this.stack = [this.snapshot()];
    this.index = 0;
  }

  /** Зафиксировать текущее состояние (если оно изменилось). */
  commit() {
    clearTimeout(this.timer);
    this.timer = null;
    const snap = this.snapshot();
    const cur = this.stack[this.index];
    if (cur && cur.html === snap.html) {
      cur.sel = snap.sel || cur.sel;
      return false;
    }
    this.stack.splice(this.index + 1);
    this.stack.push(snap);
    if (this.stack.length > this.limit) this.stack.shift();
    this.index = this.stack.length - 1;
    return true;
  }

  /** Отложенный снимок — для набора текста. */
  schedule() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.commit(), this.delay);
  }

  canUndo() {
    return this.index > 0 || this.timer !== null;
  }

  canRedo() {
    return this.index < this.stack.length - 1;
  }

  undo() {
    this.commit();
    if (this.index <= 0) return false;
    this.index -= 1;
    this.apply(this.stack[this.index]);
    return true;
  }

  redo() {
    if (this.timer) this.commit();
    if (this.index >= this.stack.length - 1) return false;
    this.index += 1;
    this.apply(this.stack[this.index]);
    return true;
  }

  /**
   * Снимок → документ. Меняются только блоки между общим началом и общим концом (29.11): раньше заменялось всё
   * содержимое, и браузер заново считал стили всех блоков — отмена на статье из 1000 блоков шла ~300 мс; заодно не
   * перезагружаются картинки и не теряются обёртки медиа у блоков, которых отмена не касается.
   */
  apply(snap) {
    const tpl = document.createElement('template');
    tpl.innerHTML = snap.html;
    const next = Array.from(tpl.content.childNodes);
    const cur = Array.from(this.root.childNodes);
    const same = (a, b) => a.nodeType === b.nodeType && (a.nodeType === 1 ? this.cleanHtml(a) === b.outerHTML : a.nodeValue === b.nodeValue);
    let head = 0;
    while (head < cur.length && head < next.length && same(cur[head], next[head])) head += 1;
    let tail = 0;
    while (tail < cur.length - head && tail < next.length - head && same(cur[cur.length - 1 - tail], next[next.length - 1 - tail])) tail += 1;
    const anchor = cur[cur.length - tail] || null;
    for (const node of cur.slice(head, cur.length - tail)) node.remove();
    for (const node of next.slice(head, next.length - tail)) this.root.insertBefore(node, anchor);
    restoreSelection(this.root, snap.sel);
    if (this.onRestore) this.onRestore();
  }

  /** HTML блока верхнего уровня так, как его записывает snapshot(): без панелей медиа, служебных полей и атрибутов. */
  cleanHtml(el) {
    let node = el;
    if (el.querySelector('[data-tedui-media-panel], [data-tedui-m]') || el.matches(wrapSelector())) {
      node = el.cloneNode(true);
      node.querySelectorAll('[data-tedui-media-panel], [data-tedui-m]').forEach((n) => n.remove());
    }
    return node.outerHTML.replace(UI_ATTRS, '');
  }
}

// ---- resources/js/core/upload.js ----
function createUpload(endpoint, { headers = {} } = {}) {
  // maxSide — картинку уменьшить до этой стороны (товар: размер карточки с запасом для ретины, 22.11); сервер ограничивает 160…2560
  const upload = (file, { kind, pagePath, signal, onProgress, maxSide } = {}) => new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const abortError = () => new DOMException('Загрузка отменена', 'AbortError');
    if (signal?.aborted) { reject(abortError()); return; }

    request.open('POST', endpoint);
    request.responseType = 'json';
    for (const [name, value] of Object.entries(headers)) request.setRequestHeader(name, value);
    request.upload.addEventListener('progress', (event) => {
      if (onProgress) onProgress(event.lengthComputable ? event.loaded / event.total : null);
    });
    request.addEventListener('load', () => {
      const response = request.response;
      if (request.status >= 200 && request.status < 300 && response?.url) resolve(response);
      else {
        const err = new Error(response?.error || 'Не удалось загрузить файл');
        err.status = request.status;   // 4xx (формат, размер) — повтор того же файла не поможет (проверка 22.11)
        reject(err);
      }
    });
    request.addEventListener('error', () => reject(new Error('Не удалось загрузить файл')));
    request.addEventListener('abort', () => reject(abortError()));
    const abort = () => request.abort();
    request.addEventListener('loadend', () => signal?.removeEventListener('abort', abort));
    signal?.addEventListener('abort', abort, { once: true });

    const body = new FormData();
    body.append('file', file);
    body.append('kind', kind || 'file');
    if (pagePath) body.append('pagePath', pagePath);
    if (maxSide) body.append('maxSide', String(Math.round(maxSide)));
    try { request.send(body); }
    catch (error) {
      signal?.removeEventListener('abort', abort);
      reject(error);
    }
  });
  // Удаление файлов с сервера после сохранения документа (тот же маршрут, action=delete)
  upload.remove = (urls, { pagePath } = {}) => {
    const body = new FormData();
    body.append('action', 'delete');
    body.append('urls', JSON.stringify(urls));
    if (pagePath) body.append('pagePath', pagePath);
    return fetch(endpoint, { method: 'POST', headers, body }).then((response) => {
      if (!response.ok) throw new Error('Не удалось удалить файлы');
      return response.json();
    });
  };
  // Картинка по ссылке: сервер скачивает и сжимает её сам (тот же маршрут, action=fetch) — чужой адрес в статье не остаётся
  upload.fromUrl = (url, { pagePath, signal } = {}) => {
    const body = new FormData();
    body.append('action', 'fetch');
    body.append('url', url);
    body.append('kind', 'image');
    if (pagePath) body.append('pagePath', pagePath);
    return fetch(endpoint, { method: 'POST', headers, body, signal }).then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.url) throw new Error(data?.error || 'Не удалось загрузить картинку');
      return data;
    });
  };
  return upload;
}

/** Первый кадр видеофайла как WebP-постер (null, если браузер не умеет этот формат). */
function videoPoster(file, maxWidth = 1280) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    const done = (blob) => { URL.revokeObjectURL(url); video.removeAttribute('src'); video.load(); resolve(blob); };
    const timer = setTimeout(() => done(null), 8000);
    video.muted = true; video.preload = 'auto'; video.playsInline = true;
    video.addEventListener('error', () => { clearTimeout(timer); done(null); }, { once: true });
    video.addEventListener('loadeddata', () => { video.currentTime = Math.min(0.1, (video.duration || 1) / 2); }, { once: true });
    video.addEventListener('seeked', () => {
      clearTimeout(timer);
      const scale = Math.min(1, maxWidth / (video.videoWidth || maxWidth));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(video.videoWidth * scale)); canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
      try { canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height); canvas.toBlob((blob) => done(blob), 'image/webp', 0.82); }
      catch { done(null); }
    }, { once: true });
    video.src = url;
  });
}

function mediaPagePath(editor) {
  const { mediaPageUrl, pageUrl } = editor.options;
  if (mediaPageUrl) return new URL(mediaPageUrl, location.href).pathname;
  const value = typeof pageUrl === 'string' ? pageUrl : null;
  return new URL(value || location.href, location.href).pathname;
}

const MEDIA_ACCEPT = {
  image: 'image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif',
  video: 'video/*,.mp4,.webm,.mov,.avi,.mkv,.m4v,.wmv,.flv,.mpg,.mpeg,.3gp',
  audio: 'audio/mpeg,audio/wav,.mp3,.wav',
  file: '.pdf,.docx,.xlsx,.zip',
};

/** Расширения, которые принимает блок (выбор из библиотеки CMS): файл другого вида не вставляется. «Файл» — любой документ. */
const MEDIA_EXT = {
  image: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
  video: ['mp4', 'webm', 'mov', 'avi', 'mkv', 'm4v', 'wmv', 'flv', 'mpg', 'mpeg', '3gp'],
  audio: ['mp3', 'wav'],
  file: null,
};
const MEDIA_WRONG = { image: 'не изображение', video: 'не видео', audio: 'не аудио', file: 'не подходит' };
const extOf = (url) => (String(url).split(/[?#]/)[0].match(/\.([a-z0-9]+)$/i) || [])[1]?.toLowerCase() || '';

/**
 * Прямая загрузка и библиотека CMS вместе: загрузка настроена (upload) и передан pickFile — в зоне загрузки
 * есть ссылка «Из библиотеки» (Uploader/drop, library=true; заказчик 23.11).
 */
function canPickLibrary(editor) {
  const { mediaSource, pickFile, upload } = editor.options;
  return mediaSource === 'direct' && typeof upload === 'function' && typeof pickFile === 'function';
}

/**
 * Returns selected File objects in direct mode or asset descriptors in manager mode.
 * source: 'manager' — выбор из библиотеки и при прямой загрузке (ссылка «Из библиотеки» в зоне).
 */
async function chooseMedia(editor, kind, { multiple = false, source = null } = {}) {
  if (!Object.hasOwn(MEDIA_ACCEPT, kind)) throw new TypeError('Неизвестный тип медиа');
  const { mediaSource, pickFile, upload } = editor.options;
  if ((source || mediaSource) === 'manager') {
    if (typeof pickFile !== 'function') throw new Error('Файловый менеджер не настроен');
    // окна редактора закрываем: окно менеджера — поверх всего (22.11)
    editor.popover?.close();
    editor.subPopover?.close();
    // из развёрнутого редактора окна менеджера не видно (оно вне редактора) — сначала сворачиваем
    if (editor.toolbar?.expander?.on) await editor.toolbar.expander.close();
    // каждый вызов — свой номер: окно, закрытое без выбора, может так и не ответить; его поздний ответ не применяется
    const token = (editor.pickToken = (editor.pickToken || 0) + 1);
    const extensions = MEDIA_EXT[kind] || null;
    const selected = await pickFile({ kind, multiple, accept: MEDIA_ACCEPT[kind], extensions, pagePath: mediaPagePath(editor), editor });
    if (token !== editor.pickToken) return { source: 'manager', assets: [] };
    const all = [].concat(selected || []).filter(Boolean);
    // фильтр по виду: менеджер может отдать pdf в «Изображение» — такой файл пропускаем с сообщением
    const fits = (a) => !extensions || extensions.includes(extOf(a.url || a.name || ''));
    const assets = all.filter(fits);
    const wrong = all.filter((a) => !fits(a));
    if (wrong.length) editor.toast(tf('{names} — {what}, пропущено', { names: wrong.map((a) => decodeURIComponent((a.name || a.url || '').split('/').pop())).join(', '), what: t(MEDIA_WRONG[kind]) }), { status: 'error' });
    return { source: 'manager', assets: multiple ? assets : assets.slice(0, 1) };
  }
  if (typeof upload !== 'function') throw new Error('Прямая загрузка не настроена');
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = MEDIA_ACCEPT[kind];
  input.multiple = multiple;
  const assets = await new Promise((resolve) => {
    input.addEventListener('change', () => resolve([...input.files]), { once: true });
    input.addEventListener('cancel', () => resolve([]), { once: true });
    input.click();
  });
  return { source: 'direct', assets };
}

/** Карточка ссылки для блока «Встраивание»: страницу читает сервер CMS (src/OpenGraph.php), ответ — { url, title, text, image, site }. */
function createOpenGraph(endpoint, { headers = {} } = {}) {
  return async (url) => {
    const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify({ url }) });
    let data = null;
    try { data = await response.json(); } catch (e) { data = null; }
    if (!response.ok || !data || data.error) throw new Error((data && data.error) || 'Не удалось получить карточку');
    return data;
  };
}

// ---- resources/js/core/presets.js ----
// Наборы (пресеты). Набор = какие блоки доступны + как открывается редактор.
//
//   blocks — 'all' или список видов блоков ('p', 'h2', 'ul', 'image'…); абзац разрешён всегда;
//   mode   — 'edit' (сразу правка), 'view' (просмотр, «Редактировать» включает правку на той же странице),
//            'readonly' (только просмотр, правки нет).
//
// Набор поля задаёт СЕРВЕР CMS: Config::getClientJson($preset, $canEdit) → Ted.init({ server }). Он же очищает
// сохранённый HTML по набору (src/Presets.php) — браузеру в этом не доверяем. Опция preset в браузере — для страниц без PHP.
// Свои наборы: ted.config.php → 'presets' (сервер передаёт их в браузер сам) или Ted.definePreset(name, { blocks, mode }).

/* presets:begin — тот же список в src/Presets.php (Presets::BASE), тест tests/php/test-presets.php сравнивает */
const PRESETS = {
  "full": { "blocks": "all", "mode": "edit" },
  "mini": { "blocks": ["p", "h2", "h3", "h4", "ul", "ol", "blockquote", "image"], "mode": "edit" },
  "text": { "blocks": ["p", "ul", "ol"], "mode": "edit" },
  "readonly": { "blocks": "all", "mode": "readonly" },
  "docs": { "blocks": "all", "mode": "view" }
};
/* presets:end */

/* types:begin — виды блоков для наборов; тот же список в src/Presets.php (Presets::TYPES) */
const PRESET_TYPES = [];
/* types:end */
// Список пуст: все виды — из реестра блоков (blocks/<тип>/block.json), этап 5.
// Блоки из реестра (этап 5, blocks/<тип>/block.json) добавляются к списку сами: presetTypes(), presetAlias().

/** Другие имена видов (как в опции blocks): quote → blockquote, code → pre, separator → hr, bg / color → background. */
const PRESET_ALIASES = {};

/** Все виды блоков наборов: ядро + реестр. */
function presetTypes() { return [...PRESET_TYPES, ...registeredBlocks().map((d) => d.type)]; }

/** Вид по другому имени: quote → blockquote, separator → hr (block.json → aliases). */
function presetAlias(t) {
  if (PRESET_ALIASES[t]) return PRESET_ALIASES[t];
  const d = blockDef(t);
  return d ? d.type : t;
}
const MODES = ['edit', 'view', 'readonly'];
const NAME = /^[a-z][a-z0-9_-]{0,31}$/;

/** Свои наборы, заданные в браузере (Ted.definePreset). */
const defined = {};

/**
 * Проверить описание набора; вернуть { blocks: 'all' | [виды], mode }. Ошибка — исключение с понятным текстом
 * (те же правила, что у ted.config.php → presets).
 */
function checkPreset(name, def) {
  if (typeof name !== 'string' || !NAME.test(name)) throw new Error(`Набор «${name}»: имя — латиница, цифры, «-» и «_», начинается с буквы`);
  if (!def || typeof def !== 'object' || Array.isArray(def)) throw new Error(`Набор «${name}»: нужно описание { blocks, mode }`);
  const extra = Object.keys(def).filter((k) => k !== 'blocks' && k !== 'mode');
  if (extra.length) throw new Error(`Набор «${name}»: неизвестный ключ «${extra[0]}». Допустимы: blocks, mode`);
  const mode = def.mode === undefined ? 'edit' : def.mode;
  if (!MODES.includes(mode)) throw new Error(`Набор «${name}»: mode — ${MODES.join(', ')}`);
  let blocks = def.blocks === undefined ? 'all' : def.blocks;
  if (blocks !== 'all') {
    if (!Array.isArray(blocks) || !blocks.length) throw new Error(`Набор «${name}»: blocks — 'all' или список видов блоков`);
    const out = [];
    for (const t of blocks) {
      const type = typeof t === 'string' ? presetAlias(t) : t;
      if (!presetTypes().includes(type)) throw new Error(`Набор «${name}»: неизвестный блок «${t}». Допустимы: ${presetTypes().join(', ')}`);
      if (!out.includes(type)) out.push(type);
    }
    blocks = out;
  }
  return { blocks, mode };
}

/** Ted.definePreset(name, { blocks, mode }): свой набор в браузере. Базовые наборы не переопределяются. */
function definePreset(name, def) {
  if (Object.prototype.hasOwnProperty.call(PRESETS, name)) throw new Error(`Набор «${name}» — базовый, его нельзя переопределить; дайте своему набору другое имя`);
  defined[name] = checkPreset(name, def);
  return defined[name];
}

/** Описание набора по имени: базовые → с сервера (ted.config.php) → заданные в браузере. Нет такого — null. */
function presetOf(name, serverPresets = null) {
  if (typeof name !== 'string') return null;
  if (Object.prototype.hasOwnProperty.call(PRESETS, name)) return PRESETS[name];
  if (serverPresets && Object.prototype.hasOwnProperty.call(serverPresets, name)) return serverPresets[name];
  if (Object.prototype.hasOwnProperty.call(defined, name)) return defined[name];
  return null;
}

/** Имена всех известных наборов. */
function presetNames(serverPresets = null) {
  return [...new Set([...Object.keys(PRESETS), ...Object.keys(serverPresets || {}), ...Object.keys(defined)])];
}

// ---- resources/js/core/server.js ----
// Настройки с сервера: то, что браузеру нужно знать из ted.config.php.
// CMS передаёт их в Ted.init({ server: <?= Config::load()->getClientJson() ?> }). Пути на диске, ffmpeg и ключи сюда не попадают.
//   filesUrl    — адрес папки файлов ('/uf' или 'https://cdn…/uf'): по нему редактор узнаёт свои файлы (удаление после сохранения)
//   limits      — наибольший размер файла по видам, байт: слишком большой файл не отправляется на сервер
//   opengraph   — false: карточки по ссылке выключены на сервере (опция opengraph не используется)
//   iframeHosts — сайты для блока «iFrame»: null — любой https, список — только эти (сервер проверяет то же самое)
//   preset      — набор поля ('full', 'mini', 'text', 'readonly', 'docs' или свой): его задаёт сервер по настройке поля (этап 2)
//   presets     — свои наборы из ted.config.php → presets: { имя: { blocks, mode } }
//   canEdit     — false: у пользователя нет права правки — только просмотр, кнопки «Редактировать» нет


const KINDS = ['image', 'video', 'audio', 'file'];
const HOST = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

/** Проверенные настройки сервера; неверное значение заменяется значением по умолчанию (как до этапа 1). */
function serverOptions(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const url = typeof s.filesUrl === 'string' ? s.filesUrl.trim().replace(/\/+$/, '') : '';
  const filesUrl = /^(?:\/(?!\/)[^\s?#]*|https?:\/\/[^\s/?#@]+(?:\/[^\s?#]*)?)$/i.test(url) ? url : '/uf';
  const limits = {};
  for (const kind of KINDS) {
    const n = s.limits && Number(s.limits[kind]);
    if (Number.isFinite(n) && n > 0) limits[kind] = n;
  }
  const hosts = Array.isArray(s.iframeHosts)
    ? [...new Set(s.iframeHosts.filter((x) => typeof x === 'string' && HOST.test(x)).map((x) => x.toLowerCase()))]
    : null;
  // этап 2: набор поля, свои наборы из ted.config.php и право на правку — тоже решает сервер
  const presets = {};
  if (s.presets && typeof s.presets === 'object' && !Array.isArray(s.presets)) {
    for (const [name, def] of Object.entries(s.presets)) {
      if (Object.prototype.hasOwnProperty.call(PRESETS, name)) continue;   // базовые наборы не переопределяются
      try { presets[name] = checkPreset(name, def); } catch (e) { /* неверное описание пропускаем: сервер его не пропустил бы */ }
    }
  }
  const preset = typeof s.preset === 'string' && presetOf(s.preset, presets) ? s.preset : null;
  return { filesUrl, limits, opengraph: s.opengraph !== false, iframeHosts: hosts, preset, presets, canEdit: s.canEdit !== false };
}

/** Размер для сообщения: «5 МБ», «2,5 МБ». */
function formatLimit(bytes) {
  const mb = bytes / 1048576;
  return `${num(Math.round(mb * 10) / 10)} ${t('МБ')}`;
}

// ---- resources/js/core/containers.js ----
// Блоки-контейнеры этапа 6: внутри — обычные блоки (абзацы, списки, медиа, таблица …), кроме цветного фона и других контейнеров.
// В редакторе тело контейнера — «хост» блоков (.ted-ui-host): определение текущего блока, «/», медиа и Enter работают в нём,
// как в корне. На сайте — своя разметка без скриптов (аккордеон — <details>/<summary> с разметкой FAQ schema.org).

const HOST_CLASS = 'ted-ui-host';
/** CSS-селектор контейнеров: блоки реестра с block.json → container (аккордеон, вкладки, колонки). */
const containerSel = () => registeredBlocks().filter((d) => d.container && d.selector).map((d) => d.selector).join(', ') || ':not(*)';

/** Элемент — тело контейнера, где лежат блоки. */
const isHost = (el) => !!(el && el.nodeType === 1 && el.classList.contains(HOST_CLASS));

/** Родитель блоков: корень редактора или тело контейнера внутри него. */
const isBlockParent = (el, root) => el === root || (isHost(el) && root.contains(el));

/** Блок верхнего уровня (прямой ребёнок корня), внутри которого лежит узел. */
function rootBlockOf(root, node) {
  let n = node;
  while (n && n.parentNode !== root) { n = n.parentNode; if (!n) return null; }
  return n && n.parentNode === root ? n : null;
}

const isContainer = (el) => !!(el && el.nodeType === 1 && el.matches(containerSel()));

/** Внутри тела контейнера нет цветного фона и других контейнеров (вложенные раскрываются в текст). */
function stripInHost(frag, doc) {
  for (const el of [...frag.querySelectorAll('[class*="ted-bg-"]')]) {
    for (const c of [...el.classList]) if (c.startsWith('ted-bg-')) el.classList.remove(c);
    if (!el.className) el.removeAttribute('class');
  }
  // блок, который в теле контейнера не живёт, раскрывается в текст сам (blocks/<тип>/<тип>.js → unnest: вкладки, аккордеон, колонки)
  for (const d of registeredBlocks()) {
    if (!d.unnest || !d.selector) continue;
    for (const inner of [...frag.querySelectorAll(d.selector)]) inner.replaceWith(d.unnest(inner, doc));
  }
}

// ---- blocks/table/formula.js ----
// Формулы в таблице (этап 6.1б): свой разборщик без eval.
// Ссылки A1 … J100 (столбцы A–J, строки с 1 — первая строка таблицы, включая шапку), диапазоны B2:B5, закреплённые $A$1.
// Арифметика + − * /, скобки, унарный минус, проценты (20%). Функции: SUM, AVERAGE, MIN, MAX, COUNT, ROUND
// и русские СУММ, СРЗНАЧ, МИН, МАКС, СЧЁТ, ОКРУГЛ. Разделитель аргументов — «;» (запятая — десятичная).
// Ошибки: #ДЕЛ/0!, #ССЫЛКА!, #ЦИКЛ!, #ОШИБКА!. Числа — по-русски (1 234,5), единицы ₽ и %.

const FORMULA_ERRORS = ['#ДЕЛ/0!', '#ССЫЛКА!', '#ЦИКЛ!', '#ОШИБКА!'];
const ERR = { div: '#ДЕЛ/0!', ref: '#ССЫЛКА!', cycle: '#ЦИКЛ!', bad: '#ОШИБКА!' };

/** Функции для списка под ячейкой: русское имя (оно вставляется), английское, подсказка. */
const FORMULA_FUNCS = [
  { name: 'СУММ', en: 'SUM', hint: 'Сумма' },
  { name: 'СРЗНАЧ', en: 'AVERAGE', hint: 'Среднее' },
  { name: 'МИН', en: 'MIN', hint: 'Наименьшее' },
  { name: 'МАКС', en: 'MAX', hint: 'Наибольшее' },
  { name: 'СЧЁТ', en: 'COUNT', hint: 'Количество чисел' },
  { name: 'ОКРУГЛ', en: 'ROUND', hint: 'Округление' },
];
const FN = {};
for (const f of FORMULA_FUNCS) { FN[f.name] = f.en; FN[f.en] = f.en; }
FN['СЧЕТ'] = 'COUNT';

const MAX_COL = 10;
const MAX_ROW = 100;
const colName = (c) => String.fromCharCode(65 + c);
const refName = (c, r, ac = false, ar = false) => `${ac ? '$' : ''}${colName(c)}${ar ? '$' : ''}${r + 1}`;

// ---------- лексер ----------

const LETTER = /[A-Za-zА-Яа-яЁё_]/;

function formulaTokens(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { i += 1; continue; }
    // ссылка: $?БУКВА$?ЦИФРЫ, за ней не буква, не цифра и не «(»
    const ref = /^(\$?)([A-Za-z])(\$?)(\d{1,3})(?![\dA-Za-zА-Яа-яЁё_(])/.exec(src.slice(i));
    if (ref && !(i > 0 && LETTER.test(src[i - 1]))) {
      out.push({ t: 'ref', c: ref[2].toUpperCase().charCodeAt(0) - 65, r: Number(ref[4]) - 1, ac: !!ref[1], ar: !!ref[3], s: i, e: i + ref[0].length });
      i += ref[0].length;
      continue;
    }
    const num = /^\d+(?:[.,]\d+)?/.exec(src.slice(i));
    if (num) { out.push({ t: 'num', v: Number(num[0].replace(',', '.')) }); i += num[0].length; continue; }
    const word = /^[A-Za-zА-Яа-яЁё_]+/.exec(src.slice(i));
    if (word) { out.push({ t: 'name', v: word[0].toUpperCase() }); i += word[0].length; continue; }
    if ('+-*/()%:;,'.includes(ch)) { out.push({ t: ch }); i += 1; continue; }
    if (ch === '−' || ch === '–' || ch === '—') { out.push({ t: '-' }); i += 1; continue; }   // типограф мог заменить минус
    if (ch === '×') { out.push({ t: '*' }); i += 1; continue; }
    if (ch === '÷') { out.push({ t: '/' }); i += 1; continue; }
    if (ch === '#') {   // ссылка на удалённую ячейку после правки структуры
      const m = /^#[^\s+\-*/();,]+/.exec(src.slice(i));
      out.push({ t: 'err', v: ERR.ref });
      i += m ? m[0].length : 1;
      continue;
    }
    throw new Error('bad');
  }
  return out;
}

// ---------- разбор (рекурсивный спуск) ----------

/** Разобрать формулу «=…» в дерево. Ошибка синтаксиса — исключение. */
function parseFormula(text) {
  const src = String(text || '').replace(/^\s*=/, '');
  const toks = formulaTokens(src);
  let p = 0;
  const peek = () => toks[p];
  const take = (t) => { if (!toks[p] || toks[p].t !== t) throw new Error('bad'); return toks[p++]; };
  const expr = () => {
    let left = term();
    while (peek() && (peek().t === '+' || peek().t === '-')) { const op = toks[p++].t; left = { t: 'bin', op, l: left, r: term() }; }
    return left;
  };
  const term = () => {
    let left = unary();
    while (peek() && (peek().t === '*' || peek().t === '/')) { const op = toks[p++].t; left = { t: 'bin', op, l: left, r: unary() }; }
    return left;
  };
  const unary = () => {
    if (peek() && peek().t === '-') { p += 1; return { t: 'neg', x: unary() }; }
    if (peek() && peek().t === '+') { p += 1; return unary(); }
    let x = primary();
    while (peek() && peek().t === '%') { p += 1; x = { t: 'pct', x }; }
    return x;
  };
  const primary = () => {
    const tk = peek();
    if (!tk) throw new Error('bad');
    if (tk.t === 'num') { p += 1; return { t: 'num', v: tk.v }; }
    if (tk.t === 'err') { p += 1; return { t: 'err', v: tk.v }; }
    if (tk.t === 'ref') {
      p += 1;
      if (peek() && peek().t === ':') { p += 1; const b = take('ref'); return { t: 'range', a: tk, b }; }
      return { t: 'ref', ...tk };
    }
    if (tk.t === 'name') {
      p += 1;
      const fn = FN[tk.v];
      if (!fn) throw new Error('bad');
      take('(');
      const args = [];
      if (peek() && peek().t !== ')') {
        args.push(expr());
        while (peek() && (peek().t === ';' || peek().t === ',')) { p += 1; args.push(expr()); }
      }
      take(')');
      return { t: 'fn', fn, args };
    }
    if (tk.t === '(') { p += 1; const x = expr(); take(')'); return x; }
    throw new Error('bad');
  };
  const tree = expr();
  if (p !== toks.length) throw new Error('bad');
  return tree;
}

// ---------- значения ячеек ----------

/** Текст ячейки → число с единицей ({ v, unit }), пусто ({ empty }) или текст ({ text }). «1 234,5 ₽», «15%», «−3». */
function parseCellValue(text) {
  const s = String(text || '').replace(/[   ​]/g, ' ').trim();
  if (!s) return { empty: true };
  if (FORMULA_ERRORS.includes(s)) return { err: s };
  const m = /^([-−–+]?)\s*(\d{1,3}(?:[ ]\d{3})+|\d+)(?:[.,](\d+))?\s*(₽|руб\.?|р\.|%)?$/i.exec(s);
  if (!m) return { text: s };
  let v = Number(`${m[2].replace(/ /g, '')}.${m[3] || '0'}`);
  if (m[1] && m[1] !== '+') v = -v;
  const u = m[4] ? (m[4] === '%' ? '%' : '₽') : '';
  if (u === '%') v /= 100;
  return { v, unit: u };
}

const nf = new Map();
function fmt(v, digits) {
  if (!nf.has(digits)) nf.set(digits, new Intl.NumberFormat('ru-RU', { maximumFractionDigits: digits, useGrouping: true }));
  return nf.get(digits).format(v).replace(/ /g, ' ');
}

/** Число → текст ячейки: по-русски, с ₽ или %. */
function formatValue(v, unit = '') {
  if (!Number.isFinite(v)) return ERR.bad;
  const clean = Math.abs(v) < 1e-12 ? 0 : Number(v.toPrecision(12));
  if (unit === '%') return `${fmt(clean * 100, 2)}%`;
  if (unit === '₽') return `${fmt(clean, 2)} ₽`;
  return fmt(clean, 10);
}

// ---------- вычисление ----------

class FErr extends Error { constructor(code) { super(code); this.code = code; } }

/**
 * Вычислить дерево. cell(r, c) → { v, unit } | { empty } | { text } | { err } — значение ячейки (формулы считает сама таблица).
 * Возвращает { v, unit } или { err }.
 */
function evaluate(tree, cell, size) {
  const inside = (r, c) => r >= 0 && c >= 0 && r < size.rows && c < size.cols;
  const at = (r, c) => {
    if (!inside(r, c)) throw new FErr(ERR.ref);
    const x = cell(r, c);
    if (x.err) throw new FErr(x.err);
    return x;
  };
  const scalar = (x) => {
    if (x.empty) return { v: 0, unit: '' };
    if (x.text !== undefined) throw new FErr(ERR.bad);
    return x;
  };
  const unitOf = (a, b, op) => {
    if (op === '+' || op === '-') return a.unit && b.unit && a.unit !== b.unit ? '' : (a.unit || b.unit);
    if (op === '*') { if (a.unit === '%') return b.unit === '%' ? '' : b.unit; if (b.unit === '%') return a.unit; return a.unit && b.unit ? '' : (a.unit || b.unit); }
    if (op === '/') { if (b.unit === '%') return a.unit; return a.unit && a.unit === b.unit ? '' : a.unit; }
    return '';
  };
  const values = (node) => {   // аргумент функции: диапазон или выражение → список чисел (пустые и текст в диапазоне пропускаются)
    if (node.t === 'range') {
      const r1 = Math.min(node.a.r, node.b.r); const r2 = Math.max(node.a.r, node.b.r);
      const c1 = Math.min(node.a.c, node.b.c); const c2 = Math.max(node.a.c, node.b.c);
      const out = [];
      for (let r = r1; r <= r2; r += 1) for (let c = c1; c <= c2; c += 1) { const x = at(r, c); if (x.v !== undefined) out.push(x); }
      return out;
    }
    if (node.t === 'ref') { const x = at(node.r, node.c); return x.v !== undefined ? [x] : []; }
    return [ev(node)];
  };
  const common = (list) => { const u = new Set(list.map((x) => x.unit).filter(Boolean)); return u.size === 1 ? [...u][0] : ''; };
  const ev = (n) => {
    switch (n.t) {
      case 'num': return { v: n.v, unit: '' };
      case 'err': throw new FErr(n.v);
      case 'ref': return scalar(at(n.r, n.c));
      case 'range': throw new FErr(ERR.bad);
      case 'neg': { const x = ev(n.x); return { v: -x.v, unit: x.unit }; }
      case 'pct': { const x = ev(n.x); return { v: x.v / 100, unit: '%' }; }
      case 'bin': {
        const a = ev(n.l); const b = ev(n.r);
        let v;
        if (n.op === '+') v = a.v + b.v;
        else if (n.op === '-') v = a.v - b.v;
        else if (n.op === '*') v = a.v * b.v;
        else { if (b.v === 0) throw new FErr(ERR.div); v = a.v / b.v; }
        return { v, unit: unitOf(a, b, n.op) };
      }
      case 'fn': {
        if (n.fn === 'ROUND') {
          if (!n.args.length || n.args.length > 2) throw new FErr(ERR.bad);
          const x = ev(n.args[0]);
          const d = n.args[1] ? Math.trunc(ev(n.args[1]).v) : 0;
          const k = 10 ** d;
          return { v: Math.round((x.v + Math.sign(x.v) * Number.EPSILON) * k) / k, unit: x.unit };
        }
        const list = n.args.flatMap(values);
        if (n.fn === 'COUNT') return { v: list.length, unit: '' };
        if (!n.args.length) throw new FErr(ERR.bad);
        const unit = common(list);
        if (n.fn === 'SUM') return { v: list.reduce((s, x) => s + x.v, 0), unit };
        if (!list.length) { if (n.fn === 'AVERAGE') throw new FErr(ERR.div); return { v: 0, unit }; }
        if (n.fn === 'AVERAGE') return { v: list.reduce((s, x) => s + x.v, 0) / list.length, unit };
        if (n.fn === 'MIN') return { v: Math.min(...list.map((x) => x.v)), unit };
        return { v: Math.max(...list.map((x) => x.v)), unit };
      }
      default: throw new FErr(ERR.bad);
    }
  };
  try {
    const x = ev(tree);
    if (!Number.isFinite(x.v)) return { err: ERR.bad };
    return x;
  } catch (e) {
    return { err: e instanceof FErr ? e.code : ERR.bad };
  }
}

/** Вычислить все формулы сетки. grid[r][c] = { formula?: '=…', text: '…' }. Возвращает Map 'r:c' → { v, unit } | { err }. */
function computeGrid(grid) {
  const rows = grid.length;
  const cols = rows ? Math.max(...grid.map((r) => r.length)) : 0;
  const memo = new Map();
  const busy = new Set();
  const trees = new Map();
  const value = (r, c) => {
    const key = `${r}:${c}`;
    const cellData = grid[r] && grid[r][c];
    if (!cellData) return { empty: true };
    if (!cellData.formula) return parseCellValue(cellData.text);
    if (memo.has(key)) return memo.get(key);
    if (busy.has(key)) return { err: ERR.cycle };
    busy.add(key);
    let res;
    try {
      if (!trees.has(key)) trees.set(key, parseFormula(cellData.formula));
      res = evaluate(trees.get(key), value, { rows, cols });
    } catch (e) {
      res = { err: ERR.bad };
    }
    busy.delete(key);
    // ячейка в цикле: ошибка цикла у всех, кто в нём
    memo.set(key, res);
    return res;
  };
  const out = new Map();
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < (grid[r] || []).length; c += 1) if (grid[r][c] && grid[r][c].formula) out.set(`${r}:${c}`, value(r, c));
  }
  return out;
}

/** Результат → текст ячейки. */
const resultText = (res) => (res.err ? res.err : formatValue(res.v, res.unit));

// ---------- правка ссылок ----------

/**
 * Переписать ссылки формулы. map({ c, r, ac, ar }) → { c, r } (новое место) или null (ячейка удалена → #ССЫЛКА!).
 * Остальной текст формулы не меняется.
 */
function rewriteRefs(formula, map) {
  const src = String(formula || '');
  const body = src.replace(/^\s*=/, '');
  const offset = src.length - body.length;
  let toks;
  try { toks = formulaTokens(body); } catch (e) { return src; }
  // роль ссылки: одиночная или начало / конец диапазона (при удалении строки диапазон сужается, а не ломается)
  toks.forEach((tk, i) => {
    if (tk.t !== 'ref') return;
    if (toks[i + 1] && toks[i + 1].t === ':' && toks[i + 2] && toks[i + 2].t === 'ref') { tk.role = 'start'; tk.pair = toks[i + 2]; toks[i + 2].role = 'end'; toks[i + 2].pair = tk; }
    else if (!tk.role) tk.role = 'single';
  });
  let out = src;
  for (const tk of toks.filter((x) => x.t === 'ref').reverse()) {
    const to = map(tk);
    const text = to ? refName(to.c, to.r, tk.ac, tk.ar) : ERR.ref;
    out = out.slice(0, offset + tk.s) + text + out.slice(offset + tk.e);
  }
  return out;
}

/** Сдвиг формулы при копировании протягиванием (как в Google Таблицах): $ не сдвигается; вышедшие за таблицу — #ССЫЛКА!. */
function shiftFormula(formula, dr, dc) {
  return rewriteRefs(formula, (tk) => {
    const r = tk.ar ? tk.r : tk.r + dr;
    const c = tk.ac ? tk.c : tk.c + dc;
    return r < 0 || c < 0 || r >= MAX_ROW || c >= MAX_COL ? null : { r, c };
  });
}

/** Ссылки формулы (для подсветки при правке): [{ r1, c1, r2, c2 }]. */
function formulaRanges(formula) {
  let toks;
  try { toks = formulaTokens(String(formula || '').replace(/^\s*=/, '')); } catch (e) { return []; }
  const out = [];
  for (let i = 0; i < toks.length; i += 1) {
    const a = toks[i];
    if (a.t !== 'ref') continue;
    if (toks[i + 1] && toks[i + 1].t === ':' && toks[i + 2] && toks[i + 2].t === 'ref') {
      const b = toks[i + 2];
      out.push({ r1: Math.min(a.r, b.r), c1: Math.min(a.c, b.c), r2: Math.max(a.r, b.r), c2: Math.max(a.c, b.c) });
      i += 2;
    } else out.push({ r1: a.r, c1: a.c, r2: a.r, c2: a.c });
  }
  return out;
}

/** Можно ли сохранить формулу (для очистки HTML): начинается с «=», только допустимые знаки, до 500 знаков. */
function formulaAllowed(text) {
  return typeof text === 'string' && text.length <= 500 && /^=[0-9A-Za-zА-Яа-яЁё$:;,.+\-−–—*/×÷()%#!\s]*$/.test(text);
}

/**
 * Ссылки формул таблицы после правки структуры. axis — 'row' или 'col'; kind — 'move' (from, to), 'insert' (at), 'remove' (at).
 * Ссылка на удалённую ячейку — #ССЫЛКА!; диапазон, задевший удалённую строку, сужается.
 */
function structureMap(kind, a, b) {
  if (kind === 'move') return (i) => (i === a ? b : a < b && i > a && i <= b ? i - 1 : b < a && i >= b && i < a ? i + 1 : i);
  if (kind === 'insert') return (i) => (i >= a ? i + 1 : i);
  return (i, tk) => {
    if (i < a) return i;
    if (i > a) return i - 1;
    if (tk.role === 'start' && tk.pair && (tk.pair.ar ? tk.pair.r : tk.pair.r) !== undefined) {
      const other = tk.pair;
      const otherIdx = tk.axis === 'row' ? other.r : other.c;
      return otherIdx > a ? a : null;
    }
    if (tk.role === 'end' && tk.pair) {
      const otherIdx = tk.axis === 'row' ? tk.pair.r : tk.pair.c;
      return otherIdx < a ? a - 1 : null;
    }
    return null;
  };
}

/** Переписать все формулы ячеек (cells — элементы с data-formula) по карте индексов строки или столбца. */
function remapFormulas(cells, axis, map) {
  for (const cell of cells) {
    const v = cell.getAttribute('data-formula');
    const n = rewriteRefs(v, (tk) => {
      tk.axis = axis;
      const idx = axis === 'row' ? tk.r : tk.c;
      const ni = map(idx, tk);
      if (ni === null || ni < 0) return null;
      return axis === 'row' ? { r: ni, c: tk.c } : { r: tk.r, c: ni };
    });
    if (n !== v) cell.setAttribute('data-formula', n);
  }
}

// ---- blocks/media/file-names.js ----
// Название файла в плитке: не длиннее двух строк, дальше многоточие. Для обрезки текст ссылки оборачивается в <span class="ted-media__name">
// (одно CSS-правило на самой ссылке обрезало бы текст только при авто-высоте и ломало бы центровку). В сохранённом HTML обёртки нет:
// её ставит редактор в блоке и content.js на сайте.
function wrapFileNames(root) {
  for (const link of root.querySelectorAll('.ted-media--file > a')) {
    if (link.querySelector(':scope > .ted-media__name')) continue;
    const texts = [...link.childNodes].filter((node) => node.nodeType === 3);
    if (!texts.length) continue;
    const name = link.ownerDocument.createElement('span');
    name.className = 'ted-media__name';
    texts[0].before(name);
    name.append(...texts);
  }
}

// ---- blocks/media/video-link.js ----
// Кнопка «Смотреть на YouTube» (Buttons/main secondary s) под плеером площадки: если автор запретил встраивание,
// читатель всё равно может открыть видео на самой площадке. Ставят content.js на сайте и редактор под превью; в сохранённом HTML её нет.
function videoSourceLabel(href) {
  let host = '';
  try { host = new URL(href).hostname.replace(/^www\./, ''); } catch { return ''; }
  if (/^(m\.)?youtube(-nocookie)?\.com$|^youtu\.be$/.test(host)) return 'Смотреть на YouTube';
  if (host === 'rutube.ru') return 'Смотреть на RuTube';
  if (host === 'vkvideo.ru' || host === 'vk.com') return 'Смотреть в VK Видео';
  return '';
}

function videoSourceButton(doc, href) {
  const label = videoSourceLabel(href);
  if (!label) return null;
  const link = doc.createElement('a');
  link.className = 'ted-media__source';
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = label;
  return link;
}

// ---- blocks/media/audio-player.js ----
// Аудиоплеер по макету Media/audio (библиотека «Симфлекс АИ»): кнопка play, волна, время, линия и название.
// Файл в HTML остаётся обычным <audio controls>; плеер строится поверх него и управляет им.
// В редакторе плеер стоит в панели блока, на сайте его собирает Ted.enhance().

const AP_PLAY = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.54.84l10-6.5a1 1 0 0 0 0-1.68l-10-6.5A1 1 0 0 0 8 5.5Z" fill="currentColor"/></svg>';
const AP_PAUSE = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>';
const AP_BASE = 160;          // сколько значений громкости хранится; столбиков на экране столько, сколько помещается
const AP_BAR = 5;             // ширина столбика в макете
const AP_GAP = 2;             // промежуток между столбиками

const apTime = (s) => {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

/** Условная волна, если настоящую прочитать нельзя (чужой сервер, большой файл): одна и та же для одного адреса. */
function apPseudoPeaks(seed) {
  let x = 2166136261;
  for (const ch of String(seed)) x = Math.imul(x ^ ch.charCodeAt(0), 16777619);
  const rand = () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; };
  const out = [];
  let level = 0.5;
  for (let i = 0; i < AP_BASE; i++) {
    level = Math.max(0.08, Math.min(1, level + (rand() - 0.5) * 0.7));
    out.push(level);
  }
  return out;
}

/** Настоящая волна из файла (только свой сервер и файл до 12 МБ), иначе null. */
const AP_CACHE = new Map();   // волна одного файла считается один раз, а не при каждой перерисовке блока
async function apReadPeaks(src) {
  if (AP_CACHE.has(src)) return AP_CACHE.get(src);
  const value = await apDecode(src);
  AP_CACHE.set(src, value);
  return value;
}

async function apDecode(src) {
  try {
    const url = new URL(src, location.href);
    if (url.origin !== location.origin) return null;
    const response = await fetch(url);
    if (!response.ok || Number(response.headers.get('content-length') || 0) > 12e6) return null;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    const ctx = new Context();
    const decoded = await ctx.decodeAudioData(await response.arrayBuffer());
    ctx.close();
    const data = decoded.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / AP_BASE));
    // громкость участка — среднеквадратичное, а не максимум: у плотной музыки максимум везде одинаков и волна получается сплошной
    const loud = [];
    for (let i = 0; i < AP_BASE; i++) {
      let sum = 0;
      let n = 0;
      for (let j = i * step; j < Math.min(data.length, (i + 1) * step); j += 8) { sum += data[j] * data[j]; n++; }
      loud.push(Math.sqrt(sum / Math.max(1, n)));
    }
    const sorted = [...loud].sort((x, y) => x - y);
    const top = sorted[Math.floor(sorted.length * 0.95)] || 1;
    return loud.map((p) => Math.max(0.08, Math.min(1, p / top) ** 1.6));
  } catch { return null; }
}

/**
 * Плеер для готового элемента <audio>. name — название под волной (по макету «Название»).
 * Возвращает элемент плеера; обработчики снимаются, когда элемент уходит из документа.
 */
function buildAudioPlayer(audio, { name = '', placeholder = '', onName = null } = {}) {
  const doc = audio.ownerDocument;
  const el = doc.createElement('div');
  el.className = 'ted-audio';
  const play = doc.createElement('button');
  play.type = 'button';
  play.className = 'ted-audio__play';
  play.setAttribute('aria-label', 'Воспроизвести');
  play.innerHTML = AP_PLAY;
  const wave = doc.createElement('div');
  wave.className = 'ted-audio__wave';
  wave.setAttribute('role', 'slider');
  wave.setAttribute('aria-label', 'Положение в записи');
  wave.tabIndex = 0;
  const now = doc.createElement('span');
  now.textContent = '0:00';
  const total = doc.createElement('span');
  total.textContent = '0:00';
  const clock = doc.createElement('div');
  clock.className = 'ted-audio__time';
  clock.append(now, total);
  const track = doc.createElement('div');
  track.className = 'ted-audio__track';
  track.append(wave, clock);
  const controls = doc.createElement('div');
  controls.className = 'ted-audio__controls';
  controls.append(play, track);
  const line = doc.createElement('div');
  line.className = 'ted-audio__line';
  const title = doc.createElement('div');
  title.className = 'ted-audio__name';
  // в редакторе без названия стоит заготовка «Название» (по макету строка есть всегда), на сайте пустая строка скрыта
  title.textContent = name || placeholder;
  title.classList.toggle('is-empty', !name && !!placeholder);
  title.hidden = !name && !placeholder;
  line.hidden = title.hidden;
  if (onName) { title.addEventListener('click', onName); title.style.cursor = 'text'; }
  const body = doc.createElement('div');
  body.className = 'ted-audio__body';
  body.append(controls, line, title);
  el.append(body);

  let peaks = apPseudoPeaks(audio.getAttribute('src') || '');
  let bars = [];
  let layoutHeight = 0;
  let layoutWidth = 0;
  const paint = () => {
    const fraction = audio.duration ? audio.currentTime / audio.duration : 0;
    const played = Math.round(fraction * bars.length);
    bars.forEach((bar, i) => bar.classList.toggle('is-played', i < played));
    now.textContent = apTime(audio.currentTime);
    total.textContent = apTime(audio.duration);
    wave.setAttribute('aria-valuenow', String(Math.round(fraction * 100)));
  };
  const layout = () => {
    if (wave.clientWidth === layoutWidth && wave.clientHeight === layoutHeight && bars.length) return;
    layoutWidth = wave.clientWidth;
    layoutHeight = wave.clientHeight;
    // ширина столбика и промежуток зависят от размера страницы (vw-режим), поэтому измеряем их, а не считаем в px
    const probe = doc.createElement('i');
    wave.replaceChildren(probe);
    const barWidth = probe.getBoundingClientRect().width || AP_BAR;
    const gap = parseFloat(getComputedStyle(wave).columnGap) || AP_GAP;
    const count = Math.max(12, Math.floor((wave.clientWidth + gap) / (barWidth + gap)));
    wave.replaceChildren();
    bars = Array.from({ length: count }, (_, i) => {
      const bar = doc.createElement('i');
      const value = peaks[Math.min(AP_BASE - 1, Math.floor((i / count) * AP_BASE))];
      bar.style.height = `${4 + Math.round((value * (Math.max(wave.clientHeight, 16) - 4)) / 4) * 4}px`;
      wave.appendChild(bar);
      return bar;
    });
    paint();
  };

  const toggle = () => { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); };
  const sync = () => {
    const paused = audio.paused;
    play.innerHTML = paused ? AP_PLAY : AP_PAUSE;
    play.setAttribute('aria-label', paused ? 'Воспроизвести' : 'Пауза');
    el.classList.toggle('is-playing', !paused);
  };
  const seek = (event) => {
    if (!audio.duration) return;
    const box = wave.getBoundingClientRect();
    audio.currentTime = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)) * audio.duration;
    paint();
  };
  play.addEventListener('click', toggle);
  wave.addEventListener('pointerdown', (event) => {
    seek(event);
    wave.setPointerCapture?.(event.pointerId);
    const move = (e) => seek(e);
    const up = () => { wave.removeEventListener('pointermove', move); wave.removeEventListener('pointerup', up); };
    wave.addEventListener('pointermove', move);
    wave.addEventListener('pointerup', up);
  });
  wave.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: -5, ArrowRight: 5, Home: -Infinity, End: Infinity }[event.key];
    if (step === undefined || !audio.duration) return;
    event.preventDefault();
    audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + step));
    paint();
  });
  const listeners = ['timeupdate', 'durationchange', 'loadedmetadata', 'seeked', 'ended'];
  for (const name of listeners) audio.addEventListener(name, paint);
  for (const name of ['play', 'pause', 'ended']) audio.addEventListener(name, sync);
  // блок удалили (или заменили содержимое), а звук продолжает играть из памяти — останавливаем
  const stray = () => { if (!audio.isConnected && !audio.paused) audio.pause(); };
  audio.addEventListener('timeupdate', stray);
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(layout);
  observer?.observe(wave);
  Promise.resolve().then(layout);   // уже после вставки в документ; без requestAnimationFrame, он не срабатывает в фоновых вкладках
  setTimeout(layout, 60);
  if (audio.readyState >= 1) paint();
  const src = audio.getAttribute('src');
  if (src) apReadPeaks(src).then((real) => { if (real && el.isConnected !== false) { peaks = real; bars = []; layout(); } });
  el.addEventListener('ted-audio-destroy', () => {
    observer?.disconnect();
    for (const name of listeners) audio.removeEventListener(name, paint);
    for (const name of ['play', 'pause', 'ended']) audio.removeEventListener(name, sync);
    audio.removeEventListener('timeupdate', stray);
  });
  return el;
}

/** Сайт: заменить родные элементы управления аудио плеером из макета. Для тех, у кого не подключился скрипт, остаётся <audio controls>. */
function enhanceAudio(root = document) {
  for (const figure of root.querySelectorAll('figure.ted-media--audio:not([data-ted-player])')) {
    const audio = figure.querySelector(':scope > audio');
    if (!audio) continue;
    figure.setAttribute('data-ted-player', '');
    audio.removeAttribute('controls');
    figure.insertBefore(buildAudioPlayer(audio, { name: audio.getAttribute('title') || '' }), audio);
  }
}

// ---- resources/js/core/blocks-json.js ----
// Описание документа списком блоков (JSON) → HTML редактора. Для агентов и скриптов: не нужно знать классы ted-*.
// Текст везде простой (экранируется), строчное форматирование — через поле html у абзаца не поддерживается намеренно.
// Результат всё равно проходит Ted.clean / Sanitizer::clean, поэтому ошибка в описании не создаёт небезопасную разметку.


const bjEsc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bjBg = (b) => (['gray', 'color1', 'color2'].includes(b.bg) ? `ted-bg-${b.bg}` : '');
const bjCls = (...names) => { const list = names.filter(Boolean); return list.length ? ` class="${list.join(' ')}"` : ''; };
const bjLines = (t) => bjEsc(t).replace(/\r?\n/g, '<br>');
const bjUrl = (u) => bjEsc(u);
const bjAlign = (b) => (b.align && ['center', 'right'].includes(b.align) ? `ted-align-${b.align}` : '');

// обратный путь (выгрузка в JSON, 29.11): блок → описание полями; toJson у блока в blocks/<тип>/<тип>.js
/** Текст элемента: <br> → перевод строки (обратное bjLines). */
const bjText = (el) => [...el.childNodes].map((n) => (n.nodeName === 'BR' ? '\n' : n.textContent)).join('');
/** Фон и выравнивание из классов блока (обратное bjBg / bjAlign). */
function bjStyle(el) {
  const out = {};
  const cls = ` ${el.className || ''} `;
  const bg = / ted-bg-(gray|color1|color2) /.exec(cls);
  if (bg) out.bg = bg[1];
  const al = / ted-align-(center|right) /.exec(cls);
  if (al) out.align = al[1];
  return out;
}
/** Без пустых полей ('', null, false, []): описание короче, сборка та же. */
const bjCompact = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => !(v === '' || v == null || v === false || (Array.isArray(v) && !v.length))));

// сверка «описание → HTML»: поле описания берётся, только если сборка даёт тот же чистый HTML (index.js передаёт Ted.clean)
let canon = null;
function setJsonCanon(fn) { canon = fn; }
const sameHtml = (a, b) => { const n = (h) => canon(h).replace(/>\s+</g, '><').trim(); return n(a) === n(b); };

const BJ_RENDER = {
  // любой блок как есть: { "type": "html", "html": "<figure class=\"ted-table\">…" } — дальше обычная очистка (выгрузка в JSON, 22.11)
  html: (b) => String(b.html || ''),
  // кусок Markdown: { "type": "markdown", "text": "## Раздел … - пункт" } — удобно нейросетям (22.11)
  markdown: (b) => markdownToHtml(String(b.text || '')),
};


/** Список блоков → HTML. Неизвестный тип пропускается и попадает в `skipped`, если передан массив. */
function blocksToHtml(list, skipped = []) {
  const out = [];
  for (const b of Array.isArray(list) ? list : []) {
    const def = b ? blockDef(b.type) : null;   // блок из реестра (этап 5): fromJson в blocks/<тип>/<тип>.js
    const fn = def && def.fromJson ? def.fromJson : (b && Object.hasOwn(BJ_RENDER, b.type) ? BJ_RENDER[b.type] : null);
    if (fn) out.push(fn(b)); else skipped.push(b?.type ?? null);
  }
  return out.join('');
}

/** Виды блоков JSON: ядро + блоки реестра с fromJson. */
function blockJsonTypes() { return [...Object.keys(BJ_RENDER), ...registeredBlocks().filter((d) => d.fromJson).map((d) => d.jsonType || d.type)]; }

/**
 * Сохранённый HTML → список блоков JSON (выгрузка, 22.11; полями — 29.11). Блок с toJson описывается полями, если
 * Ted.fromBlocks собирает из описания тот же HTML; иначе (жирный в тексте, цвет, свои атрибуты) — { type: "html", html }
 * без потерь. Контейнеры (аккордеон, вкладки, колонки) описывают своё содержимое тем же списком blocks.
 */
// разбор — в отдельном пустом документе: картинки статьи при выгрузке не грузятся (30.11)
function htmlToBlocks(html, doc = document.implementation.createHTMLDocument('')) {
  const box = doc.createElement('div');
  box.innerHTML = String(html || '');
  const root = box.querySelector(':scope > .ted-content') || box;
  const plain = (el) => !el.attributes.length && [...el.childNodes].every((n) => n.nodeType === 3 || n.nodeName === 'BR');
  const text = (el) => [...el.childNodes].map((n) => (n.nodeName === 'BR' ? '\n' : n.textContent)).join('');
  return [...root.children].map((el) => {
    const t = el.tagName.toLowerCase();
    const d = defOf(el);   // блок без текста и без настроек (линия) — просто вид
    if (d && d.toJson && canon) {
      try {
        const obj = d.toJson(el, doc);
        if (obj && sameHtml(blocksToHtml([obj]), el.outerHTML)) return obj;
      } catch (e) { /* не описывается полями — кусок HTML */ }
    }
    if (d && d.object && d.fromJson && !el.attributes.length && !el.childNodes.length) return { type: d.jsonType || d.type };
    if (/^(p|h[2-6])$/.test(t) && plain(el)) return { type: t, text: text(el) };
    return { type: 'html', html: el.outerHTML };
  });
}

// ---- resources/js/core/markdown.js ----
// Markdown ⇄ блоки texted (решение заказчика 22.11: загрузка и выгрузка .md, вставка Markdown-текста, меню «Нейросети»).
// markdownToHtml — Markdown → HTML блоков; результат всегда проходит обычную очистку (sanitizeHTML / Ted.clean),
// поэтому здесь нет своих белых списков. htmlToMarkdown — сохранённый (чистый) HTML → Markdown.
// Поддерживается: заголовки, абзацы, жирный, курсив, зачёркнутый, код в строке, ссылки, картинки, списки (вложенные),
// чек-листы «- [ ]», цитаты, выноски «> [!NOTE]», блоки кода ```язык, линия ---, таблицы | a | b |.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------------------
// Markdown → HTML
// ---------------------------------------------------------------------------

/** Строчная разметка: код, картинки, ссылки, жирный, курсив, зачёркнутый. Текст экранируется до разбора. */
function mdInline(text) {
  const codes = [];
  const escs = [];
  // экранированные символы «\*», «\<» — как есть, без разметки
  let s = String(text).replace(/\\([\\`*_[\]<>|#!.+-])/g, (m, c) => { escs.push(c); return `\u0001${escs.length - 1}\u0001`; });
  s = s.replace(/`([^`\n]+)`/g, (m, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s);
  s = s.replace(/!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\s*\)/g, (m, alt, url) => `<img src="${url}" alt="${alt}">`);
  s = s.replace(/\[([^\]]+)\]\(\s*([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\s*\)/g, (m, t, url) => `<a href="${url}">${t}</a>`);
  s = s.replace(/&lt;(https?:\/\/[^\s&]+)&gt;/g, (m, url) => `<a href="${url}">${url}</a>`);
  s = s.replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, '<strong>$2</strong>');
  s = s.replace(/(^|[^\w*])\*(?=\S)([^*\n]*?\S)\*(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/(^|[^\w_])_(?=\S)([^_\n]*?\S)_(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/~~(?=\S)([\s\S]*?\S)~~/g, '<s>$1</s>');
  s = s.replace(/ {2,}\n|\\\n/g, '<br>').replace(/\n/g, ' ');
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => `<code>${esc(codes[+i])}</code>`).replace(/\u0001(\d+)\u0001/g, (m, i) => esc(escs[+i]));
}

const RE = {
  fence: /^\s{0,3}(```|~~~)\s*([\w+#.-]*)\s*$/,
  heading: /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/,
  rule: /^\s{0,3}([-*_])(\s*\1){2,}\s*$/,   // «---» — блок с block.json → markdown: '---'
  quote: /^\s{0,3}>\s?(.*)$/,
  item: /^(\s*)([-*+]|\d+[.)])\s+(.*)$/,
  table: /^\s*\|.*\|\s*$/,
  tableSep: /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/,
};

/** Список (вложенность — по отступу): строки начиная с first → [html, следующая строка]. */
function mdList(lines, first) {
  const base = lines[first].match(RE.item)[1].length;
  const ordered = /\d/.test(lines[first].match(RE.item)[2]);
  const items = [];
  let i = first;
  while (i < lines.length) {
    const m = lines[i].match(RE.item);
    if (!m || m[1].length < base) {
      if (m || !lines[i].trim() || !/^\s/.test(lines[i]) || !items.length) break;
      items[items.length - 1].text += '\n' + lines[i].trim();   // продолжение пункта
      i++;
      continue;
    }
    if (m[1].length > base) {   // вложенный список — в последний пункт
      const [html, next] = mdList(lines, i);
      if (items.length) items[items.length - 1].nested += html;
      i = next;
      continue;
    }
    if (/\d/.test(m[2]) !== ordered) break;
    const task = m[3].match(/^\[([ xX])\]\s+(.*)$/);
    items.push({ text: task ? task[2] : m[3], checked: task ? task[1] !== ' ' : null, nested: '' });
    i++;
  }
  const checklist = !ordered && items.length && items.every((it) => it.checked !== null);
  const tag = ordered ? 'ol' : 'ul';
  const lis = items.map((it) => `<li${checklist && it.checked ? ' class="ted-checked"' : ''}>${mdInline(it.text)}${it.nested}</li>`).join('');
  return [`<${tag}${checklist ? ' class="ted-checklist"' : ''}>${lis}</${tag}>`, i];
}

/** Таблица GFM: первая строка — шапка, вторая — разделитель. */
function mdTable(lines, first) {
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const head = cells(lines[first]);
  let i = first + 2;
  const rows = [];
  while (i < lines.length && RE.table.test(lines[i])) rows.push(cells(lines[i++]));
  const th = head.map((c) => `<th>${mdInline(c)}</th>`).join('');
  const body = rows.map((r) => `<tr>${head.map((_, k) => `<td>${mdInline(r[k] || '')}</td>`).join('')}</tr>`).join('');
  return [`<table><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table>`, i];   // очистка делает из неё блок таблицы
}

const CALLOUT = /^\[!(NOTE|TIP|INFO|IMPORTANT|WARNING|CAUTION)\]\s*(.*)$/i;
const CALLOUT_TITLE = { note: 'Заметка', tip: 'Совет', info: 'Информация', important: 'Важно', warning: 'Внимание', caution: 'Осторожно' };

/** Markdown-документ → HTML блоков texted (дальше — обычная очистка). Заголовки: # → h2, ## → h3 … (как сокращения «# »). */
function markdownToHtml(md) {
  const lines = String(md || '').replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n');
  const out = [];
  let para = [];
  const flush = () => { if (para.length) out.push(`<p>${mdInline(para.join('\n'))}</p>`); para = []; };
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    let m;
    if (!line.trim()) { flush(); i++; continue; }
    if ((m = line.match(RE.fence))) {
      flush();
      const code = [];
      i++;
      while (i < lines.length && !new RegExp(`^\\s{0,3}${m[1]}\\s*$`).test(lines[i])) code.push(lines[i++]);
      i++;
      out.push(`<pre${m[2] ? ` data-lang="${esc(m[2].toLowerCase())}"` : ''}><code>${esc(code.join('\n'))}</code></pre>`);
      continue;
    }
    if ((m = line.match(RE.heading))) {
      flush();
      const level = Math.min(6, m[1].length + 1);
      out.push(`<h${level}>${mdInline(m[2])}</h${level}>`);
      i++;
      continue;
    }
    if (RE.rule.test(line) && !(para.length && /^\s*-+\s*$/.test(line))) { flush(); const d = markdownBlock('---'); if (d && d.fromJson) out.push(d.fromJson({})); i++; continue; }
    if (RE.quote.test(line)) {
      flush();
      const body = [];
      while (i < lines.length && RE.quote.test(lines[i])) body.push(lines[i++].match(RE.quote)[1]);
      const c = body[0].match(CALLOUT);
      if (c) {
        const title = c[2] || CALLOUT_TITLE[c[1].toLowerCase()];
        // блок, который принимает «> [!NOTE]» (block → fromMarkdownAlert); нет такого — обычная цитата
        const alert = registeredBlocks().find((d) => d.fromMarkdownAlert);
        out.push(alert ? alert.fromMarkdownAlert(mdInline(title), markdownToHtml(body.slice(1).join('\n'))) : `<blockquote><p><strong>${mdInline(title)}</strong></p>${markdownToHtml(body.slice(1).join('\n'))}</blockquote>`);
      } else out.push(`<blockquote>${markdownToHtml(body.join('\n'))}</blockquote>`);
      continue;
    }
    if (RE.item.test(line)) { flush(); const [html, next] = mdList(lines, i); out.push(html); i = next; continue; }
    if (RE.table.test(line) && i + 1 < lines.length && RE.tableSep.test(lines[i + 1])) { flush(); const [html, next] = mdTable(lines, i); out.push(html); i = next; continue; }
    para.push(line.replace(/^\s+/, ''));
    i++;
  }
  flush();
  return out.join('\n');
}

/** Похоже ли вставленное (обычный текст) на Markdown-документ: несколько строк и узнаваемая разметка. */
function looksLikeMarkdown(text) {
  const s = String(text || '');
  if (!/\n/.test(s.trim())) return false;
  let score = 0;
  if (/^\s{0,3}#{1,6}\s+\S/m.test(s)) score += 2;
  if (/^\s{0,3}(```|~~~)/m.test(s)) score += 2;
  if (/^\s*([-*+]|\d+[.)])\s+\S/m.test(s)) score += 1;
  if (/^\s*\|.*\|\s*$/m.test(s) && /^\s*\|?\s*:?-{2,}/m.test(s)) score += 2;
  if (/\*\*[^*\n]+\*\*|\[[^\]\n]+\]\([^)\s]+\)/.test(s)) score += 1;
  if (/^\s{0,3}>\s/m.test(s)) score += 1;
  return score >= 2;
}

// ---------------------------------------------------------------------------
// HTML (сохранённый, чистый) → Markdown
// ---------------------------------------------------------------------------

// < и > тоже: чужой просмотрщик Markdown не примет текст за HTML
const mdEsc = (s) => s.replace(/([\\`*_[\]<>])/g, '\\$1');

/** Строчные элементы → Markdown. */
function inlineMd(node) {
  let s = '';
  for (const c of node.childNodes) {
    if (c.nodeType === 3) { s += mdEsc(c.data.replace(/\s+/g, ' ')); continue; }
    if (c.nodeType !== 1) continue;
    const t = c.tagName;
    const inner = () => inlineMd(c);
    if (t === 'BR') s += '  \n';
    else if (t === 'STRONG' || t === 'B') s += `**${inner()}**`;
    else if (t === 'EM' || t === 'I') s += `*${inner()}*`;
    else if (t === 'S' || t === 'DEL') s += `~~${inner()}~~`;
    else if (t === 'CODE') s += `\`${c.textContent}\``;
    else if (t === 'A') s += `[${inner()}](${c.getAttribute('href') || ''})`;
    else if (t === 'IMG') s += `![${c.getAttribute('alt') || ''}](${c.getAttribute('src') || ''})`;
    else s += inner();
  }
  return s;
}

function listMd(list, depth) {
  const ordered = list.tagName === 'OL';
  const check = list.classList.contains('ted-checklist');
  const pad = '  '.repeat(depth);
  return [...list.children].map((li, k) => {
    const nested = [...li.children].filter((x) => x.tagName === 'UL' || x.tagName === 'OL');
    const clone = li.cloneNode(true);
    for (const n of clone.querySelectorAll(':scope > ul, :scope > ol')) n.remove();
    const mark = ordered ? `${k + 1}.` : '-';
    const box = check ? (li.classList.contains('ted-checked') ? '[x] ' : '[ ] ') : '';
    return `${pad}${mark} ${box}${inlineMd(clone).trim()}` + nested.map((n) => '\n' + listMd(n, depth + 1)).join('');
  }).join('\n');
}

function tableMd(table) {
  const rows = [...table.querySelectorAll('tr')].map((tr) => [...tr.children].map((c) => inlineMd(c).replace(/\|/g, '\\|').trim()));
  if (!rows.length) return '';
  const n = Math.max(...rows.map((r) => r.length));
  const line = (r) => `| ${Array.from({ length: n }, (_, k) => r[k] || '').join(' | ')} |`;
  return [line(rows[0]), `|${' --- |'.repeat(n)}`, ...rows.slice(1).map(line)].join('\n');
}

/** Один блок → Markdown: блок со своим видом (block → toMarkdown) — сам; текстовые — здесь; остальное — ссылкой или текстом. */
function blockMd(el) {
  const def = defOf(el);
  if (def && def.toMarkdown) return def.toMarkdown(el, MD_API);
  const t = el.tagName;
  const cls = el.classList;
  if (/^H[2-6]$/.test(t)) return `${'#'.repeat(+t[1] - 1)} ${inlineMd(el).trim()}`;
  if (t === 'P') return inlineMd(el).trim();
  if (t === 'PRE') return '```' + (el.getAttribute('data-lang') || '') + '\n' + el.textContent.replace(/\n$/, '') + '\n```';
  if (t === 'BLOCKQUOTE') return [...el.children].map((p) => (p.classList.contains('ted-author') ? '> — ' : '> ') + inlineMd(p).replace(/ {2}\n/g, ', ').trim()).join('\n>\n');
  if (t === 'OL' && cls.contains('ted-steps')) return [...el.children].map((li, k) => `${k + 1}. ${inlineMd(li).replace(/ {2}\n/, ' — ').trim()}`).join('\n');
  if (t === 'UL' && cls.contains('ted-facts')) return [...el.children].map((li) => `- ${inlineMd(li).replace(/ {2}\n/, ' — ').trim()}`).join('\n');
  if (t === 'UL' && cls.contains('ted-proscons')) return [...el.children].map((card) => { const title = card.querySelector(':scope > strong'); const ul = card.querySelector(':scope > ul'); return `**${title ? title.textContent.trim() : ''}**\n\n${ul ? listMd(ul, 0) : ''}`; }).join('\n\n');
  if (t === 'UL' || t === 'OL') return listMd(el, 0);
  const link = el.querySelector('a[href]');
  if (link) return `[${el.textContent.replace(/\s+/g, ' ').trim()}](${link.getAttribute('href')})`;
  return el.textContent.replace(/\s+/g, ' ').trim();
}

const MD_API = { inline: (el) => inlineMd(el), blocks: (el) => blocksMd(el), list: (el) => listMd(el, 0), table: (el) => tableMd(el) };

function blocksMd(root) {
  return [...root.children].map(blockMd).filter(Boolean).join('\n\n');
}

/** Сохранённый HTML texted → Markdown-документ. */
// разбор — в отдельном пустом документе: картинки статьи при выгрузке не грузятся (30.11)
function htmlToMarkdown(html, doc = document.implementation.createHTMLDocument('')) {
  const box = doc.createElement('div');
  box.innerHTML = String(html || '');
  const root = box.querySelector(':scope > .ted-content') || box;
  return blocksMd(root).replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

// ---- resources/js/core/presence.js ----
// Один документ в нескольких вкладках браузера: вкладки узнают друг о друге через BroadcastChannel.
// 22.11: в другой вкладке сохранили — сохранение здесь сначала спрашивает подтверждение, чтобы не перезаписать чужое молча.
// 29.11, «Правит одна» (решение заказчика): править может только одна вкладка. Новая вкладка, пока в другой правят,
// открывается в просмотре с надписью «Статьёй правят в другой вкладке» и кнопкой «Править здесь»; по ней прежняя вкладка
// уходит в просмотр и передаёт свои несохранённые правки. Без BroadcastChannel (старый браузер) — ничего не делает.

// своя страница: редакторы на одной странице (и тесты) друг для друга не «другая вкладка»
const PAGE_ID = Math.random().toString(36).slice(2);

class Presence {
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

// ---- resources/js/core/blocks.js ----
// Операции с блоками верхнего уровня: тип блока, превращение одного типа
// в другой, выравнивание, нормализация DOM редактора.






// H5 и H6 добавлены по решению заказчика (в макете списка их нет); горячие клавиши Mod+Shift+5 / 6, Markdown «#### » / «##### ».
const BLOCK_TYPES = [
];

// Меню блоков по «/» (макет editor-menu): 25 блоков по группам библиотеки.
// soon — номер этапа плана, на котором блок появится.
const SLASH_GROUPS = [
  { title: 'Текст', items: [
  ] },
  { title: 'Акцент', items: [
  ] },
  { title: 'Списки', items: [
  ] },
  { title: 'Медиа', items: [
  ] },
  { title: 'Файлы и таблицы', items: [
  ] },
  { title: 'Встраивание', items: [
  ] },
  { title: 'Макет', items: [
  ] },
  { title: 'Интерактив', items: [
  ] },
  { title: 'Действия', items: [
  ] },
];

// Подсказки пустых блоков (макет: block-heading / block-body state=empty)
const PLACEHOLDERS = {
  li: 'Пункт списка',
  pre: 'Код',
};

/**
 * Меню «/» и «Все блоки»: блоки ядра (SLASH_GROUPS) + блоки из реестра (block.json → menu: группа, место after).
 * Пока блоки переносятся по одному (этап 5), ядро ещё держит свой список; перенесённые приходят из реестра.
 */
function menuGroups() {
  const groups = SLASH_GROUPS.map((g) => ({ ...g, items: g.items.map((it, i) => ({ ...it, order: it.order ?? i * 10 })) }));
  for (const d of registeredBlocks()) {
    if (!d.menu) continue;
    let g = groups.find((x) => x.title === d.menu.group);
    if (!g) { g = { title: d.menu.group, items: [] }; groups.push(g); }
    g.items.push({ type: d.type, label: d.menu.label || d.title, icon: d.menu.icon, words: d.menu.words, convert: d.menu.convert, sample: d.menu.sample, picker: d.menu.picker, order: d.menu.order ?? 1000 });
  }
  for (const g of groups) g.items.sort((a, b) => a.order - b.order);
  return groups;
}

/** Список «Стиль текста»: блоки ядра (BLOCK_TYPES) + текстовые блоки реестра (block.json → style), по номеру order. */
function styleTypes() {
  const list = [...BLOCK_TYPES];
  for (const d of registeredBlocks()) if (d.style) list.push({ type: d.type, label: d.style.label, icon: d.style.icon, keys: d.style.keys || '', order: d.style.order });
  return list.sort((a, b) => a.order - b.order);
}

/** Подсказка пустого блока: block.json → placeholder или список ядра. */
function placeholderOf(type) {
  const d = blockDef(type);
  return t((d && d.placeholder) || PLACEHOLDERS[type] || '');   // на языке редактора (i18n)
}

// Заглушки пустых мест (data-tedui-ph). На каждый ввод редактор пересчитывает их во всей статье: сначала собирает,
// какие нужны, и только потом меняет атрибуты, которые правда изменились. Иначе на большой статье каждая буква снимала
// и снова ставила сотни заглушек, и браузер заново считал стили (300 блоков — ~40 мс на символ, 28.11).
let phStage = null;
/** Поставить заглушку: во время пересчёта — в список, иначе — сразу. */
function setPlaceholder(el, text) {
  if (phStage) phStage.set(el, text);
  else if (el.getAttribute('data-tedui-ph') !== text) el.setAttribute('data-tedui-ph', text);
}
/** Убрать заглушку. */
function clearPlaceholder(el) {
  if (phStage) phStage.delete(el);
  else el.removeAttribute('data-tedui-ph');
}
/** Стоит ли заглушка (во время пересчёта — по новому списку). */
function hasPlaceholder(el) {
  return phStage ? phStage.has(el) : el.hasAttribute('data-tedui-ph');
}
/** Пересчёт заглушек в root: fn(stage) ставит нужные (с чистого листа), потом меняются только отличия. */
function stagePlaceholders(root, fn) {
  const stage = new Map();
  phStage = stage;
  try { fn(stage); } finally { phStage = null; }
  for (const el of root.querySelectorAll('[data-tedui-ph]')) if (!stage.has(el)) el.removeAttribute('data-tedui-ph');
  for (const [el, text] of stage) if (el.getAttribute('data-tedui-ph') !== text) el.setAttribute('data-tedui-ph', text);
}

/** «Превратить в…» есть у блока, если в списке блоков у него нет convert: false (меню общее, наполнение — из списка). */
function blockCanConvert(el) {
  if (!el || blockType(el) === 'raw') return false;
  const kind = kindOf(el);
  for (const g of menuGroups()) for (const it of g.items) if (it.type === kind) return it.convert !== false;
  return true;
}

function blockType(el) {
  if (!el || el.nodeType !== 1) return null;
  if (el.classList.contains('ted-ui-raw') || isWrap(el)) return 'raw';   // HTML-блок и обёртка правки (медиа)
  return el.tagName.toLowerCase();
}

/** Вид блока: как blockType, но чек-лист (<ul class="ted-checklist">) и шаги (<ol class="ted-steps">) отличаются от обычных списков. */
function kindOf(el) {
  const def = defOf(el);   // блок из реестра (этап 5)
  if (def) return def.type;
  const t = blockType(el);
  return t;
}

// ---------------------------------------------------------------------------
// Отключаемые блоки: опция blocks — 'all' (по умолчанию), имя набора ('mini', 'text', свой — core/presets.js),
// прежний 'basic' или массив типов
// ---------------------------------------------------------------------------

/** Прежний набор опции blocks (до этапа 2), оставлен для совместимости. Наборы этапа 2 — PRESETS в core/presets.js. */
const BLOCK_PRESETS = {
  basic: ['p', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'blockquote', 'pre', 'hr', 'checklist', 'steps'],
};

/** Опция blocks → Set разрешённых типов или null («всё разрешено»). Абзац разрешён всегда. serverPresets — свои наборы с сервера. */
function resolveBlocks(option, serverPresets = null) {
  if (!option || option === 'all') return null;
  let list = null;
  if (typeof option === 'string') {
    const preset = presetOf(option, serverPresets);
    list = preset ? (preset.blocks === 'all' ? null : preset.blocks) : (BLOCK_PRESETS[option] || null);
  } else if (Array.isArray(option)) list = option;
  if (!list) return null;
  const set = new Set(list.map((t) => presetAlias(t)));
  set.add('p');
  return set;
}

function blockAllowed(set, type) { return !set || set.has(type); }

/** Меню «/» и «Все блоки»: только разрешённые блоки, пустые группы убираются. */
function filterGroups(groups, set) {
  if (!set) return groups;
  return groups.map((g) => ({ ...g, items: g.items.filter((it) => set.has(it.type)) })).filter((g) => g.items.length);
}

function restrictKind(el) {
  if (isWrap(el)) { const d = defOf(el.firstElementChild); return d ? d.type : 'raw'; }   // обёртка правки: вид — у блока внутри
  if (el.classList.contains('ted-ui-raw')) return 'raw';
  return kindOf(el) || el.tagName.toLowerCase();
}

function textNodesOf(el, doc, tag = 'p') {
  const p = doc.createElement(tag);
  p.innerHTML = el.innerHTML;
  return p;
}

/** Блок запрещённого вида → обычный текст (абзацы / списки), чтобы содержимое не терялось. */
function degradeBlock(el, kind, doc) {
  const def = blockDef(kind);   // блок из реестра: как превращать в текст — в block.json (degrade), то же читает сервер
  if (def && def.degrade === 'drop') return [];
  // children: вложенные блоки (абзацы) с текстом переносятся как есть и сами проверяются по набору — так же на сервере
  if (def && def.degrade === 'children') return Array.from(el.children).filter((c) => c.textContent.trim()).map((c) => c.cloneNode(true));
  const p = (html) => { const n = doc.createElement('p'); n.innerHTML = html; return n; };
  const list = (tag, items) => { const n = doc.createElement(tag); for (const html of items) { const li = doc.createElement('li'); li.innerHTML = html; n.appendChild(li); } return n; };
  const text = (n) => (n ? n.textContent.replace(/\u200b/g, '').trim() : '');
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  if (def && def.toText) return def.toText(el, { doc, p, list, text, esc });   // блок из реестра сам превращается в текст
  switch (kind) {
    case 'checklist': return [list('ul', Array.from(el.children).map((li) => li.innerHTML))];
    case 'steps': return [list('ol', Array.from(el.children).map((li) => {
      const t = text(li.firstElementChild);
      const d = text({ textContent: Array.from(li.childNodes).slice(2).map((n) => n.textContent).join('') });
      return esc(t) + (d ? ' — ' + esc(d) : '');
    }))];
    // вложенные блоки (абзац, заголовок, список) переносятся как есть и сами проверяются по набору (restrictBlocks → walk)
    case 'facts': return Array.from(el.children).map((li) => {
      const t = text(li.firstElementChild);
      const d = text({ textContent: Array.from(li.childNodes).slice(2).map((n) => n.textContent).join('') });
      return p(esc(t) + (d ? ' — ' + esc(d) : ''));
    }).filter((n) => n.textContent.trim());
    case 'proscons': return Array.from(el.children).flatMap((card) => {
      const out = [];
      const t = text(card.firstElementChild);
      if (t) out.push(p('<strong>' + esc(t) + '</strong>'));
      const ul = card.querySelector(':scope > ul');
      if (ul) out.push(list('ul', Array.from(ul.children).map((li) => li.innerHTML).filter((h) => h.replace(/<br>/g, '').trim())));
      return out;
    });
    case 'blockquote': return Array.from(el.children).filter((c) => c.tagName === 'P' && !c.classList.contains('ted-author')).map((c) => textNodesOf(c, doc));
    case 'pre': return [p(esc(el.textContent).replace(/\n/g, '<br>'))];
    case 'ul': case 'ol': return Array.from(el.children).map((li) => textNodesOf(li, doc));
    // картинка из старой статьи (<figure> без класса, в редакторе — HTML-блок): подпись — абзацем,
    // как на сервере и у блока «Изображение» (28.11); прочий HTML-блок исчезает
    case 'raw': case 'figure': {
      const fig = el.tagName === 'FIGURE' ? el : el.querySelector(':scope > figure');
      if (!fig || !fig.querySelector('img')) return kind === 'raw' ? [] : [textNodesOf(el, doc)];
      const t = text(fig.querySelector('figcaption'));
      return t ? [p(esc(t))] : [];
    }
    default:
      if (/^h[2-6]$/.test(kind)) return [textNodesOf(el, doc)];
      return [textNodesOf(el, doc)];
  }
}

/**
 * Привести блоки корня (элемента или фрагмента) к набору разрешённых: запрещённые превращаются в обычный текст,
 * цветной фон снимается, если он не разрешён. Вызывается при загрузке, вставке и сохранении — запрещённое не пролезает ни одним путём.
 */
function restrictBlocks(root, set, doc = document) {
  if (!set) return root;
  const stripBg = (el) => {
    if (set.has('background') || !el.classList) return;
    for (const n of BG_NAMES) el.classList.remove(`ted-bg-${n}`);
    if (!el.className) el.removeAttribute('class');
  };
  const walk = (el, depth) => {
    const kind = restrictKind(el);
    if (set.has(kind)) { stripBg(el); return [el]; }
    if (depth > 4) { const p = doc.createElement('p'); p.textContent = el.textContent; return p.textContent.trim() ? [p] : []; }
    return degradeBlock(el, kind, doc).flatMap((n) => (n.nodeType === 1 ? walk(n, depth + 1) : [n]));
  };
  for (const el of Array.from(root.children)) {
    const replacement = walk(el, 0);
    if (replacement.length === 1 && replacement[0] === el) continue;
    el.replaceWith(...replacement);
  }
  // вложенные блоки (решение 22.11): запрещённый блок внутри разрешённого (абзаца, пункта, ответа аккордеона) тоже превращается в текст,
  // а «сырые» фрейм, видео, таблица, картинка живут только внутри своего блока — то же на сервере (Presets::restrict)
  const check = (c, depth) => {
    const def = defOf(c);
    if (def) {
      if (NESTED_FREE.has(def.type) || set.has(def.type)) { stripBg(c); inner(c, depth); return; }
      const out = depth > 8 ? [] : degradeBlock(c, def.type, doc);
      if (NESTED_INLINE.test(c.parentElement ? c.parentElement.tagName : '')) {
        const t = out.map((n) => n.textContent.trim()).filter(Boolean).join(' ');
        c.replaceWith(...(t ? [doc.createTextNode(t)] : []));
        return;
      }
      c.replaceWith(...out);
      for (const n of out) if (n.nodeType === 1) check(n, depth + 1);
      return;
    }
    if (!ownedNested(c)) { const kids = Array.from(c.childNodes); c.replaceWith(...kids); for (const k of kids) if (k.nodeType === 1) check(k, depth + 1); return; }
    stripBg(c);
    inner(c, depth);
  };
  const inner = (el, depth) => { for (const c of Array.from(el.children)) check(c, depth + 1); };
  for (const el of Array.from(root.children)) inner(el, 0);
  return root;
}

// Вложенные проверки набора: списки — обычный текст (внутри плюсов-минусов, содержания, пунктов).
// Внутри текстового блока, выноски и контейнера — только оформление текста и своя разметка блока (теги из block.json → html и образца
// меню); чужой «сырой» тег (фрейм, видео, таблица, картинка) разворачивается в свой текст. Блок с собственной разметкой (медиа, таблица…) — как есть.
const NESTED_FREE = new Set(['p', 'ul', 'ol']);
const NESTED_INLINE = /^(P|H[1-6]|SUMMARY|A|STRONG|B|EM|I|U|S|SPAN|CODE|SUB|SUP|MARK|SMALL)$/;
const PHRASING = new Set(['a', 'strong', 'b', 'em', 'i', 'u', 's', 'code', 'sub', 'sup', 'mark', 'small', 'span', 'br', 'wbr', 'abbr', 'q']);
const OWN_TAGS = new Map();
function ownTags(def) {
  if (OWN_TAGS.has(def.type)) return OWN_TAGS.get(def.type);
  const tags = new Set(Object.keys(def.html || {}));
  const sample = def.menu && def.menu.sample;
  if (sample && typeof document !== 'undefined') {
    const t = document.createElement('template');
    t.innerHTML = sample;
    for (const e of t.content.querySelectorAll('*')) tags.add(e.tagName.toLowerCase());
  }
  OWN_TAGS.set(def.type, tags);
  return tags;
}
/** Элемент без своего вида на своём месте: у блока с собственной разметкой — любой; у текстового, выноски, контейнера — оформление текста и своя разметка. */
function ownedNested(c) {
  const tag = c.tagName.toLowerCase();
  for (let a = c.parentElement; a; a = a.parentElement) {
    const d = defOf(a);
    if (!d) continue;
    if (!d.text && d.degrade !== 'children' && !d.container) return true;
    return PHRASING.has(tag) || ownTags(d).has(tag);
  }
  return PHRASING.has(tag);
}

// ---------------------------------------------------------------------------
// Маркеры курсора: переживают перенос узлов между блоками
// ---------------------------------------------------------------------------

function insertMarkers(root) {
  const range = getRange(root);
  if (!range) return null;
  const doc = root.ownerDocument;
  const end = doc.createElement('span');
  end.setAttribute('data-tedui-m', 'e');
  const start = doc.createElement('span');
  start.setAttribute('data-tedui-m', 's');
  const r2 = range.cloneRange();
  r2.collapse(false);
  r2.insertNode(end);
  const r1 = range.cloneRange();
  r1.collapse(true);
  r1.insertNode(start);
  return { start, end };
}

function restoreMarkers(root, markers) {
  if (!markers) return;
  const doc = root.ownerDocument;
  const range = doc.createRange();
  const point = (m) => {
    if (!m.isConnected || !root.contains(m)) return null;
    const parent = m.parentNode;
    const index = Array.prototype.indexOf.call(parent.childNodes, m);
    parent.removeChild(m);
    return { parent, index };
  };
  const s = point(markers.start);
  const e = point(markers.end);
  root.querySelectorAll('[data-tedui-m]').forEach((m) => m.remove());
  if (!s) return;
  try {
    range.setStart(s.parent, Math.min(s.index, s.parent.childNodes.length));
    if (e && !(e.parent === s.parent && e.index < s.index)) range.setEnd(e.parent, Math.min(e.index, e.parent.childNodes.length));
    else range.collapse(true);
  } catch (err) {
    return;
  }
  const sel = doc.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

function withMarkers(root, fn) {
  const markers = insertMarkers(root);
  try {
    fn();
  } finally {
    restoreMarkers(root, markers);
  }
}

// ---------------------------------------------------------------------------
// Превращение блоков
// ---------------------------------------------------------------------------

// Блок → «строки» (массивы узлов) для пересборки в новый тип
function toLines(block) {
  const doc = block.ownerDocument;
  const type = blockType(block);
  const lines = [];

  const fromInline = (el) => {
    const nodes = [];
    for (const c of Array.from(el.childNodes)) {
      if (c.nodeType === 1 && (c.tagName === 'UL' || c.tagName === 'OL')) continue;
      nodes.push(c);
    }
    return nodes;
  };

  if (type === 'ul' || type === 'ol') {
    const walk = (list) => {
      for (const li of Array.from(list.children)) {
        lines.push(fromInline(li));
        for (const nested of li.querySelectorAll(':scope > ul, :scope > ol')) walk(nested);
      }
    };
    walk(block);
  } else if (type === 'blockquote') {
    for (const c of Array.from(block.childNodes)) {
      if (c.nodeType === 1 && c.tagName === 'P') lines.push(fromInline(c));
      else if (c.textContent.trim() || c.nodeName === 'SPAN') lines.push([c]);
    }
  } else if (type === 'pre') {
    const marker = block.querySelector('[data-tedui-m]');
    const text = block.textContent;
    text.split('\n').forEach((line, i) => {
      const nodes = [doc.createTextNode(line)];
      if (i === 0 && marker) nodes.unshift(marker);
      lines.push(nodes);
    });
  } else {
    lines.push(fromInline(block));
  }
  return lines.length ? lines : [[]];
}

function fill(el, nodes) {
  for (const n of nodes) el.appendChild(n);
  if (!el.textContent && !el.querySelector('br')) el.appendChild(el.ownerDocument.createElement('br'));
  return el;
}

function alignOf(block) {
  return Array.from(block.classList).filter((c) => /^ted-(align|bg|tc)-/.test(c));   // выравнивание, фон и цвет текста (1.0.4) переходят в новый вид
}

/**
 * Превратить блоки в тип type (p, h2…h6, ul, ol, blockquote, pre).
 * Повторное применение списка/цитаты к таким же блокам — снимает их.
 */
function convertBlocks(root, blocks, type) {
  blocks = blocks.filter((b) => {
    const t = blockType(b);
    return t && t !== 'raw' && !isObjectBlock(b);
  });
  if (!blocks.length) return;
  const doc = root.ownerDocument;

  const allSame = blocks.every((b) => kindOf(b) === type);
  // повторное применение списка / цитаты / чек-листа к тем же блокам снимает их (превращает в абзацы)
  if (allSame && (type === 'ul' || type === 'ol' || type === 'blockquote' || type === 'checklist' || type === 'steps')) type = 'p';
  else if (allSame && /^(p|h[2-6]|pre)$/.test(type)) return;

  withMarkers(root, () => {
    const align = alignOf(blocks[0]);
    const lines = [];
    for (const b of blocks) lines.push(...toLines(b));
    const created = [];

    if (type === 'ul' || type === 'ol' || type === 'checklist') {
      const list = doc.createElement(type === 'checklist' ? 'ul' : type);
      if (type === 'checklist') list.classList.add('ted-checklist');
      for (const line of lines) list.appendChild(fill(doc.createElement('li'), line));
      created.push(list);
    } else if (type === 'steps') {
      // каждая строка — шаг: заголовок жирным (описание добавляется Shift+Enter)
      // пустой абзац → блок как в макете state=empty: четыре шага с заглушками
      if (lines.every((l) => !l.some((n) => (n.textContent || '').trim()))) {
        // курсор (метки выделения) — в заголовок шага, а не в конец блока: иначе он вставал в описание (заказчик 30.11)
        const steps = emptyStepsBlock(doc);
        const title = steps.querySelector('li > strong');
        const marks = lines.flat().flatMap((n) => (n.nodeType === 1 ? (n.hasAttribute('data-tedui-m') ? [n] : [...n.querySelectorAll('[data-tedui-m]')]) : []));
        for (const m of marks.reverse()) title.insertBefore(m, title.firstChild);
        created.push(steps);
      } else {
      const ol = doc.createElement('ol');
      ol.classList.add('ted-steps');
      for (const line of lines) {
        const li = doc.createElement('li');
        const title = doc.createElement('strong');
        for (const n of line) title.appendChild(n);
        if (!title.textContent && !title.querySelector('br')) title.appendChild(doc.createElement('br'));
        li.appendChild(title);
        ol.appendChild(li);
      }
      created.push(ol);
      }
    } else if (type === 'blockquote') {
      const bq = doc.createElement('blockquote');
      for (const line of lines) bq.appendChild(fill(doc.createElement('p'), line));
      created.push(bq);
    } else if (type === 'pre') {
      const pre = doc.createElement('pre');
      lines.forEach((line, i) => {
        if (i) pre.appendChild(doc.createTextNode('\n'));
        for (const n of line) {
          if (n.nodeType === 1 && n.hasAttribute('data-tedui-m')) pre.appendChild(n);
          else if (n.nodeName === 'BR') pre.appendChild(doc.createTextNode('\n'));
          else pre.appendChild(doc.createTextNode(n.textContent));
          // маркеры внутри строчных элементов не теряем
          if (n.nodeType === 1 && !n.hasAttribute('data-tedui-m')) n.querySelectorAll('[data-tedui-m]').forEach((m) => pre.appendChild(m));
        }
      });
      // блок кода: <pre><code data-nums> — шапка с языком и номера строк по умолчанию
      const code = doc.createElement('code');
      while (pre.firstChild) code.appendChild(pre.firstChild);
      if (!code.textContent.replace(/\n/g, '')) Array.from(code.childNodes).forEach((n) => { if (n.nodeType === 3) n.remove(); });   // пустой абзац: <br> не должен стать переносом строки
      if (!code.textContent) code.appendChild(doc.createElement('br'));
      pre.setAttribute('data-nums', '1');
      pre.appendChild(code);
      created.push(pre);
    } else {
      for (const line of lines) created.push(fill(doc.createElement(type), line));
    }

    if (align && align.length && type !== 'pre') for (const el of created) el.classList.add(...align);

    const anchor = blocks[0];
    for (const el of created) anchor.parentNode.insertBefore(el, anchor);   // и в теле контейнера (ответ аккордеона)
    for (const b of blocks) b.remove();
  });
}

function setAlign(blocks, align) {
  for (const b of blocks) {
    const t = blockType(b);
    if (!t || t === 'raw' || t === 'pre' || isObjectBlock(b)) continue;
    if (!alignAllowed(b)) continue;
    b.classList.remove('ted-align-center', 'ted-align-right');
    if (align === 'center' || align === 'right') b.classList.add(`ted-align-${align}`);
    if (!b.className) b.removeAttribute('class');
  }
}

// У чек-листа и шагов выравнивания нет (чек-бокс и номер всегда слева): класс не сохраняется, команда и кнопка недоступны
const NO_ALIGN_KINDS = new Set(['checklist', 'steps']);
function alignAllowed(b) {
  const ad = b && b.nodeType === 1 ? defOf(b) : null;
  if (ad && ad.canAlign && !ad.canAlign(b)) return false;   // блок из реестра решает сам (баннер кнопки — на всю ширину)
  return !(b && NO_ALIGN_KINDS.has(kindOf(b)));
}

function alignOfBlock(b) {
  if (!b || !b.classList) return 'left';
  if (b.classList.contains('ted-align-center')) return 'center';
  if (b.classList.contains('ted-align-right')) return 'right';
  return 'left';
}

// Цветной фон (подложка): палитры сайта gray / color1 / color2 → класс ted-bg-<имя>
const BG_NAMES = ['gray', 'color1', 'color2', 'error', 'alert', 'success'];

// Блоки со своим видом (чек-лист, шаги, плюсы и минусы): цветной фон запрещён; выноска и цифры красятся целиком
const NO_BG_KINDS = new Set(['checklist', 'steps']);
function bgAllowed(b) {
  const bd = b && b.nodeType === 1 ? defOf(b) : null;
  if (bd && bd.toolbar && bd.toolbar.bg === false) return false;   // block.json → toolbar.bg
  if (bd && bd.canBg && !bd.canBg(b)) return false;   // блок из реестра решает сам
  return !(b && NO_BG_KINDS.has(kindOf(b)));
}

function setBg(blocks, name) {
  for (const b of blocks) {
    const t = blockType(b);
    if (!t || t === 'raw') continue;
    // код и объекты (разделитель, кнопка, товар) — только если блок сам разрешил фон (canBg, 1.0.4)
    const bd = defOf(b);
    if ((t === 'pre' || isObjectBlock(b)) && !(bd && bd.canBg && bd.canBg(b))) continue;
    if (!bgAllowed(b)) continue;
    for (const n of BG_NAMES) b.classList.remove(`ted-bg-${n}`);
    if (BG_NAMES.includes(name)) b.classList.add(`ted-bg-${name}`);
    if (!b.className) b.removeAttribute('class');
  }
}

function bgOfBlock(b) {
  if (!b || !b.classList) return '';
  return BG_NAMES.find((n) => b.classList.contains(`ted-bg-${n}`)) || '';
}

// Цвет текста (меню «Цвет» → «Текст», 1.0.4): класс ted-tc-<имя> на блоке или <mark class="ted-tc-<имя>"> на выделении.
// «Стандартный» снимает цвет с блока; внутри цветного блока выделение «Стандартным» — mark ted-tc-gray.
// Заголовки того же цвета — на ступень сильнее (светлая darker, тёмная lighter) — в стилях (content.css).
const TC_NAMES = ['color1', 'color2', 'error', 'alert', 'success'];

/** Можно ли красить текст блока: не код, не сырой HTML, не объект; блок из реестра решает сам (block.json → toolbar.tc, canTc). */
function tcAllowed(b) {
  if (!b || b.nodeType !== 1) return false;
  const t = blockType(b);
  if (!t || t === 'raw') return false;
  const bd = defOf(b);
  if (bd && bd.toolbar && bd.toolbar.tc === false) return false;
  if (bd && bd.canTc) return !!bd.canTc(b);   // блок решает сам (баннер, товар — да; карточки — нет)
  return !(t === 'pre' || isObjectBlock(b));
}

function setTc(blocks, name) {
  for (const b of blocks) {
    if (!tcAllowed(b)) continue;
    for (const n of TC_NAMES) b.classList.remove(`ted-tc-${n}`);
    if (TC_NAMES.includes(name)) b.classList.add(`ted-tc-${name}`);
    if (!b.className) b.removeAttribute('class');
  }
}

function tcOfBlock(b) {
  if (!b || !b.classList) return '';
  return TC_NAMES.find((n) => b.classList.contains(`ted-tc-${n}`)) || '';
}

// ---------------------------------------------------------------------------
// Нормализация DOM редактора после ввода
// ---------------------------------------------------------------------------

const INLINE_ROOT = /^(#text|B|STRONG|I|EM|U|S|STRIKE|DEL|CODE|A|SPAN|FONT|SUB|SUP|BR|MARK|SMALL|BIG)$/;

/** Большой код (от CODE_SPLIT_LINES строк) держим по строке в текстовом узле: Firefox рисует подсветку (CSS Highlight)
 *  квадратично от числа диапазонов в одном узле — 2000 строк одним узлом ~1 с на каждую отрисовку, по строкам ~40 мс.
 *  Пока курсор в коде, узлы не трогаем (курсор не сбивается); меньший код — одним узлом, как раньше. */
const CODE_SPLIT_LINES = 200;
function splitCodeLines(code, doc) {
  const nodes = code.childNodes;
  if (!nodes.length || ![...nodes].every((n) => n.nodeType === 3)) return;
  const text = code.textContent;
  const lines = (text.match(/\n/g) || []).length + 1;
  if (lines < CODE_SPLIT_LINES) { if (nodes.length > 1) code.normalize(); return; }
  const sel = document.getSelection();
  if (sel && sel.rangeCount && code.contains(sel.anchorNode)) return;
  const parts = text.split(/(?<=\n)/);
  if (nodes.length === parts.length && parts.every((p, i) => nodes[i].data === p)) return;
  code.replaceChildren(...parts.map((p) => doc.createTextNode(p)));
}

/**
 * Порядок после набора буквы в обычном абзаце или заголовке: только этот блок, а не вся статья (на 300 блоках полный
 * проход — ~4,5 мс на символ, 28.11). Возвращает false, если короткого пути нет — тогда нужен normalizeRoot.
 */
// Письмо справа налево (29.11, «само по тексту»): блок с ивритом, арабским, персидским получает dir="auto" — браузер
// сам берёт направление по первой сильной букве (абзац на иврите — справа, русский — как был). Без таких букв атрибута нет:
// у русских и английских статей HTML не меняется. dir="rtl" / "ltr", поставленные вручную или опцией, не трогаем.
const RTL_CHARS = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFE]/;   // иврит, арабский, сирийский, тана и их формы
const DIR_TARGETS = ':scope > :is(p, h2, h3, h4, h5, h6, blockquote, ul, ol, figure), li, td, th, summary, dt, dd, figcaption, blockquote > p';

/**
 * dir у блока с буквами письма справа налево; у остальных снимаем. Цитата и список: dir="auto" у них не смотрит в абзацы
 * и пункты со своим dir, поэтому направление считаем сами по первой букве текста: иврит или арабский первым — dir="rtl"
 * (линия цитаты и маркеры списка — справа), иначе атрибута нет.
 */
function markDirection(el) {
  const dir = el.getAttribute('dir');
  if (/^(BLOCKQUOTE|UL|OL|FIGURE)$/.test(el.tagName)) {   // FIGURE — таблица: столбцы справа налево
    const first = /\p{L}/u.exec(el.textContent);
    const rtl = !!first && RTL_CHARS.test(first[0]);
    if (rtl && dir !== 'rtl') el.setAttribute('dir', 'rtl');
    else if (!rtl && dir) el.removeAttribute('dir');
    return;
  }
  const rtl = RTL_CHARS.test(el.textContent);
  if (rtl && !dir) el.setAttribute('dir', 'auto');
  else if (!rtl && dir === 'auto') el.removeAttribute('dir');
}

function markDirections(root) {
  if (!RTL_CHARS.test(root.textContent) && !root.querySelector('[dir="auto"], :scope > :is(blockquote, ul, ol, figure)[dir]')) return;   // обычная статья — без прохода
  for (const el of root.querySelectorAll(DIR_TARGETS)) if (!el.closest('.ted-ui-raw, pre, [contenteditable="false"]')) markDirection(el);
}

function normalizeTyped(root, block) {
  if (!block || block.parentNode !== root || !/^(P|H[2-6])$/.test(block.tagName) || block.classList.contains('ted-ui-raw')) return false;
  if (defOf(block) && defOf(block).normalize) return false;
  // строчное содержимое или комментарий прямо в корне — это полный проход
  for (let n = root.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === 8 || (n.nodeType === 3 && n.data.trim()) || (n.nodeType === 1 && INLINE_ROOT.test(n.nodeName.toUpperCase()))) return false;
  }
  for (const el of Array.from(block.querySelectorAll('span, font'))) {
    if (el.closest('[contenteditable="false"]') || el.hasAttribute('data-tedui-m')) continue;
    el.replaceWith(...el.childNodes);
  }
  for (const el of Array.from(block.querySelectorAll('[style]'))) if (!el.closest('[contenteditable="false"]')) el.removeAttribute('style');
  if (block.hasAttribute('style')) block.removeAttribute('style');
  if (!block.firstChild) block.appendChild(root.ownerDocument.createElement('br'));
  markDirection(block);
  return true;
}

function normalizeRoot(root) {
  const doc = root.ownerDocument;
  let changed = false;
  let para = null;

  for (const node of Array.from(root.childNodes)) {
    const name = node.nodeName.toUpperCase();

    if (node.nodeType === 3 && !node.data.trim() && !para) {
      node.remove();
      continue;
    }
    if (node.nodeType === 8) {
      node.remove();
      continue;
    }
    if (node.nodeType === 3 || INLINE_ROOT.test(name)) {
      // строчное содержимое прямо в корне → в абзац
      if (name === 'BR' && !para) {
        node.remove();
        changed = true;
        continue;
      }
      if (!para) {
        para = doc.createElement('p');
        root.insertBefore(para, node);
      }
      para.appendChild(node);
      changed = true;
      continue;
    }
    para = null;

    if (node.nodeType !== 1) continue;
    if (node.matches('.ted-ui-raw') || isWrap(node)) continue;
    // блок из реестра приводит свою форму правки к порядку сам (blocks/<тип>/<тип>.js → normalize)
    const nd = defOf(node);
    if (nd && nd.normalize) {
      if (nd.normalize(node, doc)) changed = true;
      continue;
    }

    if (name === 'DIV' || name === 'H1') {
      // Chrome иногда создаёт <div> вместо <p>
      const el = doc.createElement(name === 'H1' ? 'h2' : 'p');
      while (node.firstChild) el.appendChild(node.firstChild);
      if (node.className) el.className = node.className;
      node.replaceWith(el);
      changed = true;
      continue;
    }
    if (!isBlockTag(name)) {
      node.replaceWith(makeRaw(node, doc));
      changed = true;
    }
  }

  // мусор, который оставляет браузер при склейке блоков
  // код с токенами подсветки — сразу в чистый текст одним присваиванием: снимать тысячи span по одному — тысячи перестроек
  // текста (код на 2000 строк грузился 20 с в Safari). С маркерами курсора — ниже, по одному (их мало: идёт правка)
  for (const code of root.querySelectorAll('pre > code')) {
    if (!code.children.length || code.closest('.ted-ui-raw') || code.querySelector('[data-tedui-m]') || code.querySelector(':scope > br')) continue;
    code.textContent = code.textContent;
    changed = true;
  }
  for (const el of Array.from(root.querySelectorAll('span, font'))) {
    if (el.closest('.ted-ui-raw, [contenteditable="false"]') || el.hasAttribute('data-tedui-m')) continue;   // нередактируемый снимок (карточка) со своими span
    el.replaceWith(...el.childNodes);
    changed = true;
  }
  for (const el of Array.from(root.querySelectorAll('[style]'))) {
    // нередактируемые части блоков (полоса прогресса содержания и т. п.): их положение задаёт сам блок, при наборе не сбрасываем
    if (el.closest(`.ted-ui-raw, [contenteditable="false"], ${wrapSelector()}`)) continue;
    el.removeAttribute('style');
    changed = true;
  }

  markDirections(root);

  // пустые блоки должны содержать <br>, чтобы в них можно было поставить курсор
  for (const el of root.querySelectorAll(':scope > p, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6, :scope > pre, li, blockquote > p')) {
    if (!el.firstChild) {
      el.appendChild(doc.createElement('br'));
      changed = true;
    }
  }

  // пустой список/цитата → абзац
  for (const el of root.querySelectorAll(':scope > ul, :scope > ol, :scope > blockquote')) {
    if (!el.children.length) {
      const p = doc.createElement('p');
      p.appendChild(doc.createElement('br'));
      el.replaceWith(p);
      changed = true;
    }
  }

  // всегда есть куда поставить курсор
  const last = root.lastElementChild;
  if (!last || /^(HR|PRE)$/.test(last.tagName) || last.classList.contains('ted-ui-raw') || !!(defOf(last) && (defOf(last).caretBelow || defOf(last).lineAfter)) || (last.parentNode === root && !root.classList.contains('ted-ui-host') && isContainer(last))) {
    const p = doc.createElement('p');
    p.appendChild(doc.createElement('br'));
    root.appendChild(p);
    changed = true;
  }
  // пустой пункт чек-листа не бывает отмеченным (при Enter браузер копирует класс предыдущего пункта)
  for (const li of root.querySelectorAll('ul.ted-checklist > li.ted-checked')) {
    if (!li.textContent.replace(/[​\s]/g, '')) li.classList.remove('ted-checked');
  }
  // у блоков со своим видом цветного фона нет (остаётся от превращения или вставки)
  for (const el of root.querySelectorAll(':scope > [class*="ted-bg-"]')) {
    if (bgAllowed(el)) continue;
    for (const n of BG_NAMES) el.classList.remove(`ted-bg-${n}`);
    if (!el.className) el.removeAttribute('class');
    changed = true;
  }
  // у чек-листа и шагов выравнивания нет (остаётся от превращения или вставки)
  for (const el of root.querySelectorAll(':scope > [class*="ted-align-"]')) {
    if (alignAllowed(el)) continue;
    el.classList.remove('ted-align-center', 'ted-align-right');
    if (!el.className) el.removeAttribute('class');
    changed = true;
  }
  // шаги: у каждого пункта заголовок, <br> и описание (в описании — нулевой пробел, если оно пустое)
  for (const li of root.querySelectorAll('ol.ted-steps > li, ul.ted-facts > li')) {
    if (li.closest('.ted-ui-raw')) continue;
    if (fixStepItem(li, doc)) changed = true;
    // нулевой пробел лишний, когда в описании есть текст
    const sep = li.firstElementChild && li.firstElementChild.nextSibling;
    const d = sep && sep.nextSibling;
    if (d && d.nodeType === 3 && d.data.length > 1 && d.data.startsWith(ZWSP)) {
      const sel = document.getSelection();
      const keep = sel && sel.rangeCount && sel.anchorNode === d ? sel.anchorOffset - 1 : null;
      d.data = d.data.slice(1);
      if (keep !== null && keep >= 0) sel.collapse(d, keep);
      changed = true;
    }
  }
  // плюсы и минусы: починка структуры (после вложенного списка, вынесенного пункта, разбитой карточки):
  // карточка без класса сливается с предыдущей; вложенные списки в пунктах раскрываются в обычные пункты
  for (const pc of root.querySelectorAll(':scope > ul.ted-proscons')) {
    for (const card of [...pc.children]) {
      if (card.tagName !== 'LI') { card.remove(); changed = true; continue; }
      if (!card.classList.contains('ted-pros') && !card.classList.contains('ted-cons')) {
        const prev = card.previousElementSibling;
        if (prev) {
          let target = prev.querySelector(':scope > ul');
          if (!target) { target = doc.createElement('ul'); prev.appendChild(target); }
          for (const item of [...card.querySelectorAll('li')]) {
            if (item.querySelector('li')) continue;
            if (item.textContent.replace(/\u200b/g, '').trim()) target.appendChild(item);
          }
          const own = [...card.childNodes].filter((n) => n.nodeType === 3 || (n.nodeType === 1 && !/^(UL|OL)$/.test(n.tagName)));
          const text = own.map((n) => n.textContent).join('').replace(/\u200b/g, '').trim();
          if (text) { const li = doc.createElement('li'); li.textContent = text; target.appendChild(li); }
          card.remove();
        } else card.classList.add(pc.querySelector(':scope > li.ted-pros') ? 'ted-cons' : 'ted-pros');
        changed = true;
      }
    }
    for (const list of pc.querySelectorAll(':scope > li > ul')) {
      for (const nested of [...list.querySelectorAll(':scope > li > ul, :scope > li > ol')]) {
        const owner = nested.parentElement;
        let at = owner;
        for (const item of [...nested.children]) { at.after(item); at = item; }
        nested.remove();
        if (!owner.textContent.replace(/\u200b/g, '').trim() && !owner.querySelector('br')) owner.appendChild(doc.createElement('br'));
        changed = true;
      }
    }
    // лишнее между заголовком и списком карточки (пустые строки, <br>) убираем
    for (const card of pc.querySelectorAll(':scope > li')) {
      for (const n of [...card.childNodes]) {
        if (n === card.firstElementChild || (n.nodeType === 1 && n.tagName === 'UL')) continue;
        if (n.nodeType === 3 && n.data.trim()) continue;
        if (n.nodeType === 1 && n.textContent.trim()) continue;
        n.remove();
        changed = true;
      }
    }
  }
  // плюсы и минусы: у карточки всегда есть заголовок (может быть пустым) и список с пунктами
  for (const card of root.querySelectorAll('ul.ted-proscons > li')) {
    const first = card.firstChild;
    if (!(first && first.nodeType === 1 && first.tagName === 'STRONG')) {
      const t = doc.createElement('strong');
      t.appendChild(doc.createElement('br'));
      card.insertBefore(t, card.firstChild);
      changed = true;
    } else if (!first.firstChild) {
      first.appendChild(doc.createElement('br'));
      changed = true;
    }
    if (!card.querySelector(':scope > ul')) {
      const inner = doc.createElement('ul');
      const item = doc.createElement('li');
      item.appendChild(doc.createElement('br'));
      inner.appendChild(item);
      card.appendChild(inner);
      changed = true;
    }
  }
  // номера строк кода и инициалы автора цитаты пересчитываются при правке текста
  // блок кода: внутри <pre> всегда <code>; подсветка в правке рисуется поверх текста, поэтому токены-<span> из загруженного HTML снимаем
  for (const pre of root.querySelectorAll(':scope > pre')) {
    if (pre.closest('.ted-ui-raw')) continue;
    const had = !!pre.querySelector(':scope > code');
    const code = ensureCode(pre, doc);
    if (!had) changed = true;
    if (code.hasAttribute('data-nums')) { code.removeAttribute('data-nums'); pre.setAttribute('data-nums', '1'); changed = true; }
    if (code.children.length && !code.querySelector('[data-tedui-m]') && !code.querySelector(':scope > br')) {
      const sel = document.getSelection();
      const keep = sel && sel.rangeCount && code.contains(sel.anchorNode) ? null : undefined;
      void keep;
      code.textContent = code.textContent;
      changed = true;
    }
    if (!code.querySelector('[data-tedui-m]')) splitCodeLines(code, doc);
    if (!pre.hasAttribute('data-lang') && !pre.hasAttribute('data-tedui-auto')) pre.setAttribute('data-tedui-auto', '');
    if (pre.hasAttribute('data-nums')) {
      const before = pre.getAttribute('data-nums');
      const n = (code.textContent.match(/\n/g) || []).length + 1;
      if (before.split('\n').length !== n || (n > 9) !== pre.hasAttribute('data-nums-d')) { setNumsAttrs(pre, n); changed = true; }
    } else if (!pre.hasAttribute('data-nonums')) {
      // номера строк по умолчанию: старый <pre> без data-nums получает их при загрузке (выключены явно — data-nonums)
      setNumsAttrs(pre, (code.textContent.match(/\n/g) || []).length + 1);
      changed = true;
    }
  }
  for (const p of root.querySelectorAll('blockquote > p.ted-author')) {
    if (fixStepItem(p, doc)) changed = true;
    const nameEl = p.querySelector('strong');
    const init = initialsOf(nameEl ? nameEl.textContent : p.textContent);
    if (p.getAttribute('data-initials') !== init) { p.setAttribute('data-initials', init); changed = true; }
  }
  return changed;
}

function emptyBlock(doc, tag = 'p') {
  const el = doc.createElement(tag);
  // список — всегда с пунктом: <ul><li><br></li></ul>, иначе получается пустой <ul>
  let inner = tag === 'ul' || tag === 'ol' ? el.appendChild(doc.createElement('li')) : el;
  if (tag === 'pre') {
    inner = el.appendChild(doc.createElement('code'));   // блок кода: шапка и номера строк по умолчанию
    el.setAttribute('data-nums', '1');
  }
  inner.appendChild(doc.createElement('br'));
  return el;
}

function isEmptyBlock(el) {
  if (!el || el.nodeType !== 1) return false;
  const t = blockType(el);
  if (t === 'raw' || isObjectBlock(el) || isContainer(el) || !!(defOf(el) && defOf(el).neverEmpty)) return false;   // пустая таблица — всё равно блок (у неё есть ручка и корзина)
  const text = el.textContent.replace(/​/g, '');
  // При преобразовании пустого абзаца его <br> становится переносом в <pre>.
  return !(t === 'pre' ? text.trim() : text).length && !el.querySelector(['img', objectSelector()].filter(Boolean).join(', '));
}

const ZWSP = '​';

/** Шаг в правке: <li><strong>заголовок</strong><br>описание</li>; пустое описание держит нулевой пробел, чтобы в нём был курсор. */
function fixStepItem(li, doc) {
  let changed = false;
  let title = li.firstChild;
  if (!(title && title.nodeType === 1 && title.tagName === 'STRONG')) {
    // старая или вставленная разметка без заголовка: заголовок пустой, всё остальное — описание
    title = doc.createElement('strong');
    title.appendChild(doc.createElement('br'));
    li.insertBefore(title, li.firstChild);
    if (li.childNodes.length > 1) li.insertBefore(doc.createElement('br'), title.nextSibling);
    changed = true;
  } else if (!title.firstChild) {
    title.appendChild(doc.createElement('br'));
    changed = true;
  }
  let sep = title.nextSibling;
  if (!(sep && sep.nodeType === 1 && sep.tagName === 'BR')) {
    sep = doc.createElement('br');
    li.insertBefore(sep, title.nextSibling);
    changed = true;
  }
  const desc = sep.nextSibling;
  if (!desc || (desc.nodeType === 1 && /^(UL|OL)$/.test(desc.tagName))) {
    li.insertBefore(doc.createTextNode(ZWSP), desc);
    changed = true;
  } else if (desc.nodeType === 3 && !desc.data) {
    // пустой текст (описание целиком ушло в новый шаг) строки не даёт — шаг ниже, и следующий наезжает (1.0.4)
    let rest = '';
    for (let n = desc.nextSibling; n && !(n.nodeType === 1 && /^(UL|OL)$/.test(n.tagName)); n = n.nextSibling) rest += n.textContent;
    if (!rest) { desc.data = ZWSP; changed = true; }
  }
  return changed;
}

/** Новый шаг: пустой заголовок и пустое описание. */
function emptyStepItem(doc) {
  const li = doc.createElement('li');
  fixStepItem(li, doc);
  return li;
}

/** Пустой блок «Шаги»: один пустой шаг с заглушками «Шаг» / «Описание шага»; следующие создаются Enter. */
function emptyStepsBlock(doc) {
  const ol = doc.createElement('ol');
  ol.classList.add('ted-steps');
  ol.appendChild(emptyStepItem(doc));
  return ol;
}

// ---- resources/js/core/yo.js ----
// Ted — ёфикатор: «е» → «ё» там, где ё не вызывает сомнений.
// Словарь встроенный (без внешних запросов) и намеренно осторожный: в него входят только корни,
// где «е» вместо «ё» не бывает во всех формах, поэтому нет «все/всё», «моем», «берем», «счета» и т. п.
// Пополняется списками ниже.

const ADJ = 'ый|ого|ому|ым|ом|ая|ой|ую|ое|ые|ых|ыми|ою';
const NOUN = '|а|у|ом|е|ы|ов|ам|ами|ах|ей|и|ь|я|ю|ем|ям|ями|ях|ка|ки|ку|кой|ке|ков|кам|ками|ках';

// Корни в форме с «ё» + набор окончаний
const ADJ_STEMS = ('зелён тёмн чёрн жёлт тёпл твёрд лёгк мёртв чётк дешёв тяжёл весёл жёстк надёжн серьёзн озёрн ёмк пёстр ' +
  'шёлков шёрстн учёбн полётн приёмн зачётн отчётн счётн мёдов лёдян лёгочн ёлочн костёрн берёзов клёнов').split(' ');
const NOUN_STEMS = ('вертолёт самолёт полёт перелёт отчёт расчёт почёт учёт зачёт приём объём подъём съём наём заём ' +
  'актёр ёлк ёрш берёз клён костёр мёд свёкр тёщ щётк учёб тётк чёлк чёрт шёпот шёлк ребёнк телёнк котёнк жеребёнк утёнк ' +
  'орлёнк ягнёнк поросёнк ёмкост плёнк серёжк лётчик дёрн').split(' ');
// Слова целиком (изменяемые формы, где «ё» не везде, и слова с «ё» в окончании)
const WORDS = ('ещё её неё моё твоё своё ничьё чьё лёд лён пёс ёж жён идёт идёшь живёт живёшь берёт берёшь несёт несёшь ведёт ведёшь ' +
  'растёт поёт пьёт даёт даёшь встаёт признаёт продаёт передаёт создаёт узнаёт ждёт ждёшь зовёт течёт печёт жмёт везёт ' +
  'придёт найдёт уйдёт пойдёт зайдёт выйдёт пройдёт подойдёт придёшь найдёшь уйдёшь пойдёшь пришёл ушёл нашёл зашёл ' +
  'прошёл подошёл дошёл вошёл шёл нёс принёс унёс привёз увёз довёз вёз привёл увёл довёл ввёл').split(' ');

const toE = (s) => s.replace(/ё/g, 'е');
const map = new Map();           // «е-форма» целиком → «ё-форма»
const prefixes = [];             // {e: 'зелен', yo: 'зелён', ends: Set}

const addWord = (w) => map.set(toE(w), w);
WORDS.forEach(addWord);
const adjEnds = new Set(ADJ.split('|'));
const nounEnds = new Set(NOUN.split('|'));
for (const s of ADJ_STEMS) prefixes.push({ e: toE(s), yo: s, ends: adjEnds });
for (const s of NOUN_STEMS) prefixes.push({ e: toE(s), yo: s, ends: nounEnds });
prefixes.sort((a, b) => b.e.length - a.e.length);

const WORD_RE = /[А-Яа-яЁё]+/g;

function keepCase(src, yo) {
  if (src === src.toUpperCase() && src.length > 1) return yo.toUpperCase();
  if (src[0] !== src[0].toLowerCase()) return yo[0].toUpperCase() + yo.slice(1);
  return yo;
}

/** Заменяет «е» на «ё» в словах из словаря. Слова, где ё уже стоит, не трогает. */
function yofy(text) {
  return text.replace(WORD_RE, (word) => {
    if (!/[еЕ]/.test(word)) return word;
    const low = word.toLowerCase();
    if (map.has(low)) return keepCase(word, map.get(low));
    for (const p of prefixes) {
      if (low.length >= p.e.length && low.startsWith(p.e) && p.ends.has(low.slice(p.e.length))) {
        return keepCase(word, p.yo + low.slice(p.e.length));
      }
    }
    return word;
  });
}

/** Добавляет слова сайта в словарь: список слов в форме с «ё» (например, ['щётка']). */
function registerYo(words) {
  for (const w of words || []) {
    const word = String(w).trim().toLowerCase();
    if (word && /ё/.test(word)) map.set(toE(word), word);
  }
}

// ---- resources/js/core/typo.js ----
// Правила разбиты на категории (TYPO_CATEGORIES): каждую можно отключить, для каждой считается число правок.
// Работает по текстовым узлам блоков, не трогает код (<code>, <pre>), адреса и слова-исключения. Регистр не меняет.

const NBSP = ' ';

/** Категории правок: id, подпись в панели. Порядок — порядок в панели. */
const TYPO_CATEGORIES = [
  { id: 'quotes', label: 'Кавычки' },
  { id: 'dashes', label: 'Тире и диапазоны' },
  { id: 'punct', label: 'Знаки препинания' },
  { id: 'spaces', label: 'Лишние пробелы' },
  { id: 'nbsp', label: 'Неразрывные пробелы' },
  { id: 'numbers', label: 'Числа и валюта' },
  { id: 'phones', label: 'Телефоны' },
  { id: 'symbols', label: 'Символы и единицы' },
  { id: 'terms', label: 'Термины' },
  { id: 'yo', label: 'Буква ё' },
];

// Короткие слова, после которых пробел должен быть неразрывным (русский)
const RU_SHORT = '(?:[А-Яа-яЁё]{1,3}|что|если|чтобы|как|так|также|или|для|без|над|под|при|про|это|все|уже|ещё|даже|либо|между|через|перед|после)';
const RU_SHORT_RE = new RegExp(`(^|[\\s${NBSP}«„("—–-])(${RU_SHORT}) +(?=\\S)`, 'gi');
// Короткие слова английского: артикли и предлоги не отрываем от следующего слова
const EN_SHORT_RE = /(^|[\s"“(])(a|an|the|of|in|on|to|at|by|or|as|is|it|if|we|my|no|so|up|do|go|he|me|us) +(?=\S)/gi;

const UNITS = '%|₽|\\$|€|руб\\.?|р\\.|коп\\.|км\\/ч|м\\/с|кг|км|мм|см|дм|мг|мл|шт\\.?|лет|года?|гг\\.|г\\.|мин\\.?|сек\\.?|ч\\.|ГБ|МБ|КБ|ТБ|Гб|Мб|Кб|dpi|px|кВт|Вт|кГц|МГц|ГГц|Гц|°C|м²|м³|см²|см³|км²|мс|мкс|м|г|л|В|А';
const RU_TAIL_UNITS = new RegExp(`(\\d) +(${UNITS})(?![\\wА-Яа-яЁё])`, 'g');

const SP = '[ \\t\\u00a0]';            // пробел или неразрывный
const MONTHS = 'январ[ьяе]|феврал[ьяе]|март[ае]?|апрел[ьяе]|ма[йяе]|июн[ьяе]|июл[ьяе]|август[ае]?|сентябр[ьяе]|октябр[ьяе]|ноябр[ьяе]|декабр[ьяе]';
const DAYS = 'понедельник|вторник|сред[аы]|четверг|пятниц[аы]|суббот[аы]|воскресень[ея]';
const ABBR_NOBREAK = '(?:г|гг|обл|ул|пр-т|пр|кв|корп|стр|д|оф|илл|рис|табл|им|пос|пл|пер|наб|тел|ст|гл|с|мкр|эт|пом|вл)';
const LEGAL = '(?:АО|ОАО|ЗАО|ООО|ПАО|ИП|НКО|ФГУП)';
const CUR_SIGN = { usd: '$', eur: '€', руб: '₽', р: '₽', rur: '₽', rub: '₽' };
const NOT_LETTER = '(?<![A-Za-zА-Яа-яЁё])';

function detectLang(text) {
  const cyr = (text.match(/[А-Яа-яЁё]/g) || []).length;
  const lat = (text.match(/[A-Za-z]/g) || []).length;
  return cyr >= lat ? 'ru' : 'en';
}

// ---------------------------------------------------------------------------
// Сравнение строк: сколько «правок» и где (для счётчиков и подсветки)
// ---------------------------------------------------------------------------

const TOKEN = /[\p{L}\p{N}]+|[\s\S]/gu;
function tokens(s) {
  const out = [];
  TOKEN.lastIndex = 0;
  for (let m = TOKEN.exec(s); m; m = TOKEN.exec(s)) out.push({ t: m[0], i: m.index });
  return out;
}

/** Отличия b от a: массив {start, end} — диапазоны символов в b. Пустой, если строки равны. */
function diffRanges(a, b) {
  if (a === b) return [];
  const A = tokens(a);
  const B = tokens(b);
  let p = 0;
  while (p < A.length && p < B.length && A[p].t === B[p].t) p += 1;
  let q = 0;
  while (q < A.length - p && q < B.length - p && A[A.length - 1 - q].t === B[B.length - 1 - q].t) q += 1;
  const a2 = A.slice(p, A.length - q);
  const b2 = B.slice(p, B.length - q);
  const n = a2.length;
  const m = b2.length;
  const posAt = (j) => (j < m ? b2[j].i : (b2[m - 1] ? b2[m - 1].i + b2[m - 1].t.length : (B[p] ? B[p].i : b.length)));
  if (!n && !m) return [];
  if (n * m > 250000) return [{ start: posAt(0), end: posAt(m) }];
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      dp[i][j] = a2[i].t === b2[j].t ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const hunks = [];
  let cur = null;
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a2[i].t === b2[j].t && dp[i][j] === dp[i + 1][j + 1] + 1) { cur = null; i += 1; j += 1; }
    else if (j < m && (i === n || dp[i][j + 1] >= dp[i + 1][j])) {
      const tk = b2[j];
      if (!cur) { cur = { start: tk.i, end: tk.i + tk.t.length }; hunks.push(cur); } else cur.end = tk.i + tk.t.length;
      j += 1;
    } else {
      if (!cur) { const pos = posAt(j); cur = { start: pos, end: pos }; hunks.push(cur); }
      i += 1;
    }
  }
  return hunks;
}

// ---------------------------------------------------------------------------
// Правила
// ---------------------------------------------------------------------------

// Устойчивые написания (СБОЛ): латинские термины работают в любом тексте, русские — только в русском
const TERMS_ANY = [
  [new RegExp(`${NOT_LETTER}master[\\s-]?card(?![A-Za-z])`, 'gi'), 'Mastercard'],
  [new RegExp(`${NOT_LETTER}google[\\s-]?pay(?![A-Za-z])`, 'gi'), 'Google Pay'],
  [new RegExp(`${NOT_LETTER}apple[\\s-]?pay(?![A-Za-z])`, 'gi'), 'Apple Pay'],
  [new RegExp(`${NOT_LETTER}wi[\\s-]?fi(?![A-Za-z])`, 'gi'), 'Wi-Fi'],
  [new RegExp(`${NOT_LETTER}e-?mail(?![A-Za-z])`, 'gi'), 'email'],
  [new RegExp(`${NOT_LETTER}qr[\\s-]?код`, 'gi'), 'QR-код'],
  [new RegExp(`${NOT_LETTER}(cvv|cvc)(2?)[\\s-]?код`, 'gi'), (m, a, b) => `${a.toUpperCase()}${b}-код`],
  [new RegExp(`${NOT_LETTER}(cvv|cvc)(?![A-Za-z0-9])`, 'gi'), (m, a) => a.toUpperCase()],
  [new RegExp(`${NOT_LETTER}push[\\s-]?(уведомлени)`, 'gi'), 'Push-$1'],
];
const TERMS_RU = [
  [/(?<![А-Яа-яЁё])пин[\s-]?код/gi, 'ПИН-код'],
  [/(?<![А-Яа-яЁё])сим[\s-]?карт/gi, 'сим-карт'],
  [/(?<![А-Яа-яЁё])смс(?![А-Яа-яЁё])/gi, 'СМС'],
  [/(?<![А-Яа-яЁё])офф?-?лайн/gi, 'офлайн'],
  [/(?<![А-Яа-яЁё])он-?лайн/gi, 'онлайн'],
  [/(?<![А-Яа-яЁё])мск(?![А-Яа-яЁё])/gi, 'мск'],
];

const escapeRe = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function terms(s, ru, extra) {
  for (const [re, to] of TERMS_ANY) s = s.replace(re, to);
  if (ru) for (const [re, to] of TERMS_RU) s = s.replace(re, to);
  // свои термины сайта: [что, как] — строка (слово целиком, без учёта регистра) или RegExp
  for (const [from, to] of extra || []) {
    const re = from instanceof RegExp ? from : new RegExp(`(?<![\\p{L}\\d])${escapeRe(String(from))}(?![\\p{L}\\d])`, 'giu');
    s = s.replace(re, to);
  }
  return s;
}

const groupThousands = (digits) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);

/** Валюта и числа перед ней (СБОЛ): ₽ $ €, группы по тысячам, запятая, копейки, тыс. / млн / млрд / трлн. */
function currency(s) {
  const unit = '(?:тыс\\.|(?:млн|млрд|трлн)\\.?)';
  // знак впереди: «$ 109», «$109» → «109 $»
  s = s.replace(new RegExp(`([$€₽])${SP}*(\\d+(?:[\\u00a0 ]\\d{3})*(?:[.,]\\d+)?)`, 'g'), '$2 $1');
  // копейки сливаем: «45 руб. 5 коп.» → «45,05 ₽»
  s = s.replace(new RegExp(`(\\d+)${SP}*(?:руб\\.?|р\\.|₽)${SP}*(\\d{1,2})${SP}*коп\\.?(?![А-Яа-яЁё])`, 'gi'), (m, r, k) => `${r},${k.padStart(2, '0')} ₽`);
  // слова-валюты → знак
  s = s.replace(new RegExp(`(\\d|${unit})${SP}*(usd|eur|rur|rub|руб(?:лей|ля|ль)?\\.?|р\\.|р)(?![A-Za-zА-Яа-яЁё0-9])`, 'gi'), (m, a, w) => {
    const key = w.toLowerCase().replace(/\.$/, '').replace(/^руб.*/, 'руб');
    return `${a} ${CUR_SIGN[key] || w}`;
  });
  // знак после числа через неразрывный пробел
  s = s.replace(new RegExp(`(\\d|${unit})${SP}*([$€₽])`, 'g'), '$1 $2');
  // тыс. — с точкой, млн / млрд / трлн — без
  s = s.replace(/(\d)[\s ]*тыс\.?(?![А-Яа-яЁё])/gi, '$1 тыс.');
  s = s.replace(/(\d)[\s ]*(млн|млрд|трлн)\.?(?![А-Яа-яЁё])/gi, '$1 $2');
  // группы тысяч и запятая — только у сумм
  s = s.replace(new RegExp(`(?<![\\d.,])(\\d+(?:[\\u00a0 ]\\d{3})*)(?:[.,](\\d{1,2}))?(?=\\u00a0(?:${unit}\\u00a0)?[$€₽])`, 'g'),
    (m, int, frac) => groupThousands(int.replace(/[  ]/g, '')) + (frac ? `,${frac}` : ''));
  // процент без пробела
  s = s.replace(/(\d)[ \t ]+%/g, '$1%');
  return s;
}

/** Телефоны (СБОЛ): 8 800 555-55-50, +7 495 500-55-50, +7 4212 79-40-35. */
function phones(s, keep) {
  const hold = (m) => { keep.push(m); return `\u0001${keep.length - 1}\u0002`; };
  const four = /(?<![\d])(?:\+7|8)[\s-]*\(?(\d{4})\)?[\s ]+(\d{2})-(\d{2})-(\d{2})(?!\d)/g;
  s = s.replace(four, (m, a, b, c, d) => hold(`+7 ${a} ${b}-${c}-${d}`));
  const gen = /(?<![\d])(\+7|8|7)[\s-]*\(?(\d{3})\)?[\s-]*(\d{3})[\s-]*(\d{2})[\s-]*(\d{2})(?!\d)/g;
  return s.replace(gen, (m, p, a, b, c, d) => hold(a === '800' ? `8 800 ${b}-${c}-${d}` : `+7 ${a} ${b}-${c}-${d}`));
}

/** Символы, единицы, стрелки, дроби. */
function symbols(s) {
  s = s.replace(/\(c\)/gi, '©').replace(/\(r\)/gi, '®').replace(/\(tm\)/gi, '™');
  s = s.replace(/\+-/g, '±');
  s = s.replace(/(?<=\s|^)->(?=\s|$)/g, '→').replace(/(?<=\s|^)<-(?=\s|$)/g, '←');
  s = s.replace(/(?<=\s)!=(?=\s)/g, '≠').replace(/(?<=\s)<=(?=\s)/g, '≤').replace(/(?<=\s)>=(?=\s)/g, '≥');
  // 1920x1080 и 5 x 3 → ×  (0x1F не трогаем)
  s = s.replace(/(?<!\b0)(?<=\d)[xх](?=\d)/g, '×');
  s = s.replace(/(?<=\d) [xх] (?=\d)/g, ' × ');
  // дроби
  s = s.replace(/(?<![\d/.,])1\/2(?![\d/])/g, '½').replace(/(?<![\d/.,])1\/4(?![\d/])/g, '¼').replace(/(?<![\d/.,])3\/4(?![\d/])/g, '¾')
    .replace(/(?<![\d/.,])1\/3(?![\d/])/g, '⅓').replace(/(?<![\d/.,])2\/3(?![\d/])/g, '⅔');
  // градусы: «20 C», «20°С» → «20 °C» (латинская C)
  s = s.replace(/(\d)[ \t ]*[°º˚][ \t ]*([CFСсf])(?![A-Za-zА-Яа-яЁё])/g, (m, d, u) => `${d} °${u === 'С' || u === 'с' || u === 'C' ? 'C' : u.toUpperCase()}`);
  // квадратные и кубические единицы: 20 м2 → 20 м²
  s = s.replace(/(\d[ \t ]*)(мм|см|дм|км|м|га)([23])(?![\dA-Za-zА-Яа-яЁё])/g, (m, pre, u, p) => `${pre}${u}${p === '2' ? '²' : '³'}`);
  return s;
}

/** Тире: между словами, в начале строки и предложения, диапазоны. */
function dashes(s, ru) {
  // минус перед числом (решение 22.11: только перед числом): «-5 °C», «(-3)», «= -2,5» → «−5»; дефис между буквами и цифрами не трогаем
  s = s.replace(/(^|[\s(=:;«"„])-(?=\d)/g, '$1−');
  s = s.replace(/([^\s-])\s+(?:--|-|–|—)\s+(?=\S)/g, `$1${ru ? NBSP : ' '}— `);
  s = s.replace(/(\S)--(\S)/g, '$1—$2');
  if (!ru) return s;
  // в начале строки и предложения: «— » с неразрывным пробелом
  s = s.replace(/^[ \t]*(?:--|-|–|—)(?:[ \t ]+|(?=[А-Яа-яЁё«„"]))/, '— ');
  s = s.replace(/([.!?…])[ \t]+(?:--|-|–|—)[ \t ]+(?=[А-ЯЁ«„"])/g, '$1 — ');
  // диапазоны: числа, время, даты, римские цифры, месяцы, дни недели — короткое тире без пробелов
  s = s.replace(/(?<![\d-])(\d+)[ \t ]*[-–—][ \t ]*(\d+)(?![\d-])/g, '$1–$2');
  s = s.replace(/(\d{1,2}:\d{2})[ \t]*[-–—][ \t]*(\d{1,2}:\d{2})/g, '$1–$2');
  s = s.replace(/(?<![A-Za-zА-Яа-яЁё])([IVXLC]{1,6})[ \t]*[-–—][ \t]*([IVXLC]{1,6})(?![A-Za-zА-Яа-яЁё])/g, '$1–$2');
  s = s.replace(new RegExp(`(?<![А-Яа-яЁё])(${MONTHS})[ \\t]*[-–—][ \\t]*(${MONTHS})(?![А-Яа-яЁё])`, 'gi'), '$1–$2');
  s = s.replace(new RegExp(`(?<![А-Яа-яЁё])(${DAYS})[ \\t]*[-–—][ \\t]*(${DAYS})(?![А-Яа-яЁё])`, 'gi'), '$1–$2');
  return s;
}

/** Знаки препинания: многоточие, «?!», повторы, точка за кавычкой, точка в конце заголовка. */
function punct(s, ru, block) {
  // русские знаки до многоточия: «!?» → «?!», «...?» и «?...» → «?‥», «...!» и «!...» → «!‥»
  if (ru) s = s.replace(/!\?/g, '?!').replace(/(?:…|\.{3})\?|\?(?:…|\.{3})/g, '?‥').replace(/(?:…|\.{3})!|!(?:…|\.{3})/g, '!‥');
  s = s.replace(/\.{3,}/g, '…').replace(/…{2,}/g, '…');
  if (!ru) return s;
  s = s.replace(/([?!,;:])\1+/g, '$1');
  s = s.replace(/(?<!\.)\.{2}(?!\.)/g, '.');
  // точка уходит из-под закрывающей кавычки: «текст.» → «текст».
  s = s.replace(/(?<![.…!?])\.([»“”])/g, '$1.');
  // убрать точку в конце одно-предложенческой строки (заголовок, пункт списка)
  if (block && /^(H[2-6]|LI)$/.test(block) && !/[.!?…][ \t ]+\S/.test(s)) s = s.replace(/(?<![.…!?])\.[ \t ]*$/, '');
  return s;
}

/** Лишние пробелы: подряд идущие, у знаков препинания и скобок, после знаков. */
function spaces(s) {
  s = s.replace(/[ \t]{2,}/g, ' ');
  s = s.replace(/[ \t ]+([,.;:!?…‥%)\]»”])(?!\d)/g, '$1');
  s = s.replace(/([(\[«“„])[ \t ]+/g, '$1');
  s = s.replace(/([,;!?])(?=[A-Za-zА-Яа-яЁё«“"(])/g, '$1 ');
  s = s.replace(/([А-Яа-яЁё]{2,}|[a-z]{2,})([:])(?=[A-Za-zА-Яа-яЁё«“])/g, '$1$2 ');
  s = s.replace(/([a-zа-яё]{2,})\.(?=[A-ZА-ЯЁ][a-zа-яё])/g, '$1. ');
  return s;
}

/** Неразрывные пробелы. */
function nbspRules(s, ru) {
  if (!ru) {
    s = s.replace(EN_SHORT_RE, (m, pre, w) => `${pre}${w}${NBSP}`);
    return s.replace(/(\d) +(%|km|kg|mm|cm|GB|MB|KB|TB|px|dpi)(?![A-Za-z])/g, `$1${NBSP}$2`);
  }
  s = s.replace(/(?<![А-Яа-яЁё])([А-ЯЁ]\.)[\s ]*(?=[А-ЯЁ]\.)/g, '$1');                          // А. А. → А.А.
  s = s.replace(/(?<![А-Яа-яЁё])([А-ЯЁ]\.)[ \t]*(?=[А-ЯЁ][а-яё])/g, '$1 ');                     // А.А. Иванов
  s = s.replace(/([А-ЯЁ][а-яё]+)[ \t]+(?=[А-ЯЁ]\.)/g, '$1 ');                                  // Петров К.П.
  s = s.replace(/(?<=\S)[ \t ]+(и)[ \t ]+(т)\.[ \t ]*(д|п)\./gi, ' $1 $2. $3.');
  s = s.replace(/(?<=\S)[ \t ]+(и)[ \t ]+(др|пр)\./gi, ' $1 $2.');
  s = s.replace(/(\d)[ \t]+(?=[A-Za-zА-Яа-яЁё])/g, '$1 ');                                      // число + слово
  s = s.replace(/[ \t]+(?=(?:б|бы|ж|же|ли|ль)(?![А-Яа-яЁё]))/gi, ' ');                           // частицы
  s = s.replace(new RegExp(`(?<![А-Яа-яЁё.])(${ABBR_NOBREAK}\\.|№|§)[ \\t]+(?=\\S)`, 'g'), '$1 '); // г. ул. кв. № §
  s = s.replace(new RegExp(`(${LEGAL})[ \\t]+(?=[«„"A-ZА-ЯЁ])`, 'g'), '$1 ');                     // ООО «…»
  // последнее короткое слово предложения и строки
  s = s.replace(/[ \t]+(?=[А-Яа-яЁё]{1,4}[»”)]*(?:[.!?…‥]+|$)(?:[ \t ]|$))/g, ' ');
  // слова до трёх букв и союзы не отрываем от следующего слова
  s = s.replace(RU_SHORT_RE, (m, pre, w) => `${pre}${w}${NBSP}`);
  s = s.replace(RU_SHORT_RE, (m, pre, w) => `${pre}${w}${NBSP}`); // подряд идущие «и в», «а в»
  s = s.replace(RU_TAIL_UNITS, `$1${NBSP}$2`);
  return s.replace(/(\d{1,3}(?: \d{3})+)(?![\d])/g, (m) => m.replace(/ /g, NBSP));
}

function quotes(s, lang, state) {
  const ru = lang === 'ru';
  const open1 = ru ? '«' : '“';
  const close1 = ru ? '»' : '”';
  const open2 = ru ? '„' : '‘';
  const close2 = ru ? '“' : '’';
  let out = '';
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (c !== '"' && c !== '“' && c !== '”' && c !== '«' && c !== '»' && c !== '„') { out += c; continue; }
    const prev = s[i - 1];
    const next = s[i + 1];
    const startsWord = !prev || /[\s(\[{—–-]/.test(prev) || prev === NBSP || (prev && /[«„“]/.test(prev));
    const endsWord = !next || /[\s)\].,;:!?…—–-]/.test(next) || next === NBSP || (next && /[»”“]/.test(next));
    // «ёлочки» и „лапки“ уже стоят — нормализуем к нужному виду
    let opening;
    if (c === '«' || c === '“' && ru === false || c === '„') opening = true;
    else if (c === '»' || c === '”') opening = false;
    else opening = startsWord && !endsWord ? true : (!startsWord && endsWord ? false : state.depth === 0);
    if (opening) {
      out += state.depth === 0 ? open1 : open2;
      state.depth += 1;
    } else {
      if (state.depth > 0) state.depth -= 1;
      out += state.depth === 0 ? close1 : close2;
    }
  }
  return out;
}

/**
 * Исправляет строку. state.depth — вложенность кавычек (переносится между узлами одного блока).
 * block — имя тега блока. ctx: { off: Set категорий, stats: {категория: число правок}, protect: RegExp, terms: [] }.
 */
function typografText(text, lang, state = { depth: 0 }, block = '', ctx = {}) {
  if (!text) return text;
  const off = ctx.off || new Set();
  const stats = ctx.stats || null;
  const ru = lang === 'ru';
  // адреса, почта, слова-исключения не трогаем: прячем под метки и возвращаем в конце
  const keep = [];
  const hold = (m) => { keep.push(m); return `\u0001${keep.length - 1}\u0002`; };
  let s = text.replace(/(?:https?:\/\/|www\.|mailto:)\S+|[\w.+-]+@[\w-]+\.[\w.-]+|\b[\w-]+\.[a-z]{2,6}(?:\/\S*)/gi, hold);
  if (ctx.protect) s = s.replace(ctx.protect, hold);

  const step = (cat, fn) => {
    if (off.has(cat)) return;
    const before = s;
    s = fn(s);
    if (stats && s !== before) stats[cat] = (stats[cat] || 0) + diffRanges(before, s).length;
  };

  if (ru) step('phones', (v) => phones(v, keep));
  step('spaces', (v) => v.replace(/[ \t]{2,}/g, ' '));
  step('symbols', symbols);
  step('punct', (v) => punct(v, ru, ctx.single ? block : ''));
  step('dashes', (v) => dashes(v, ru));
  step('quotes', (v) => quotes(v, lang, state));
  // точка уходит из-под закрывающей кавычки — после того, как кавычки приведены к «ёлочкам»
  if (ru) step('punct', (v) => v.replace(/(?<![.…!?])\.([»“”])/g, '$1.'));
  step('spaces', spaces);
  step('terms', (v) => terms(v, ru, ctx.terms));
  if (ru) step('yo', yofy);
  step('numbers', (v) => (ru ? currency(v) : v));
  step('nbsp', (v) => nbspRules(v, ru));
  // апостроф в английском: don't → don’t
  if (!ru) step('punct', (v) => v.replace(/([A-Za-z])'([a-z])/g, '$1’$2'));

  return s.replace(/\u0001(\d+)\u0002/g, (m, i) => keep[Number(i)]);
}

const SKIP = 'code, pre, kbd, samp, script, style';

/** Слова-исключения → RegExp для typografText (ctx.protect). */
function protectRegExp(words) {
  const list = (words || []).map((w) => String(w).trim()).filter(Boolean).sort((a, b) => b.length - a.length);
  if (!list.length) return null;
  return new RegExp(`(?<![\\p{L}\\d])(?:${list.map(escapeRe).join('|')})(?![\\p{L}\\d])`, 'gu');
}

/**
 * Обходит блоки и исправляет текстовые узлы.
 * Возвращает { changed, edits: [{ node, before }], stats } (edits — для подсветки и отката).
 * opts: { lang: 'ru' | 'en' | 'auto', off: Set, protect: RegExp, terms: [] }
 */
function typografBlocks(blocks, opts = {}) {
  const lang = opts.lang || 'auto';
  const stats = {};
  const edits = [];
  for (const block of blocks) {
    if (!block || block.nodeType !== 1 || block.matches(SKIP) || block.classList.contains('ted-ui-raw')) continue;
    const l = lang === 'auto' ? detectLang(block.textContent || '') : lang;
    const state = { depth: 0 };
    const walker = block.ownerDocument.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    const nodes = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.parentElement && n.parentElement.closest(SKIP)) continue;
      nodes.push(n);
    }
    nodes.forEach((n, i) => {
      const tag = nodes.length === 1 ? (n.parentElement.closest('li, h2, h3, h4, h5, h6, p, blockquote') || block).tagName : '';
      let next = typografText(n.data, l, state, tag, { off: opts.off, stats, protect: opts.protect, terms: opts.terms, single: nodes.length === 1 });
      // пробел между узлами (…слово </b>…) не схлопываем с соседним
      if (i === 0) next = next.replace(/^[ \t]+(?=\S)/, (m) => (block.tagName === 'LI' || block.tagName === 'P' ? '' : m));
      if (i === nodes.length - 1) next = next.replace(/[ \t]+$/, '');
      if (next !== n.data) { edits.push({ node: n, before: n.data }); n.data = next; }
    });
  }
  return { changed: edits.length, edits, stats };
}

// ---- resources/js/core/keys.js ----
// Горячие клавиши. Сравниваем по физической клавише (event.code), поэтому
// сочетания работают и в русской раскладке (Ctrl+B = Ctrl+И).
// Mod = Ctrl на Windows/Linux, ⌘ на macOS.

const HOTKEYS = [
  // Строчное форматирование
  { cmd: 'bold', code: 'Mod+KeyB', keys: 'Mod+B', label: 'Жирный' },
  { cmd: 'italic', code: 'Mod+KeyI', keys: 'Mod+I', label: 'Курсив' },
  { cmd: 'underline', code: 'Mod+KeyU', keys: 'Mod+U', label: 'Подчёркнутый' },
  { cmd: 'strike', code: 'Mod+Shift+KeyS', keys: 'Mod+Shift+S', label: 'Зачёркнутый' },
  { cmd: 'code', code: 'Mod+KeyE', keys: 'Mod+E', label: 'Код в строке' },
  { cmd: 'link', code: 'Mod+KeyK', keys: 'Mod+K', label: 'Ссылка' },

  // Типы блоков
  // (заголовки, списки, цитата — из block.json своих блоков, после «Ссылки»)

  // Выравнивание
  { cmd: 'align:left', code: 'Mod+Shift+KeyL', keys: 'Mod+Shift+L', label: 'По левому краю' },
  { cmd: 'align:center', code: 'Mod+Shift+KeyE', keys: 'Mod+Shift+E', label: 'По центру' },
  { cmd: 'align:right', code: 'Mod+Shift+KeyR', keys: 'Mod+Shift+R', label: 'По правому краю' },

  // Правка
  { cmd: 'undo', code: 'Mod+KeyZ', keys: 'Mod+Z', label: 'Отменить' },
  { cmd: 'redo', code: 'Mod+Shift+KeyZ', keys: 'Mod+Shift+Z', label: 'Повторить' },
  { cmd: 'redo', code: 'Mod+KeyY', keys: 'Mod+Y', label: 'Повторить', hidden: true },

  // Редактор
  { cmd: 'mode', code: 'Mod+Shift+KeyP', keys: 'Mod+Shift+P', label: 'Просмотр / редактирование' },
  { cmd: 'save', code: 'Mod+KeyS', keys: 'Mod+S', label: 'Сохранить' },
  { cmd: 'help', code: 'Mod+Slash', keys: 'Mod+/', label: 'Горячие клавиши' },
  // работа с блоками без мыши (доступность, 22.11): меню блока и перенос вверх / вниз
  { cmd: 'blockmenu', code: 'Mod+Period', keys: 'Mod+.', label: 'Меню блока' },
  { cmd: 'moveup', code: 'Mod+Shift+ArrowUp', keys: 'Mod+Shift+↑', label: 'Блок выше' },
  { cmd: 'movedown', code: 'Mod+Shift+ArrowDown', keys: 'Mod+Shift+↓', label: 'Блок ниже' },
];

const KEYS_IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

function eventCombo(e) {
  const mod = KEYS_IS_MAC ? e.metaKey : e.ctrlKey;
  if (!mod) return '';
  // Ctrl+Alt на Windows — это AltGr, его не трогаем
  if (e.altKey) return '';
  return `Mod+${e.shiftKey ? 'Shift+' : ''}${e.code}`;
}

function findHotkey(e) {
  const combo = eventCombo(e);
  if (!combo) return null;
  return HOTKEYS.find((k) => k.code === combo) || null;
}

function keysFor(cmd) {
  const k = HOTKEYS.find((x) => x.cmd === cmd && !x.hidden);
  return k ? k.keys : '';
}

// ---- resources/js/core/registry.js ----
// Реестр блоков. Блок — папка blocks/<тип>/: описание block.json и код <тип>.js, который
// регистрирует себя: Ted.registerBlock({ ...описание, ...функции }). Ядро не знает конкретных блоков — спрашивает реестр.
// Перенос идёт по одному блоку (решение 18.11); пока не перенесённые блоки живут в ядре по-старому.
//
// Описание (block.json — общее для браузера и сервера src/Blocks.php):
//   type        — вид блока ('hr'); aliases — другие имена в наборах и опции blocks ('separator')
//   title       — название; menu — { group, icon, words, convert, after } — плитка в меню «/» и «Все блоки»
//   object      — true: блок без текста (линия, медиа): выделяется целиком, панель «line», нет «Превратить в…»
//   outline     — true: рамка выделения рисуется обводкой вокруг элемента, а не подложкой (::after)
//   handleAt    — 'middle': ручка ⠿ по центру всей высоты блока (линия), иначе — по первой строке текста
//   markdown    — строка, после которой Enter вставляет блок ('---')
//   hotkey      — { code, keys, label, after, convert } — горячая клавиша: вставка блока (cmd 'insert:<тип>') или,
//                 с convert: true, превращение текущего блока (cmd 'block:<тип>'); after — место в справке
//   text        — true: текстовый блок (абзац, заголовок, цитата, код, список) — его правку ведёт текстовый движок ядра
//                 (ввод, Enter, Backspace, Markdown, превращение); в папке блока — описание, меню, стили, тесты
//   style       — { label, icon, keys, order } — пункт списка «Стиль текста»; placeholder — подсказка пустого блока
//   jsonType    — имя вида в Ted.fromBlocks, если не type (цитата — «quote»)
//   menu.picker — своя группа в «Все блоки», если там группы мельче, чем в «/» (файл — «Файлы», таблица — «Таблицы»)
//   menu.order  — место в группе меню (у блоков ядра — номер × 10 по порядку в SLASH_GROUPS)
//   html        — { тег: [атрибуты] } — белый список очистки (JS и PHP)
//   degrade     — как превращается в текст в наборе без этого блока: 'drop' — исчезает; 'children' — остаются вложенные
//                 блоки с текстом (выноска → её абзацы); иначе — код ядра (блоки, ещё не перенесённые)
//   compound    — составной блок: Delete в конце абзаца перед ним не втягивает его текст
//   classes     — классы, которые очистка сохраняет у элемента блока (выноска: ted-callout на blockquote)
//   container   — true: блок-контейнер (внутри — обычные блоки в «хостах» .ted-ui-host): не пустая строка, под ним строка текста,
//                 нормализация (normalize(el, doc, normalizeBody)) и очистка тел — общим кодом контейнеров (containers.js)
//   jsonExample — пример блока для промта нейросети (Ted.fromBlocks), строкой JSON (меню «Ещё» → «Скопировать промт», 22.11)
//   toMarkdown(el, md) — блок → Markdown (Ted.toMarkdown, выгрузка .md); md = { inline, blocks, list, table }
//   fromMarkdownAlert(title, html) — «> [!NOTE] Заголовок» в Markdown → HTML блока (выноска)
//   narrow      — true: тела контейнера узкие (колонки): туда не вставляются блоки с inNarrow: false (решение 22.11)
//   inNarrow    — false: блок слишком широкий для узкого тела контейнера (товар, таблица) — в колонки не вставляется и не переносится
//   wrap        — класс обёртки правки (медиа: ted-ui-media): в редакторе блок живёт внутри <div class="…" contenteditable="false">
//                 со своей панелью; ядро узнаёт обёртку через isWrap / wrapSelector, вид — у блока внутри
//   insertMenu  — 'media': пункт меню кнопки «Медиа ▾» панели (title, menu.icon), вставка — insert
//   ids         — атрибуты из html, значение которых — идентификатор CMS (латиница, цифры, _ и -, до 64): иначе удаляется
//                 (JS allowlist.js и PHP Sanitizer одинаково)
//   create      — может вернуть { el, focus } — куда поставить курсор после вставки
//   placeholders(editor, root), onKey(editor, e) — заглушки пустых частей и клавиши внутри блока
//   noBold      — CSS-селектор частей блока, где «Жирный» не действует (название вкладки, заголовок выноски)
//   linePlaceholder — заглушка новой пустой строки (абзаца) внутри блока, где стоит курсор (выноска: «Текст выноски»)
//   toolbar     — { bg, align, style: false; marks: [разрешённые] } — что убрать из панели, когда курсор в блоке
//   neverEmpty  — true: блок не считается пустой строкой (кнопка, карточка) — Backspace и вставка его не заменяют
//   caretBelow  — true: после вставки из меню курсор встаёт в строку текста под блоком
//   lineAfter   — true: последним в тексте под блоком всегда есть строка текста (у caretBelow — тоже), курсор после вставки — по create
//   frames      — true: <iframe> прямо в элементе блока — фрейм блока: любой https-адрес (или iframe.hosts настроек) и песочница
//                 блока; вне такого блока — только площадки видео (JS allowlist.js и PHP Sanitizer одинаково)
// Функции (только в браузере):
//   match(el)         — это элемент блока (сохранённый HTML и правка)
//   create(doc)       — новый пустой блок
//   clean(node, doc)  — очистка входящего элемента → элемент блока (вставка, загрузка)
//   fromJson(b)       — HTML из описания блока в JSON (Ted.fromBlocks)
//   clean(node, doc, idOk) — третий аргумент: проверка якоря (id)
//   serialize(el)     — HTML блока для сохранения (из формы правки), пустая строка — блок не сохраняется
//   normalize(el, doc) — привести форму правки к порядку (true — что-то поменялось)
//   toText(el, h)     — блок в наборе без него → массив узлов текста; h = { doc, p, list, text, esc } (то же — <Тип>.php → degrade)
//   canAlign(el), canBg(el) — можно ли выравнивать / красить фоном этот блок (баннер — нет)
//   canTc(el) — можно ли менять цвет текста (меню «Цвет» → «Текст»; карточки — нет); или block.json → toolbar.tc: false
//   tcPart(block, node) — часть блока, которую красит «Цвет» → «Текст» при курсоре в ней (вопрос, вкладка, заголовок шага) → Range
//   defaultBg — фон блока без класса ted-bg-* (своя серая плашка): 'gray' или (el) => имя; меню «Цвет» отмечает его
//   editorUi(editor)  — правка блока в редакторе (<тип>.editor.js): объект с onKey(e), sync(), focusBlock(), destroy();
//                       editorUiName — имя свойства редактора (editor.buttons)
//   afterInsert(editor, el) — после вставки из меню (открыть окно настроек)
//   insert(editor, block)   — блок вставляет себя сам (медиа: пустой блок с выбором файла) — меню «/», «Все блоки», «Медиа ▾»
//   blank(doc)        — пустая форма правки без окон (колонки ставят пустое изображение)
//   adopt(node)       — очистка: чужой элемент, который блок забирает себе (аккордеон — одиночный <details>)
//   unnest(el, doc)   — блок внутри тела контейнера не живёт: чем его заменить (вкладки → заголовки жирным и содержимое)
//   fromRaw(el, doc)  — вставили чужой HTML: блок забирает элемент себе (одиночная картинка → «Изображение»), иначе null
//   filesOf(html, base) — адреса своих файлов блока в HTML (после сохранения лишние удаляются с сервера)
//   clean(node, doc, idOk, wrap), serialize(el, wrap) — у блока с обёрткой: el — блок внутри, wrap — обёртка правки;
//                       clean → false: «не мой» — элемент очищается как обычно (сложная таблица — «сырой» HTML)
//   blockMenu(editor, block, done) — свои пункты меню блока (⠿): таблица — «Шапка», «Границы»
//   editorUi может ещё: refresh() — после каждой правки; statsOf(el) → { text, filled } — для сводки; pasteFiles(e, block),
//                       pasteLink(url, link, block), afterPaste(before) — вставка файлов, одной ссылки, HTML;
//                       selectedItem() — пункт, выбранный нажатием (кнопки ⠿ 🗑 у него); ownsItem(li) — пункт блока: тогда
//                       itemInside (кнопки пункта — внутри строки) и afterItemRemove() (блок остаётся и без пунктов);
//                       itemAt(node) — пункт блока под курсором (вкладка); itemAbove — кнопки пункта над ним; itemRemoved(li, parent) —
//                       пункт удалён (вкладка — вместе со своим содержимым); blockOfItems(parent) — что заменить абзацем после
//                       последнего пункта; removedToast — сообщение «… удалена»; itemRow(li) — строка, у которой кнопки пункта
//                       (вопрос аккордеона); itemCaret(li) — куда курсор после удаления соседнего пункта; itemAbove — кнопки над
//                       пунктом ('above' — вкладка, 'card' — колонка); canRemove(li) — можно ли удалить (колонок не меньше двух);
//                       syncFirst() — раньше кнопок блока (таблица: место под «Добавить …»), afterSync() — после них;
//                       onKeyFirst(e) — Enter, Tab, стрелки, Backspace, Delete раньше всех (ячейки таблицы); onPaste(cd, block, r) —
//                       вставка (таблица из Excel); lockStyle() — стиль блока и выравнивание сейчас не действуют (курсор в ячейке)
//   fromLink(editor, block, url), canFromLink(editor) — вставили ссылку отдельным абзацем: блок предлагает показать её
//                       собой (карточка встраивания) — «Встроить карточкой» в окне ссылки (media.js); canFromLink — доступно ли сейчас
// В block.json ещё: selector (CSS-селектор элемента), menu.sample (образец на плитке «Все блоки»), figma (компонент макета).

const REGISTRY = new Map();
const REG_TYPE = /^[a-z][a-z0-9-]{0,31}$/;

/** Зарегистрировать блок. Повторная регистрация того же вида — ошибка (два блока с одним именем). */
function registerBlock(def) {
  if (!def || typeof def !== 'object' || !REG_TYPE.test(def.type || '')) throw new Error('Ted.registerBlock: нужен вид блока type (латиница, цифры, «-»)');
  if (REGISTRY.has(def.type)) throw new Error(`Ted.registerBlock: блок «${def.type}» уже зарегистрирован`);
  if (typeof def.match !== 'function') throw new Error(`Ted.registerBlock: у блока «${def.type}» нет match(el)`);
  REGISTRY.set(def.type, Object.freeze({ aliases: [], html: {}, ...def }));
  // горячая клавиша вставки — в общий список (справка «Горячие клавиши» показывает её на месте after)
  if (def.hotkey) {
    const k = { cmd: `${def.hotkey.convert ? 'block' : 'insert'}:${def.type}`, code: def.hotkey.code, keys: def.hotkey.keys, label: def.hotkey.label };
    let at = -1;
    for (let i = 0; i < HOTKEYS.length; i++) if (HOTKEYS[i].cmd === def.hotkey.after) at = i;
    HOTKEYS.splice(at < 0 ? HOTKEYS.length : at + 1, 0, k);
  }
  return REGISTRY.get(def.type);
}

/** Описание блока по виду (или другому имени). */
function blockDef(type) {
  if (REGISTRY.has(type)) return REGISTRY.get(type);
  for (const d of REGISTRY.values()) if (d.aliases.includes(type)) return d;
  return null;
}

/** Элемент лежит в узком теле контейнера (block.json контейнера → narrow: true, например колонки). */
function inNarrowHost(host) {
  for (let a = host; a && a.nodeType === 1; a = a.parentElement) {
    const d = defOf(a);
    if (d && d.container) return !!d.narrow;
  }
  return false;
}

/** Все зарегистрированные блоки в порядке регистрации. */
function registeredBlocks() { return [...REGISTRY.values()]; }

/** Блок, которому принадлежит элемент (верхнего уровня), или null. */
function defOf(el) {
  if (!el || el.nodeType !== 1) return null;
  for (const d of REGISTRY.values()) if (d.match(el)) return d;
  return null;
}

/** Элемент — блок без текста (линия, медиа…): выделяется целиком. */
function isObjectBlock(el) { const d = defOf(el); return !!(d && d.object); }

/** Вид — блок без текста. */
function isObjectType(type) { const d = blockDef(type); return !!(d && d.object); }

/** CSS-селектор элементов блоков без текста (для проверок «пусто ли», «куда поставить курсор»). */
function objectSelector() {
  return registeredBlocks().filter((d) => d.object && d.selector).map((d) => d.selector).join(', ');
}

/** Обёртка правки блока (block.json → wrap, медиа): элемент — обёртка. */
function isWrap(el) {
  return !!el && el.nodeType === 1 && registeredBlocks().some((d) => d.wrap && el.classList.contains(d.wrap));
}

/** CSS-селектор обёрток правки; если их нет — селектор, который ничего не выбирает. */
function wrapSelector() {
  const list = [...new Set(registeredBlocks().filter((d) => d.wrap).map((d) => `.${d.wrap}`))];
  return list.length ? list.join(', ') : ':not(*)';
}

/** Блок, который вставляется Markdown-строкой (например «---»). */
function markdownBlock(text) {
  for (const d of REGISTRY.values()) if (d.markdown && d.markdown === text) return d;
  return null;
}

// ---- blocks/hr/hr.js ----
// Блок «Разделитель» (линия, макет block-line / Layout/line).
// Сайт и правка: <hr>. Без текста: выделяется целиком, панель «line», нет «Превратить в…», рамка — обводкой.
// Вставка: меню «/», «Все блоки», Markdown «---» + Enter, Ctrl+Shift+−. В наборе без линии — исчезает (block.json → degrade: drop).
const HR_BLOCK = {
  "type": "hr",
  "title": "Разделитель",
  "jsonExample": "{ \"type\": \"hr\" }",
  "aliases": [
    "separator"
  ],
  "figma": "block-line (Layout/line)",
  "menu": {
    "group": "Макет",
    "order": 10,
    "icon": "separator",
    "words": "разделитель линия hr line",
    "convert": false,
    "sample": "<hr>"
  },
  "object": true,
  "outline": true,
  "handleAt": "middle",
  "selector": "hr",
  "core": ["resources/js/core/docx.js"],
  "markdown": "---",
  "hotkey": {
    "code": "Mod+Shift+Minus",
    "keys": "Mod+Shift+-",
    "label": "Линия",
    "after": "redo"
  },
  "html": {
    "hr": []
  },
  "degrade": "drop"
};

registerBlock({
  canBg: () => true,   // цвет линии — из «Фона» (меню «Цвет», 1.0.4)
  toMarkdown: () => '---',   // Ted.toMarkdown (22.11)
  ...HR_BLOCK,
  match: (el) => el.tagName === 'HR',
  create: (doc) => doc.createElement('hr'),
  clean: (node, doc) => doc.createElement('hr'),   // у линии нет атрибутов и содержимого
  fromJson: () => '<hr>',                          // Ted.fromBlocks: { "type": "hr" }
  toJson: (el) => (el.attributes.length ? null : { type: 'hr' }),
});

// ---- blocks/p/p.js ----
// Блок «Текст» (абзац, макет block-body / Text/body) — этап 5.2. Текстовый блок: ввод, Enter, Backspace, Markdown и
// превращение ведёт текстовый движок ядра; здесь — описание (меню, «Стиль текста», Ctrl+Shift+0, подсказка), JSON и стили.
const P_BLOCK = {
  "type": "p",
  "title": "Текст",
  "jsonExample": "{ \"type\": \"p\", \"text\": \"Абзац\" }",
  "figma": "block-body (Text/body, type main)",
  "text": true,
  "menu": {
    "group": "Текст",
    "order": 30,
    "icon": "text",
    "words": "текст абзац параграф text"
  },
  "style": {
    "label": "Обычный текст",
    "icon": "text",
    "keys": "Mod+Shift+0",
    "order": 0
  },
  "hotkey": {
    "code": "Mod+Shift+Digit0",
    "keys": "Mod+Shift+0",
    "label": "Обычный текст",
    "convert": true,
    "after": "link"
  },
  "placeholder": "Введите «/» для вызова меню или начните писать…",
  "selector": "p",
  "html": {
    "p": []
  }
};


registerBlock({
  ...P_BLOCK,
  match: (el) => el.tagName === 'P',
  create: (doc) => { const p = doc.createElement('p'); p.appendChild(doc.createElement('br')); return p; },
  // Ted.fromBlocks: { "type": "p", "text": "…", "align": "center", "bg": "gray" }
  fromJson: (b) => `<p${bjCls(bjBg(b), bjAlign(b))}>${bjLines(b.text)}</p>`,
  toJson: (el) => bjCompact({ type: 'p', text: bjText(el), ...bjStyle(el) }),   // абзац на цветном фоне — тоже p с bg
});

// ---- blocks/heading/heading.js ----
// Блок «Заголовок» h2–h6 (макет block-heading / Text/heading) — этап 5.3. Семейство: одна папка, пять видов (variants).
// Текстовый блок: правку ведёт текстовый движок ядра; здесь — меню (h2–h4), «Стиль текста», Ctrl+Shift+2…6, подсказка, JSON, стили.
const HEADING_BLOCK = {
  "type": "heading",
  "title": "Заголовок",
  "jsonExample": "{ \"type\": \"h2\", \"text\": \"Заголовок раздела\" } — также h3, h4, h5, h6",
  "figma": "block-heading (Text/heading)",
  "text": true,
  "placeholder": "Заголовок",
  "html": {
    "h2": [],
    "h3": [],
    "h4": [],
    "h5": [],
    "h6": []
  },
  "variants": [
    {
      "type": "h2",
      "title": "Заголовок 2",
      "selector": "h2",
      "menu": {
        "group": "Текст",
        "order": 0,
        "icon": "heading",
        "words": "заголовок 2 h2 heading"
      },
      "style": {
        "label": "Заголовок 2",
        "icon": "heading",
        "keys": "Mod+Shift+2",
        "order": 10
      },
      "hotkey": {
        "code": "Mod+Shift+Digit2",
        "keys": "Mod+Shift+2",
        "label": "Заголовок 2",
        "convert": true,
        "after": "block:p"
      }
    },
    {
      "type": "h3",
      "title": "Заголовок 3",
      "selector": "h3",
      "menu": {
        "group": "Текст",
        "order": 10,
        "icon": "heading-3",
        "words": "заголовок 3 h3 heading"
      },
      "style": {
        "label": "Заголовок 3",
        "icon": "heading-3",
        "keys": "Mod+Shift+3",
        "order": 20
      },
      "hotkey": {
        "code": "Mod+Shift+Digit3",
        "keys": "Mod+Shift+3",
        "label": "Заголовок 3",
        "convert": true,
        "after": "block:h2"
      }
    },
    {
      "type": "h4",
      "title": "Заголовок 4",
      "selector": "h4",
      "menu": {
        "group": "Текст",
        "order": 20,
        "icon": "heading-4",
        "words": "заголовок 4 h4 heading"
      },
      "style": {
        "label": "Заголовок 4",
        "icon": "heading-4",
        "keys": "Mod+Shift+4",
        "order": 30
      },
      "hotkey": {
        "code": "Mod+Shift+Digit4",
        "keys": "Mod+Shift+4",
        "label": "Заголовок 4",
        "convert": true,
        "after": "block:h3"
      }
    },
    {
      "type": "h5",
      "title": "Заголовок 5",
      "selector": "h5",
      "style": {
        "label": "Заголовок 5",
        "icon": "heading-5",
        "keys": "Mod+Shift+5",
        "order": 40
      },
      "hotkey": {
        "code": "Mod+Shift+Digit5",
        "keys": "Mod+Shift+5",
        "label": "Заголовок 5",
        "convert": true,
        "after": "block:h4"
      }
    },
    {
      "type": "h6",
      "title": "Заголовок 6",
      "selector": "h6",
      "style": {
        "label": "Заголовок 6",
        "icon": "heading-6",
        "keys": "Mod+Shift+6",
        "order": 50
      },
      "hotkey": {
        "code": "Mod+Shift+Digit6",
        "keys": "Mod+Shift+6",
        "label": "Заголовок 6",
        "convert": true,
        "after": "block:h5"
      }
    }
  ]
};


const { variants: HEADING_VARIANTS, ...HEADING_BASE } = HEADING_BLOCK;
for (const v of HEADING_VARIANTS) {
  const tag = v.type.toUpperCase();
  registerBlock({
    ...HEADING_BASE,
    ...v,
    match: (el) => el.tagName === tag,
    create: (doc) => { const h = doc.createElement(v.type); h.appendChild(doc.createElement('br')); return h; },
    // Ted.fromBlocks: { "type": "h2", "text": "…", "anchor": "razdel", "align", "bg" }
    fromJson: (b) => {
      const id = b.anchor && /^[\w-]{1,64}$/.test(b.anchor) ? ` id="${b.anchor}"` : '';
      return `<${v.type}${id}${bjCls(bjBg(b), bjAlign(b))}>${bjLines(b.text)}</${v.type}>`;
    },
    toJson: (el) => bjCompact({ type: v.type, text: bjText(el), anchor: el.id, ...bjStyle(el) }),
  });
}

// ---- blocks/list/list.js ----
// Блок «Список» и «Нумерованный список» (Text/body, type list / list-numb) — этап 5.8. Семейство: одна папка, два вида.
// Текстовый блок: пункты, Enter, Tab / Shift+Tab (вложенность), Markdown «- » и «1. » ведёт текстовый движок ядра;
// здесь — меню «Списки», «Стиль текста», Ctrl+Shift+8 / 7, белый список, JSON, стили. Чек-лист, шаги, цифры, плюсы и
// минусы — тоже ul / ol, но свои блоки (selector в block.json их исключает).
const LIST_BLOCK = {
  "type": "list",
  "title": "Список",
  "jsonExample": "{ \"type\": \"ul\", \"items\": [\"пункт\", \"пункт\"] } — нумерованный: \"ol\"",
  "figma": "Text/body (type list / list-numb)",
  "text": true,
  "html": {
    "ul": [],
    "ol": [
      "start",
      "reversed",
      "type"
    ],
    "li": []
  },
  "variants": [
    {
      "type": "ol",
      "title": "Нумерованный список",
      "selector": "ol:not(.ted-steps)",
      "menu": {
        "group": "Списки",
        "order": 10,
        "icon": "numbered",
        "words": "нумерованный список номера цифры numbered ol",
        "sample": "<ol><li>Подготовьте материалы</li><li>Отправьте заявку</li><li>Получите ответ</li></ol>"
      },
      "style": {
        "label": "Нумерованный список",
        "icon": "numbered",
        "keys": "Mod+Shift+7",
        "order": 70
      },
      "hotkey": {
        "code": "Mod+Shift+Digit7",
        "keys": "Mod+Shift+7",
        "label": "Нумерованный список",
        "convert": true,
        "after": "block:h6"
      }
    },
    {
      "type": "ul",
      "title": "Список",
      "selector": "ul:not(.ted-checklist):not(.ted-facts):not(.ted-proscons)",
      "menu": {
        "group": "Списки",
        "order": 0,
        "icon": "list",
        "words": "список маркированный list bullet ul",
        "sample": "<ul><li>Первый пункт</li><li>Второй пункт</li><li>Третий пункт</li></ul>"
      },
      "style": {
        "label": "Список",
        "icon": "list",
        "keys": "Mod+Shift+8",
        "order": 60
      },
      "hotkey": {
        "code": "Mod+Shift+Digit8",
        "keys": "Mod+Shift+8",
        "label": "Список",
        "convert": true,
        "after": "block:ol"
      }
    }
  ]
};


const { variants: LIST_VARIANTS, ...LIST_BASE } = LIST_BLOCK;
for (const v of LIST_VARIANTS) {
  registerBlock({
    ...LIST_BASE,
    ...v,
    match: (el) => el.matches(v.selector),
    create: (doc) => { const l = doc.createElement(v.type); const li = doc.createElement('li'); li.appendChild(doc.createElement('br')); l.appendChild(li); return { el: l, focus: li }; },
    // Ted.fromBlocks: { "type": "ul", "items": ["…", "…"] }
    fromJson: (b) => `<${v.type}>${(b.items || []).map((t) => `<li>${bjLines(t)}</li>`).join('')}</${v.type}>`,
    toJson: (el) => (el.attributes.length ? null : { type: v.type, items: [...el.children].map((li) => bjText(li)) }),
  });
}

// ---- blocks/blockquote/blockquote.js ----
// Блок «Цитата» (макет block-quote / Text/quote) — этап 5.4. Текстовый блок: абзацы внутри, ввод и превращение ведёт
// текстовый движок ядра (там же автор цитаты — p.ted-author: имя, должность, инициалы). Здесь — описание, JSON, стили.
const QUOTE_BLOCK = {
  "type": "blockquote",
  "title": "Цитата",
  "jsonExample": "{ \"type\": \"quote\", \"text\": \"Цитата\", \"author\": { \"name\": \"Имя\", \"role\": \"Должность\" } }",
  "aliases": [
    "quote"
  ],
  "jsonType": "quote",
  "figma": "block-quote (Text/quote; type=author — с автором)",
  "text": true,
  "menu": {
    "group": "Текст",
    "order": 40,
    "icon": "quote",
    "words": "цитата quote",
    "sample": "<blockquote><p>Лучший способ предсказать будущее — создавать его, шаг за шагом.</p></blockquote>"
  },
  "style": {
    "label": "Цитата",
    "icon": "quote",
    "keys": "Mod+Shift+9",
    "order": 100
  },
  "hotkey": {
    "code": "Mod+Shift+Digit9",
    "keys": "Mod+Shift+9",
    "label": "Цитата",
    "convert": true,
    "after": "block:ul"
  },
  "placeholder": "Цитата",
  "selector": "blockquote:not(.ted-callout)",
  "html": {
    "blockquote": [],
    "p": [
      "data-initials",
      "data-author-id"
    ]
  }
};


registerBlock({
  ...QUOTE_BLOCK,
  // выноска — тоже <blockquote>, но свой блок (class ted-callout)
  match: (el) => el.tagName === 'BLOCKQUOTE' && !el.classList.contains('ted-callout'),
  // Ted.fromBlocks: { "type": "quote", "text": "…", "author": { "name", "role" } }
  fromJson: (b) => `<blockquote><p>${bjLines(b.text)}</p>${b.author?.name ? `<p class="ted-author"><strong>${bjEsc(b.author.name)}</strong>${b.author.role ? `<br>${bjEsc(b.author.role)}` : ''}</p>` : ''}</blockquote>`,
  toJson: (el) => {
    const author = el.querySelector(':scope > p.ted-author');
    const main = [...el.children].filter((p) => p !== author);
    if (main.length !== 1) return null;
    const out = { type: 'quote', text: bjText(main[0]) };
    if (author) {
      const name = author.querySelector(':scope > strong');
      out.author = bjCompact({ name: name ? name.textContent : '', role: [...author.childNodes].filter((n) => n !== name && n.nodeName !== 'BR').map((n) => n.textContent).join('') });
    }
    return out;
  },
});

// ---- blocks/callout/callout.js ----
// Блок «Выноска» (макет block-callout) — этап 5.5. <blockquote class="ted-callout"><p><strong>Заголовок</strong></p><p>Текст</p></blockquote>
// Внутри — абзацы (их ведёт текстовый движок ядра); своё — вставка, Enter в заголовке и в пустом последнем абзаце,
// заглушки, JSON. В наборе без выноски — её абзацы (block.json → degrade: children; так же на сервере).
const CALLOUT_BLOCK = {
  "type": "callout",
  "title": "Выноска",
  "jsonExample": "{ \"type\": \"callout\", \"title\": \"Важно\", \"text\": \"Текст выноски\" }",
  "figma": "block-callout",
  "menu": {
    "group": "Акцент",
    "order": 0,
    "icon": "callout",
    "words": "выноска заметка совет callout notice",
    "sample": "<blockquote class=\"ted-callout\"><p><strong>Полезно знать</strong></p><p>Короткие заметки помогают замечать важное.</p></blockquote>"
  },
  "compound": true,
  "linePlaceholder": "Текст выноски",
  "noBold": "blockquote.ted-callout > p:first-child",
  "selector": "blockquote.ted-callout",
  "classes": [
    "ted-callout"
  ],
  "html": {
    "blockquote": []
  },
  "degrade": "children"
};




const CALLOUT_ZW = new RegExp(String.fromCharCode(0x200b), 'g');

registerBlock({
  // светлая тема — main/gray/lighter («Стандартный»); в тёмной подложка main/gray/darker — такой точки нет, ничего не отмечено
  defaultBg: (el) => (el.closest('[data-ted-theme="dark"]') ? '' : 'gray'),
  // Markdown (22.11): выноска — «> [!NOTE] Заголовок» и строки «> текст»; обратно — fromMarkdownAlert
  toMarkdown: (el, md) => { const [title, ...rest] = [...el.children]; return [`> [!NOTE] ${title ? title.textContent.trim() : ''}`, ...rest.map((p) => '> ' + md.inline(p).trim())].join('\n'); },
  fromMarkdownAlert: (title, html) => `<blockquote class="ted-callout"><p><strong>${title}</strong></p>${html}</blockquote>`,
  ...CALLOUT_BLOCK,
  match: (el) => el.tagName === 'BLOCKQUOTE' && el.classList.contains('ted-callout'),

  /** Новая выноска (макет state=empty): пустой заголовок жирным и пустой текст; курсор — в заголовок. */
  create: (doc) => {
    const q = doc.createElement('blockquote');
    q.className = 'ted-callout';
    const title = doc.createElement('p');
    const strong = doc.createElement('strong');
    strong.appendChild(doc.createElement('br'));
    title.appendChild(strong);
    const text = doc.createElement('p');
    text.appendChild(doc.createElement('br'));
    q.append(title, text);
    return { el: q, focus: strong };
  },

  /** Заглушки «Заголовок выноски» и «Текст выноски» (макет block-callout, empty): текст — одна, пока весь текст пуст. */
  placeholders: (editor, root) => {
    for (const q of root.querySelectorAll('blockquote.ted-callout')) {
      const ps = Array.from(q.children).filter((c) => c.tagName === 'P');
      const textEmpty = ps.slice(1).every((p) => isEmptyBlock(p));
      ps.forEach((p, i) => {
        const show = isEmptyBlock(p) && (i === 0 || (i === 1 && textEmpty));
        if (show) setPlaceholder(p, i === 0 ? 'Заголовок выноски' : 'Текст выноски');
        else clearPlaceholder(p);
      });
    }
  },

  /** Enter в заголовке → в текст; Enter в пустом последнем абзаце выходит из выноски. */
  onKey: (editor, e) => {
    if (e.key !== 'Enter' || e.shiftKey) return false;
    const r = getRange(editor.editable);
    if (!r || !r.collapsed) return false;
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const p = n.closest && n.closest('blockquote.ted-callout > p');
    const q = p && p.parentNode;
    if (!q || !editor.editable.contains(q)) return false;
    const empty = (el) => !el.textContent.replace(CALLOUT_ZW, '').trim();
    const kids = Array.from(q.children).filter((c) => c.tagName === 'P');
    if (p === kids[0]) {
      e.preventDefault();
      editor.history.commit();
      let next = kids[1];
      if (!next) {
        next = emptyBlock(document, 'p');
        q.appendChild(next);
      }
      placeCaret(next);
      editor.afterChange({ immediate: true });
      return true;
    }
    if (p === kids[kids.length - 1] && empty(p) && kids.length > 1) {
      e.preventDefault();
      editor.history.commit();
      p.remove();
      const after = emptyBlock(document, 'p');
      q.after(after);
      normalizeRoot(editor.editable);
      placeCaret(after);
      editor.afterChange({ immediate: true });
      return true;
    }
    return false;
  },

  // Ted.fromBlocks: { "type": "callout", "title": "…", "text": "…" }
  fromJson: (b) => `<blockquote class="ted-callout"><p><strong>${bjEsc(b.title)}</strong></p><p>${bjLines(b.text)}</p></blockquote>`,
  toJson: (el) => { const [a, b] = el.children; const s = a && a.querySelector('strong'); return { type: 'callout', title: s ? s.textContent : '', text: b ? bjText(b) : '' }; },
});

// ---- blocks/background/background.js ----
// Блок «Цветной фон» (макет block-background) — этап 5.6. Не отдельный элемент, а оформление текстового блока: класс
// ted-bg-gray / ted-bg-color1 / ted-bg-color2 на абзаце, заголовке, списке, цитате (у выноски и цифр — плашка). Кнопка
// «Цветной фон» в панели и правила наложения — в текстовом движке ядра (как выравнивание); снимается в наборе без фона.
// Здесь — пункт меню «Акцент → Цветной фон» (новый абзац на сером фоне), запрет внутри контейнеров, стили, тесты.
const BACKGROUND_BLOCK = {
  "type": "background",
  "title": "Цветной фон",
  "aliases": ["bg", "color"],
  "figma": "block-background",
  "text": true,
  "menu": { "group": "Акцент", "order": 10, "icon": "color", "words": "цветной фон плашка подложка background" },
  "inContainers": false,
  "html": {}
};

registerBlock({
  ...BACKGROUND_BLOCK,
  match: () => false,   // абзац на фоне остаётся абзацем
  create: (doc) => {
    const p = doc.createElement('p');
    p.className = 'ted-bg-gray';
    p.appendChild(doc.createElement('br'));
    return { el: p, focus: p };
  },
});

// ---- blocks/pre/pre.js ----
// Блок «Код» (макет block-code) — этап 5.7. <pre data-lang data-nums><code>…</code></pre>.
// Текстовый блок: ввод, Enter, вставку, подсветку и шапку (язык, копирование) ведёт текстовый движок ядра; здесь — меню,
// «Стиль текста», Markdown ```, другое имя code, белый список атрибутов, JSON, стили; на сайте — pre.site.js.
const PRE_BLOCK = {
  "type": "pre",
  "title": "Код",
  "jsonExample": "{ \"type\": \"code\", \"lang\": \"js\", \"code\": \"const a = 1;\" }",
  "aliases": [
    "code"
  ],
  "jsonType": "code",
  "figma": "block-code",
  "text": true,
  "toolbar": {
    "tc": false,
    "align": false,
    "marks": []
  },
  "menu": {
    "group": "Текст",
    "order": 50,
    "icon": "code-block",
    "words": "код code",
    "sample": "<pre>echo \"Initial: \".memory_get_usage().\" bytes \\n\";\n/* All script */</pre>"
  },
  "style": {
    "label": "Код",
    "icon": "code-block",
    "keys": "",
    "order": 110
  },
  "markdown": "```",
  "selector": "pre",
  "html": {
    "pre": [
      "data-lang",
      "data-nums",
      "data-nums-d",
      "data-nonums"
    ]
  }
};


registerBlock({
  defaultBg: 'gray',   // своя серая плашка — в меню «Цвет» → «Фон» по умолчанию отмечен «Стандартный» (заказчик 28.11)
  canBg: () => true,   // у кода меняется только фон (меню «Цвет», 1.0.4)
  ...PRE_BLOCK,
  match: (el) => el.tagName === 'PRE',
  create: (doc) => { const pre = doc.createElement('pre'); pre.appendChild(doc.createElement('code')); return pre; },
  // Ted.fromBlocks: { "type": "code", "lang": "js", "code": "…" }
  fromJson: (b) => `<pre${b.lang ? ` data-lang="${bjEsc(b.lang)}"` : ''}><code>${bjEsc(b.code)}</code></pre>`,
  toJson: (el) => bjCompact({ type: 'code', lang: el.getAttribute('data-lang') || '', code: (el.querySelector('code') || el).textContent }),
});

// ---- blocks/checklist/checklist.js ----
// Блок «Чек-лист» (макет block-checklist, check-box size=s) — этап 5.9. <ul class="ted-checklist"><li class="ted-checked">…</li></ul>
// Текстовый блок: пункты, Enter, отметка кликом по чек-боксу, Markdown «[] » / «[x] » ведёт текстовый движок ядра;
// здесь — меню «Списки», «Стиль текста», JSON, стили.
const CHECKLIST_BLOCK = {
  "type": "checklist",
  "title": "Чек-лист",
  "jsonExample": "{ \"type\": \"checklist\", \"items\": [\"задача\", { \"text\": \"сделано\", \"checked\": true }] }",
  "figma": "block-checklist (check-box size=s)",
  "text": true,
  "toolbar": {
    "bg": false,
    "align": false
  },
  "menu": {
    "group": "Списки",
    "order": 20,
    "icon": "checklist",
    "words": "чек-лист чеклист задачи галочки checklist todo",
    "sample": "<ul class=\"ted-checklist\"><li class=\"ted-checked\">Подготовьте материалы</li><li class=\"ted-checked\">Отправьте заявку</li><li>Получите ответ</li><li>Оплатите заказ</li></ul>"
  },
  "style": {
    "label": "Чек-лист",
    "icon": "checklist",
    "keys": "",
    "order": 80
  },
  "selector": "ul.ted-checklist",
  "html": {
    "ul": [],
    "li": []
  }
};


registerBlock({
  ...CHECKLIST_BLOCK,
  match: (el) => el.tagName === 'UL' && el.classList.contains('ted-checklist'),
  // Ted.fromBlocks: { "type": "checklist", "items": ["…", { "text": "…", "checked": true }] }
  fromJson: (b) => `<ul class="ted-checklist">${(b.items || []).map((i) => (typeof i === 'string' ? { text: i } : i)).map((i) => `<li${i.checked ? ' class="ted-checked"' : ''}>${bjLines(i.text)}</li>`).join('')}</ul>`,
  toJson: (el) => ({ type: 'checklist', items: [...el.children].map((li) => (li.classList.contains('ted-checked') ? { text: bjText(li), checked: true } : bjText(li))) }),
});

// ---- blocks/steps/steps.js ----
// Блок «Шаги» (макет block-steps) — этап 5.10. <ol class="ted-steps"><li><strong>Заголовок</strong><br>Описание</li></ol>
// Текстовый блок: шаги, Enter, заглушки, кнопки шага, «Добавить шаг» ведёт текстовый движок ядра; здесь — меню «Списки»,
// «Стиль текста», JSON, стили.
const STEPS_BLOCK = {
  "type": "steps",
  "title": "Шаги",
  "jsonExample": "{ \"type\": \"steps\", \"items\": [{ \"title\": \"Шаг\", \"text\": \"Пояснение\" }] }",
  "figma": "block-steps",
  "text": true,
  "toolbar": {
    "bg": false,
    "align": false
  },
  "menu": {
    "group": "Списки",
    "order": 30,
    "icon": "steps",
    "words": "шаги инструкция этапы steps",
    "sample": "<ol class=\"ted-steps\"><li><strong>Выберите товар</strong><br>Откройте каталог и выберите нужное.</li><li><strong>Добавьте в корзину</strong><br>Проверьте опции и количество.</li><li><strong>Оформите заказ</strong><br>Выберите доставку и оплату.</li></ol>"
  },
  "style": {
    "label": "Шаги",
    "icon": "steps",
    "keys": "",
    "order": 90
  },
  "selector": "ol.ted-steps",
  "html": {
    "ol": [],
    "li": [],
    "strong": []
  }
};


registerBlock({
  /** Цвет текста одной части (меню «Цвет», 1.0.4): курсор в заголовке шага — заголовок, в описании — описание. */
  tcPart: (block, node) => {
    const el = node.nodeType === 1 ? node : node.parentNode;
    const li = el && el.closest('ol.ted-steps > li');
    if (!li || !block.contains(li)) return null;
    const title = li.querySelector(':scope > strong:first-child');
    const r = document.createRange();
    // курсор в заголовке или в самом начале пункта (перед заголовком) — заголовок
    if (title && (title.contains(el) || node === li)) { r.selectNodeContents(title); return r; }
    const br = [...li.childNodes].find((n) => n.nodeName === 'BR');
    if (!br || !br.nextSibling) return null;
    r.setStartAfter(br);
    r.setEnd(li, li.childNodes.length);
    return r;
  },
  ...STEPS_BLOCK,
  match: (el) => el.tagName === 'OL' && el.classList.contains('ted-steps'),
  // Ted.fromBlocks: { "type": "steps", "items": [{ "title": "…", "text": "…" }] }
  fromJson: (b) => `<ol class="ted-steps">${(b.items || []).map((i) => `<li><strong>${bjEsc(i.title)}</strong><br>${bjLines(i.text)}</li>`).join('')}</ol>`,
  toJson: (el) => ({ type: 'steps', items: [...el.children].map((li) => {
    const s = li.querySelector(':scope > strong');
    const rest = [...li.childNodes].filter((n) => n !== s);
    if (rest[0] && rest[0].nodeName === 'BR') rest.shift();
    return { title: s ? s.textContent : '', text: rest.map((n) => (n.nodeName === 'BR' ? '\n' : n.textContent)).join('') };
  }) }),
});

// ---- blocks/facts/facts.js ----
// Блок «Ключевые цифры» (макет block-facts) — этап 5.11. <ul class="ted-facts"><li><strong>120+</strong><br>подпись</li></ul>
// Текстовый блок: плитки, Enter, заглушки ведёт текстовый движок ядра; здесь — меню «Акцент», новый блок, JSON, стили.
const FACTS_BLOCK = {
  "type": "facts",
  "title": "Ключевые цифры",
  "jsonExample": "{ \"type\": \"facts\", \"items\": [{ \"value\": \"120+\", \"label\": \"клиентов\" }] }",
  "figma": "block-facts",
  "text": true,
  "toolbar": {
    "align": false,
    "style": false
  },
  "menu": {
    "convert": false,
    "group": "Акцент",
    "order": 20,
    "icon": "facts",
    "words": "цифры факты показатели числа facts",
    "sample": "<ul class=\"ted-facts\"><li><strong>120+</strong><br>стран</li><li><strong>4.8</strong><br>средняя оценка</li><li><strong>24/7</strong><br>поддержка</li><li><strong>1M</strong><br>заказов</li></ul>"
  },
  "selector": "ul.ted-facts",
  "html": {
    "ul": [],
    "li": [],
    "strong": []
  }
};



registerBlock({
  defaultBg: 'gray',   // своя серая плашка — в меню «Цвет» → «Фон» по умолчанию отмечен «Стандартный» (заказчик 28.11)
  ...FACTS_BLOCK,
  match: (el) => el.tagName === 'UL' && el.classList.contains('ted-facts'),
  /** Новый блок — две пустые плитки (меньше двух не бывает), остальные добавляются Enter в последней подписи. */
  create: (doc) => {
    const ul = doc.createElement('ul');
    ul.className = 'ted-facts';
    for (let i = 0; i < 2; i += 1) ul.appendChild(emptyStepItem(doc));
    return { el: ul, focus: ul.firstElementChild.firstElementChild };
  },
  // Ted.fromBlocks: { "type": "facts", "items": [{ "value": "120+", "label": "…" }] }
  fromJson: (b) => `<ul class="ted-facts">${(b.items || []).map((i) => `<li><strong>${bjEsc(i.value)}</strong><br>${bjLines(i.label)}</li>`).join('')}</ul>`,
  toJson: (el) => ({ type: 'facts', items: [...el.children].map((li) => {
    const s = li.querySelector(':scope > strong');
    const rest = [...li.childNodes].filter((n) => n !== s);
    if (rest[0] && rest[0].nodeName === 'BR') rest.shift();
    return { value: s ? s.textContent : '', label: rest.map((n) => (n.nodeName === 'BR' ? '\n' : n.textContent)).join('') };
  }) }),
});

// ---- blocks/proscons/proscons.js ----
// Блок «Плюсы и минусы» (макет block-proscons) — этап 5.12.
// <ul class="ted-proscons"><li class="ted-pros"><strong>Плюсы</strong><ul><li>…</li></ul></li><li class="ted-cons">…</li></ul>
// Текстовый блок: пункты, Enter, Delete, Backspace, смена мест ведёт текстовый движок ядра; здесь — меню «Акцент»,
// новый блок, JSON, стили.
const PROSCONS_BLOCK = {
  "type": "proscons",
  "title": "Плюсы и минусы",
  "jsonExample": "{ \"type\": \"proscons\", \"pros\": { \"title\": \"Плюсы\", \"items\": [\"…\"] }, \"cons\": { \"title\": \"Минусы\", \"items\": [\"…\"] } }",
  "figma": "block-proscons",
  "text": true,
  "toolbar": {
    "align": false,
    "style": false
  },
  "menu": {
    "convert": false,
    "group": "Акцент",
    "order": 30,
    "icon": "proscons",
    "words": "плюсы минусы достоинства недостатки pros cons",
    "sample": "<ul class=\"ted-proscons\"><li class=\"ted-pros\"><strong>Плюсы</strong><ul><li>Чистый звук</li><li>Долгая работа</li><li>Удобная посадка</li></ul></li><li class=\"ted-cons\"><strong>Минусы</strong><ul><li>Громоздкий кейс</li><li>Без провода</li><li>Цена выше средней</li></ul></li></ul>"
  },
  "selector": "ul.ted-proscons",
  "html": {
    "ul": [],
    "li": [],
    "strong": []
  }
};


registerBlock({
  ...PROSCONS_BLOCK,
  // фон карточки по умолчанию — свой: плюсы зелёные, минусы красные; в меню «Цвет» отмечен «Успех» / «Ошибка» (заказчик 28.11)
  // в тёмной теме карточки серые (main/gray/dark) — там отмечен «Стандартный»
  defaultBg: (el) => (el.closest('[data-ted-theme="dark"]') ? 'gray' : el.classList.contains('ted-pros') ? 'success' : el.classList.contains('ted-cons') ? 'error' : ''),
  // цвет текста и фон — у карточки, где курсор (меню «Цвет», заказчик 28.11): плюсы и минусы красятся отдельно
  tcPart: (block, node) => { const el = node.nodeType === 1 ? node : node.parentNode; const card = el && el.closest('ul.ted-proscons > li'); return card && block.contains(card) ? card : null; },
  bgPart: (block, node) => { const el = node.nodeType === 1 ? node : node.parentNode; const card = el && el.closest('ul.ted-proscons > li'); return card && block.contains(card) ? card : null; },
  match: (el) => el.tagName === 'UL' && el.classList.contains('ted-proscons'),
  /** Макет block-proscons, state=empty: в каждой карточке заголовок и три пустых пункта; курсор — в заголовок плюсов. */
  create: (doc) => {
    const ul = doc.createElement('ul');
    ul.className = 'ted-proscons';
    let focus = null;
    for (const cls of ['ted-pros', 'ted-cons']) {
      const li = doc.createElement('li');
      li.className = cls;
      const strong = doc.createElement('strong');
      strong.appendChild(doc.createElement('br'));
      const inner = doc.createElement('ul');
      for (let i = 0; i < 3; i += 1) {
        const item = doc.createElement('li');
        item.appendChild(doc.createElement('br'));
        inner.appendChild(item);
      }
      li.append(strong, inner);
      ul.appendChild(li);
      if (!focus) focus = strong;
    }
    return { el: ul, focus };
  },
  // Ted.fromBlocks: { "type": "proscons", "pros": { "title", "items": [] }, "cons": { … } }
  fromJson: (b) => {
    const card = (c, name, title) => `<li class="ted-${name}"><strong>${bjEsc(c?.title || title)}</strong><ul>${(c?.items || []).map((t) => `<li>${bjLines(t)}</li>`).join('')}</ul></li>`;
    return `<ul class="ted-proscons">${card(b.pros, 'pros', 'Плюсы')}${card(b.cons, 'cons', 'Минусы')}</ul>`;
  },
  toJson: (el) => {
    const card = (li) => (li ? { title: li.querySelector(':scope > strong')?.textContent || '', items: [...li.querySelectorAll(':scope > ul > li')].map((x) => bjText(x)) } : undefined);
    return { type: 'proscons', pros: card(el.querySelector(':scope > li.ted-pros')), cons: card(el.querySelector(':scope > li.ted-cons')) };
  },
});

// ---- blocks/button/button.js ----
// Блок «Кнопка» (этап 6.5, макет block-button, библиотека Action/button: button, double, banner) — полностью в папке (этап 5).
// Сайт:
//   <div class="ted-button [ted-align-center|right]"><a class="ted-button__btn" href="…">Текст</a>[<a class="ted-button__btn ted-button__btn--secondary" href="…">…</a>]</div>
//   <div class="ted-button ted-button--banner"><div class="ted-button__text"><p class="ted-button__title">…</p><p class="ted-button__desc">…</p></div><a class="ted-button__btn" href="…">…</a></div>
// Правка: та же разметка; кнопки нередактируемые (текст и ссылка — в окне «Настройки кнопки», button.editor.js), заголовок и текст
// баннера — строки текста. Без скрипта: ссылки-кнопки. Не больше двух кнопок; у баннера одна.
const BUTTON_BLOCK = {
  "type": "button",
  "title": "Кнопка",
  "jsonExample": "{ \"type\": \"button\", \"buttons\": [{ \"text\": \"Перейти в каталог\", \"url\": \"/catalog\" }], \"align\": \"center\" } — баннер: \"banner\": { \"title\": \"…\", \"text\": \"…\" }",
  "figma": "block-button (Action/button)",
  "menu": { "group": "Действия", "order": 0, "icon": "button", "words": "кнопка кнопки баннер призыв ссылка cta button banner", "convert": false, "sample": "<div class=\"ted-button\"><a class=\"ted-button__btn\">Подробнее</a><a class=\"ted-button__btn ted-button__btn--secondary\">Каталог</a></div>" },
  "selector": "div.ted-button",
  "html": {},
  "toolbar": { "align": false, "style": false, "marks": [] },
  "neverEmpty": true,
  "caretBelow": true
};





const BUTTON_ZW = new RegExp(String.fromCharCode(0x200b), 'g');

/** Ссылка кнопки допустима: http(s), mailto, tel, путь или якорь; javascript: и прочие схемы — нет (общее правило core/urls.js). */
function buttonHrefOk(href) {
  const s = String(href || '').trim();
  return !!s && urlOk(s, 'link') && !/[\s<>"]/.test(s);
}

const oneLine = (s) => String(s || '').replace(/\s+/g, ' ').trim();

/** Кнопка-ссылка: secondary — вторая (Buttons/main secondary). В правке нередактируемая. */
function makeButtonLink(doc, { text = '', href = '', blank = false, secondary = false } = {}, edit = true) {
  const a = doc.createElement('a');
  a.className = secondary ? 'ted-button__btn ted-button__btn--secondary' : 'ted-button__btn';
  if (buttonHrefOk(href)) a.setAttribute('href', href.trim());
  if (blank) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
  a.textContent = oneLine(text);
  if (edit) a.setAttribute('contenteditable', 'false');
  return a;
}

/** Текст баннера: заголовок и описание (строки текста). */
function makeBannerText(doc, title = '', desc = '') {
  const box = doc.createElement('div');
  box.className = 'ted-button__text';
  const t = doc.createElement('p');
  t.className = 'ted-button__title';
  const d = doc.createElement('p');
  d.className = 'ted-button__desc';
  for (const [el, v] of [[t, title], [d, desc]]) { if (oneLine(v)) el.textContent = oneLine(v); else el.appendChild(doc.createElement('br')); }
  box.append(t, d);
  return box;
}

/** Блок: buttons — [{ text, href, blank }], banner — { title, desc } или null. */
function makeButtonBlock(doc, { buttons = [{}], banner = null, align = '' } = {}, edit = true) {
  const el = doc.createElement('div');
  el.className = 'ted-button';
  if (banner) {
    el.classList.add('ted-button--banner');
    el.appendChild(makeBannerText(doc, banner.title, banner.desc));
    el.appendChild(makeButtonLink(doc, buttons[0] || {}, edit));
    return el;
  }
  if (align === 'center' || align === 'right') el.classList.add(`ted-align-${align}`);
  buttons.slice(0, 2).forEach((b, i) => el.appendChild(makeButtonLink(doc, { ...b, secondary: i === 1 }, edit)));
  return el;
}

/** Данные блока (из вывода сайта или формы правки). */
function readButtonBlock(node) {
  const links = [...node.querySelectorAll(':scope > a, :scope > .ted-button__row > a')].slice(0, 2);
  const buttons = links.map((a) => ({ text: oneLine(a.textContent), href: a.getAttribute('href') || '', blank: a.getAttribute('target') === '_blank' }));
  const isBanner = node.classList.contains('ted-button--banner');
  const align = node.classList.contains('ted-align-center') ? 'center' : node.classList.contains('ted-align-right') ? 'right' : '';
  const banner = isBanner ? {
    title: oneLine(node.querySelector('.ted-button__title')?.textContent),
    desc: oneLine(node.querySelector('.ted-button__desc')?.textContent),
  } : null;
  return { buttons: buttons.length ? (isBanner ? buttons.slice(0, 1) : buttons) : [{}], banner, align };
}

/** Чужой или наш HTML → форма правки. */
function cleanButton(node, doc, idOk) {
  const el = makeButtonBlock(doc, readButtonBlock(node), true);
  if (idOk && idOk(node.id)) el.id = node.id;
  return el;
}

/** Правка: структура как у makeButtonBlock (после ввода, вставки, Undo). */
function normalizeButton(el, doc) {
  const data = readButtonBlock(el);
  const isBanner = !!data.banner;
  const links = [...el.querySelectorAll(':scope > a')];
  const text = el.querySelector(':scope > .ted-button__text');
  const okStruct = (isBanner
    ? el.children.length === 2 && text && el.children[0] === text && text.children.length === 2 && text.children[0].matches('p.ted-button__title') && text.children[1].matches('p.ted-button__desc') && links.length === 1
    : links.length >= 1 && links.length <= 2 && el.children.length === links.length)
    && links.every((a) => a.getAttribute('contenteditable') === 'false')
    && [...el.childNodes].every((n) => n.nodeType === 1);
  if (okStruct) {
    // строки баннера — только текст
    let changed = false;
    if (text) for (const p of text.children) {
      if (p.querySelector('*:not(br)') || (!p.textContent && !p.querySelector('br'))) { const v = oneLine(p.textContent); p.replaceChildren(v ? doc.createTextNode(v) : doc.createElement('br')); changed = true; }
    }
    return changed;
  }
  const fresh = makeButtonBlock(doc, data, true);
  if (el.id) fresh.id = el.id;
  el.replaceChildren(...fresh.childNodes);
  el.className = fresh.className;
  return true;
}

/** Форма правки → HTML сайта (кнопки без текста не выводятся). */
function serializeButton(el) {
  return buttonHTML(readButtonBlock(el), el.id);
}

/** Данные кнопки → HTML сайта (serializeButton и Ted.fromBlocks). */
function buttonHTML(d, elId = '') {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const id = elId ? ` id="${esc(elId)}"` : '';
  const link = (b, i) => {
    if (!b.text) return '';
    const href = buttonHrefOk(b.href) ? ` href="${esc(b.href.trim())}"` : '';
    const blank = b.blank ? ' target="_blank" rel="noopener"' : '';
    return `<a class="ted-button__btn${i === 1 ? ' ted-button__btn--secondary' : ''}"${href}${blank}>${esc(b.text)}</a>`;
  };
  const btns = d.buttons.map(link).filter(Boolean);
  if (d.banner) {
    if (!d.banner.title && !d.banner.desc && !btns.length) return '';
    const t = d.banner.title ? `<p class="ted-button__title">${esc(d.banner.title)}</p>` : '';
    const s = d.banner.desc ? `<p class="ted-button__desc">${esc(d.banner.desc)}</p>` : '';
    return `<div class="ted-button ted-button--banner"${id}><div class="ted-button__text">${t}${s}</div>${btns.join('')}</div>`;
  }
  if (!btns.length) return '';
  const align = d.align ? ` ted-align-${d.align}` : '';
  return `<div class="ted-button${align}"${id}>${btns.join('')}</div>`;
}


registerBlock({
  // подложка баннера по умолчанию: светлая тема — main/color1/lighter («Акцентный»), тёмная — main/gray/dark («Стандартный»)
  defaultBg: (el) => (!el.classList.contains('ted-button--banner') ? '' : el.closest('[data-ted-theme="dark"]') ? 'gray' : 'color1'),
  ...BUTTON_BLOCK,
  // Ted.fromBlocks (29.11): { "type": "button", "buttons": [{ "text": "Каталог", "url": "/catalog", "newTab": false }], "align": "center" }
  // вторая кнопка — второй элемент buttons; баннер — "banner": { "title", "text" } и одна кнопка
  fromJson: (b) => buttonHTML({
    buttons: (b.buttons || [{ text: b.text, url: b.url, newTab: b.newTab }]).slice(0, b.banner ? 1 : 2).map((x) => ({ text: String(x?.text || '').trim(), href: String(x?.url || ''), blank: !!x?.newTab })),
    banner: b.banner ? { title: String(b.banner.title || '').trim(), desc: String(b.banner.text || '').trim() } : null,
    align: ['center', 'right'].includes(b.align) ? b.align : '',
  }),
  toJson: (el) => { const d = readButtonBlock(el); return bjCompact({ type: 'button', buttons: d.buttons.map((x) => bjCompact({ text: x.text, url: x.href, newTab: x.blank })), align: d.align, banner: d.banner ? bjCompact({ title: d.banner.title, text: d.banner.desc }) : null }); },
  match: (el) => el.tagName === 'DIV' && el.classList.contains('ted-button'),
  /** Макет block-button, state=empty: одна кнопка «Текст кнопки»; после вставки сразу открывается окно «Настройки кнопки». */
  create: (doc) => ({ el: makeButtonBlock(doc, { buttons: [{}] }), focus: null }),
  afterInsert: (editor, el) => { if (editor.buttons) editor.buttons.open(el.querySelector(':scope > a')); },
  clean: cleanButton,
  serialize: serializeButton,
  normalize: normalizeButton,
  canAlign: (el) => !el.classList.contains('ted-button--banner'),   // баннер — на всю ширину колонки
  canBg: () => true,   // фон баннера; на дополнительном фоне кнопка — дополнительного цвета (меню «Цвет», 1.0.4)
  canTc: (el) => el.classList.contains('ted-button--banner'),   // текст есть только у баннера
  editorUi: (editor) => new ButtonUI(editor),
  editorUiName: 'buttons',
  /** В наборе без кнопки: заголовок баннера жирным, текст, кнопки — ссылками (так же на сервере — button.php). */
  toText: (el, { p, esc }) => {
    const out = [];
    const t = el.querySelector('.ted-button__title');
    const d = el.querySelector('.ted-button__desc');
    if (t && t.textContent.trim()) out.push(p('<strong>' + esc(t.textContent.trim()) + '</strong>'));
    if (d && d.textContent.trim()) out.push(p(esc(d.textContent.trim())));
    for (const a of el.querySelectorAll(':scope > a')) if (a.textContent.trim()) out.push(p(a.getAttribute('href') ? '<a href="' + esc(a.getAttribute('href')) + '">' + esc(a.textContent.trim()) + '</a>' : esc(a.textContent.trim())));
    return out;
  },
  /** «Текст кнопки» в пустой кнопке (макет block-button, empty); у баннера — «Заголовок» и «Текст». */
  placeholders: (editor, root) => {
    for (const a of root.querySelectorAll('div.ted-button > a')) if (!a.textContent.trim()) setPlaceholder(a, 'Текст кнопки');
    for (const t of root.querySelectorAll('div.ted-button > .ted-button__text > p')) {
      if (!t.textContent.replace(BUTTON_ZW, '').trim()) setPlaceholder(t, t.classList.contains('ted-button__title') ? 'Заголовок' : 'Текст');
    }
  },
});

// ---- blocks/button/button.editor.js ----
// Кнопка в правке (этап 6.5, макет block-button, окно editor-popover kind=button).
// Нажатие на кнопку открывает «Настройки кнопки» (как окно «Ссылка»: текст кнопки, ссылка, «Открывать в новой вкладке»,
// «Сохранить» / «Отмена»). У основной кнопки ещё два переключателя вида (Action/button: button, double, banner):
// «Вторая кнопка» (secondary) и «Баннер» (заголовок, текст и кнопка на подложке). Выравнивание — общей кнопкой ≡ панели
// (у баннера его нет). Кнопка, которую правят, — в рамке перетаскивания (как выбранный блок).
// Заголовок и текст баннера — строки прямо в баннере: Enter из заголовка ведёт в текст, Enter в тексте — новый абзац под
// блоком (выход из блока, как у других блоков), Backspace в начале текста — в конец заголовка.
// Всё, что меняют в окне, сразу видно на кнопке (живой предпросмотр, решение 22.11); «Отмена», Escape и нажатие мимо окна
// возвращают как было, «Сохранить» оставляет — одним шагом истории.




const fixUrl = (v) => {
  const s = String(v || '').trim();
  if (!s) return '';
  if (/^(https?:|mailto:|tel:|\/|#|\.)/i.test(s)) return s;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return `mailto:${s}`;
  if (/^[^\s/]+\.[^\s]+/.test(s)) return `https://${s}`;
  return s;
};

class ButtonUI {
  constructor(editor) {
    this.editor = editor;
    this.root = editor.editable;
    this.current = null;
    // нажатие на кнопку — окно настроек (ссылка в правке не уводит со страницы, курсор в кнопку не ставится)
    this.onDown = (e) => { if (this.hit(e)) e.preventDefault(); };
    this.onClick = (e) => {
      const a = this.hit(e);
      if (!a) return;
      e.preventDefault();
      this.open(a);
    };
    this.root.addEventListener('mousedown', this.onDown);
    this.root.addEventListener('click', this.onClick);
  }

  /** Блок, у которого стоят кнопки ⠿ 🗑, пока кнопку правят в окне (курсора в ней нет). */
  focusBlock() { return this.current && this.current.isConnected ? this.current.parentElement : null; }

  destroy() {
    this.root.removeEventListener('mousedown', this.onDown);
    this.root.removeEventListener('click', this.onClick);
  }

  hit(e) {
    if (this.editor.mode !== 'edit') return null;
    const a = e.target && e.target.closest && e.target.closest('div.ted-button > a');
    return a && this.root.contains(a) ? a : null;
  }

  /** Окно «Настройки кнопки» у кнопки a. */
  open(a) {
    const ed = this.editor;
    if (!a || !a.isConnected) return;
    const block = a.parentElement;
    const primary = a === block.querySelector(':scope > a');
    const banner = block.classList.contains('ted-button--banner');
    const second = block.querySelectorAll(':scope > a').length > 1;

    const field = (label, hint, attrs) => {
      const input = h('input', { class: 'ted-ui-input', type: 'text', autocomplete: 'off', ...attrs });
      return { input, el: h('label', { class: 'ted-ui-field' }, [h('span', { class: 'ted-ui-field__label', text: label }), input, h('span', { class: 'ted-ui-field__hint', text: hint })]) };
    };
    const text = field('Текст кнопки', 'Коротко, глаголом.', { placeholder: 'Перейти в каталог', value: a.textContent.trim(), 'aria-label': 'Текст кнопки' });
    const url = field('Ссылка', 'Адрес страницы или товара.', { inputmode: 'url', placeholder: 'https://example.com', value: a.getAttribute('href') || '', 'aria-label': 'Ссылка' });
    // Switches/toggle size s — как в окне «Ссылка»
    const toggle = (label, checked) => {
      const input = h('input', { type: 'checkbox', role: 'switch', class: 'ted-ui-toggle__input' });
      input.checked = checked;
      return { input, el: h('label', { class: 'ted-ui-toggle' }, [
        input,
        h('span', { class: 'ted-ui-toggle__track', 'aria-hidden': 'true' }, [h('span', { class: 'ted-ui-toggle__knob' }, [icon('check')])]),
        h('span', { class: 'ted-ui-toggle__text', text: label }),
      ]) };
    };
    const isNew = !a.textContent.trim() && !a.getAttribute('href');
    const blank = toggle('Открывать в новой вкладке', isNew ? ed.options.linkBlank !== false : a.getAttribute('target') === '_blank');
    const twoBtn = primary ? toggle('Вторая кнопка', second) : null;
    const bannerT = primary ? toggle('Баннер: заголовок и текст', banner) : null;
    // выравнивание кнопок — те же кнопки, что ≡ в панели (у баннера его нет)
    let align = block.classList.contains('ted-align-center') ? 'center' : block.classList.contains('ted-align-right') ? 'right' : 'left';
    const alignBtns = [['left', 'Слева', 'align-left'], ['center', 'По центру', 'align-center'], ['right', 'Справа', 'align-right']].map(([v, label, ic]) => {
      const b = button({ name: 'align-' + v, label, iconName: ic, onClick: () => { align = v; for (const x of alignBtns) x.classList.toggle('is-active', x === b); } });
      b.classList.toggle('is-active', v === align);
      return b;
    });
    const alignRow = primary ? h('div', { class: 'ted-ui-field' }, [h('span', { class: 'ted-ui-field__label', text: 'Выравнивание' }), h('div', { class: 'ted-ui-pop__row' }, alignBtns), h('span', { class: 'ted-ui-field__hint', text: 'Где стоят кнопки в колонке.' })]) : null;
    if (alignRow) alignRow.hidden = banner;
    // у баннера одна кнопка: переключатели взаимоисключающие
    if (twoBtn && bannerT) {
      twoBtn.input.addEventListener('change', () => { if (twoBtn.input.checked) bannerT.input.checked = false; });
      bannerT.input.addEventListener('change', () => { if (bannerT.input.checked) twoBtn.input.checked = false; alignRow.hidden = bannerT.input.checked; });
    }

    // живой предпросмотр: блок до правки — чтобы «Отмена» вернула как было
    ed.history.commit();
    const before = { cls: block.className, html: block.innerHTML, index: [...block.querySelectorAll(':scope > a')].indexOf(a) };
    let saved = false;
    let cancelled = false;   // «Отмена» и крестик возвращают как было; Esc и клик мимо окна оставляют введённое (проверка 22.11)
    const preview = () => {
      if (!a.isConnected) return;
      a.textContent = text.input.value.replace(/\s+/g, ' ');
      if (primary) {
        this.applyKind(block, bannerT.input.checked ? 'banner' : twoBtn.input.checked ? 'double' : 'button');
        block.classList.remove('ted-align-center', 'ted-align-right');
        if (!bannerT.input.checked && align !== 'left') block.classList.add('ted-align-' + align);
      }
      ed.updatePlaceholders();
      ed.handle.refresh();
    };
    this.preview = preview;
    text.input.addEventListener('input', preview);
    for (const t of [twoBtn, bannerT]) if (t) t.input.addEventListener('change', preview);
    for (const b of alignBtns) b.addEventListener('click', preview);
    const restore = () => {
      block.className = before.cls;
      block.innerHTML = before.html;
      ed.afterChange({ record: false });
    };
    const cancel = () => { cancelled = true; ed.popover.close(); };
    const save = () => {
      const label = text.input.value.replace(/\s+/g, ' ').trim();
      const href = fixUrl(url.input.value);
      if (href && !buttonHrefOk(href)) { url.input.focus(); return ed.toast('Ссылка: адрес страницы, https://, mailto: или tel:', { status: 'error' }); }
      saved = true;
      ed.popover.close();
      preview();
      a.textContent = label;
      if (href) a.setAttribute('href', href); else a.removeAttribute('href');
      if (blank.input.checked) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
      else { a.removeAttribute('target'); a.removeAttribute('rel'); }
      ed.afterChange({ immediate: true });
      // новый баннер — курсор в заголовок; иначе — в строку под блоком (клавиатура остаётся в редакторе)
      const title = block.querySelector('.ted-button__title');
      if (title && !title.textContent.trim()) { ed.editable.focus({ preventScroll: true }); placeCaret(title, false); ed.updateState(); }
    };
    for (const inp of [text.input, url.input]) inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } });

    const nodes = [
      h('div', { class: 'ted-ui-form__head' }, [
        h('p', { class: 'ted-ui-form__title', text: primary ? 'Настройки кнопки' : 'Вторая кнопка' }),
        smallButton({ name: 'close', label: 'Закрыть', iconName: 'close-small', onClick: cancel }),
      ]),
      text.el,
      url.el,
      blank.el,
      alignRow,
      twoBtn ? twoBtn.el : null,
      bannerT ? bannerT.el : null,
      h('div', { class: 'ted-ui-pop__line' }),
      h('div', { class: 'ted-ui-form__footer' }, [
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary', text: 'Сохранить', onclick: save }),
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--gray', text: 'Отмена', onclick: cancel }),
      ]),
    ].filter(Boolean);

    this.select(a);
    ed.updateState();   // кнопки блока ⠿ 🗑 — у блока этой кнопки
    // окно у самой кнопки и идёт за ней, пока она меняется (предпросмотр)
    ed.popover.open(nodes, a, {
      cls: 'ted-ui-pop--link',
      focus: '.ted-ui-input',
      anchorX: (r) => r.left + Math.min(28, r.width / 2 || 28),
      onClose: () => {
        this.preview = null;
        this.select(null);
        if (!saved && cancelled) restore();
        else if (!saved && a.isConnected) { a.textContent = text.input.value.replace(/\s+/g, ' ').trim(); ed.afterChange({ immediate: true }); }
        ed.updateState();
      },
    });
  }

  /** Кнопка, которую правят, — в рамке (как выбранный блок). */
  select(a) {
    if (this.current && this.current !== a) this.current.removeAttribute('data-tedui-selected');
    this.current = a && a.isConnected ? a : null;
    if (this.current) this.current.setAttribute('data-tedui-selected', '');
  }

  /** Вид блока: button — одна кнопка, double — основная и вторичная, banner — заголовок, текст и кнопка. */
  applyKind(block, kind) {
    const links = [...block.querySelectorAll(':scope > a')];
    const textBox = block.querySelector(':scope > .ted-button__text');
    if (kind === 'banner') {
      block.classList.add('ted-button--banner');
      block.classList.remove('ted-align-center', 'ted-align-right');
      for (const extra of links.slice(1)) extra.remove();
      if (!textBox) {
        const box = document.createElement('div');
        box.className = 'ted-button__text';
        for (const cls of ['ted-button__title', 'ted-button__desc']) { const p = document.createElement('p'); p.className = cls; p.appendChild(document.createElement('br')); box.appendChild(p); }
        block.insertBefore(box, block.firstChild);
      }
      return;
    }
    block.classList.remove('ted-button--banner');
    if (textBox) textBox.remove();
    if (kind === 'double' && links.length < 2) block.appendChild(makeButtonLink(document, { secondary: true }, true));
    if (kind === 'button') for (const extra of links.slice(1)) extra.remove();
  }

  /** Клавиши в заголовке и тексте баннера. true — нажатие обработано. */
  onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const r = getRange(this.root);
    if (!r) return false;
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const line = n && n.closest && n.closest('.ted-button__title, .ted-button__desc');
    if (!line || !this.root.contains(line)) return false;
    const isTitle = line.classList.contains('ted-button__title');
    const other = isTitle ? line.nextElementSibling : line.previousElementSibling;
    const edge = (start) => {
      const t = document.createRange();
      t.selectNodeContents(line);
      if (start) t.setEnd(r.startContainer, r.startOffset); else t.setStart(r.endContainer, r.endOffset);
      return !t.toString().replace(/​/g, '').length;
    };
    if (e.key === 'Enter') {
      e.preventDefault();
      if (isTitle && other) { placeCaret(other, false); this.editor.updateState(); return true; }
      if (!isTitle && !e.shiftKey) {
        // Enter в тексте баннера — новый абзац под блоком, как у других блоков (решение 22.11)
        const ed = this.editor;
        const block = line.closest('div.ted-button');
        let next = block.nextElementSibling;
        if (!next || next.tagName !== 'P' || !isEmptyBlock(next)) { ed.history.commit(); next = emptyBlock(document); block.after(next); }
        ed.afterChange({ immediate: true, focus: next });
      }
      return true;
    }
    if (e.key === 'Backspace' && r.collapsed && edge(true)) {
      e.preventDefault();
      if (!isTitle && other) { placeCaret(other, true); this.editor.updateState(); }
      return true;
    }
    if (e.key === 'Delete' && r.collapsed && edge(false)) { e.preventDefault(); return true; }
    return false;
  }
}

// ---- blocks/iframe/iframe.js ----
// Блок «iFrame» (этап 6.4, макет block-iframe, Embed/iframe 7456:86209, окно editor-popover kind=iframe) — полностью в папке (этап 5).
// Сайт: <figure class="ted-iframe" data-ratio="16:9"><iframe src="https://…" title="…" loading="lazy" sandbox="…" referrerpolicy="…" allowfullscreen></iframe>[<figcaption>Подпись</figcaption>]</figure>
// Размер — пропорция из стандартных (решение 22.11: вместо высоты в пикселях); у старых блоков без пропорции остаётся height.
// Решение заказчика: поле принимает любой iframe — адрес https:// или вставленный код <iframe …> (из него берутся адрес и высота).
// Безопасность: только https без логина, пароля и порта; песочница и запрет srcdoc ставятся всегда (и на сервере).
const IFRAME_BLOCK = {
  "type": "iframe",
  "title": "iFrame",
  "jsonExample": "{ \"type\": \"iframe\", \"url\": \"https://…\", \"ratio\": \"16:9\" }",
  "figma": "block-iframe (Embed/iframe)",
  "menu": { "group": "Встраивание", "order": 10, "icon": "iframe", "words": "iframe фрейм встроить форма калькулятор карта виджет", "convert": false },
  "selector": "figure.ted-iframe",
  "html": { "figure": ["data-ratio"] },
  "neverEmpty": true,
  "caretBelow": true,
  "frames": true
};



const IFRAME_SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation';
const IFRAME_MIN_H = 120;
const IFRAME_MAX_H = 2000;
/** Стандартные пропорции фрейма (решение 22.11); первая — для нового блока. 9 : 16 — вертикальные виджеты (узкий, по центру). */
const IFRAME_RATIOS = ['16:9', '4:3', '1:1', '21:9', '9:16'];
const iframeRatio = (v) => (IFRAME_RATIOS.includes(String(v || '').trim()) ? String(v).trim() : '');

/** Адрес фрейма допустим: https, без логина / пароля / порта, без пробелов и кавычек; hosts — сайты из настроек сервера (null — любой). */
function iframeSrcOk(value, hosts = null) {
  const s = String(value || '').trim();
  if (!s || /[\s<>"'`]/.test(s)) return false;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' && !!u.hostname && !u.username && !u.password && !u.port && (!hosts || hosts.includes(u.hostname.toLowerCase()));
  } catch (e) { return false; }
}

/** Высота: целое число пикселей в разумных пределах, иначе '' (по умолчанию — пропорция 16 : 10). */
function iframeHeight(value) {
  const n = parseInt(String(value || '').replace(/[^\d]/g, ''), 10);
  if (!n) return '';
  return String(Math.min(IFRAME_MAX_H, Math.max(IFRAME_MIN_H, n)));
}

/** Разбор поля «Адрес страницы»: адрес или код <iframe src=… height=…>. */
function parseIframeInput(text) {
  const s = String(text || '').trim();
  if (/^<iframe[\s>]/i.test(s)) {
    const doc = new DOMParser().parseFromString(s, 'text/html');
    const f = doc.querySelector('iframe');
    if (!f) return { src: '', height: '' };
    const h = f.getAttribute('height') || '';
    return { src: (f.getAttribute('src') || '').trim(), height: /%/.test(h) ? '' : iframeHeight(h), title: (f.getAttribute('title') || '').trim() };
  }
  let src = s;
  if (src && !/^[a-z][a-z0-9+.-]*:/i.test(src) && /^[^\s/]+\.[^\s]+/.test(src)) src = `https://${src}`;
  return { src, height: '' };
}

const frameEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const frameLine = (s) => String(s || '').replace(/\s+/g, ' ').trim();

/** Данные блока (из вывода сайта или формы правки). */
function readIframe(node) {
  const f = node.querySelector('iframe');
  const cap = node.querySelector(':scope > figcaption');
  const ratio = iframeRatio(node.getAttribute && node.getAttribute('data-ratio'));
  return {
    src: f && iframeSrcOk(f.getAttribute('src')) ? f.getAttribute('src').trim() : '',
    ratio,
    height: f && !ratio ? iframeHeight(f.getAttribute('height')) : '',   // пропорция важнее старой высоты
    caption: cap ? frameLine(cap.textContent) : '',
  };
}

/** Фрейм с обязательными атрибутами безопасности. */
function makeFrame(doc, { src, height, caption }) {
  const f = doc.createElement('iframe');
  f.setAttribute('src', src);
  if (height) f.setAttribute('height', height);
  // в правке высота и стилем: сброс стилей админки (iframe{height:auto}) сильнее атрибута, а attr() в CSS есть не везде;
  // сохраняется только атрибут (serializeIframe собирает разметку из данных)
  if (height && !(window.CSS && CSS.supports && CSS.supports('height', 'attr(height px)'))) f.style.height = `${parseInt(height, 10)}px`;
  f.setAttribute('title', caption || 'Встроенная страница');
  f.setAttribute('loading', 'lazy');
  f.setAttribute('sandbox', IFRAME_SANDBOX);
  f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  f.setAttribute('allowfullscreen', '');
  return f;
}

/** Форма правки: нередактируемый блок; без адреса — пустое состояние (поле адреса рисует интерфейс). */
function makeIframeBlock(doc, data = {}) {
  const fig = doc.createElement('figure');
  fig.className = 'ted-iframe';
  fig.setAttribute('contenteditable', 'false');
  const ratio = iframeRatio(data.ratio);
  const d = { src: iframeSrcOk(data.src) ? String(data.src).trim() : '', height: ratio ? '' : iframeHeight(data.height), caption: frameLine(data.caption) };
  if (ratio) fig.setAttribute('data-ratio', ratio);
  if (d.src) fig.appendChild(makeFrame(doc, d));
  else fig.setAttribute('data-tedui-empty', '');
  if (d.caption) { const c = doc.createElement('figcaption'); c.textContent = d.caption; fig.appendChild(c); }
  return fig;
}

function cleanIframe(node, doc, idOk) {
  const fig = makeIframeBlock(doc, readIframe(node));
  if (idOk && idOk(node.id)) fig.id = node.id;
  return fig;
}

/** Правка: структура как у makeIframeBlock (служебные элементы интерфейса — data-tedui-m — не трогаем). */
function normalizeIframe(fig, doc) {
  const d = readIframe(fig);
  const f = fig.querySelector(':scope > iframe');
  const ok = fig.getAttribute('contenteditable') === 'false'
    && (fig.getAttribute('data-ratio') || '') === d.ratio
    && (d.src ? f && f.getAttribute('sandbox') === IFRAME_SANDBOX && !f.hasAttribute('srcdoc') : !f)
    && [...fig.childNodes].every((n) => n.nodeType === 1 && (n.tagName === 'IFRAME' || n.tagName === 'FIGCAPTION' || n.hasAttribute('data-tedui-m')));
  if (ok) return false;
  const fresh = makeIframeBlock(doc, d);
  const ui = [...fig.querySelectorAll(':scope > [data-tedui-m]')];
  fig.replaceChildren(...fresh.childNodes, ...ui);
  fig.setAttribute('contenteditable', 'false');
  fig.toggleAttribute('data-tedui-empty', !d.src);
  return true;
}

/** Форма правки → HTML сайта; без адреса блок не сохраняется. */
function serializeIframe(fig) {
  const d = readIframe(fig);
  if (!d.src) return '';
  const id = fig.id ? ` id="${frameEsc(fig.id)}"` : '';
  const ratio = d.ratio ? ` data-ratio="${d.ratio}"` : '';
  const h = d.height ? ` height="${d.height}"` : '';
  const cap = d.caption ? `<figcaption>${frameEsc(d.caption)}</figcaption>` : '';
  return `<figure class="ted-iframe"${id}${ratio}><iframe src="${frameEsc(d.src)}"${h} title="${frameEsc(d.caption || 'Встроенная страница')}" loading="lazy" sandbox="${IFRAME_SANDBOX}" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>${cap}</figure>`;
}


registerBlock({
  toMarkdown: (el) => { const f = el.querySelector('iframe'); return f ? `[Встроенная страница](${f.getAttribute('src')})` : ''; },   // Ted.toMarkdown (22.11)
  ...IFRAME_BLOCK,
  // Ted.fromBlocks (29.11): { "type": "iframe", "url": "https://…", "ratio": "16:9", "caption": "" } — ratio: 16:9, 4:3, 1:1, 21:9, 9:16
  fromJson: (b) => serializeIframe(makeIframeBlock(document, { src: b.url, ratio: b.ratio, height: b.height, caption: b.caption })),
  toJson: (el) => { const d = readIframe(el); return bjCompact({ type: 'iframe', url: d.src, ratio: d.ratio, height: d.height, caption: d.caption }); },
  match: (el) => el.tagName === 'FIGURE' && el.classList.contains('ted-iframe'),
  /** Макет block-iframe, state=empty: поле «Адрес страницы» и «Добавить»; после вставки курсор — в поле. */
  create: (doc) => ({ el: makeIframeBlock(doc), focus: null }),
  afterInsert: (editor, el) => { if (editor.iframes) { editor.iframes.sync(); editor.iframes.focusInput(el); } },
  clean: cleanIframe,
  serialize: serializeIframe,
  normalize: normalizeIframe,
  canAlign: () => false,
  canBg: () => false,
  canTc: () => false,   // карточка: цвет текста не меняется (меню «Цвет», 27.11)
  editorUi: (editor) => new IframeUI(editor),
  editorUiName: 'iframes',
  /** В наборе без iFrame — ссылка на страницу (текст — подпись или адрес); так же на сервере — iframe.php. */
  toText: (el, { p, esc }) => {
    const f = el.querySelector('iframe[src]');
    const cap = el.querySelector('figcaption');
    return f ? [p('<a href="' + esc(f.getAttribute('src')) + '">' + esc((cap && cap.textContent.trim()) || f.getAttribute('src')) + '</a>')] : [];
  },
});

// ---- blocks/iframe/iframe.editor.js ----
// iFrame в правке (этап 6.4, макет block-iframe, окно editor-popover kind=iframe).
// Пустой блок: поле «Адрес страницы» и «Добавить» (как ссылка на видео: ted-ui-input + Buttons/main primary s).
// Поле принимает адрес https:// или код <iframe …> целиком (из кода берётся адрес).
// Готовый блок: нажатие открывает «Настройки iFrame» (как окно «Якорь»): Адрес страницы, Пропорции, Сохранить / Отмена.
// Подпись — строкой под фреймом прямо в блоке, как у медиа (решение 22.11), не в окне.
// Фрейм в правке не перехватывает нажатия (pointer-events: none): первое нажатие выбирает блок.




/** Сайт не из списка в настройках сервера (ted.config.php → iframe.hosts). */
const frameHostMessage = (ed) => tf('Этот сайт нельзя встроить: разрешены {hosts}', { hosts: ed.server.iframeHosts.join(', ') || t('только сайты из настроек') });

class IframeUI {
  constructor(editor) {
    this.editor = editor;
    this.root = editor.editable;
    this.current = null;
    this.onClick = (e) => {
      const ed = this.editor;
      if (ed.mode !== 'edit') return;
      const fig = e.target && e.target.closest && e.target.closest('figure.ted-iframe');
      if (!fig || !this.root.contains(fig) || fig.hasAttribute('data-tedui-empty')) return;
      if (e.target.closest('[data-tedui-m]')) return;   // строка подписи — своё поле
      e.preventDefault();
      this.open(fig);
    };
    this.root.addEventListener('click', this.onClick);
  }

  destroy() { this.root.removeEventListener('click', this.onClick); }

  /** Пустым блокам — поле адреса (служебный элемент правки, в HTML не попадает). */
  /** Блок, у которого стоят кнопки ⠿ 🗑, пока его правят в окне (курсора в нём нет). */
  focusBlock() { return this.current && this.current.isConnected ? this.current : null; }

  sync() {
    for (const fig of this.root.querySelectorAll('figure.ted-iframe')) {
      const row = fig.querySelector(':scope > .ted-ui-media__link');
      const capInput = fig.querySelector(':scope > .ted-ui-media__caption');
      if (fig.hasAttribute('data-tedui-empty')) { if (!row) fig.appendChild(this.linkRow(fig)); capInput?.remove(); }
      else {
        if (row) row.remove();
        if (!capInput) fig.appendChild(this.captionRow(fig));
      }
    }
  }

  /** Подпись под фреймом — поле прямо в блоке (как «Добавить подпись» у медиа); Enter — новый абзац под блоком. */
  captionRow(fig) {
    const ed = this.editor;
    const cap = fig.querySelector(':scope > figcaption');
    const input = h('input', { type: 'text', class: 'ted-ui-media__caption', placeholder: 'Добавить подпись', 'aria-label': 'Подпись', 'data-tedui-m': '', value: cap ? cap.textContent : '' });
    input.addEventListener('focus', () => ed.history.commit());
    input.addEventListener('input', () => {
      let c = fig.querySelector(':scope > figcaption');
      const v = input.value.replace(/\s+/g, ' ');
      if (!v.trim()) { c?.remove(); }
      else {
        if (!c) { c = document.createElement('figcaption'); fig.insertBefore(c, input); }
        c.textContent = v;
      }
      const f = fig.querySelector(':scope > iframe');
      if (f) f.setAttribute('title', v.trim() || 'Встроенная страница');
      ed.afterChange();
    });
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key !== 'Enter') return;
      e.preventDefault();
      let next = fig.nextElementSibling;
      if (!next || next.tagName !== 'P' || !isEmptyBlock(next)) { ed.history.commit(); next = emptyBlock(document); fig.after(next); }
      ed.afterChange({ immediate: true, focus: next });
    });
    input.addEventListener('paste', (e) => e.stopPropagation());
    return input;
  }

  /** Поле «Адрес страницы» в пустом блоке. */
  linkRow(fig) {
    const ed = this.editor;
    const input = h('input', { type: 'text', class: 'ted-ui-input ted-ui-media__url', autocomplete: 'off', spellcheck: 'false', placeholder: 'Адрес страницы', 'aria-label': 'Адрес страницы или код iframe' });
    const submit = () => {
      const { src, title } = parseIframeInput(input.value);
      if (!iframeSrcOk(src)) return ed.toast('Адрес не подошёл: нужна ссылка https:// или код <iframe>', { status: 'error' });
      if (!iframeSrcOk(src, ed.server.iframeHosts)) return ed.toast(frameHostMessage(ed), { status: 'error' });
      this.apply(fig, { src, ratio: IFRAME_RATIOS[0], caption: '', title });
    };
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (input.value.trim()) { submit(); return; }
      // пустое поле: Enter — новый абзац под блоком (как у ссылки на видео)
      let next = fig.nextElementSibling;
      if (!next || next.tagName !== 'P' || !isEmptyBlock(next)) { ed.history.commit(); next = emptyBlock(document); fig.after(next); }
      ed.afterChange({ immediate: true, focus: next });
    });
    input.addEventListener('paste', (e) => e.stopPropagation());
    const button = h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary ted-ui-action--s ted-ui-media__link-go', text: 'Добавить' });
    button.addEventListener('click', submit);
    return h('div', { class: 'ted-ui-field__row ted-ui-media__link', 'data-tedui-m': '' }, [input, button]);
  }

  focusInput(fig) {
    const input = fig && fig.querySelector('.ted-ui-media__url');
    if (input) input.focus({ preventScroll: true });
  }

  /** Новые адрес, высота и подпись блока. */
  apply(fig, data) {
    const ed = this.editor;
    ed.history.commit();
    const fresh = makeIframeBlock(document, data);
    if (fig.id) fresh.id = fig.id;
    fig.replaceWith(fresh);
    ed.afterChange({ immediate: true });
    ed.selectObject(fresh);   // кнопки блока остаются у фрейма (поле ссылки с фокусом исчезло)
    return fresh;
  }

  /** Окно «Настройки iFrame»: адрес и пропорции (подпись — в самом блоке). */
  open(fig) {
    const ed = this.editor;
    const f = fig.querySelector(':scope > iframe');
    const data = readIframe(fig);
    const field = (label, hint, attrs) => {
      const input = h('input', { class: 'ted-ui-input', type: 'text', autocomplete: 'off', ...attrs });
      return { input, el: h('label', { class: 'ted-ui-field' }, [h('span', { class: 'ted-ui-field__label', text: label }), input, h('span', { class: 'ted-ui-field__hint', text: hint })]) };
    };
    const url = field('Адрес страницы', 'Что встроить: ссылка или код <iframe>.', { placeholder: 'https://…', spellcheck: 'false', value: f ? f.getAttribute('src') : '', 'aria-label': 'Адрес страницы' });
    // пропорции — рядом кнопками, как «Выравнивание» в окне кнопки; у старого блока с высотой ни одна не выбрана
    let ratio = data.ratio;
    const ratioBtns = IFRAME_RATIOS.map((v) => {
      const b = button({ name: 'ratio-' + v.replace(':', 'x'), label: 'Пропорции ' + v.replace(':', ' : '), text: v.replace(':', ' : '), onClick: () => { ratio = v; for (const x of ratioBtns) x.classList.toggle('is-active', x === b); } });
      b.classList.toggle('is-active', v === ratio);
      return b;
    });
    const ratioRow = h('div', { class: 'ted-ui-field' }, [h('span', { class: 'ted-ui-field__label', text: 'Пропорции' }), h('div', { class: 'ted-ui-pop__row ted-ui-pop__row--wrap' }, ratioBtns), h('span', { class: 'ted-ui-field__hint', text: 'Ширина — по колонке, высота — по пропорции.' })]);
    const cancel = () => ed.popover.close();
    const save = () => {
      const parsed = parseIframeInput(url.input.value);
      if (!iframeSrcOk(parsed.src)) { url.input.focus(); return ed.toast('Адрес не подошёл: нужна ссылка https:// или код <iframe>', { status: 'error' }); }
      if (!iframeSrcOk(parsed.src, ed.server.iframeHosts)) { url.input.focus(); return ed.toast(frameHostMessage(ed), { status: 'error' }); }
      ed.popover.close();
      this.apply(fig, { src: parsed.src, ratio, height: ratio ? '' : data.height, caption: data.caption });
    };
    url.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } });
    const nodes = [
      h('div', { class: 'ted-ui-form__head' }, [
        h('p', { class: 'ted-ui-form__title', text: 'Настройки iFrame' }),
        smallButton({ name: 'close', label: 'Закрыть', iconName: 'close-small', onClick: cancel }),
      ]),
      url.el, ratioRow,
      h('div', { class: 'ted-ui-form__footer' }, [
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary', text: 'Сохранить', onclick: save }),
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--gray', text: 'Отмена', onclick: cancel }),
      ]),
    ];
    this.current = fig;
    ed.handle.select(fig);
    ed.updateState();   // кнопки блока ⠿ 🗑 — у этого блока
    ed.popover.openUnder(nodes, fig, {   // окно — под блоком, у левого края (общее правило окон настроек)
      onClose: () => { if (ed.handle.selected === fig) ed.handle.select(null); this.current = null; ed.updateState(); },
    });
  }
}

// ---- blocks/embed/embed.js ----
// Блок «Встраивание» — полностью в папке (этап 5).
// Встраивание (этап 6.4, макет block-embed, Embed/embed type=post, окно editor-popover kind=embed).
// Решение заказчика: карточка из CMS (провайдер articles) и по ссылке через OpenGraph (страницу читает сервер CMS);
// плюс уменьшенная версия в одну строку (ted-embed--compact).
// Сайт (снимок данных, без скрипта):
//   <div class="ted-embed [ted-embed--compact]" [data-ted-article="id"]>
//     <div class="ted-embed__head"><span class="ted-embed__avatar">АП</span>|<img class="ted-embed__avatar" src alt="">
//       <span class="ted-embed__who"><span class="ted-embed__name">Заголовок</span><span class="ted-embed__sub">сайт · дата</span></span>
//       [компактная: <a class="ted-embed__open" …>Открыть</a>]</div>
//     <p class="ted-embed__text">Описание</p><img class="ted-embed__img" src alt="">
//     <div class="ted-embed__foot">[<span class="ted-embed__pill ted-embed__pill--views">1.2K</span>][<span class="… --likes">128</span>]<a class="ted-embed__open" href target="_blank" rel="noopener">Открыть</a></div>
//   </div>
const EMBED_BLOCK = {
  "type": "embed",
  "title": "Встраивание",
  "jsonExample": "{ \"type\": \"embed\", \"url\": \"https://…\", \"title\": \"Заголовок страницы\", \"text\": \"Описание\", \"image\": \"https://…/cover.jpg\" }",
  "figma": "block-embed (Embed/embed type=post)",
  "menu": { "group": "Встраивание", "order": 0, "icon": "embed", "words": "встраивание встроить карточка ссылка статья пост embed card link opengraph", "convert": false, "sample": "<div class=\"ted-embed\"><div class=\"ted-embed__head\"><span class=\"ted-embed__avatar\">СШ</span><span class=\"ted-embed__who\"><span class=\"ted-embed__name\">Simflex Shop</span><span class=\"ted-embed__sub\">simflex.ru · 2 ч назад</span></span></div><p class=\"ted-embed__text\">Весенняя коллекция уже здесь.</p><div class=\"ted-embed__foot\"><span class=\"ted-embed__pill ted-embed__pill--views\">1.2K</span><span class=\"ted-embed__pill ted-embed__pill--likes\">128</span><a class=\"ted-embed__open\">Открыть</a></div></div>" },
  "selector": "div.ted-embed",
  "html": { "div": ["data-ted-article"] },
  "ids": ["data-ted-article"],
  "neverEmpty": true,
  "caretBelow": true
};




const EMBED_URL_RE = /^(https?:\/\/|\/(?!\/))/i;
const EMBED_IMG_RE = /^(https?:\/\/|\/(?!\/))/i;
const embedLine = (s, n = 300) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
const embedEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Ссылка карточки: http(s) или путь на сайте. */
function embedUrlOk(v) {
  const s = String(v || '').trim();
  return !!s && EMBED_URL_RE.test(s) && urlOk(s, 'link') && !/[\s<>"'`]/.test(s);
}

const imgOk = (v) => { const s = String(v || '').trim(); return !!s && EMBED_IMG_RE.test(s) && urlOk(s, 'image') && !/[\s<>"'`]/.test(s); };
const countOk = (v) => { const s = embedLine(v, 12); return /^[\d\s.,]+[KkMmКкМм]?$/.test(s) ? s : ''; };

/** Инициалы для аватара (как у автора цитаты): две буквы. */
/** Ссылка на пост или страницу соцсети: в заголовке карточки — имя автора или канала. */
const EMBED_SOCIAL = /(^|\.)(t\.me|telegram\.me|vk\.com|vk\.ru|ok\.ru|x\.com|twitter\.com|instagram\.com|facebook\.com|threads\.net|dzen\.ru|pikabu\.ru)$/i;
function embedSocial(url) {
  try { return EMBED_SOCIAL.test(new URL(url, 'https://x.invalid/').hostname); } catch { return false; }
}

function embedInitials(name) {
  const words = embedLine(name).replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] || '').slice(0, 2)).toUpperCase();
}

/** Данные карточки из ответа провайдера (articles / opengraph) — только строки в разумных пределах. */
function embedData(raw = {}) {
  const url = embedUrlOk(raw.url) ? String(raw.url).trim() : '';
  let host = '';
  try { host = url && /^https?:/i.test(url) ? new URL(url).hostname.replace(/^www\./, '') : ''; } catch (e) { host = ''; }
  const site = embedLine(raw.site || raw.author || host, 80);
  const date = embedLine(raw.date, 40);
  return {
    url,
    id: embedLine(raw.id, 64).replace(/[^\w-]/g, ''),
    title: embedLine(raw.title, 200) || site || host,
    text: embedLine(raw.text || raw.description, 500),
    image: imgOk(raw.image) ? String(raw.image).trim() : '',
    avatar: imgOk(raw.avatar) ? String(raw.avatar).trim() : '',
    sub: embedLine(raw.sub, 120) || [site, date].filter(Boolean).join(' · '),
    views: countOk(raw.views),
    likes: countOk(raw.likes),
    compact: !!raw.compact,
    button: embedLine(raw.button, 30) || 'Открыть',
  };
}

/** Данные из разметки блока (сайт или правка). */
function readEmbed(node) {
  const q = (s) => node.querySelector(s);
  const open = q('a.ted-embed__open');
  const av = q('.ted-embed__avatar');
  return embedData({
    url: open ? open.getAttribute('href') : '',
    id: node.getAttribute('data-ted-article') || '',
    title: q('.ted-embed__name')?.textContent,
    sub: q('.ted-embed__sub')?.textContent,
    text: q('.ted-embed__text')?.textContent,
    image: q('img.ted-embed__img')?.getAttribute('src'),
    avatar: av && av.tagName === 'IMG' ? av.getAttribute('src') : '',
    views: q('.ted-embed__pill--views')?.textContent,
    likes: q('.ted-embed__pill--likes')?.textContent,
    compact: node.classList.contains('ted-embed--compact'),
    button: open ? open.textContent : '',
  });
}

/** HTML карточки (и для сайта, и для правки — в правке блок нередактируемый). */
function embedHTML(d, { id = '', edit = false } = {}) {
  if (!d.url) return '';
  const cls = `ted-embed${d.compact ? ' ted-embed--compact' : ''}`;
  const attrs = `${id ? ` id="${embedEsc(id)}"` : ''}${d.id ? ` data-ted-article="${embedEsc(d.id)}"` : ''}${edit ? ' contenteditable="false"' : ''}`;
  // буквы аватара: у поста соцсети — имя автора (заголовок карточки), у статьи сайта и CMS — сайт или автор в подписи (решение 22.11)
  const letters = embedSocial(d.url) ? (d.title || d.sub) : (d.sub.split(' · ')[0] || d.title);
  const avatar = d.avatar ? `<img class="ted-embed__avatar" src="${embedEsc(d.avatar)}" alt="">` : `<span class="ted-embed__avatar">${embedEsc(embedInitials(letters))}</span>`;
  const external = /^https?:/i.test(d.url);
  const open = `<a class="ted-embed__open" href="${embedEsc(d.url)}"${external ? ' target="_blank" rel="noopener"' : ''}>${embedEsc(d.button)}</a>`;
  const who = `<span class="ted-embed__who"><span class="ted-embed__name">${embedEsc(d.title)}</span>${d.sub ? `<span class="ted-embed__sub">${embedEsc(d.sub)}</span>` : ''}</span>`;
  if (d.compact) return `<div class="${cls}"${attrs}><div class="ted-embed__head">${avatar}${who}${open}</div></div>`;
  const text = d.text ? `<p class="ted-embed__text">${embedEsc(d.text)}</p>` : '';
  const img = d.image ? `<img class="ted-embed__img" src="${embedEsc(d.image)}" alt="" loading="lazy">` : '';
  const pills = (d.views ? `<span class="ted-embed__pill ted-embed__pill--views">${embedEsc(d.views)}</span>` : '') + (d.likes ? `<span class="ted-embed__pill ted-embed__pill--likes">${embedEsc(d.likes)}</span>` : '');
  return `<div class="${cls}"${attrs}><div class="ted-embed__head">${avatar}${who}</div>${text}${img}<div class="ted-embed__foot">${pills}${open}</div></div>`;
}

/** Блок правки из данных (без ссылки — пустое состояние: поле ссылки рисует интерфейс). */
function makeEmbedBlock(doc, raw = null, id = '') {
  const d = raw ? embedData(raw) : null;
  if (d && d.url) {
    const tpl = doc.createElement('template');
    tpl.innerHTML = embedHTML(d, { id, edit: true });
    return tpl.content.firstElementChild;
  }
  const el = doc.createElement('div');
  el.className = 'ted-embed';
  el.setAttribute('contenteditable', 'false');
  el.setAttribute('data-tedui-empty', '');
  if (id) el.id = id;
  return el;
}

function cleanEmbed(node, doc, idOk) {
  return makeEmbedBlock(doc, readEmbed(node), idOk && idOk(node.id) ? node.id : '');
}

/** Правка: блок пересобирается из своих данных, если разметка разошлась с эталоном. */
function normalizeEmbed(el, doc) {
  if (el.hasAttribute('data-tedui-empty')) {
    let changed = false;
    if (el.getAttribute('contenteditable') !== 'false') { el.setAttribute('contenteditable', 'false'); changed = true; }
    for (const n of [...el.childNodes]) if (!(n.nodeType === 1 && n.hasAttribute('data-tedui-m'))) { n.remove(); changed = true; }
    return changed;
  }
  const d = readEmbed(el);
  const want = embedHTML(d, { id: el.id, edit: true });
  const probe = el.cloneNode(true);
  for (const at of [...probe.attributes]) if (at.name.startsWith('data-tedui-')) probe.removeAttribute(at.name);   // служебные пометки правки
  const tpl = doc.createElement('template');
  tpl.innerHTML = want;   // сравниваем разобранную разметку (неразрывный пробел и &nbsp; — одно и то же)
  if (tpl.content.firstElementChild && probe.outerHTML === tpl.content.firstElementChild.outerHTML) return false;
  const fresh = makeEmbedBlock(doc, d, el.id);
  el.replaceWith(fresh);
  return true;
}

/** Форма правки → HTML сайта; пустой блок не сохраняется. */
function serializeEmbed(el) {
  if (el.hasAttribute('data-tedui-empty')) return '';
  return embedHTML(readEmbed(el), { id: el.id });
}


registerBlock({
  ...EMBED_BLOCK,
  // Ted.fromBlocks (29.11): { "type": "embed", "url": "https://…", "title": "Заголовок", "text": "Описание", "sub": "Сайт · дата", "image": "https://…/cover.jpg" }
  fromJson: (b) => embedHTML(embedData(b)),
  toJson: (el) => { const d = readEmbed(el); return bjCompact({ type: 'embed', url: d.url, title: d.title, sub: d.sub, text: d.text, image: d.image, avatar: d.avatar, views: d.views, likes: d.likes, compact: d.compact, button: d.button === 'Открыть' ? '' : d.button, id: d.id }); },
  match: (el) => el.tagName === 'DIV' && el.classList.contains('ted-embed'),
  /** Макет block-embed, state=empty: поле ссылки и «Добавить»; после вставки курсор — в поле. */
  create: (doc) => ({ el: makeEmbedBlock(doc), focus: null }),
  afterInsert: (editor, el) => { if (editor.embeds) editor.embeds.focusInput(el); },
  /** Пустой блок (без ссылки) из вставки не сохраняется. */
  clean: (node, doc, idOk) => { const card = cleanEmbed(node, doc, idOk); return card.hasAttribute('data-tedui-empty') ? null : card; },
  serialize: serializeEmbed,
  normalize: normalizeEmbed,
  canAlign: () => false,
  canBg: () => false,
  canTc: () => false,   // карточка: цвет текста не меняется (меню «Цвет», 27.11)
  editorUi: (editor) => new EmbedUI(editor),
  editorUiName: 'embeds',
  /** Вставили ссылку отдельным абзацем: «Встроить карточкой» — если CMS подключила opengraph. */
  canFromLink: (editor) => typeof editor.options.opengraph === 'function' && !!editor.embeds,
  fromLink: (editor, block, url) => editor.embeds.fromUrl(block, url),
  /** В наборе без встраивания — ссылка «Открыть» с заголовком карточки; так же на сервере — embed.php. */
  toText: (el, { p, esc }) => {
    const a = el.querySelector('a.ted-embed__open[href]');
    const t = el.querySelector('.ted-embed__name');
    return a ? [p('<a href="' + esc(a.getAttribute('href')) + '">' + esc((t && t.textContent.trim()) || a.getAttribute('href')) + '</a>')] : [];
  },
});

// ---- blocks/embed/embed.editor.js ----
// Встраивание в правке (этап 6.4, макет block-embed, окно editor-popover kind=embed).
// Пустой блок: поле ссылки и «Добавить» (как ссылка на видео и iFrame). Ссылка → карточка по OpenGraph (options.opengraph,
// страницу читает сервер CMS); текст без адреса → поиск статей CMS (options.articles.search) списком под полем (общее меню).
// Готовый блок: нажатие — «Настройки встраивания» под блоком (как «Якорь»): Ссылка, «В одну строку», Сохранить / Отмена.
// Если сервер карточку не дал — блок остаётся пустым, автор видит сообщение (поле не очищается).




const fixLink = (v) => {
  const s = String(v || '').trim();
  if (!s) return '';
  if (/^(https?:\/\/|\/)/i.test(s)) return s;
  if (/^[^\s/]+\.[^\s]+/.test(s)) return `https://${s}`;
  return s;
};

/**
 * Плавное появление (заказчик 17.11): высота блока переходит от прежней к новой, содержимое проявляется — как у медиа.
 * WAAPI, а не стили: правка style попала бы в историю.
 */
function grow(el, from) {
  if (!el || !el.isConnected || !el.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = el.offsetHeight;
  if (Math.abs(to - from) > 1) el.animate([{ height: `${from}px`, overflow: 'hidden' }, { height: `${to}px`, overflow: 'hidden' }], { duration: 300, easing: 'ease' });
  for (const c of el.children) c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease' });
}

class EmbedUI {
  constructor(editor) {
    this.editor = editor;
    this.root = editor.editable;
    this.current = null;
    this.onClick = (e) => {
      const ed = this.editor;
      if (ed.mode !== 'edit') return;
      const el = e.target && e.target.closest && e.target.closest('div.ted-embed');
      if (!el || !this.root.contains(el)) return;
      if (e.target.closest('a')) e.preventDefault();   // ссылки карточки в правке не уводят со страницы
      if (el.hasAttribute('data-tedui-empty')) return;
      e.preventDefault();
      this.open(el);
    };
    this.root.addEventListener('click', this.onClick);
  }

  destroy() { this.root.removeEventListener('click', this.onClick); }

  /** Карточка, которую правят в окне «Настройки встраивания»: кнопки блока (⠿ 🗑) — у неё. */
  focusBlock() { return this.current && this.current.isConnected ? this.current : null; }

  /** После вставки из меню: поле ссылки и курсор в нём. */
  focusInput(el) {
    this.sync();
    const inp = el.querySelector('.ted-ui-media__url');
    if (inp) inp.focus({ preventScroll: true });
  }

  sync() {
    for (const el of this.root.querySelectorAll('div.ted-embed[data-tedui-empty]')) {
      if (!el.querySelector(':scope > .ted-ui-media__link')) el.appendChild(this.linkRow(el));
    }
  }

  /** Поле ссылки в пустом блоке: адрес или название статьи CMS. */
  linkRow(el) {
    const ed = this.editor;
    const articles = ed.options.articles;
    const input = h('input', { type: 'text', class: 'ted-ui-input ted-ui-media__url', autocomplete: 'off', spellcheck: 'false',
      placeholder: articles ? 'Ссылка или название статьи' : 'Ссылка на статью или пост', 'aria-label': 'Ссылка для встраивания' });
    const button = h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary ted-ui-action--s ted-ui-media__link-go', text: 'Добавить' });
    const busy = (on) => { input.disabled = on; button.disabled = on; button.textContent = on ? 'Загрузка…' : 'Добавить'; };
    const submit = async () => {
      const text = input.value.trim();
      if (!text) return;
      const url = fixLink(text);
      if (!embedUrlOk(url)) {
        if (articles) return this.search(input, el, text, true);
        return ed.toast('Нужна ссылка: https://… или адрес страницы сайта', { status: 'error' });
      }
      busy(true);
      try {
        const data = await this.fetchCard(url);
        ed.subPopover.close();
        this.apply(el, data);
      } catch (err) {
        busy(false);
        ed.toast(err && err.message ? tf('Карточка не получена: {error}', { error: err.message }) : 'Карточка не получена', { status: 'error' });
      }
    };
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (input.value.trim()) { submit(); return; }
      let next = el.nextElementSibling;
      if (!next || next.tagName !== 'P' || !isEmptyBlock(next)) { ed.history.commit(); next = emptyBlock(document); el.after(next); }
      ed.afterChange({ immediate: true, focus: next });
    });
    input.addEventListener('paste', (e) => e.stopPropagation());
    // текст без адреса — статьи CMS списком под полем (общее меню, как якоря в окне главы)
    if (articles) input.addEventListener('input', () => { const t = input.value.trim(); if (t && !/^(https?:|\/)/i.test(t)) this.search(input, el, t, false); else ed.subPopover.close(); });
    button.addEventListener('click', submit);
    return h('div', { class: 'ted-ui-field__row ted-ui-media__link', 'data-tedui-m': '' }, [input, button]);
  }

  async search(input, el, q, explicit) {
    const ed = this.editor;
    const articles = ed.options.articles;
    if (!articles || typeof articles.search !== 'function') return;
    const stamp = (this.searchStamp = (this.searchStamp || 0) + 1);
    let list = [];
    try { list = (await articles.search(q)) || []; } catch (e) { list = []; }
    if (stamp !== this.searchStamp || !input.isConnected) return;
    if (!list.length) { ed.subPopover.close(); if (explicit) ed.toast('Статьи не найдены'); return; }
    const items = list.slice(0, 8).map((a) => menuItem({ value: String(a.id ?? a.url), label: String(a.title || a.url || ''), iconName: 'text', onSelect: async () => {
      ed.subPopover.close();
      let full = a;
      if (articles.get && a.id != null) { try { full = { ...a, ...(await articles.get(a.id)) }; } catch (e) { full = a; } }
      this.apply(el, full);
    } }));
    ed.subPopover.open(items, input, { cls: 'ted-ui-pop--text ted-ui-pop--anchors' });
  }

  /**
   * Вставленную ссылку показать карточкой (выбор после вставки, заказчик 17.11): пустой блок встраивания на месте
   * пустого абзаца (или под ним) и сразу запрос карточки — как «Добавить» в поле блока (то же «Загрузка…» и сообщения).
   */
  fromUrl(after, url) {
    const ed = this.editor;
    ed.history.commit();
    const el = makeEmbedBlock(document);
    if (after && after.tagName === 'P' && isEmptyBlock(after)) after.replaceWith(el);
    else if (after) after.after(el);
    else this.root.appendChild(el);
    ed.afterChange({ immediate: true });
    this.sync();
    grow(el, 0);
    const row = el.querySelector(':scope > .ted-ui-media__link');
    if (!row) return el;
    row.querySelector('.ted-ui-media__url').value = url;
    row.querySelector('.ted-ui-media__link-go').click();
    return el;
  }

  /** Карточка по ссылке: провайдер CMS (OpenGraph на сервере). */
  async fetchCard(url) {
    const og = this.editor.options.opengraph;
    if (typeof og !== 'function') throw new Error('карточка по ссылке не подключена в CMS (опция opengraph)');
    const data = await og(url);
    return { ...data, url: data && data.url ? data.url : url };
  }

  apply(el, raw, extra = {}) {
    const ed = this.editor;
    const d = embedData({ ...raw, ...extra });
    if (!d.url) { ed.toast('У карточки нет ссылки', { status: 'error' }); return null; }
    ed.history.commit();
    const from = el.offsetHeight;
    const fresh = makeEmbedBlock(document, d, el.id);
    el.replaceWith(fresh);
    ed.afterChange({ immediate: true });
    grow(fresh, from);
    ed.selectObject(fresh);   // кнопки блока (⠿ 🗑) — у новой карточки, а не пропадают вместе с полем ссылки (заказчик 17.11)
    return fresh;
  }

  /** Окно «Настройки встраивания». */
  open(el) {
    const ed = this.editor;
    const d = readEmbed(el);
    const input = h('input', { class: 'ted-ui-input', type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: 'https://example.com', value: d.url, 'aria-label': 'Ссылка' });
    const tInput = h('input', { type: 'checkbox', role: 'switch', class: 'ted-ui-toggle__input' });
    tInput.checked = d.compact;
    const compact = h('label', { class: 'ted-ui-toggle' }, [
      tInput,
      h('span', { class: 'ted-ui-toggle__track', 'aria-hidden': 'true' }, [h('span', { class: 'ted-ui-toggle__knob' }, [icon('check')])]),
      h('span', { class: 'ted-ui-toggle__text', text: 'В одну строку' }),
    ]);
    const cancel = () => ed.popover.close();
    let saving = false;
    const save = async () => {
      if (saving) return;
      const url = fixLink(input.value);
      if (!embedUrlOk(url)) { input.focus(); return ed.toast('Нужна ссылка: https://… или адрес страницы сайта', { status: 'error' }); }
      if (url === d.url) { ed.popover.close(); this.apply(el, { ...d, compact: tInput.checked }); return; }
      saving = true;
      try {
        const data = await this.fetchCard(url);
        ed.popover.close();
        this.apply(el, data, { compact: tInput.checked });
      } catch (err) {
        ed.toast(err && err.message ? tf('Карточка не получена: {error}', { error: err.message }) : 'Карточка не получена', { status: 'error' });
      } finally { saving = false; }
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } });
    const nodes = [
      h('div', { class: 'ted-ui-form__head' }, [
        h('p', { class: 'ted-ui-form__title', text: 'Настройки встраивания' }),
        smallButton({ name: 'close', label: 'Закрыть', iconName: 'close-small', onClick: cancel }),
      ]),
      h('label', { class: 'ted-ui-field' }, [h('span', { class: 'ted-ui-field__label', text: 'Ссылка' }), input, h('span', { class: 'ted-ui-field__hint', text: 'Адрес статьи или поста.' })]),
      compact,
      h('div', { class: 'ted-ui-pop__line' }),
      h('div', { class: 'ted-ui-form__footer' }, [
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary', text: 'Сохранить', onclick: save }),
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--gray', text: 'Отмена', onclick: cancel }),
      ]),
    ];
    this.current = el;
    ed.handle.select(el);
    ed.updateState();
    ed.popover.openUnder(nodes, el, {
      onClose: () => { if (ed.handle.selected === el) ed.handle.select(null); this.current = null; ed.updateState(); },
    });
  }
}

// ---- blocks/product/product.js ----
// Блок «Товар» — полностью в папке (этап 5).
// Товар (этап 6.5, макет block-product, Action/product, окно editor-popover kind=product).
// Решение заказчика: из каталога CMS (опция products: search / get) и вручную; в ручном режиме кнопка «Перейти»;
// скидку показываем (старая цена зачёркнута), наличие — нет.
// Сайт (снимок данных):
//   <div class="ted-product" [data-ted-product="id"]>
//     <img class="ted-product__img" src alt="">
//     <div class="ted-product__text"><p class="ted-product__name">Название</p>
//       <p class="ted-product__price"><span class="ted-product__now">12 900 ₽</span>[<s class="ted-product__old">16 900 ₽</s>]</p></div>
//     <a class="ted-product__btn" href="/товар" [data-ted-cart="id"]>В корзину | Перейти</a>
//   </div>
// «В корзину» без скрипта — ссылка на товар; content.js шлёт событие ted:add-to-cart (CMS кладёт товар в корзину и отменяет переход).
const PRODUCT_BLOCK = {
  "type": "product",
  "title": "Товар",
  "jsonExample": "{ \"type\": \"product\", \"name\": \"Наушники\", \"price\": \"12 900 ₽\", \"oldPrice\": \"16 900 ₽\", \"url\": \"/catalog/headphones\", \"image\": \"https://…/p.jpg\" }",
  "figma": "block-product (Action/product)",
  "menu": { "group": "Действия", "order": 10, "icon": "product", "words": "товар продукт каталог цена купить корзина product shop", "convert": false, "sample": "<div class=\"ted-product\"><span class=\"ted-product__img\"></span><div class=\"ted-product__text\"><p class=\"ted-product__name\">Наушники Studio 5</p><p class=\"ted-product__price\"><span class=\"ted-product__now\">12 900 ₽</span><s class=\"ted-product__old\">16 900 ₽</s></p></div><a class=\"ted-product__btn\">В корзину</a></div>" },
  "toolbar": { "align": false, "style": false, "marks": [] },
  "selector": "div.ted-product",
  "html": { "div": ["data-ted-product"], "a": ["data-ted-cart"] },
  "ids": ["data-ted-product", "data-ted-cart"],
  "neverEmpty": true,
  "inNarrow": false,
  "caretBelow": true
};




const PRODUCT_URL_RE = /^(https?:\/\/|\/(?!\/))/i;
const prodLine = (s, n = 200) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
const prodEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const prodUrlOk = (v) => { const s = String(v || '').trim(); return !!s && PRODUCT_URL_RE.test(s) && urlOk(s, 'link') && !/[\s<>"'`]/.test(s); };

/** Цена: число → «12 900 ₽»; строка — как есть (только цифры, пробелы, знаки валют и разделители). */
function productPrice(v) {
  if (v == null || v === '') return '';
  if (typeof v === 'number' && isFinite(v)) return `${new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(v)} ₽`;
  const s = prodLine(v, 40);
  if (/^\d[\d\s .,]*$/.test(s)) {
    const n = Number(s.replace(/[\s ]/g, '').replace(',', '.'));
    return isFinite(n) ? productPrice(n) : '';
  }
  return /^[\d\s .,₽$€£¥₸₴руб.р-]+$/i.test(s) && /\d/.test(s) ? s : '';
}
const priceNum = (s) => Number(String(s).replace(/[^\d.,]/g, '').replace(',', '.')) || 0;

/** Данные товара (ответ каталога CMS или ручной ввод). */
function productData(raw = {}) {
  const manual = !!raw.manual || raw.id == null || raw.id === '';
  const price = productPrice(raw.price);
  let old = productPrice(raw.oldPrice ?? raw.old);
  if (old && price && priceNum(old) <= priceNum(price)) old = '';   // скидки нет — старую цену не показываем
  return {
    id: manual ? '' : prodLine(raw.id, 64).replace(/[^\w-]/g, ''),
    name: prodLine(raw.name ?? raw.title, 200),
    price,
    old,
    image: prodUrlOk(raw.image) ? String(raw.image).trim() : '',
    url: prodUrlOk(raw.url) ? String(raw.url).trim() : '',
    manual,
  };
}

function readProduct(node) {
  const q = (s) => node.querySelector(s);
  const btn = q('a.ted-product__btn');
  const id = node.getAttribute('data-ted-product') || '';
  return productData({
    id,
    manual: !id,
    name: q('.ted-product__name')?.textContent,
    price: q('.ted-product__now')?.textContent,
    oldPrice: q('.ted-product__old')?.textContent,
    image: q('img.ted-product__img')?.getAttribute('src'),
    url: btn ? btn.getAttribute('href') : '',
  });
}

/** Пустой товар (макет block-product, state=empty): заглушки «Выберите товар» и «0 ₽». */
const productEmpty = (d) => !d.name && !d.price;

/** HTML блока: edit — нередактируемый блок правки (пустой — с заглушками). */
function productHTML(d, { id = '', edit = false } = {}) {
  const empty = productEmpty(d);
  if (empty && !edit) return '';
  const attrs = `${id ? ` id="${prodEsc(id)}"` : ''}${d.id ? ` data-ted-product="${prodEsc(d.id)}"` : ''}${edit ? ' contenteditable="false"' : ''}${edit && empty ? ' data-tedui-empty=""' : ''}`;
  const img = d.image ? `<img class="ted-product__img" src="${prodEsc(d.image)}" alt="">` : '<span class="ted-product__img"></span>';
  // пустой блок правки: заглушки «Выберите товар» и «0 ₽» рисует CSS (в разметке пусто — пустой товар не сохраняется)
  const name = `<p class="ted-product__name">${prodEsc(d.name)}</p>`;
  const price = `<p class="ted-product__price"><span class="ted-product__now">${prodEsc(d.price)}</span>${d.old ? `<s class="ted-product__old">${prodEsc(d.old)}</s>` : ''}</p>`;
  const external = /^https?:/i.test(d.url);
  const href = d.url ? ` href="${prodEsc(d.url)}"${external && d.manual ? ' target="_blank" rel="noopener"' : ''}` : '';
  const btn = `<a class="ted-product__btn"${href}${d.id ? ` data-ted-cart="${prodEsc(d.id)}"` : ''}>${d.manual && !empty ? 'Перейти' : 'В корзину'}</a>`;
  return `<div class="ted-product"${attrs}>${img}<div class="ted-product__text">${name}${price}</div>${btn}</div>`;
}

function makeProductBlock(doc, raw = {}, id = '') {
  const tpl = doc.createElement('template');
  tpl.innerHTML = productHTML(productData(raw), { id, edit: true });
  return tpl.content.firstElementChild;
}

function cleanProduct(node, doc, idOk) {
  if (node.hasAttribute('data-tedui-empty')) return null;   // пустой блок правки (заглушки) не сохраняется
  const d = readProduct(node);
  if (productEmpty(d)) return null;
  return makeProductBlock(doc, d, idOk && idOk(node.id) ? node.id : '');
}

/** Правка: блок пересобирается из своих данных, если разметка разошлась с эталоном. */
function normalizeProduct(el, doc) {
  const d = el.hasAttribute('data-tedui-empty') ? productData({ manual: !el.getAttribute('data-ted-product') }) : readProduct(el);
  const want = productHTML(d, { id: el.id, edit: true });
  const probe = el.cloneNode(true);
  for (const at of [...probe.attributes]) if (at.name.startsWith('data-tedui-') && at.name !== 'data-tedui-empty') probe.removeAttribute(at.name);
  for (const m of probe.querySelectorAll('[data-tedui-m]')) m.remove();   // поля правки в карточке (название, цены) — служебные
  for (const n of probe.querySelectorAll('*')) for (const at of [...n.attributes]) if (at.name.startsWith('data-tedui-')) n.removeAttribute(at.name);
  const tpl = doc.createElement('template');
  tpl.innerHTML = want;   // сравниваем разобранную разметку (неразрывный пробел и &nbsp; — одно и то же)
  if (tpl.content.firstElementChild && probe.outerHTML === tpl.content.firstElementChild.outerHTML) return false;
  el.replaceWith(makeProductBlock(doc, d, el.id));
  return true;
}

/** Свои загруженные файлы в HTML (картинки товаров) — чтобы при сохранении их не сочли лишними (cleanupMedia). */
function productFilesOf(html, base = '/uf') {
  const prefix = String(base || '/uf').replace(/\/+$/, '') + '/';
  const urls = new Set();
  const doc = new DOMParser().parseFromString(html || '', 'text/html');
  for (const img of doc.querySelectorAll('.ted-product img.ted-product__img[src]')) {
    const v = img.getAttribute('src');
    if (v && v.startsWith(prefix)) urls.add(v);
  }
  return urls;
}

function serializeProduct(el) {
  if (el.hasAttribute('data-tedui-empty')) return '';
  return productHTML(readProduct(el), { id: el.id });
}


registerBlock({
  ...PRODUCT_BLOCK,
  // Ted.fromBlocks (29.11): { "type": "product", "name": "Наушники", "price": "12 900 ₽", "oldPrice": "16 900 ₽", "url": "/catalog/1", "image": "/uf/p.webp" }
  // "id" — товар каталога CMS (кнопка «В корзину»), без id — ручной (кнопка «Перейти»)
  fromJson: (b) => productHTML(productData({ ...b, manual: !b.id })),
  toJson: (el) => { const d = readProduct(el); return bjCompact({ type: 'product', name: d.name, price: d.price, oldPrice: d.old, url: d.url, image: d.image, id: d.id }); },
  match: (el) => el.tagName === 'DIV' && el.classList.contains('ted-product'),
  /** Макет block-product, state=empty: «Выберите товар», «0 ₽»; после вставки сразу открывается «Настройки товара». */
  create: (doc) => ({ el: makeProductBlock(doc, {}), focus: null }),
  // с каталогом CMS — окно поиска товара; без каталога — курсор в название прямо в карточке (решение 22.11)
  afterInsert: (editor, el) => {
    if (!editor.products) return;
    const catalog = editor.options.products && typeof editor.options.products.search === 'function';
    if (catalog) { editor.products.open(el); return; }
    editor.products.sync();
    el.querySelector('.ted-ui-prodfield')?.focus();
  },
  clean: cleanProduct,
  serialize: serializeProduct,
  normalize: normalizeProduct,
  filesOf: productFilesOf,
  canAlign: () => false,
  canBg: () => true,   // цвет карточки и кнопки (меню «Цвет», 1.0.4)
  canTc: () => true,
  editorUi: (editor) => new ProductUI(editor),
  editorUiName: 'products',
  /** В наборе без товара — «Название — цена» ссылкой на товар; так же на сервере — product.php. */
  toText: (el, { p, esc }) => {
    const n = el.querySelector('.ted-product__name');
    const pr = el.querySelector('.ted-product__now');
    const a = el.querySelector('a.ted-product__btn[href]');
    const t = esc([(n && n.textContent.trim()) || '', (pr && pr.textContent.trim()) || ''].filter(Boolean).join(' — '));
    return t ? [p(a ? '<a href="' + esc(a.getAttribute('href')) + '">' + t + '</a>' : t)] : [];
  },
});

// ---- blocks/product/product.editor.js ----
// Товар в правке (этап 6.5, макет block-product, окно editor-popover kind=product).
// Карточку правят в ней самой (решение 22.11): название, цена и старая цена — поля прямо в карточке, картинка — нажатием
// на неё загружается с компьютера (или из библиотеки CMS), как у медиа. Нажатие на кнопку карточки или её край —
// «Настройки товара» под блоком: ссылка (куда ведёт «Перейти»), а с каталогом CMS — поиск товара (options.products.search):
// выбор подставляет название, цены, картинку и ссылку (товар из каталога правится только выбором).



/** Поле цены — по ширине текста (как цена на сайте: старая цена сразу за новой). */
const fitField = (input) => { input.style.width = `${Math.max(3, (input.value || input.placeholder).length + 1)}ch`; };
/** Многострочное поле — по высоте текста (там, где нет CSS field-sizing; проверка 22.11). */
const fitHeight = (t) => requestAnimationFrame(() => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; });

/** Поля карточки в правке: [класс элемента сайта, заглушка, подпись]. */
const PRODUCT_FIELDS = [['ted-product__name', 'Название товара', 'Название'], ['ted-product__now', 'Цена', 'Цена'], ['ted-product__old', 'Старая цена', 'Старая цена']];

class ProductUI {
  constructor(editor) {
    this.editor = editor;
    this.root = editor.editable;
    this.current = null;
    this.onClick = (e) => {
      if (this.editor.mode !== 'edit') return;
      const el = e.target && e.target.closest && e.target.closest('div.ted-product');
      if (!el || !this.root.contains(el)) return;
      if (e.target.closest('[data-tedui-m]')) return;   // поле карточки — своё
      e.preventDefault();
      const manual = !el.getAttribute('data-ted-product');
      if (manual && e.target.closest('.ted-product__img')) { this.pickImage(el); return; }
      this.open(el);
    };
    this.root.addEventListener('click', this.onClick);
  }

  destroy() { this.root.removeEventListener('click', this.onClick); }

  /** Поля прямо в карточке (ручной товар): название и цены. Служебные (data-tedui-m) — в HTML не попадают. */
  sync() {
    for (const el of this.root.querySelectorAll('div.ted-product')) {
      const manual = !el.getAttribute('data-ted-product');
      el.toggleAttribute('data-tedui-inline', manual);
      if (!manual) { for (const m of el.querySelectorAll('.ted-ui-prodfield')) m.remove(); continue; }
      const box = el.querySelector(':scope > .ted-product__text');
      if (!box || box.querySelector('.ted-ui-prodfield')) continue;
      const priceRow = h('div', { class: 'ted-ui-prodfield__row', 'data-tedui-m': '' });
      for (const [cls, ph, label] of PRODUCT_FIELDS) {
        const real = el.querySelector('.' + cls);
        // название — многострочное поле (длинное название переносится, как на сайте; проверка 22.11), цены — в одну строку
        const isName = cls === 'ted-product__name';
        const input = isName
          ? h('textarea', { class: 'ted-ui-prodfield ted-ui-prodfield--name', 'data-tedui-m': '', placeholder: ph, 'aria-label': label, autocomplete: 'off', rows: '1' })
          : h('input', { type: 'text', class: 'ted-ui-prodfield ted-ui-prodfield--' + cls.split('__')[1], 'data-tedui-m': '', placeholder: ph, 'aria-label': label, autocomplete: 'off', size: '1' });   // size 1 — поле сжимается по карточке (узкий редактор)
        input.value = real ? real.textContent : '';
        if (isName) fitHeight(input);
        if (cls !== 'ted-product__name') input.setAttribute('inputmode', 'decimal');
        this.bindField(el, input, cls);
        if (cls !== 'ted-product__name') fitField(input);
        if (cls === 'ted-product__name') box.insertBefore(input, box.firstChild); else priceRow.appendChild(input);
      }
      box.appendChild(priceRow);
    }
  }

  /** Ввод в поле карточки — сразу в данные блока (цена — в виде «12 900 ₽» после ухода из поля). */
  bindField(el, input, cls) {
    const ed = this.editor;
    const write = (final) => {
      const block = input.closest('div.ted-product');
      if (!block) return;
      let real = block.querySelector('.' + cls);
      if (!real && cls === 'ted-product__old') { real = document.createElement('s'); real.className = cls; block.querySelector('.ted-product__price')?.appendChild(real); }
      if (!real) return;
      const raw = input.value.replace(/\s+/g, ' ');
      real.textContent = cls === 'ted-product__name' ? raw.trim() : (productPrice(raw.trim()) || (final ? '' : raw.trim()));
      if (final && cls !== 'ted-product__name') { input.value = real.textContent; fitField(input); }
      if (cls === 'ted-product__old' && !real.textContent) real.remove();   // нет старой цены — нет и элемента (как у сохранённого товара)
      const filled = !!(block.querySelector('.ted-product__name')?.textContent.trim() || block.querySelector('.ted-product__now')?.textContent.trim());
      block.toggleAttribute('data-tedui-empty', !filled);
      const btn = block.querySelector('a.ted-product__btn');
      if (btn && filled && btn.textContent !== 'Перейти') btn.textContent = 'Перейти';
      ed.afterChange(final ? { immediate: true } : undefined);
    };
    input.addEventListener('focus', () => { ed.history.commit(); ed.handle.setFocused(el); });
    input.addEventListener('input', () => { write(false); if (cls !== 'ted-product__name') fitField(input); else fitHeight(input); });
    input.addEventListener('change', () => write(true));
    input.addEventListener('paste', (e) => e.stopPropagation());
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key !== 'Enter') return;
      e.preventDefault();
      write(true);
      // Enter — следующее поле карточки; в последнем — новый абзац под блоком (как у подписи медиа)
      const card = input.closest('div.ted-product') || el;
      const fields = [...card.querySelectorAll('.ted-ui-prodfield')];
      const next = fields[fields.indexOf(input) + 1];
      if (next) { next.focus(); return; }
      let p = card.nextElementSibling;
      if (!p || p.tagName !== 'P' || !isEmptyBlock(p)) { ed.history.commit(); p = emptyBlock(document); card.after(p); }
      ed.afterChange({ immediate: true, focus: p });
    });
  }

  /** Картинка товара: выбор файла и загрузка (как у медиа) или файл из библиотеки CMS. */
  async pickImage(el) {
    const ed = this.editor;
    try {
      const { source, assets } = await ed.chooseMedia('image');
      if (!assets.length || !el.isConnected) return;
      let url = '';
      if (source === 'manager') url = assets[0].url || '';
      else {
        const file = assets[0];
        const limit = ed.server.limits && ed.server.limits.image;
        if (limit && file.size > limit) return ed.toast('Картинка слишком большая — так настроено на сайте', { status: 'error' });
        el.setAttribute('data-tedui-loading', '');
        // картинка карточки ~160 px: сервер уменьшает до 480 (с запасом для ретины, решение 22.11) и сжимает в WebP
        const asset = await ed.options.upload(file, { kind: 'image', pagePath: ed.options.mediaPageUrl || location.pathname, maxSide: 480 });
        el.removeAttribute('data-tedui-loading');
        url = asset && asset.url ? asset.url : '';
        if (url) ed.mediaUploaded.add(url);
      }
      if (!url || !el.isConnected) return;
      const d = readProduct(el);
      this.apply(el, { ...d, manual: true, image: url });
    } catch (err) {
      el.removeAttribute('data-tedui-loading');
      ed.toast(err && err.message ? err.message : 'Не удалось загрузить картинку', { status: 'error' });
    }
  }

  /** Товар, который правят в окне «Настройки товара»: кнопки блока (⠿ 🗑) — у него. */
  focusBlock() { return this.current && this.current.isConnected ? this.current : null; }

  apply(el, raw) {
    const ed = this.editor;
    ed.history.commit();
    const fresh = makeProductBlock(document, raw, el.id);
    el.replaceWith(fresh);
    ed.afterChange({ immediate: true });
    ed.selectObject(fresh);   // кнопки блока остаются у товара
    return fresh;
  }

  open(el) {
    const ed = this.editor;
    const catalog = ed.options.products && typeof ed.options.products.search === 'function' ? ed.options.products : null;
    const empty = el.hasAttribute('data-tedui-empty');
    const cur = empty ? productData({}) : readProduct(el);
    let picked = !empty && !cur.manual ? cur : null;
    const field = (label, hint, attrs) => {
      const input = h('input', { class: 'ted-ui-input', type: 'text', autocomplete: 'off', ...attrs });
      return { input, el: h('label', { class: 'ted-ui-field' }, [h('span', { class: 'ted-ui-field__label', text: label }), input, h('span', { class: 'ted-ui-field__hint', text: hint })]) };
    };
    const search = field('Товар', 'Начните вводить название или артикул.', { placeholder: 'Alpine Lunch Box', value: picked ? picked.name : '', 'aria-label': 'Товар' });
    // название, цены и картинка — в самой карточке; в окне — только ссылка
    const url = field('Ссылка', 'Куда ведёт кнопка «Перейти».', { placeholder: 'https://example.com/product', spellcheck: 'false', value: cur.manual ? cur.url : '', 'aria-label': 'Ссылка' });
    const manualFields = h('div', { class: 'ted-ui-pop__group' }, [url.el]);
    // Switches/toggle size s — «Вручную, без каталога» (как «Открывать в новой вкладке»)
    const mInput = h('input', { type: 'checkbox', role: 'switch', class: 'ted-ui-toggle__input' });
    mInput.checked = !catalog || (!empty && cur.manual);
    const manualToggle = h('label', { class: 'ted-ui-toggle' }, [
      mInput,
      h('span', { class: 'ted-ui-toggle__track', 'aria-hidden': 'true' }, [h('span', { class: 'ted-ui-toggle__knob' }, [icon('check')])]),
      h('span', { class: 'ted-ui-toggle__text', text: 'Вручную, без каталога' }),
    ]);
    const mode = () => { search.el.hidden = mInput.checked; manualFields.hidden = !mInput.checked; if (ed.popover.isOpen) ed.popover.place(); };
    mInput.addEventListener('change', () => { ed.subPopover.close(); mode(); (mInput.checked ? url.input : search.input).focus(); });
    mode();
    // каталог CMS: список под полем
    let stamp = 0;
    search.input.addEventListener('input', async () => {
      picked = null;
      const q = search.input.value.trim();
      if (!q) { ed.subPopover.close(); return; }
      const my = ++stamp;
      let list = [];
      try { list = (await catalog.search(q)) || []; } catch (e) { list = []; }
      if (my !== stamp || !search.input.isConnected) return;
      if (!list.length) { ed.subPopover.close(); return; }
      const items = list.slice(0, 8).map((p) => menuItem({ value: String(p.id), label: `${p.name || p.title || ''}${p.sku ? ` · ${p.sku}` : ''}`, iconName: 'image', onSelect: async () => {
        ed.subPopover.close();
        let full = p;
        if (catalog.get) { try { full = { ...p, ...(await catalog.get(p.id)) }; } catch (e) { full = p; } }
        picked = productData({ ...full, manual: false });
        search.input.value = picked.name;
        search.input.focus();
      } }));
      ed.subPopover.open(items, search.input, { cls: 'ted-ui-pop--text ted-ui-pop--anchors' });
    });
    const cancel = () => { ed.subPopover.close(); ed.popover.close(); };
    const save = () => {
      if (mInput.checked) {
        const base = cur.manual ? cur : productData({});
        const d = productData({ ...base, manual: true, url: url.input.value.trim() });
        if (url.input.value.trim() && !d.url) { url.input.focus(); return ed.toast('Ссылка: https://… или адрес страницы сайта', { status: 'error' }); }
        cancel();
        if (!productData(d).name && !productData(d).price) {   // карточка ещё пустая: ссылку держим, название пишут в карточке
          el.querySelector('a.ted-product__btn')?.setAttribute('href', d.url);
          if (!d.url) el.querySelector('a.ted-product__btn')?.removeAttribute('href');
          const f = el.querySelector('.ted-ui-prodfield'); if (f) f.focus();
          return;
        }
        this.apply(el, d);
        return;
      }
      if (!picked) { search.input.focus(); return ed.toast('Выберите товар из списка'); }
      cancel();
      this.apply(el, picked);
    };
    url.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } });
    const nodes = [
      h('div', { class: 'ted-ui-form__head' }, [
        h('p', { class: 'ted-ui-form__title', text: 'Настройки товара' }),
        smallButton({ name: 'close', label: 'Закрыть', iconName: 'close-small', onClick: cancel }),
      ]),
      catalog ? search.el : null,
      catalog ? manualToggle : null,
      manualFields,
      h('div', { class: 'ted-ui-form__footer' }, [
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary', text: 'Сохранить', onclick: save }),
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--gray', text: 'Отмена', onclick: cancel }),
      ]),
    ].filter(Boolean);
    this.current = el;
    ed.handle.select(el);
    ed.updateState();
    ed.popover.openUnder(nodes, el, {
      focus: '.ted-ui-input:not([hidden])',
      onClose: () => { ed.subPopover.close(); if (ed.handle.selected === el) ed.handle.select(null); this.current = null; ed.updateState(); },
    });
    (mInput.checked ? url.input : search.input).focus();
  }
}

// ---- blocks/media/media.js ----
// Медиа (Media/image, gallery, video, audio, file) — этап 5.17–5.21. Семейство: одна папка, пять видов (variants), полностью
// в папке (этап 5): разметка, очистка, сохранение, загрузка и окна (media.editor.js), плеер, имена файлов, кнопка «Смотреть на …».
// В редакторе блок живёт в обёртке правки <div class="ted-ui-media" contenteditable="false"> (block.json → wrap).
const MEDIA_BLOCK = {
  "type": "media",
  "title": "Медиа",
  "figma": "Media/image, Media/gallery, Media/video, Media/audio, Media/file",
  "html": {},
  "wrap": "ted-ui-media",
  "variants": [
    {
      "type": "image",
      "title": "Изображение",
      "selector": "figure.ted-media--image",
      "insertMenu": "media",
      "menu": {
        "group": "Медиа",
        "order": 0,
        "icon": "image"
      },
      "jsonExample": "{ \"type\": \"image\", \"url\": \"https://…/photo.jpg\", \"alt\": \"Описание\", \"caption\": \"Подпись\" }"
    },
    {
      "type": "gallery",
      "title": "Галерея",
      "selector": "figure.ted-media--gallery",
      "degrade": "drop",
      "menu": {
        "group": "Медиа",
        "order": 10,
        "icon": "gallery"
      }
    },
    {
      "type": "video",
      "title": "Видео",
      "selector": "figure.ted-media--video",
      "insertMenu": "media",
      "menu": {
        "group": "Медиа",
        "order": 20,
        "icon": "video"
      }
    },
    {
      "type": "audio",
      "title": "Аудио",
      "selector": "figure.ted-media--audio",
      "degrade": "drop",
      "insertMenu": "media",
      "menu": {
        "group": "Медиа",
        "order": 30,
        "icon": "audio"
      }
    },
    {
      "type": "file",
      "title": "Файл",
      "selector": "figure.ted-media--file",
      "insertMenu": "media",
      "menu": {
        "group": "Файлы и таблицы",
        "picker": "Файлы",
        "order": 0,
        "icon": "file"
      }
    }
  ]
};




const MEDIA_KINDS = new Set(['image', 'gallery', 'video', 'audio', 'file']);


/** Адрес медиа: путь на сайте или http(s) без логина; поверх — общее правило адресов (core/urls.js). */
function safeMediaUrl(value) {
  if (!urlOk(value, 'media')) return '';
  if (typeof value !== 'string' || /[\u0000-\u0020\\]/.test(value)) return '';
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  if (!/^https?:\/\//i.test(value)) return '';
  try {
    const url = new URL(value);
    return url.username || url.password ? '' : url.href;
  } catch { return ''; }
}

function videoEmbedUrl(value) {
  const url = safeMediaUrl(value);
  if (!url || url.startsWith('/')) return '';
  const { hostname, pathname, searchParams } = new URL(url);
  const host = hostname.replace(/^www\./, '');
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') {
    const id = host === 'youtu.be' ? pathname.slice(1) : (searchParams.get('v') || /^\/(?:shorts|embed)\/([^/]+)\/?$/.exec(pathname)?.[1]);
    return /^[\w-]{11}$/.test(id || '') ? `https://www.youtube-nocookie.com/embed/${id}` : '';
  }
  if (host === 'rutube.ru') {
    const id = /^\/(?:video\/(?:private\/)?|play\/embed\/)([a-f0-9]{32})\/?$/i.exec(pathname)?.[1];
    const key = searchParams.get('p');
    return id ? `https://rutube.ru/play/embed/${id}${key ? `?p=${encodeURIComponent(key)}` : ''}` : '';
  }
  if (host === 'vkvideo.ru' || host === 'vk.com') {
    const video = /^\/video(-?\d+)_(\d+)\/?$/.exec(pathname);
    const owner = video?.[1] || searchParams.get('oid');
    const id = video?.[2] || searchParams.get('id');
    const hash = searchParams.get('hash');
    if ((video || pathname === '/video_ext.php') && /^-?\d+$/.test(owner || '') && /^\d+$/.test(id || '')) {
      return `https://vkvideo.ru/video_ext.php?oid=${owner}&id=${id}${hash ? `&hash=${encodeURIComponent(hash)}` : ''}`;
    }
  }
  return '';
}

function makeMediaFigure(doc, kind, items = [], caption = '') {
  const figure = doc.createElement('figure');
  figure.className = `ted-media ted-media--${kind}`;
  for (const item of items) {
    const url = safeMediaUrl(item.url);
    if (!url) continue;
    let node;
    if (kind === 'image' || kind === 'gallery') {
      node = doc.createElement('img');
      // порядок атрибутов — как в сохранённом HTML (src первым). Статья разбирается в отдельном пустом документе
      // (Editor.inertDoc, Ted.clean), там картинки не грузятся, так что порядок на загрузку не влияет (замер 30.11)
      node.src = url;
      node.alt = item.alt || '';
      // размеры из ответа сервера: место под фото резервируется до загрузки картинки, страница не «прыгает»
      const w = Number(item.width); const hh = Number(item.height);
      if (Number.isInteger(w) && Number.isInteger(hh) && w > 0 && hh > 0 && w <= 20000 && hh <= 20000) { node.setAttribute('width', String(w)); node.setAttribute('height', String(hh)); }
      node.loading = 'lazy';
      node.decoding = 'async';   // декодирование не задерживает прокрутку и показ текста (30.11)
      if (kind === 'gallery') {
        const tile = doc.createElement('figure');
        tile.appendChild(node);
        appendMediaCaption(tile, item.caption);
        node = tile;
      }
    } else if (kind === 'file' || item.embed) {
      // Внешний плеер загружается только после действия посетителя.
      const embedUrl = item.embed ? videoEmbedUrl(url) : '';
      if (item.embed && !embedUrl) continue;
      node = doc.createElement('a');
      node.href = url;
      node.textContent = item.name || (embedUrl ? 'Смотреть видео' : 'Скачать файл');
      if (embedUrl) node.dataset.tedVideo = embedUrl;
      else node.setAttribute('download', '');
    } else {
      node = doc.createElement(kind);
      node.src = url;
      if (kind === 'audio' && item.name) node.title = String(item.name).slice(0, 200);
      node.controls = true;
      // Видео с постером не грузится, пока посетитель не нажмёт «играть» — страница остаётся лёгкой.
      const poster = kind === 'video' ? safeMediaUrl(item.poster) : '';
      node.preload = poster ? 'none' : 'metadata';
      if (poster) node.poster = poster;
      if (kind === 'video') node.setAttribute('playsinline', '');
    }
    figure.appendChild(node);
  }
  appendMediaCaption(figure, caption);
  return figure;
}

function appendMediaCaption(figure, value) {
  if (!value) return;
  const caption = figure.ownerDocument.createElement('figcaption');
  caption.textContent = value;
  figure.appendChild(caption);
}

function mediaKind(figure) {
  return [...MEDIA_KINDS].find(kind => figure.classList.contains(`ted-media--${kind}`));
}

function readMediaFigure(figure, kind) {
  const items = [];
  for (const entry of figure.children) {
    if (entry.tagName === 'FIGCAPTION') continue;
    const node = kind === 'gallery' ? entry.querySelector(':scope > img') : entry;
    const allowed = kind === 'gallery' || kind === 'image' ? ['IMG'] : kind === 'video' ? ['VIDEO', 'A'] : [kind === 'file' ? 'A' : 'AUDIO'];
    if (!node || !allowed.includes(node.tagName)) continue;
    const src = node.getAttribute(node.tagName === 'A' ? 'href' : 'src');
    if (!safeMediaUrl(src)) continue;
    items.push({ url: src, poster: node.tagName === 'VIDEO' ? safeMediaUrl(node.getAttribute('poster')) : '', alt: node.getAttribute('alt') || '', width: Number(node.getAttribute('width')) || 0, height: Number(node.getAttribute('height')) || 0, name: node.tagName === 'A' ? node.textContent : (node.tagName === 'AUDIO' ? node.getAttribute('title') || '' : ''),
      caption: kind === 'gallery' ? entry.querySelector(':scope > figcaption')?.textContent || '' : '', embed: kind === 'video' && node.tagName === 'A' });
    if (!['gallery', 'file'].includes(kind)) break;
  }
  return { items, caption: figure.querySelector(':scope > figcaption')?.textContent || '' };
}

function mediaEditorBlock(figure) {
  const block = figure.ownerDocument.createElement('div');
  block.className = 'ted-ui-media';
  block.setAttribute('contenteditable', 'false');
  block.appendChild(figure);
  return block;
}

/** Адреса наших файлов (<адрес папки файлов>/…, по умолчанию /uf/…) в медиаблоках документа: изображения, видео и постеры, аудио, файлы. */
function mediaUrlsOf(html, base = '/uf') {
  const prefix = String(base || '/uf').replace(/\/+$/, '') + '/';
  const urls = new Set();
  const doc = new DOMParser().parseFromString(html || '', 'text/html');
  for (const figure of doc.querySelectorAll('figure.ted-media')) {
    for (const node of figure.querySelectorAll('img[src], video[src], audio[src], video[poster], a[href]:not([data-ted-video])')) {
      for (const name of ['src', 'poster', 'href']) {
        const value = node.getAttribute(name);
        if (value && value.startsWith(prefix)) urls.add(value);
      }
    }
  }
  return urls;
}


// Ted.fromBlocks: { "type": "image", "url", "alt", "caption" }, { "type": "gallery", "items": [...] }, video { url, embed, name },
// audio { url, caption }, file { url, name } или { items: [...] }
/** Ted.toMarkdown (22.11): картинки — ![alt](адрес), видео, аудио, файлы — ссылками, подпись — курсивом. */
function mediaToMarkdown(el, md) {
  const imgs = [...el.querySelectorAll('img')].map((i) => `![${i.getAttribute('alt') || ''}](${i.getAttribute('src') || ''})`);
  const links = [...el.querySelectorAll('video[src], audio[src], iframe[src], a[href]')].map((x) => `[${x.getAttribute('title') || x.textContent.trim() || 'Файл'}](${x.getAttribute('src') || x.getAttribute('href')})`);
  const cap = el.querySelector(':scope > figcaption');
  return [...imgs, ...links].join('\n\n') + (cap ? `\n\n*${md.inline(cap).trim()}*` : '');
}

// обратный путь (выгрузка в JSON, 29.11)
const mediaCap = (fig) => fig.querySelector(':scope > figcaption')?.textContent || '';
const mediaImg = (fig) => { const img = fig.querySelector('img'); return { url: img?.getAttribute('src') || '', alt: img?.getAttribute('alt') || '' }; };
const MEDIA_TO_JSON = {
  image: (fig) => bjCompact({ type: 'image', ...mediaImg(fig), caption: mediaCap(fig) }),
  gallery: (fig) => bjCompact({ type: 'gallery', items: [...fig.querySelectorAll(':scope > figure')].map((f) => bjCompact({ ...mediaImg(f), caption: mediaCap(f) })), caption: mediaCap(fig) }),
  video: (fig) => { const a = fig.querySelector(':scope > a[data-ted-video]'); return a ? bjCompact({ type: 'video', url: a.getAttribute('href') || '', embed: a.getAttribute('data-ted-video') || '', name: a.textContent }) : null; },
  audio: (fig) => bjCompact({ type: 'audio', url: fig.querySelector('audio')?.getAttribute('src') || '', caption: mediaCap(fig) }),
  file: (fig) => ({ type: 'file', items: [...fig.querySelectorAll(':scope > a')].map((a) => ({ url: a.getAttribute('href') || '', name: a.textContent })) }),
};

const MEDIA_JSON = {
  image: (b) => `<figure class="ted-media ted-media--image"><img src="${bjUrl(b.url)}" alt="${bjEsc(b.alt)}" loading="lazy" decoding="async">${b.caption ? `<figcaption>${bjEsc(b.caption)}</figcaption>` : ''}</figure>`,
  gallery: (b) => `<figure class="ted-media ted-media--gallery">${(b.items || []).map((i) => `<figure><img src="${bjUrl(i.url)}" alt="${bjEsc(i.alt)}" loading="lazy" decoding="async">${i.caption ? `<figcaption>${bjEsc(i.caption)}</figcaption>` : ''}</figure>`).join('')}${b.caption ? `<figcaption>${bjEsc(b.caption)}</figcaption>` : ''}</figure>`,
  video: (b) => `<figure class="ted-media ted-media--video"><a href="${bjUrl(b.url)}" data-ted-video="${bjUrl(b.embed || b.url)}">${bjEsc(b.name || 'Смотреть видео')}</a></figure>`,
  audio: (b) => `<figure class="ted-media ted-media--audio"><audio src="${bjUrl(b.url)}" controls preload="metadata"></audio>${b.caption ? `<figcaption>${bjEsc(b.caption)}</figcaption>` : ''}</figure>`,
  file: (b) => `<figure class="ted-media ted-media--file">${(b.items || [b]).map((i) => `<a href="${bjUrl(i.url)}" download="">${bjEsc(i.name || 'Скачать файл')}</a>`).join('')}</figure>`,
};

/** Очистка: элемент сайта или блок внутри обёртки правки → обёртка правки (пустой — null). */
function cleanMedia(media, doc, idOk, wrap = null) {
  const kind = mediaKind(media);
  if (!kind) return null;
  const { items, caption } = readMediaFigure(media, kind);
  if (!items.length) return null;
  const figure = makeMediaFigure(doc, kind, items, caption);
  const id = (wrap && wrap.id) || media.id;
  if (idOk(id)) figure.id = id;
  for (const cls of media.classList) if (/^ted-align-(center|right)$/.test(cls)) figure.classList.add(cls);
  const block = mediaEditorBlock(figure);
  if (figure.id) { block.id = figure.id; figure.removeAttribute('id'); }
  return block;
}

/** Сохранение: блок внутри обёртки → HTML сайта; якорь — с обёртки; всё вычищено (опасный адрес) — не сохраняем. */
function serializeMedia(figure, wrap = null) {
  if (!figure.firstElementChild) return '';
  const out = figure.cloneNode(true);
  if (wrap && wrap.id) out.id = wrap.id;
  return out.outerHTML;
}

/** В наборе без вида: файлы и видео — ссылками (так же на сервере — Media.php); у изображения остаётся подпись абзацем
 * (28.11: подпись старой статьи не пропадает), галерея и аудио исчезают (degrade: drop). */
const captionToText = (el, { p, text, esc }) => { const t = text(el.querySelector("figcaption")); return t ? [p(esc(t))] : []; };
const linksToText = (el, { doc }) => [...el.querySelectorAll('a[href]')].map((a) => {
  const n = doc.createElement('p'); const link = doc.createElement('a');
  link.href = a.getAttribute('href'); link.textContent = a.textContent || a.getAttribute('href');
  n.appendChild(link);
  return n;
});

/** Вставили чужой HTML: одиночная картинка (<img>, <picture>, чужой <figure> с подписью) — блок «Изображение», а не «сырой» HTML
 * (заказчик 17.11). Дальше её скачивает и сжимает сервер (afterPaste → fetchExternal). */
function imageFromRaw(el, doc) {
  const imgs = el.tagName === 'IMG' ? [el] : [...el.querySelectorAll('img')];
  if (imgs.length !== 1 || !/^(IMG|PICTURE|FIGURE|A)$/.test(el.tagName) || el.querySelector('video, audio, iframe, table')) return null;
  const img = imgs[0];
  // старые страницы TinyMCE: адрес относительно админки («../../../uf/x.webp») — от корня сайта («/uf/x.webp», импорт 22.11)
  const raw = (img.getAttribute('src') || '').trim().replace(/^(?:\.\.?\/)+/, '/');
  // пробелы и кириллица в имени файла («доставка 3.webp») — в виде адреса, как его кодирует браузер (%20, %D0…)
  let enc = raw;
  try { enc = encodeURI(decodeURI(raw)); } catch { enc = encodeURI(raw); }
  const url = safeMediaUrl(enc);
  if (!url) return null;
  const cap = el.tagName === 'FIGURE' ? (el.querySelector('figcaption')?.textContent || '').replace(/\s+/g, ' ').trim() : '';
  return mediaEditorBlock(makeMediaFigure(doc, 'image', [{ url, alt: img.getAttribute('alt') || '' }], cap));
}

const mediaUi = (editor) => new MediaBlocks(editor);   // одна правка на всё семейство
const { variants: MEDIA_VARIANTS, ...MEDIA_BASE } = MEDIA_BLOCK;
for (const v of MEDIA_VARIANTS) {
  registerBlock({
    toMarkdown: mediaToMarkdown,
    ...MEDIA_BASE,
    ...v,
    match: (el) => el.matches(v.selector),
    fromJson: MEDIA_JSON[v.type],
    toJson: MEDIA_TO_JSON[v.type],
    clean: cleanMedia,
    serialize: serializeMedia,
    insert: (editor, block) => (editor.media ? editor.media.create(v.type, block) : null),
    blank: (doc) => mediaEditorBlock(makeMediaFigure(doc, v.type, [])),
    filesOf: mediaUrlsOf,
    editorUi: mediaUi,
    editorUiName: 'media',
    ...(v.type === 'file' || v.type === 'video' ? { toText: linksToText } : {}),
    ...(v.type === 'image' ? { toText: captionToText } : {}),
    ...(v.type === 'image' ? { fromRaw: imageFromRaw } : {}),
  });
}

// ---- blocks/media/media.editor.js ----
const MEDIA_LABELS = { image: 'Изображение', gallery: 'Галерея', video: 'Видео', audio: 'Аудио', file: 'Файл' };
const MEDIA_HINTS = { image: 'JPG, PNG, WEBP до 5 МБ (сохраним как WebP), GIF до 5 МБ (как есть)', gallery: 'JPG, PNG, WEBP до 5 МБ (сохраним как WebP), GIF до 5 МБ (как есть), несколько файлов', video: 'MP4, WebM, MOV, AVI, MKV и другие до 500 МБ. Постер из первого кадра, видео грузится по нажатию на плей', audio: 'MP3, WAV, до 50 МБ', file: 'PDF, DOCX, XLSX, ZIP, до 20 МБ' };
const MEDIA_PICK = { image: 'Выбрать изображение', gallery: 'Выбрать изображения для галереи', video: 'Выбрать видео', audio: 'Выбрать аудио', file: 'Выбрать файлы' };
const MEDIA_LIBRARY = new Set(['image', 'gallery', 'video', 'audio', 'file']);   // ссылка «Из библиотеки» в зоне загрузки (заказчик 23.11: изображения, видео, аудио, файлы)
const mediaAcceptsMany = (kind) => kind === 'gallery' || kind === 'file';
const mediaFileKind = (kind) => kind === 'gallery' ? 'image' : kind;

const mediaStateKind = (state) => state.kind;

class MediaBlocks {
  constructor(editor) {
    this.editor = editor;
    this.jobs = new Map();
    this.rendered = new WeakSet();   // блоки, у которых панель собрана именно здесь (копия блока приходит с мёртвой панелью и пересобирается)
    this.info = new WeakMap();   // что сделал сервер с файлом: «WebP · 1200×630 · 410 КБ (было 3,2 МБ)»
    this.weigh = new WeakMap();   // фото, открытые заново: вес файла (HEAD-запрос) — только когда блок выбран, не на открытии статьи (30.11)
    const root = editor.editable;
    editor.listen(root, 'dragover', (event) => this.dragOver(event));
    editor.listen(root, 'dragleave', (event) => this.dragLeave(event));
    editor.listen(root, 'drop', (event) => this.drop(event));
    // выбор фото щелчком или фокус в его подписи — дописать вес файла (курсор с клавиатуры — в sync)
    editor.listen(root, 'click', (event) => this.weighAt(event.target));
    editor.listen(root, 'focusin', (event) => this.weighAt(event.target));
    // ссылки в медиа в правке не открываются; кнопка «Смотреть на YouTube» — как превью: первый щелчок выбирает блок, второй открывает видео
    editor.listen(root, 'click', (e) => {
      const t = e.target;
      if (!t || !t.closest || !t.closest('.ted-ui-media a') || t.closest('button, input, select, textarea')) return;
      const block = topBlockOf(root, t);
      const r = document.getSelection().rangeCount ? document.getSelection().getRangeAt(0) : null;
      const wasSelected = !!(block && r && r.startContainer === block.parentNode && r.startContainer.childNodes[r.startOffset] === block && r.endOffset === r.startOffset + 1);
      if (!(t.closest('.ted-media__source') && wasSelected)) e.preventDefault();
    });
  }

  /** Alt+Enter на выделенном целиком медиаблоке — окно настроек. */
  onKey(e) {
    if (e.key !== 'Enter' || !e.altKey) return false;
    const root = this.editor.editable;
    const r = document.getSelection().rangeCount ? document.getSelection().getRangeAt(0) : null;
    const whole = r && r.startContainer === root && r.endContainer === root && r.endOffset === r.startOffset + 1 ? root.childNodes[r.startOffset] : null;
    if (!whole || whole.nodeType !== 1 || !whole.classList.contains('ted-ui-media')) return false;
    e.preventDefault();
    this.settings(whole, 0, whole);
    return true;
  }

  /** Сводка редактора: у медиаблока считается подпись, блок — если есть файл. */
  statsOf(block) {
    if (!block.classList || !block.classList.contains('ted-ui-media')) return null;
    const s = this.state(block);
    return { text: s.caption, filled: s.items.length > 0 };
  }

  pasteLink(url, link, block) { return this.linkChoice(url, link, block); }

  afterPaste(before) { this.fetchExternal(before); }

  create(kind, after, { select = true, items = [] } = {}) {
    if (!MEDIA_KINDS.has(kind)) return null;
    const { editor } = this;
    const block = mediaEditorBlock(makeMediaFigure(document, kind, items));
    editor.history.commit();
    if (after?.tagName === 'P' && isEmptyBlock(after)) after.replaceWith(block);
    else if (after?.parentNode === editor.editable || after?.parentNode?.classList?.contains('ted-ui-host')) after.after(block);   // и в ответе аккордеона
    else editor.editable.appendChild(block);
    this.render(block);
    if (select) editor.selectObject(block);
    editor.afterChange({ immediate: true });
    return block;
  }

  refresh() {
    const { editable } = this.editor;
    for (const [block, jobs] of this.jobs) {
      if (editable.contains(block)) continue;
      for (const job of jobs) job.abort?.abort();
      this.jobs.delete(block);
    }
    for (const block of editable.querySelectorAll(':scope > .ted-ui-media, .ted-ui-host > .ted-ui-media')) {
      if (!this.rendered.has(block)) this.render(block);
    }
  }

  /** Выбран блок фото (щелчок, курсор в подписи): дописать в строку под ним вес файла. */
  sync() {
    if (this.editor.mode !== 'edit') return;
    const sel = document.getSelection();
    if (!sel || !sel.rangeCount) return;
    const r = sel.getRangeAt(0);
    const at = this.editor.fieldRange?.()?.startContainer || r.startContainer;
    const node = at.nodeType === 1 && at === r.startContainer ? (at.childNodes[r.startOffset] || at) : at;
    this.weighAt(node.nodeType === 1 ? node : node.parentElement);
  }

  weighAt(el) {
    if (this.editor.mode !== 'edit') return;
    const block = el && el.closest && el.closest('.ted-ui-media');
    const run = block && this.weigh.get(block);
    if (!run || !this.editor.editable.contains(block)) return;
    this.weigh.delete(block);
    run();
  }

  destroy() {
    for (const jobs of this.jobs.values()) for (const job of jobs) job.abort?.abort();
    this.jobs.clear();
  }

  state(block) {
    const figure = block.firstElementChild;
    const kind = mediaKind(figure);
    return { kind, figure, ...readMediaFigure(figure, kind) };
  }

  update(block, kind, items, caption, alignment = null) {
    const { editor } = this;
    editor.history.commit();
    const figure = makeMediaFigure(document, kind, items, caption);
    if (alignment === null) {
      for (const cls of block.firstElementChild.classList) if (cls.startsWith('ted-align-')) figure.classList.add(cls);
    } else if (alignment) figure.classList.add(alignment);
    block.firstElementChild.replaceWith(figure);
    this.render(block);
    editor.afterChange({ immediate: true });
  }

  /** from: 'manager' — ссылка «Из библиотеки» в зоне загрузки (при прямой загрузке). */
  async choose(block, index = null, from = null) {
    const { editor } = this;
    const { kind } = this.state(block);
    try {
      const { source, assets } = await editor.chooseMedia(mediaFileKind(kind), { multiple: index === null && mediaAcceptsMany(kind), source: from });
      if (!editor.editable.contains(block) || !assets.length) return;
      if (source === 'manager') return this.applyAssets(block, assets, index, { library: true });
      this.receive(block, assets, index);
    } catch (error) { editor.toast(error.message || 'Не удалось выбрать файл'); }
  }

  async receive(block, files, index = null) {
    const { editor } = this;
    const { kind } = this.state(block);
    if (editor.options.mediaSource !== 'direct' || typeof editor.options.upload !== 'function') return;
    const selected = mediaAcceptsMany(kind) && index === null ? files : files.slice(0, 1);
    // Последовательность в пакете совпадает с порядком выбора, даже если сервер ответит в другом порядке.
    const batch = selected.map(file => ({ file, index, fraction: null, status: 'loading', multi: selected.length > 1 }));
    this.jobs.set(block, [...(this.jobs.get(block) || []), ...batch]);
    this.render(block);
    await Promise.all(batch.map(job => this.send(block, kind, job)));
    if (!editor.editable.contains(block)) return;
    const completed = batch.filter(job => job.status === 'done');
    // все загружены: зелёные области убираются, файлы встают в блок
    for (const job of completed) this.removeJob(block, job);
    if (completed.length) { this.applyAssets(block, completed.map(job => job.asset), index); this.saveAfterUpload(); }
    else this.render(block);
  }

  /** Файл загружен — страница сохраняется вместе с ним (onSave), иначе при закрытии без сохранения файл остался бы на сервере без ссылки. */
  saveAfterUpload() {
    const { editor } = this;
    if (editor.options.mediaSource !== 'direct' || !editor.options.onSave || editor.options.saveAfterUpload === false) return;
    editor.flush();
    editor.persist(editor.getHTML()).then(() => editor.toast('Страница сохранена вместе с файлом'), () => editor.toast('Файл загружен, но страницу сохранить не удалось', { status: 'error' }));
  }

  async send(block, kind, job) {
    const { editor } = this;
    const abort = new AbortController();
    job.abort = abort;
    job.status = 'loading';
    job.fraction = null;
    this.render(block);
    try {
      // лимит размера из настроек сервера: слишком большой файл не отправляем — сервер его всё равно не примет
      const limit = job.file && editor.server.limits[mediaFileKind(kind)];
      if (limit && job.file.size > limit) throw new Error(tf('Файл больше {size} — так настроено на сайте', { size: formatLimit(limit) }));
      const asset = job.url ? await editor.options.upload.fromUrl(job.url, { pagePath: mediaPagePath(editor), signal: abort.signal }) : await editor.options.upload(job.file, {
        kind: mediaFileKind(kind), pagePath: mediaPagePath(editor), signal: abort.signal,
        onProgress: (fraction) => {
          if (abort.signal.aborted || !editor.editable.contains(block)) return;
          job.fraction = typeof fraction === 'number' && Number.isFinite(fraction) ? Math.max(0, Math.min(1, fraction)) : null;
          this.progress(block, job);
        },
      });
      if (abort.signal.aborted) return;
      if (!safeMediaUrl(asset?.url)) throw new Error('Сервер не вернул адрес файла');
      job.asset = { ...asset, name: asset.name || jobName(job) };
      editor.mediaUploaded.add(job.asset.url);
      if (mediaFileKind(kind) === 'video' && !job.asset.poster) {
        // сервер не вернул постер (нет ffmpeg) — берём первый кадр в браузере и отправляем как обычное изображение
        job.stage = 'poster'; this.progress(block, job);
        const blob = await videoPoster(job.file);
        if (blob && !abort.signal.aborted) {
          try {
            const poster = await editor.options.upload(new File([blob], `${job.file.name.replace(/\.[^.]*$/, '') || 'video'}-poster.webp`, { type: 'image/webp' }), { kind: 'image', pagePath: mediaPagePath(editor), signal: abort.signal });
            if (safeMediaUrl(poster?.url)) { job.asset.poster = poster.url; editor.mediaUploaded.add(poster.url); }
          } catch { /* без постера видео всё равно работает */ }
        }
        if (abort.signal.aborted) return;
      }
      job.status = 'done';
    } catch (error) {
      if (abort.signal.aborted) return;
      job.status = 'error';
      job.error = error?.message || 'Не удалось загрузить';
      // ответ сервера 4xx (кроме «слишком часто» и тайм-аута): файл не подходит — «Повторить» бесполезна
      job.final = error?.status >= 400 && error.status < 500 && error.status !== 408 && error.status !== 429;
      if (editor.editable.contains(block)) editor.toast(job.error, { status: 'error' });
    }
    if (editor.editable.contains(block)) this.render(block);
  }

  removeJob(block, job) {
    const remaining = (this.jobs.get(block) || []).filter(other => other !== job);
    if (remaining.length) this.jobs.set(block, remaining);
    else this.jobs.delete(block);
  }

  async retry(block, kind, job) {
    await this.send(block, kind, job);
    if (job.status !== 'done' || !this.editor.editable.contains(block)) return;
    this.removeJob(block, job);
    this.applyAssets(block, [job.asset], job.index);
    this.saveAfterUpload();
  }

  /** library — файлы из библиотеки CMS: не загружались, сводки сервера («WebP · 1200×630…») о них нет. */
  applyAssets(block, assets, index, { library = false } = {}) {
    const { kind, items, caption } = this.state(block);
    const valid = assets.map(asset => typeof asset === 'string' ? { url: asset } : asset).filter(asset => safeMediaUrl(asset?.url))
      .map(asset => mediaStateKind(this.state(block)) === 'audio' && asset.name ? { ...asset, name: asset.name.replace(/\.[a-z0-9]{2,5}$/i, '') } : asset);
    if (!valid.length) { this.editor.toast('Файл не выбран'); return; }
    if (index !== null) items[index] = { ...items[index], ...valid[0], caption: items[index]?.caption || '' };
    else if (mediaAcceptsMany(kind)) items.push(...valid);
    else items.splice(0, items.length, valid[0]);
    const before = kind === 'gallery' || kind === 'file' ? items.length - (index === null ? valid.length : 0) : 0;
    this.smooth(block, () => {
      this.update(block, kind, items, caption);
      if (this.editor.options.mediaSource === 'direct' && !library) {
        const report = uploadReport(valid);
        this.info.set(block, report.info);
        this.editor.toast(report.toast, { status: 'success' });
        this.render(block);
      }
    }, before);
  }

  /**
   * Смена содержимого блока без рывка: высота блока плавно переходит от прежней к новой (области загрузки уходят, файлы появляются),
   * а новые плитки, изображение, видео проявляются. При «уменьшении движения» всё меняется сразу.
   */
  smooth(block, change, fromIndex = 0) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const from = block.offsetHeight;
    change();
    if (still) return;
    const to = block.offsetHeight;
    const figure = block.firstElementChild;
    const fresh = [...(figure?.children || [])].filter(node => node.tagName !== 'FIGCAPTION').slice(fromIndex);
    for (const node of fresh) node.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease' });
    if (Math.abs(to - from) < 2) return;
    // WAAPI, а не inline-стили: правка style блока попадала бы в историю правок отдельным шагом
    block.animate?.([{ height: `${from}px`, overflow: 'hidden' }, { height: `${to}px`, overflow: 'hidden' }], { duration: 300, easing: 'ease' });
  }

  render(block) {
    this.rendered.add(block);
    block.querySelectorAll('.ted-audio').forEach(node => node.dispatchEvent(new Event('ted-audio-destroy')));
    const { kind, figure, items } = this.state(block);
    // и у копии блока (дублирование снимает все data-tedui-*), поэтому ещё и по классам
    block.querySelectorAll('[data-tedui-media-panel], .ted-ui-media__panel, .ted-ui-media__tile-tools, .ted-ui-media__caption, .ted-audio').forEach(node => node.remove());
    const jobs = this.jobs.get(block) || [];
    const panel = h('div', { class: 'ted-ui-media__panel', 'data-tedui-media-panel': '' });
    block.appendChild(panel);
    block.dataset.mediaReady = items.length ? 'true' : 'false';
    block.dataset.mediaKind = kind;
    const pending = jobs.filter(job => job.status !== 'done' || job.multi);   // идущие, сорвавшиеся и показанные зелёным (при множественной загрузке)
    block.toggleAttribute('data-tedui-media-replacing', pending.some(job => job.index !== null && job.status !== 'done'));
    if ((!items.length && !pending.length) || (items.length && mediaAcceptsMany(kind))) panel.appendChild(this.addButton(block, kind));
    if (!items.length && !pending.length && this.editor.options.mediaSource === 'direct') {
      panel.appendChild(h('div', { class: 'ted-ui-media__hint', text: MEDIA_HINTS[kind] }));
    }
    if (items.length && !mediaAcceptsMany(kind) && !pending.length) {
      const replace = smallButton({ name: 'media-replace', label: 'Заменить файл', onClick: () => this.choose(block, 0) });
      replace.replaceChildren(h('i', { class: 'ted-ui-media__refresh-icon', 'aria-hidden': 'true' }));
      const tools = h('div', { class: 'ted-ui-media__tools' });
      if (kind === 'image' || kind === 'audio') {
        tools.appendChild(smallButton({ name: 'media-settings', label: kind === 'image' ? 'Описание (alt)' : 'Название', iconName: 'edit', onClick: (event) => this.settings(block, 0, event.currentTarget) }));
      }
      tools.appendChild(replace);
      panel.appendChild(tools);
      if (kind === 'video' && items[0].embed) {
        panel.appendChild(this.embedPreview(items[0].url));
        const source = videoSourceButton(panel.ownerDocument, items[0].url);
        if (source) panel.appendChild(source);
      }
      if (kind === 'audio') panel.appendChild(buildAudioPlayer(figure.querySelector(':scope > audio'), { name: items[0].name, placeholder: 'Название', onName: () => tools.querySelector('[data-act="media-settings"]')?.click() }));
      if (kind !== 'file') panel.appendChild(this.captionField(block, figure, 'Добавить подпись'));
      const info = this.info.get(block) || savedInfo(kind, items[0]);
      if (info) {
        const line = h('div', { class: 'ted-ui-media__info', text: info });
        panel.appendChild(line);
        if (!this.info.has(block) && kind === 'image') {
          const img = figure.querySelector(':scope > img');
          savedImageDetails(line, info, items[0], img, false);   // размеры — из разметки или самой картинки, без запросов
          this.weigh.set(block, () => savedImageDetails(line, info, items[0], img, true));
        }
      }
    }
    if (!items.length && !pending.length && kind === 'video') panel.appendChild(this.linkField(block));
    if (!items.length && !pending.length && kind === 'image' && this.canFetch()) panel.appendChild(this.linkField(block, 'image'));
    if (items.length) figure.ondblclick = (event) => {
      if (event.target.closest('video, audio, button')) return;
      event.preventDefault();
      const index = kind === 'gallery' ? [...figure.children].indexOf(event.target.closest('figure > figure')) :
        kind === 'file' ? [...figure.children].indexOf(event.target.closest('a')) : 0;
      if (kind === 'video') return;
      const pencil = kind === 'gallery' || kind === 'file' ? figure.querySelectorAll('[data-act="media-settings"]')[Math.max(0, index)] : block.querySelector('[data-act="media-settings"]');
      if (pencil) this.settings(block, Math.max(0, index), pencil);
    };
    if (kind === 'file') wrapFileNames(figure);   // название файла в две строки с многоточием
    if (kind === 'gallery' || kind === 'file') this.itemControls(block, figure, kind);
    if (kind === 'gallery' && items.length) panel.appendChild(h('div', { class: 'ted-ui-media__info', text: tf('Галерея · {n} фото. У каждого фото своя подпись; ⠿ — переставить, карандаш — alt', { n: items.length }) }));
    for (const job of jobs) {
      if (job.status === 'done' && !job.multi) continue;   // одиночная загрузка: между концом и вставкой файла области нет
      panel.appendChild(this.jobPanel(block, kind, job));
    }
  }

  addButton(block, kind) {
    const clip = h('i', { class: 'ted-ui-media__paperclip', 'aria-hidden': 'true' });
    // скрепка — часть надписи: в узкой колонке стоит перед первым словом, а не отдельной строкой
    const pick = h('button', { type: 'button', class: 'ted-ui-media__drop', 'aria-label': tf('Выбрать файл: {kind}', { kind: t(MEDIA_LABELS[kind]) }) }, [
      h('span', { class: 'ted-ui-media__drop-label' }, [clip, kind === 'gallery' && this.state(block).items.length ? 'Добавить фото в галерею' : MEDIA_PICK[kind]]),
      h('span', { class: 'ted-ui-media__drop-hint', text: 'или перетащите сюда' }),
      h('span', { class: 'ted-ui-media__drop-active', text: 'Отпустите, чтобы загрузить' })]);
    const press = () => this.choose(block);
    pick.addEventListener('click', press);
    if (this.editor.options.mediaSource === 'manager') pick.replaceChildren(clip, h('span', {}, ['Из библиотеки']));
    if (MEDIA_LIBRARY.has(kind) && canPickLibrary(this.editor)) return this.libraryZone(block, pick);
    return pick;
  }

  /**
   * Зона загрузки со ссылкой библиотеки (Uploader/drop, library=true): «Выбрать … или перетащите сюда · Из библиотеки».
   * Кнопку в кнопку не вкладываем: зона — группа, щелчок по ней (кроме ссылки) выбирает файл с компьютера.
   */
  libraryZone(block, pick) {
    const [label, hint, active] = pick.children;
    const ariaLabel = pick.getAttribute('aria-label');
    const zone = h('div', { class: `${pick.className} ted-ui-media__drop--library`, role: 'group', 'aria-label': ariaLabel });
    const upload = h('button', { type: 'button', class: 'ted-ui-media__drop-link', 'aria-label': ariaLabel }, [label]);
    const library = h('button', { type: 'button', class: 'ted-ui-media__drop-link', 'data-act': 'media-library', text: 'Из библиотеки' });
    library.addEventListener('click', (event) => { event.stopPropagation(); this.choose(block, null, 'manager'); });
    upload.addEventListener('click', (event) => { event.stopPropagation(); this.choose(block); });
    zone.addEventListener('click', () => this.choose(block));
    // «или перетащите сюда · Из библиотеки» — одна группа: в узкой колонке переносится целиком
    const more = h('span', { class: 'ted-ui-media__drop-more' }, [hint, h('span', { class: 'ted-ui-media__drop-dot', text: '·', 'aria-hidden': 'true' }), library]);
    zone.append(upload, more, active);
    return zone;
  }

  /** Загрузка: сама зона drop заливается цветом по мере загрузки (как Uploader/drop в библиотеке); отмена — крестик Buttons/icon-small. */
  jobPanel(block, kind, job) {
    const layer = h('div', { class: `ted-ui-media__job ted-ui-media__job--${kind}${job.status === 'error' ? ' is-error' : ''}` });
    // у ошибки загрузка уже не идёт — крестик «Убрать», а не «Отменить загрузку» (проверка 22.11)
    const cancel = smallButton({ name: 'media-cancel', label: job.status === 'error' ? 'Убрать' : 'Отменить загрузку', iconName: 'close-small', onClick: () => { job.abort?.abort(); this.removeJob(block, job); this.render(block); } });
    cancel.classList.add('ted-ui-media__cancel');
    const group = h('div', { class: 'ted-ui-media__status' });
    if (job.status === 'done') {
      // множественная загрузка: у готового файла вместо прогресса зелёная область с галочкой (пока не загружены все)
      layer.classList.add('ted-ui-media__job--done');
      const mark = h('span', { class: 'ted-ui-media__done-icon', 'aria-hidden': 'true' }, [icon('check')]);
      layer.append(group);
      group.append(mark, h('div', { class: 'ted-ui-media__file' }, [h('strong', { role: 'status', text: 'Загружено' }), h('span', { text: jobLabel(job) })]));
      return layer;
    }
    if (job.status === 'error') {
      layer.append(group, cancel);
      // какой файл не подошёл и почему; «Повторить» — только если повтор может помочь (сбой сети, сервера)
      group.append(h('div', { class: 'ted-ui-media__file' }, [h('strong', { role: 'alert', text: 'Не удалось загрузить' }), h('span', { text: job.error ? `${jobName(job)}: ${job.error}` : jobName(job) })]));
      if (!job.final) group.append(mediaAction('Повторить', () => this.retry(block, kind, job)));   // secondary: рядом нет второй яркой кнопки, отмена — крестик
    } else {
      job.fill = h('div', { class: 'ted-ui-media__fill', role: 'progressbar', 'aria-label': 'Загрузка файла', 'aria-valuemin': '0', 'aria-valuemax': '100' });
      job.title = h('strong');
      layer.append(job.fill, group, cancel);
      group.append(h('i', { class: 'ted-ui-media__spinner', 'aria-hidden': 'true' }),
        h('div', { class: 'ted-ui-media__file' }, [job.title, h('span', { text: jobLabel(job) })]));
      this.progress(block, job);
    }
    return layer;
  }

  progress(block, job) {
    if (!job.fill) return;
    const pct = job.fraction === null ? null : Math.round(job.fraction * 100);
    const kind = this.state(block).kind;
    const what = kind === 'gallery' ? 'фото' : MEDIA_LABELS[kind].toLowerCase();
    // процент неизвестен — зона наполняется сама (CSS); после перерисовки — с того же места, а не с нуля
    if (pct === null) { job.pendingSince = job.pendingSince || performance.now(); job.fill.style.animationDelay = `-${((performance.now() - job.pendingSince) / 1000).toFixed(2)}s`; job.fill.style.width = ''; }
    else job.fill.style.width = `${pct}%`;
    job.fill.classList.toggle('is-pending', pct === null);
    if (pct === null) job.fill.removeAttribute('aria-valuenow');
    else job.fill.setAttribute('aria-valuenow', String(pct));
    job.title.textContent = job.stage === 'poster' ? t('Готовим постер…') : job.url ? t('Загружаем по ссылке и сжимаем…') : pct === 100 ? t('Обрабатываем на сервере…') : tf('Загружается {what}', { what: t(what) }) + (pct === null ? '…' : ` ${pct}%`);
  }

  /** Подпись под изображением, видео, аудио: прямо в блоке, без окна. Enter — переход к новому абзацу после блока. Пустая подпись в HTML не попадает. */
  captionField(block, figure, placeholder) {
    const input = h('input', { type: 'text', class: 'ted-ui-media__caption', placeholder, 'aria-label': 'Подпись', value: figure.querySelector(':scope > figcaption')?.textContent || '' });
    input.addEventListener('focus', () => this.editor.history.commit());
    input.addEventListener('input', () => { setCaption(figure, input.value.trim() ? input.value : ''); this.editor.afterChange(); });
    input.addEventListener('keydown', (event) => {
      event.stopPropagation();
      if (event.key !== 'Enter') return;
      event.preventDefault();
      const { editor } = this;
      let next = block.nextElementSibling;
      if (!next || next.tagName !== 'P' || !isEmptyBlock(next)) { editor.history.commit(); next = emptyBlock(document); block.after(next); }
      editor.afterChange({ immediate: true, focus: next });
    });
    return input;
  }

  /** Превью видео с площадки: тот же плеер, что увидит читатель (в редакторе — первым кликом выбирается блок, вторым запускается видео). */
  embedPreview(url) {
    const src = videoEmbedUrl(url);
    const frame = h('iframe', { src, title: 'Видео', loading: 'lazy', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin',
      sandbox: 'allow-scripts allow-same-origin allow-popups', allow: 'fullscreen; picture-in-picture' });
    return h('div', { class: 'ted-ui-media__embed' }, [frame]);
  }

  /**
   * Видео или изображение по ссылке: поле и кнопка из окон редактора (ted-ui-input и Buttons/main xs), одной высоты.
   * Картинку по ссылке сервер скачивает и сжимает сам (upload.fromUrl) — чужой адрес в статье не остаётся (заказчик 17.11).
   */
  linkField(block, kind = 'video') {
    const image = kind === 'image';
    const input = h('input', { type: 'url', class: 'ted-ui-input ted-ui-media__url', autocomplete: 'off', placeholder: image ? 'Ссылка на картинку: https://…' : 'YouTube, RuTube, VK Видео или MP4', 'aria-label': image ? 'Ссылка на картинку' : 'Ссылка на видео' });
    const submit = () => {
      const text = input.value.trim();
      if (!text) return;
      if (image) {
        const url = safeMediaUrl(text);
        if (!url) return this.editor.toast('Ссылка не подошла: нужен адрес https://…', { status: 'error' });
        return isExternal(url) ? this.fetchUrl(block, url, null) : this.applyAssets(block, [{ url }], null);
      }
      if (videoEmbedUrl(text)) return this.applyAssets(block, [{ url: text, embed: true }], null);
      if (safeMediaUrl(text) && /\.(mp4|webm|ogv|m4v)(\?.*)?$/i.test(text)) return this.applyAssets(block, [{ url: text }], null);
      this.editor.toast('Ссылка не подошла: нужна страница видео на YouTube, RuTube, VK Видео или прямой адрес MP4/WebM', { status: 'error' });
    };
    input.addEventListener('keydown', (event) => {
      event.stopPropagation();
      if (event.key !== 'Enter') return;
      event.preventDefault();
      if (input.value.trim()) { submit(); return; }
      // пустое поле: Enter — новый абзац под блоком (как Enter в подписи)
      const { editor } = this;
      let next = block.nextElementSibling;
      if (!next || next.tagName !== 'P' || !isEmptyBlock(next)) { editor.history.commit(); next = emptyBlock(document); block.after(next); }
      editor.afterChange({ immediate: true, focus: next });
    });
    const button = h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary ted-ui-action--s ted-ui-media__link-go', text: 'Вставить' });
    button.addEventListener('click', submit);
    return h('div', { class: 'ted-ui-field__row ted-ui-media__link' }, [input, button]);
  }

  /**
   * Окно у кнопки-карандаша, устроено как окно «Якорь»: шапка с крестиком, поле, подсказка, «Сохранить» и «Отмена».
   * Изображение и фото галереи — «Описание (alt)»; файл и аудио — имя. Подпись правится прямо под медиа.
   */
  settings(block, index, anchor) {
    const { editor } = this;
    const { kind, items, caption } = this.state(block);
    const item = items[index];
    if (!item) return;
    const named = kind === 'file' || kind === 'audio';
    if (!named && kind !== 'image' && kind !== 'gallery') return;
    const key = named ? 'name' : 'alt';
    const title = { image: 'Изображение', gallery: 'Фото', file: 'Файл', audio: 'Аудио' }[kind];
    const label = named ? (kind === 'file' ? 'Имя файла' : 'Название') : 'Описание (alt)';
    const hint = named ? (kind === 'file' ? 'Так файл называется на странице.' : 'Показывается под волной.') : 'Что на картинке: читают поисковики и экранные дикторы.';
    const input = h('input', { class: 'ted-ui-input', type: 'text', autocomplete: 'off', 'aria-label': label, placeholder: named ? '' : 'Красный диван, вид спереди', value: item[key] || '' });
    const save = () => {
      editor.popover.close();
      item[key] = input.value.trim();
      this.update(block, kind, items, caption);
    };
    const cancel = () => editor.popover.close();
    input.addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); save(); } });
    const nodes = [
      h('div', { class: 'ted-ui-form__head' }, [h('p', { class: 'ted-ui-form__title', text: title }), smallButton({ name: 'close', label: 'Закрыть', iconName: 'close-small', onClick: cancel })]),
      h('label', { class: 'ted-ui-field' }, [h('span', { class: 'ted-ui-field__label', text: label }), input, h('span', { class: 'ted-ui-field__hint', text: hint })]),
      h('div', { class: 'ted-ui-form__footer' }, [
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary', text: 'Сохранить', onclick: save }),
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--gray', text: 'Отмена', onclick: cancel }),
      ]),
    ];
    editor.popover.open(nodes, anchor, { cls: 'ted-ui-pop--link', focus: '.ted-ui-input', align: 'end' });
  }

  /**
   * Кнопки плитки галереи и файла: ручка ⠿, карандаш (alt и подпись / имя) и корзина в правом верхнем углу,
   * рамка только при перетаскивании (2 px, main/color1/light, поле 2), соседи плавно сдвигаются.
   * Ручка переносит и по горизонтали, и по вертикали (сетка), с клавиатуры — Alt + стрелки.
   */
  itemControls(block, figure, kind) {
    const tag = kind === 'gallery' ? 'figure' : 'a';
    const tiles = () => [...figure.querySelectorAll(`:scope > ${tag}`)];
    for (const [index, tile] of tiles().entries()) {
      const tools = h('div', { class: 'ted-ui-media__tile-tools', 'data-tedui-media-panel': '' });
      for (const type of ['click', 'dblclick']) tools.addEventListener(type, (event) => { event.preventDefault(); event.stopPropagation(); });
      const grip = smallButton({ name: 'media-grip', label: kind === 'gallery' ? 'Переместить фото (Alt и стрелки)' : 'Переместить файл (Alt и стрелки)', iconName: 'grip' });
      grip.addEventListener('contextmenu', (event) => event.preventDefault());
      grip.addEventListener('pointerdown', (event) => this.editor.handle.onGripDown(event, () => tile, grip, {
        item: true,
        siblings: tiles,
        onDrop: (from, to) => this.reorder(block, from, to),
      }));
      grip.addEventListener('keydown', (event) => {
        const step = { ArrowLeft: -1, ArrowUp: -2, ArrowRight: 1, ArrowDown: 2 }[event.key];
        if (!event.altKey || !step) return;
        event.preventDefault(); event.stopPropagation();
        this.reorder(block, index, index + step);
        block.querySelectorAll('.ted-ui-media__tile-tools button:first-child')[index + step]?.focus();
      });
      const settings = smallButton({ name: 'media-settings', label: kind === 'gallery' ? 'Описание (alt)' : 'Переименовать', iconName: 'edit', onClick: (event) => this.settings(block, index, event.currentTarget) });
      const remove = smallButton({ name: 'media-delete', label: kind === 'gallery' ? 'Удалить фото' : 'Удалить файл', iconName: 'trash', onClick: () => this.removeItem(block, index) });
      tools.append(grip, settings);
      tools.append(remove);   // внешняя корзина у фото и у файла; в окне карандаша удаления нет
      tile.appendChild(tools);
      if (kind === 'gallery') {
        const input = this.captionField(block, tile, 'Подпись');
        input.setAttribute('data-tedui-media-panel', '');
        tile.appendChild(input);
      }
    }
  }

  /** Перестановка фото / файлов: переставляются сами плитки (картинки не грузятся заново — без мигания, решение 22.11). */
  reorder(block, from, to) {
    const { kind, items, figure } = this.state(block);
    if (to < 0 || to >= items.length || from === to) return;
    const tag = kind === 'gallery' ? 'figure' : 'a';
    const tiles = [...figure.querySelectorAll(':scope > ' + tag)];
    if (tiles.length !== items.length) { const { caption } = this.state(block); items.splice(to, 0, items.splice(from, 1)[0]); this.update(block, kind, items, caption); return; }
    const { editor } = this;
    editor.history.commit();
    const moving = tiles[from];
    const rest = tiles.filter((t) => t !== moving);
    figure.insertBefore(moving, rest[to] || (rest.length ? rest[rest.length - 1].nextSibling : null));
    this.render(block);
    editor.afterChange({ immediate: true });
  }

  /** Удаление фото / файла корзиной: убирается только сама плитка — остальные картинки не пересоздаются, галерея не теряет
   *  высоту на время их загрузки, и страницу не уводит (29.11). Фокус с клавиатуры переходит к корзине соседней плитки. */
  removeItem(block, index) {
    const { kind, items, figure } = this.state(block);
    const tag = kind === 'gallery' ? 'figure' : 'a';
    const tiles = [...figure.querySelectorAll(':scope > ' + tag)];
    if (tiles.length !== items.length || !tiles[index]) { const { caption } = this.state(block); items.splice(index, 1); this.update(block, kind, items, caption); return; }
    const { editor } = this;
    const keyboard = tiles[index].contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    editor.history.commit();
    tiles[index].remove();
    this.render(block);
    editor.afterChange({ immediate: true });
    if (!keyboard) return;
    const left = [...figure.querySelectorAll(':scope > ' + tag)];
    const next = left[Math.min(index, left.length - 1)]?.querySelector('[data-act="media-delete"]') || block.querySelector('.ted-ui-media__panel button');
    next?.focus({ preventScroll: true });
  }

  /** Сервер умеет скачивать картинки по ссылке (прямая загрузка и upload.fromUrl из createUpload). */
  canFetch() {
    const { options } = this.editor;
    return options.mediaSource === 'direct' && typeof options.upload === 'function' && typeof options.upload.fromUrl === 'function';
  }

  /** Картинка по ссылке: та же область загрузки с крестиком отмены; index — заменить фото галереи (или изображение) на месте. */
  async fetchUrl(block, url, index = null) {
    if (!this.canFetch()) return;
    const { kind } = this.state(block);
    const job = { url, index, fraction: null, status: 'loading', multi: false };
    this.jobs.set(block, [...(this.jobs.get(block) || []), job]);
    this.render(block);
    await this.retry(block, kind, job);
  }

  /** После вставки: картинки с чужих сайтов в новых блоках загружаются на сервер (сжатие как у загруженных). */
  fetchExternal(before) {
    if (!this.canFetch()) return;
    for (const block of this.editor.editable.querySelectorAll(':scope > .ted-ui-media, .ted-ui-host > .ted-ui-media')) {
      if (before.has(block) || this.jobs.has(block)) continue;
      const { kind, items } = this.state(block);
      if (kind !== 'image' && kind !== 'gallery') continue;
      items.forEach((item, i) => { if (isExternal(item.url)) this.fetchUrl(block, item.url, i); });
    }
  }

  /**
   * Картинку перетащили с другой страницы (файла нет — только адрес): браузер вставил бы <img> как есть, шире колонки.
   * Вместо этого — блок «Изображение», а сервер скачивает и сжимает картинку (заказчик 17.11).
   */
  dropImageUrl(event, target) {
    const dt = event.dataTransfer;
    if (!dt) return;
    const tpl = document.createElement('template');
    tpl.innerHTML = dt.getData('text/html') || '';
    const imgs = tpl.content.querySelectorAll('img');
    const onlyImage = imgs.length === 1 && !tpl.content.textContent.trim();
    const list = (dt.getData('text/uri-list') || '').split(/\r?\n/).filter((x) => x && !x.startsWith('#'));
    const url = safeMediaUrl(onlyImage ? imgs[0].getAttribute('src') || '' : (!imgs.length && list.length === 1 && IMAGE_URL_RE.test(list[0]) ? list[0] : ''));
    if (!url) return;
    event.preventDefault();
    const block = target || this.create('image', topBlockOf(this.editor.editable, event.target), { select: false });
    if (target && this.state(target).kind !== 'image' && this.state(target).kind !== 'gallery') return;
    const { items, kind } = this.state(block);
    const index = items.length && !mediaAcceptsMany(kind) ? 0 : null;
    if (isExternal(url) && this.canFetch()) this.fetchUrl(block, url, index);
    else this.applyAssets(block, [{ url, alt: onlyImage ? imgs[0].getAttribute('alt') || '' : '' }], index);
  }

  filesFrom(transfer) { return [...(transfer?.files || [])].filter(file => file.type.startsWith('image/')); }

  pasteFiles(event, block) {
    if (this.editor.options.mediaSource !== 'direct' || typeof this.editor.options.upload !== 'function') return false;
    const files = this.filesFrom(event.clipboardData);
    const allowed = this.editor.allowedBlocks;
    if (!files.length || !blockAllowed(allowed, 'image')) return false;   // набор без изображений: файл не вставляем
    const gallery = files.length > 1 && blockAllowed(allowed, 'gallery');
    const target = this.create(gallery ? 'gallery' : 'image', block, { select: false });
    this.receive(target, gallery ? files : files.slice(0, 1));
    return true;
  }

  /**
   * Вставили ссылку (заказчик 17.11): она сразу стала ссылкой, а под абзацем — выбор, как её показать:
   * видео (YouTube, RuTube, VK), изображение (адрес JPG / PNG / WEBP / GIF — сервер скачает и сожмёт) или карточка
   * встраивания (если CMS подключила opengraph). Окно закрыли или «Оставить ссылкой» — остаётся обычная ссылка.
   */
  linkChoice(url, link, block) {
    const { editor } = this;
    if (!link || !link.isConnected) return false;
    // показать иначе можно только ссылку в отдельном абзаце: видео, изображение или карточка встраивания
    // и только блоком, разрешённым набором (этап 2)
    const asBlock = !!block && block.tagName === 'P';
    const allowed = editor.allowedBlocks;
    const video = asBlock && blockAllowed(allowed, 'video') && !!videoEmbedUrl(url);
    const picture = asBlock && !video && blockAllowed(allowed, 'image') && IMAGE_URL_RE.test(url) && !!safeMediaUrl(url);
    // карточка — блок из реестра, который умеет показать ссылку собой (blocks/<тип>/<тип>.js → fromLink, canFromLink)
    const card = asBlock && !video && !picture ? registeredBlocks().find((d) => d.fromLink && blockAllowed(allowed, d.type) && (!d.canFromLink || d.canFromLink(editor))) || null : null;
    const convert = () => {
      editor.popover.close();
      if (!link.isConnected || !editor.editable.contains(block)) return;
      editor.history.commit();
      link.remove();
      if (video) { this.create('video', block, { items: [{ url, embed: true }] }); return; }
      if (card) { card.fromLink(editor, block, url); return; }
      const target = this.create('image', block, { select: false });
      const src = safeMediaUrl(url);
      if (isExternal(src) && this.canFetch()) this.fetchUrl(target, src, null);
      else this.applyAssets(target, [{ url: src }], null);
    };
    // Switches/toggle s «Открывать в новой вкладке» — как в окне «Ссылка», меняет ссылку сразу (заказчик 17.11)
    const blank = h('input', { type: 'checkbox', role: 'switch', class: 'ted-ui-toggle__input' });
    blank.checked = link.getAttribute('target') === '_blank';
    blank.addEventListener('change', () => {
      if (!link.isConnected) return;
      editor.history.commit();
      if (blank.checked) { link.setAttribute('target', '_blank'); link.setAttribute('rel', 'noopener'); }
      else { link.removeAttribute('target'); link.removeAttribute('rel'); }
      editor.afterChange({ immediate: true });
    });
    const blankRow = h('label', { class: 'ted-ui-toggle' }, [
      blank,
      h('span', { class: 'ted-ui-toggle__track', 'aria-hidden': 'true' }, [h('span', { class: 'ted-ui-toggle__knob' }, [icon('check')])]),
      h('span', { class: 'ted-ui-toggle__text', text: 'Открывать в новой вкладке' }),
    ]);
    // окно как «Якорь» и «Ссылка»: шапка с крестиком, «Встроить» (primary) и «Оставить ссылкой» (gray)
    const keep = () => editor.popover.close();
    const other = video || picture || card;
    const nodes = [
      h('div', { class: 'ted-ui-form__head' }, [
        h('p', { class: 'ted-ui-form__title', text: other ? 'Как показать ссылку?' : 'Ссылка' }),
        smallButton({ name: 'close', label: 'Закрыть', iconName: 'close-small', onClick: keep }),
      ]),
      blankRow,
      h('div', { class: 'ted-ui-form__footer' }, other ? [
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary', text: video ? 'Вставить видео' : picture ? 'Вставить изображение' : 'Встроить карточкой', onclick: convert }),
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--gray', text: 'Оставить ссылкой', onclick: keep }),
      ] : [
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary', text: 'Готово', onclick: keep }),
      ]),
    ];
    const rect = link.getBoundingClientRect();
    editor.popover.open(nodes, { left: rect.left, right: rect.left + 56, top: rect.bottom, bottom: rect.bottom, width: 56, height: 0 }, { cls: 'ted-ui-pop--link ted-ui-pop--choice', anchorX: rect.left + 28 });
    return true;
  }

  dragOver(event) {
    const target = event.target.closest('.ted-ui-media');
    if (this.editor.options.mediaSource !== 'direct' || typeof this.editor.options.upload !== 'function' || !event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    target?.classList.add('is-drop-target');
  }

  dragLeave(event) {
    const target = event.target.closest('.ted-ui-media');
    if (target && !target.contains(event.relatedTarget)) target.classList.remove('is-drop-target');
  }

  drop(event) {
    const target = event.target.closest('.ted-ui-media');
    if (this.editor.options.mediaSource !== 'direct' || typeof this.editor.options.upload !== 'function') return;
    const files = [...(event.dataTransfer?.files || [])];
    if (!files.length) { this.dropImageUrl(event, target); return; }
    event.preventDefault();
    if (target) {
      target.classList.remove('is-drop-target');
      const { kind, items } = this.state(target);
      this.receive(target, files, items.length && !mediaAcceptsMany(kind) ? 0 : null);
    } else {
      const images = this.filesFrom(event.dataTransfer);
      if (!images.length) return;
      const block = this.create(images.length > 1 ? 'gallery' : 'image', topBlockOf(this.editor.editable, event.target));
      this.receive(block, images);
    }
  }

}

/** Ссылка на картинку: адрес файла JPG, PNG, WEBP или GIF. */
const IMAGE_URL_RE = /^https?:\/\/\S+\.(?:jpe?g|png|webp|gif)(?:[?#]\S*)?$/i;

/** Адрес с другого сайта (свои файлы — относительные или с этого же адреса). */
function isExternal(url) {
  if (!/^https?:\/\//i.test(url || '')) return false;
  try { return new URL(url).origin !== location.origin; } catch { return false; }
}

/** Имя в области загрузки: файл или последняя часть ссылки. */
function jobName(job) {
  if (job.file) return job.file.name;
  try { const u = new URL(job.url); return decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() || u.hostname); } catch { return job.url || ''; }
}

function jobLabel(job) {
  if (job.file) return `${job.file.name} · ${fileSize(job.file.size)}`;
  try { return `${jobName(job)} · ${new URL(job.url).hostname}`; } catch { return jobName(job); }
}

function fileSize(bytes) {
  return bytes >= 1048576 ? `${num((bytes / 1048576).toFixed(1))} ${t('МБ')}` : `${Math.max(1, Math.round(bytes / 1024))} ${t('КБ')}`;
}

function mediaAction(text, action, primary = false) {
  const button = h('button', { type: 'button', class: `ted-ui-action ted-ui-action--${primary ? 'primary' : 'gray'} ted-ui-media__action`, text });
  button.addEventListener('click', action);
  return button;
}

function setCaption(figure, value) {
  let caption = figure.querySelector(':scope > figcaption');
  if (!value) { caption?.remove(); return; }
  if (!caption) { caption = document.createElement('figcaption'); figure.appendChild(caption); }
  caption.textContent = value;
}

/** Что сказать пользователю после загрузки: сжато ли, во что превращено, сколько весит. */
function uploadReport(assets) {
  if (assets.length > 1) return { toast: tf('Загружено файлов: {n}', { n: assets.length }), info: '' };
  const a = assets[0];
  if (!a.size) return { toast: t('Файл загружен'), info: '' };
  const kb = fileSize(a.size);
  const type = String(a.type || '').toUpperCase();
  const dims = a.width ? ` · ${a.width}×${a.height}` : '';
  const poster = a.poster ? ` · ${t('постер из первого кадра')}` : '';
  if (type === 'GIF') return { toast: tf('GIF сохранён без изменений{dims} · {kb}', { dims, kb }), info: `GIF${dims} · ${kb} · ${t('без изменений')}` };
  if (type === 'WEBP' && a.originalSize) {
    const saved = a.originalSize > a.size ? tf(' (было {size}, −{pct}%)', { size: fileSize(a.originalSize), pct: Math.round((1 - a.size / a.originalSize) * 100) }) : '';
    const text = `WebP${dims} · ${kb}${saved}`;
    return { toast: tf('Изображение: {text}', { text }), info: text };
  }
  if (a.converted) return { toast: tf('Видео сконвертировано в {type} · {kb} (было {size})', { type, kb, size: fileSize(a.originalSize) }), info: `${type} · ${kb}${poster}` };
  return { toast: tf('Загружено · {type} · {kb}', { type, kb }), info: `${type} · ${kb}${poster}` };
}

/** Фото, открытое заново: к типу добавляются размеры (из разметки или из самой картинки) и вес (HEAD-запрос к своему серверу). */
const savedSizes = new Map();
async function savedImageDetails(line, type, item, img, weigh = true) {
  const dims = item.width && item.height ? { w: item.width, h: item.height }
    : await new Promise((resolve) => {
      const read = () => resolve(img?.naturalWidth ? { w: img.naturalWidth, h: img.naturalHeight } : null);
      if (!img || img.complete) read(); else { img.addEventListener('load', read, { once: true }); img.addEventListener('error', read, { once: true }); }
    });
  let size = 0;
  try {
    const url = new URL(item.url, line.ownerDocument.baseURI);
    if (url.origin === line.ownerDocument.defaultView?.location.origin) {
      if (!weigh && !savedSizes.has(url.href)) throw 0;   // вес не спрашиваем, пока блок не выбран; уже известный — показываем сразу
      if (!savedSizes.has(url.href)) savedSizes.set(url.href, fetch(url.href, { method: 'HEAD', credentials: 'same-origin' }).then((r) => (r.ok ? Number(r.headers.get('content-length')) || 0 : 0)).catch(() => 0));
      size = await savedSizes.get(url.href);
    }
  } catch { /* адрес не разобрать — без веса */ }
  if (!line.isConnected) return;
  line.textContent = [type, dims ? `${dims.w}×${dims.h}` : '', size ? fileSize(size) : ''].filter(Boolean).join(' · ');
}

/** Для блоков, открытых заново: что видно по адресу файла. */
function savedInfo(kind, item) {
  if (!item?.url) return '';
  const ext = /\.([a-z0-9]{2,5})(?:\?.*)?$/i.exec(item.url)?.[1]?.toUpperCase();
  if (kind === 'image' && ext === 'WEBP') return 'WebP';
  if (kind === 'image' && ext === 'GIF') return 'GIF';
  if (kind === 'video' && item.poster) return 'Постер задан: видео грузится по нажатию на плей';
  return '';
}

// ---- blocks/table/table.js ----
// Блок «Таблица» — полностью в папке (этап 5): разметка, очистка, строки и столбцы, формулы (formula.js), правка (table.editor.js,
// table-formula.js), меню блока, превращение в текст. HTML-теги таблицы и правила data-cols / data-formula — в общем белом списке.
const TABLE_BLOCK = {
  "type": "table",
  "title": "Таблица",
  "jsonExample": "{ \"type\": \"table\", \"rows\": [[\"Тариф\", \"Цена\"], [\"Базовый\", \"990 ₽\"]] } — первая строка — шапка (\"head\": false — без шапки); ячейка с формулой — { \"text\": \"\", \"formula\": \"=A2*2\" }",
  "figma": "block-table (Table/table)",
  "menu": { "group": "Файлы и таблицы", "picker": "Таблицы", "order": 10, "icon": "table", "words": "таблица строки столбцы ячейки table excel", "convert": false, "sample": "<figure class=\"ted-table\"><div class=\"ted-table__wrap\"><table data-cols=\"3\"><thead><tr><th>Тариф</th><th>Цена</th><th>Срок</th></tr></thead><tbody><tr><td>Базовый</td><td>990 ₽</td><td>1 мес</td></tr><tr><td>Про</td><td>2 490 ₽</td><td>3 мес</td></tr></tbody></table></div></figure>" },
  "selector": "figure.ted-table",
  "html": {},
  "inNarrow": false,
  "toolbar": { "align": false, "style": false },
  "compound": true,
  "neverEmpty": true,
  "lineAfter": true
};






// Разметка: <figure class="ted-table [ted-table--plain]" [id]>
//             <div class="ted-table__wrap"><table data-cols="N"><thead><tr><th>…</th></tr></thead><tbody><tr><td>…</td></tr></tbody></table></div>
//             <figcaption>…</figcaption>
//           </figure>
// В ячейках — текст, <strong>, <a>, <br>. Шапка (<thead>) включается и выключается в меню ручки, границы — тоже (ted-table--plain).
// Столбцы равной ширины, не уже 120 px: ширину таблицы задаёт data-cols (CSS), лишнее прокручивается вбок внутри .ted-table__wrap.

const TABLE_MAX_COLS = 10;
const TABLE_MAX_ROWS = 100;
const CELL_TAGS = new Set(['STRONG', 'EM', 'U', 'S', 'CODE', 'A', 'BR', 'MARK']);   // как в абзаце: жирный, курсив, подчёркнутый, зачёркнутый, код, ссылка, цвет и подложка части текста (mark с классом палитры, 1.0.4)

/** figure.ted-table? */
function isTableBlock(el) {
  return !!(el && el.nodeType === 1 && el.tagName === 'FIGURE' && el.classList.contains('ted-table'));
}

/** Таблица (<table>) блока. */
function tableOf(fig) { return fig ? fig.querySelector(':scope > .ted-table__wrap > table') : null; }

/** Все строки по порядку: сначала шапка, потом тело. */
function tableRows(fig) {
  const t = tableOf(fig);
  if (!t) return [];
  return [...t.querySelectorAll(':scope > thead > tr, :scope > tbody > tr')];
}

function hasHeader(fig) { const t = tableOf(fig); return !!(t && t.tHead && t.tHead.rows.length); }
function isPlain(fig) { return fig.classList.contains('ted-table--plain'); }
function colCount(fig) { const r = tableRows(fig)[0]; return r ? r.cells.length : 0; }

/** Ячейка → {fig, row, col, rowIndex, colIndex}. */
function cellInfo(cell) {
  const td = cell && cell.nodeType === 1 ? cell.closest('td, th') : cell && cell.parentElement && cell.parentElement.closest('td, th');
  if (!td) return null;
  const fig = td.closest('figure.ted-table');
  if (!fig) return null;
  const rows = tableRows(fig);
  const tr = td.parentElement;
  return { fig, cell: td, row: tr, rowIndex: rows.indexOf(tr), colIndex: [...tr.cells].indexOf(td), rows };
}

function makeCell(doc, head) {
  const c = doc.createElement(head ? 'th' : 'td');
  return c;
}

/** Новый пустой блок: rows × cols, шапка — первая строка. В правке ячейки получают <br> при нормализации. */
function createTable(doc, rows = 3, cols = 3, header = true) {
  const fig = doc.createElement('figure');
  fig.className = 'ted-table';
  const wrap = doc.createElement('div');
  wrap.className = 'ted-table__wrap';
  const table = doc.createElement('table');
  table.setAttribute('data-cols', String(cols));
  if (header) {
    const thead = doc.createElement('thead');
    const tr = doc.createElement('tr');
    for (let c = 0; c < cols; c += 1) tr.appendChild(makeCell(doc, true));
    thead.appendChild(tr);
    table.appendChild(thead);
  }
  const tbody = doc.createElement('tbody');
  for (let r = header ? 1 : 0; r < rows; r += 1) {
    const tr = doc.createElement('tr');
    for (let c = 0; c < cols; c += 1) tr.appendChild(makeCell(doc, false));
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  wrap.appendChild(table);
  fig.appendChild(wrap);
  return fig;
}

/** Содержимое ячейки: только текст, жирный, ссылки и переносы (остальные теги разворачиваются). */
function keepCellInline(el) {
  for (const n of [...el.querySelectorAll('*')]) {
    if (!el.contains(n) || CELL_TAGS.has(n.tagName)) continue;
    n.replaceWith(...n.childNodes);
  }
  // переносы в конце ячейки не нужны
  while (el.lastChild && el.lastChild.nodeName === 'BR') el.lastChild.remove();
  while (el.lastChild && el.lastChild.nodeType === 3 && !el.lastChild.data.trim()) el.lastChild.remove();
}

/**
 * Любая входная таблица (наш блок, старая таблица TinyMCE, вставка) → чистый figure.ted-table.
 * null — если таблицу нельзя сделать редактируемой (объединённые ячейки, вложенные таблицы, больше 10 столбцов или 100 строк):
 * тогда она остаётся «сырым» блоком, как раньше.
 * cleanInline(src, dst) — строчная очистка из sanitize.js (передаётся, чтобы не было круговой зависимости модулей).
 */
/** <figure> без класса, в которой только таблица и подпись (старые статьи, вставка со страниц). */
function isPlainTableFigure(el) {
  if (!el || el.tagName !== 'FIGURE' || el.className) return false;
  const kids = [...el.children];
  return kids.filter((k) => k.tagName === 'TABLE').length === 1 && kids.every((k) => k.tagName === 'TABLE' || k.tagName === 'FIGCAPTION');
}

function cleanTableNode(node, doc, cleanInline, idOk) {
  const ours = node.tagName === 'FIGURE' && node.classList.contains('ted-table');
  const table = node.tagName === 'TABLE' ? node : node.querySelector('table');
  if (!table || table.querySelector('table')) return null;
  const srcRows = [...table.rows];
  if (!srcRows.length || srcRows.length > TABLE_MAX_ROWS) return null;
  for (const tr of srcRows) for (const c of tr.cells) if ((c.colSpan || 1) > 1 || (c.rowSpan || 1) > 1) return null;
  const cols = Math.max(...srcRows.map((r) => r.cells.length));
  if (!cols || cols > TABLE_MAX_COLS) return null;
  const header = ours ? !!(table.tHead && table.tHead.rows.length)
    : !!((table.tHead && table.tHead.rows.length) || [...srcRows[0].cells].every((c) => c.tagName === 'TH'));
  const fig = doc.createElement('figure');
  fig.className = 'ted-table';
  if (ours && node.classList.contains('ted-table--plain')) fig.classList.add('ted-table--plain');
  // цвет текста и фон (меню «Цвет», 1.0.4)
  if (ours) for (const c of node.classList) if (/^ted-(tc|bg)-(gray|color1|color2|error|alert|success)$/.test(c) && c !== 'ted-tc-gray') fig.classList.add(c);
  if (idOk && idOk(node.id)) fig.id = node.id;
  // направление письма (29.11): таблица на иврите или арабском — столбцы справа налево, ячейки — по своему тексту
  const dirOk = (el) => /^(?:auto|rtl|ltr)$/.test((el && el.getAttribute('dir')) || '');
  if (dirOk(node)) fig.setAttribute('dir', node.getAttribute('dir'));
  const wrap = doc.createElement('div');
  wrap.className = 'ted-table__wrap';
  const out = doc.createElement('table');
  out.setAttribute('data-cols', String(cols));
  const thead = header ? doc.createElement('thead') : null;
  const tbody = doc.createElement('tbody');
  srcRows.forEach((src, r) => {
    const head = header && r === 0;
    const tr = doc.createElement('tr');
    for (let c = 0; c < cols; c += 1) {
      const cell = makeCell(doc, head);
      const from = src.cells[c];
      if (from) {
        cleanInline(from, cell);
        keepCellInline(cell);
        // формула ячейки (этап 6.1б): только допустимые знаки, иначе отбрасывается — на сайте остаётся число
        const f = from.getAttribute('data-formula');
        if (f && formulaAllowed(f)) cell.setAttribute('data-formula', f);
        if (dirOk(from)) cell.setAttribute('dir', from.getAttribute('dir'));
      }
      tr.appendChild(cell);
    }
    (head ? thead : tbody).appendChild(tr);
  });
  if (thead) out.appendChild(thead);
  out.appendChild(tbody);
  wrap.appendChild(out);
  fig.appendChild(wrap);
  const capSrc = (node.tagName === 'FIGURE' ? node.querySelector(':scope > figcaption') : null) || table.querySelector(':scope > caption');
  if (capSrc) {
    const cap = doc.createElement('figcaption');
    cleanInline(capSrc, cap);
    keepCellInline(cap);
    if (cap.textContent.trim()) fig.appendChild(cap);
  }
  return fig;
}

/** Правка: структура всегда полная — обёртка, data-cols, одинаковое число ячеек, <br> в пустых ячейках, подпись (может быть пустой). */
function normalizeTableBlock(fig, doc) {
  let changed = false;
  let wrap = fig.querySelector(':scope > .ted-table__wrap');
  let table = wrap && wrap.querySelector(':scope > table');
  if (!table) {
    const t = fig.querySelector('table');
    if (!t) return false;
    wrap = doc.createElement('div');
    wrap.className = 'ted-table__wrap';
    fig.insertBefore(wrap, fig.firstChild);
    wrap.appendChild(t);
    table = t;
    changed = true;
  }
  if (!table.tBodies.length) { table.appendChild(doc.createElement('tbody')); changed = true; }
  // строки вне thead / tbody (браузер иногда кладёт их прямо в table) — в тело
  for (const tr of [...table.querySelectorAll(':scope > tr')]) { table.tBodies[0].appendChild(tr); changed = true; }
  const rows = tableRows(fig);
  if (!rows.length) {
    const tr = doc.createElement('tr');
    tr.appendChild(makeCell(doc, false));
    table.tBodies[0].appendChild(tr);
    rows.push(tr);
    changed = true;
  }
  const cols = Math.min(TABLE_MAX_COLS, Math.max(1, ...rows.map((r) => r.cells.length)));
  for (const tr of rows) {
    const head = tr.parentElement.tagName === 'THEAD';
    while (tr.cells.length < cols) { tr.appendChild(makeCell(doc, head)); changed = true; }
    while (tr.cells.length > cols) { tr.lastElementChild.remove(); changed = true; }
    for (const c of [...tr.cells]) {
      if (head !== (c.tagName === 'TH')) {
        const n = makeCell(doc, head);
        while (c.firstChild) n.appendChild(c.firstChild);
        c.replaceWith(n);
        changed = true;
      }
    }
    for (const c of tr.cells) if (!c.firstChild) { c.appendChild(doc.createElement('br')); changed = true; }
  }
  if (table.getAttribute('data-cols') !== String(cols)) { table.setAttribute('data-cols', String(cols)); changed = true; }
  let cap = fig.querySelector(':scope > figcaption');
  if (!cap) { cap = doc.createElement('figcaption'); fig.appendChild(cap); changed = true; }
  if (!cap.firstChild) { cap.appendChild(doc.createElement('br')); changed = true; }
  // текст, попавший в обёртку мимо ячеек, — в последнюю ячейку; прочее лишнее в обёртке убираем
  for (const n of [...wrap.childNodes]) {
    if (n === table) continue;
    if (n.textContent && n.textContent.replace(/​/g, '').trim()) {
      const rowsNow = tableRows(fig);
      const last = rowsNow[rowsNow.length - 1].lastElementChild;
      if (last.lastChild && last.lastChild.nodeName === 'BR' && last.childNodes.length === 1) last.lastChild.remove();
      last.appendChild(n);
    } else n.remove();
    changed = true;
  }
  // лишнее внутри figure (после склейки браузером) — убираем
  for (const n of [...fig.childNodes]) if (n !== wrap && n !== cap) { n.remove(); changed = true; }
  return changed;
}

/** Добавить строку после индекса (по умолчанию — в конец). Возвращает новую строку. */
function addRow(fig, after = null, doc = document) {
  const rows = tableRows(fig);
  const cols = colCount(fig) || 1;
  const tr = doc.createElement('tr');
  for (let c = 0; c < cols; c += 1) { const td = makeCell(doc, false); td.appendChild(doc.createElement('br')); tr.appendChild(td); }
  const ref = after === null ? rows[rows.length - 1] : rows[after];
  const table = tableOf(fig);
  if (!ref || ref.parentElement.tagName === 'THEAD') table.tBodies[0].insertBefore(tr, table.tBodies[0].firstChild);
  else ref.after(tr);
  formulasAfter(fig, 'row', 'insert', tableRows(fig).indexOf(tr));
  return tr;
}

/** Добавить столбец после индекса (по умолчанию — в конец). Возвращает ячейку первой строки или null, если столбцов уже 10. */
function addColumn(fig, after = null, doc = document) {
  const cols = colCount(fig);
  if (cols >= TABLE_MAX_COLS) return null;
  const at = after === null ? cols - 1 : after;
  let first = null;
  for (const tr of tableRows(fig)) {
    const cell = makeCell(doc, tr.parentElement.tagName === 'THEAD');
    cell.appendChild(doc.createElement('br'));
    const ref = tr.cells[at];
    if (ref) ref.after(cell); else tr.appendChild(cell);
    if (!first) first = cell;
  }
  tableOf(fig).setAttribute('data-cols', String(cols + 1));
  formulasAfter(fig, 'col', 'insert', at + 1);
  return first;
}

/** Удалить строку; последнюю строку не удаляем (только очищаем). */
function removeRow(fig, index, doc = document) {
  const rows = tableRows(fig);
  const tr = rows[index];
  if (!tr) return false;
  if (rows.length <= 1) { for (const c of tr.cells) c.replaceChildren(doc.createElement('br')); return false; }
  const thead = tr.parentElement.tagName === 'THEAD' ? tr.parentElement : null;
  tr.remove();
  formulasAfter(fig, 'row', 'remove', index);
  // удалили шапку — шапкой становится следующая строка (как в меню: шапка включена)
  if (thead && !thead.rows.length) {
    const next = tableOf(fig).tBodies[0].rows[0];
    if (next) moveRowToHead(fig, next, doc); else thead.remove();
  }
  return true;
}

/** Удалить столбец; последний столбец не удаляем (только очищаем). */
function removeColumn(fig, index, doc = document) {
  const cols = colCount(fig);
  if (cols <= 1) { for (const tr of tableRows(fig)) tr.cells[0].replaceChildren(doc.createElement('br')); return false; }
  for (const tr of tableRows(fig)) tr.cells[index]?.remove();
  tableOf(fig).setAttribute('data-cols', String(cols - 1));
  formulasAfter(fig, 'col', 'remove', index);
  return true;
}

function retag(cell, tag, doc) {
  if (cell.tagName === tag) return cell;
  const n = doc.createElement(tag.toLowerCase());
  // формула и служебные метки правки переезжают вместе с содержимым
  for (const a of [...cell.attributes]) if (a.name === 'data-formula' || a.name.startsWith('data-tedui-')) n.setAttribute(a.name, a.value);
  while (cell.firstChild) n.appendChild(cell.firstChild);
  cell.replaceWith(n);
  return n;
}

function moveRowToHead(fig, tr, doc) {
  const table = tableOf(fig);
  let thead = table.tHead;
  if (!thead) { thead = doc.createElement('thead'); table.insertBefore(thead, table.firstChild); }
  thead.appendChild(tr);
  for (const c of [...tr.cells]) retag(c, 'TH', doc);
}

/** Переставить строку from → to (индексы в общем списке строк). Шапка остаётся шапкой: строка, попавшая на её место, становится заголовком. */
function moveRow(fig, from, to, doc = document) {
  const rows = tableRows(fig);
  if (from === to || !rows[from] || to < 0 || to >= rows.length) return false;
  const header = hasHeader(fig);
  const order = rows.slice();
  const [moved] = order.splice(from, 1);
  order.splice(to, 0, moved);
  const table = tableOf(fig);
  const tbody = table.tBodies[0];
  order.forEach((tr, i) => {
    if (header && i === 0) { moveRowToHead(fig, tr, doc); return; }
    tbody.appendChild(tr);
    for (const c of [...tr.cells]) retag(c, 'TD', doc);
  });
  formulasAfter(fig, 'row', 'move', from, to);
  return true;
}

/** Переставить столбец from → to. */
function moveColumn(fig, from, to) {
  const cols = colCount(fig);
  if (from === to || from < 0 || to < 0 || from >= cols || to >= cols) return false;
  for (const tr of tableRows(fig)) {
    const cell = tr.cells[from];
    const ref = tr.cells[to];
    if (from < to) ref.after(cell); else ref.before(cell);
  }
  formulasAfter(fig, 'col', 'move', from, to);
  return true;
}

/** Ссылки формул после вставки, удаления или перестановки строки (столбца). */
function formulasAfter(fig, axis, kind, a, b) {
  const cells = fig.querySelectorAll('[data-formula]');
  if (cells.length) remapFormulas(cells, axis, structureMap(kind, a, b));
}

/** Включить или выключить шапку (первая строка — th в thead). */
function setHeader(fig, on, doc = document) {
  const table = tableOf(fig);
  if (on === hasHeader(fig)) return false;
  if (on) {
    const first = table.tBodies[0].rows[0];
    if (!first) return false;
    moveRowToHead(fig, first, doc);
  } else {
    const thead = table.tHead;
    const tbody = table.tBodies[0];
    for (const tr of [...thead.rows].reverse()) {
      tbody.insertBefore(tr, tbody.firstChild);
      for (const c of [...tr.cells]) retag(c, 'TD', doc);
    }
    thead.remove();
  }
  return true;
}

function setPlain(fig, on) {
  fig.classList.toggle('ted-table--plain', !!on);
  return true;
}

/**
 * Буфер обмена → строки и ячейки (HTML-строки ячеек) или null.
 * HTML с <table> (Excel, Google Таблицы, Word) или текст с табуляциями (TSV).
 */
function parseClipboardTable(html, text, doc = document) {
  if (html && /<table[\s>]/i.test(html)) {
    const tpl = doc.createElement('template');
    tpl.innerHTML = html;
    const table = tpl.content.querySelector('table');
    if (table) {
      const rows = [...table.rows].map((tr) => [...tr.cells].map((c) => c.innerHTML));
      if (rows.length && rows.some((r) => r.length)) return rows;
    }
  }
  const t = String(text || '').replace(/\r\n?/g, '\n').replace(/\n$/, '');
  if (t.includes('\t')) {
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return t.split('\n').map((line) => line.split('\t').map(esc));
  }
  return null;
}


registerBlock({
  defaultBg: 'gray',   // своя серая плашка — в меню «Цвет» → «Фон» по умолчанию отмечен «Стандартный» (заказчик 28.11)
  toMarkdown: (el, md) => { const t = el.querySelector('table'); const cap = el.querySelector('figcaption'); return (t ? md.table(t) : '') + (cap ? `\n\n*${md.inline(cap).trim()}*` : ''); },   // Ted.toMarkdown (22.11)
  ...TABLE_BLOCK,
  // Ted.fromBlocks (29.11): { "type": "table", "rows": [["Тариф", "Цена"], ["Базовый", "990 ₽"]], "head": true, "plain": false, "caption": "" };
  // ячейка — строка или { "text", "formula": "=A2*B2" }; head: false — без шапки, plain — без границ
  fromJson: (b) => {
    const rows = (Array.isArray(b.rows) ? b.rows : []).filter(Array.isArray);
    const cols = Math.max(1, ...rows.map((r) => r.length));
    const cell = (c, tag) => { const o = c && typeof c === 'object' ? c : { text: c }; const f = typeof o.formula === 'string' && o.formula.startsWith('=') ? ` data-formula="${bjEsc(o.formula)}"` : ''; return `<${tag}${f}>${bjLines(o.text ?? '')}</${tag}>`; };
    const pad = (r) => [...r, ...Array(cols - r.length).fill('')];
    const head = b.head !== false && rows.length;
    const thead = head ? `<thead><tr>${pad(rows[0]).map((c) => cell(c, 'th')).join('')}</tr></thead>` : '';
    const body = (head ? rows.slice(1) : rows).map((r) => `<tr>${pad(r).map((c) => cell(c, 'td')).join('')}</tr>`).join('');
    return `<figure class="ted-table${b.plain ? ' ted-table--plain' : ''}"><div class="ted-table__wrap"><table data-cols="${cols}">${thead}<tbody>${body}</tbody></table></div>${b.caption ? `<figcaption>${bjEsc(b.caption)}</figcaption>` : ''}</figure>`;
  },
  toJson: (fig) => {
    const out = { type: 'table', rows: tableRows(fig).map((tr) => [...tr.cells].map((c) => { const f = c.getAttribute('data-formula'); const t = bjText(c); return f ? { text: t, formula: f } : t; })) };
    if (!hasHeader(fig)) out.head = false;
    if (isPlain(fig)) out.plain = true;
    const cap = fig.querySelector(':scope > figcaption');
    if (cap) out.caption = cap.textContent;
    return out;
  },
  match: (el) => isTableBlock(el),
  /** Простая таблица со страницы или из Word (без объединённых ячеек, до 10 столбцов и 100 строк) — тоже блок «Таблица». */
  // …и таблица в <figure> без класса (со своей подписью figcaption) — из старых статей; иначе в наборе без таблиц пропадала (28.11)
  adopt: (el) => el.tagName === 'TABLE' || isPlainTableFigure(el),
  /** Макет block-table: новая таблица 3 × 3, шапка включена; курсор — в первой ячейке. */
  create: (doc) => { const fig = createTable(doc, 3, 3, true); normalizeTableBlock(fig, doc); return { el: fig, focus: fig.querySelector('th, td') }; },
  /** Наш блок или простая таблица → блок; сложная — false: остаётся «сырым» HTML (очистка ядра). */
  clean: (node, doc, idOk) => cleanTableNode(node, doc, (from, to) => cleanInlineChildren(from, to, doc), idOk) || false,
  /** Таблицу удалили целиком (выделить всё + Del) — от неё осталась пустая обёртка: на её месте пустой абзац. */
  normalize: (fig, doc) => {
    if (!fig.querySelector('table')) {
      const p = doc.createElement('p');
      p.appendChild(doc.createElement('br'));
      fig.replaceWith(p);
      return true;
    }
    return normalizeTableBlock(fig, doc);
  },
  canAlign: () => false,
  editorUi: (editor) => new TableUI(editor),
  editorUiName: 'table',
  /** Меню блока (editor-block-menu-table): шапка и границы; подписи меняются по состоянию, как «Добавить автора» / «Убрать автора». */
  blockMenu: (ed, block, done) => {
    const head = hasHeader(block);
    const plain = isPlain(block);
    return [
      menuItem({
        value: 'table-head', label: head ? 'Убрать шапку' : 'Добавить шапку', iconName: 'heading',
        onSelect: () => { ed.history.commit(); setHeader(block, !head); normalizeRoot(ed.editable); done(head ? 'Шапка убрана' : 'Шапка добавлена'); },
      }),
      menuItem({
        value: 'table-borders', label: plain ? 'Показать границы' : 'Убрать границы', iconName: 'table',
        onSelect: () => { ed.history.commit(); setPlain(block, !plain); done(plain ? 'Границы показаны' : 'Границы убраны'); },
      }),
      h('div', { class: 'ted-ui-pop__line' }),
    ];
  },
  /** «Заголовок» (шапка), «Текст» (ячейки) и «Описание» (подпись) в пустых — макет block-table, empty. */
  placeholders: (editor, root) => {
    for (const fig of root.querySelectorAll(':scope > figure.ted-table')) {
      for (const c of fig.querySelectorAll('th, td, :scope > figcaption')) {
        if (c.textContent.replace(/\u200b/g, '').trim() || c.querySelector('img')) continue;
        setPlaceholder(c, c.tagName === 'TH' ? 'Заголовок' : c.tagName === 'TD' ? 'Текст' : 'Описание');
      }
    }
  },
  /** В наборе без таблицы — строка абзацем (ячейки через « · »), подпись — абзацем; так же на сервере — table.php. */
  toText: (el, { p, esc, text }) => {
    const rows = tableRows(el).map((tr) => p([...tr.cells].map((c) => c.innerHTML).filter((x) => x.replace(/<br>/g, '').trim()).join(' · '))).filter((n) => n.textContent.trim());
    const cap = el.querySelector(':scope > figcaption');   // подпись таблицы не теряется
    return cap && text(cap) ? [...rows, p(esc(text(cap)))] : rows;
  },
});

// ---- blocks/table/table.editor.js ----
// Таблица в правке (этап 6.1, макет block-table, меню editor-block-menu-table).
// Кнопки строки (⠿ 🗑) — справа от таблицы на уровне строки, кнопки столбца — над столбцом у его правого края;
// на узком экране, где справа места нет, кнопки строки лежат поверх правого края строки (как у шагов).
// Под таблицей — «+ Добавить строку» и «+ Добавить столбец». Строки и столбцы перетаскиваются за ⠿.







class TableUI {
  constructor(editor) {
    this.editor = editor;
    this.root = editor.editable;
    this.column = editor.column;
    this.fig = null;
    this.cell = null;
    this.drag = null;
    const ctl = (kind) => {
      const grip = smallButton({ name: `${kind}-grip`, label: kind === 'row' ? 'Перетащить строку' : 'Перетащить столбец', iconName: 'grip', flat: true });
      const trash = smallButton({ name: `${kind}-trash`, label: kind === 'row' ? 'Удалить строку' : 'Удалить столбец', iconName: 'trash', flat: true, onClick: () => this.remove(kind) });
      grip.addEventListener('contextmenu', (e) => e.preventDefault());
      grip.addEventListener('pointerdown', (e) => this.startDrag(e, kind));
      for (const b of [grip, trash]) b.addEventListener('mousedown', (e) => e.preventDefault());
      return h('div', { class: `ted-ui-itemctl ted-ui-tablectl ted-ui-tablectl--${kind}` }, [grip, trash]);
    };
    this.rowCtl = ctl('row');
    this.colCtl = ctl('col');
    const addBtn = (text, fn) => {
      const b = h('button', { type: 'button', class: 'ted-ui-addauthor' }, [icon('plus'), h('span', { text })]);   // общая «+ Добавить …»
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', fn);
      return b;
    };
    this.addBar = h('div', { class: 'ted-ui-tableadd' }, [
      addBtn('Добавить строку', () => this.add('row')),
      addBtn('Добавить столбец', () => this.add('col')),
    ]);
    this.frame = h('div', { class: 'ted-ui-tableframe', 'aria-hidden': 'true' });   // рамка перетаскивания строки / столбца
    this.column.append(this.rowCtl, this.colCtl, this.addBar, this.frame);
    this.formulas = new TableFormulas(this);   // формулы: «=», выбор ячеек, протягивание (этап 6.1б)
    this.onScroll = () => this.place();
    // ширина окна или колонки поменялась (поворот телефона, перенос строк, картинка догрузилась) — кнопки едут вместе с таблицей
    // скрытые кнопки уходят к левому краю колонки: прозрачные, но со старым местом они раздвигали страницу вбок,
    // когда окно стало уже (1.0.2)
    this.onReflow = () => {
      this.measure();
      if (this.drag) return;
      if (this.fig) this.place();
      for (const el of [this.rowCtl, this.colCtl, this.addBar]) if (!el.classList.contains('is-visible')) el.style.left = '0px';
    };
    window.addEventListener('resize', this.onReflow);
    this.ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(this.onReflow) : null;
    this.ro?.observe(this.root);
  }

  /** Блок таблицы и ячейка с курсором (или null). */
  current() {
    const ed = this.editor;
    if (ed.mode !== 'edit' || !ed.isFocused()) return { fig: null, cell: null };
    const r = getRange(this.root);
    if (!r) return { fig: null, cell: null };
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement;
    const fig = n && n.closest('figure.ted-table');
    if (!fig || !this.root.contains(fig)) return { fig: null, cell: null };
    return { fig, cell: n.closest('td, th') };
  }

  sync() {
    if (this.drag) return;
    this.measure();
    const { fig, cell } = this.current();
    // курсор внутри таблицы, но не в ячейке (касание у края или полосы прокрутки на телефоне) — переносим в ближайшую ячейку,
    // иначе набранный текст окажется вне ячеек
    if (fig && !cell) {
      const r = getRange(this.root);
      const n = r && (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement);
      if (n && !n.closest('figcaption')) {
        const target = nearestCell(fig, r);
        if (target) { this.focusCell(target); return this.sync(); }
      }
    }
    if (this.fig && this.fig !== fig) {
      this.fig.removeAttribute('data-tedui-tbtn');
      this.fig.querySelector(':scope > .ted-table__wrap')?.removeEventListener('scroll', this.onScroll);
    }
    if (fig && fig !== this.fig) fig.querySelector(':scope > .ted-table__wrap')?.addEventListener('scroll', this.onScroll);
    this.fig = fig;
    this.cell = cell;
    this.formulas.sync(fig, cell);
    if (!fig) { this.hide(); return; }
    fig.setAttribute('data-tedui-tbtn', '');   // место под кнопками «Добавить …»
    this.place();
  }

  /** Таблица шире колонки — у обёртки data-ted-scroll: под таблицей 12 до полосы прокрутки (макет block-table, Scroll). */
  measure() {
    for (const wrap of this.root.querySelectorAll(':scope > figure.ted-table > .ted-table__wrap')) {
      wrap.toggleAttribute('data-ted-scroll', wrap.scrollWidth > wrap.clientWidth + 1);
    }
  }

  hide() {
    for (const el of [this.rowCtl, this.colCtl, this.addBar]) el.classList.remove('is-visible');
    this.formulas.hide();
  }

  /** Положение кнопок. */
  place() {
    const fig = this.fig;
    if (!fig || !fig.isConnected) { this.hide(); return; }
    const ed = this.editor;
    const cr = this.column.getBoundingClientRect();
    const fr = fig.getBoundingClientRect();
    const wrap = fig.querySelector(':scope > .ted-table__wrap');
    const wr = wrap.getBoundingClientRect();
    // «Добавить строку / столбец» — под блоком, на 20 ниже подписи
    const cap = fig.querySelector(':scope > figcaption');
    const bottom = (cap ? cap.getBoundingClientRect().bottom : wr.bottom);
    this.addBar.style.top = `${bottom - cr.top + 20}px`;
    this.addBar.style.left = `${fr.left - cr.left}px`;
    this.addBar.style.width = `${fr.width}px`;   // не влезают — прокручиваются вбок, а не вылезают за колонку
    this.addBar.classList.add('is-visible');
    const cell = this.cell && this.cell.isConnected ? this.cell : null;
    this.formulas.placeFill(fig, cell);
    this.formulas.showRefs();
    if (!cell) { this.rowCtl.classList.remove('is-visible'); this.colCtl.classList.remove('is-visible'); return; }
    const row = cell.parentElement;
    const rr = row.getBoundingClientRect();
    // одна строка (один столбец): переносить и удалять нечего — кнопок нет
    const manyRows = tableRows(fig).length > 1;
    const manyCols = colCount(fig) > 1;
    const w = this.rowCtl.offsetWidth || 50;
    const hgt = this.rowCtl.offsetHeight || 24;
    // строка: справа от таблицы (снаружи), если рядом есть место; иначе поверх правого края строки
    const outside = ed.ui.getBoundingClientRect().right - wr.right >= w + 12;
    this.rowCtl.dataset.place = outside ? 'outside' : 'corner';
    this.rowCtl.style.top = `${rr.top - cr.top + (rr.height - hgt) / 2}px`;
    this.rowCtl.style.left = `${(outside ? wr.right + 8 : wr.right - w) - cr.left}px`;
    this.rowCtl.classList.toggle('is-visible', manyRows);
    // столбец: над столбцом у его правого края (если столбец прокручен за край — у видимого края)
    const cw = this.colCtl.offsetWidth || 50;
    const cellR = cell.getBoundingClientRect();
    const right = Math.min(Math.max(cellR.right, wr.left + cw), wr.right);
    this.colCtl.style.top = `${wr.top - cr.top - 28}px`;
    let colLeft = right - cw;
    // узкий редактор: в той же полосе над таблицей справа стоят кнопки блока (⠿ 🗑, бывает и якорь) —
    // кнопки столбца не заходят в их зону: правый край таблицы минус ширина группы блока и 8
    if (ed.ui.clientWidth < 480) {
      const bw = (ed.handle && ed.handle.controls.offsetWidth) || 56;
      const limit = fr.right - bw - 8 - cw;
      if (colLeft > limit) colLeft = Math.max(wr.left, limit);
    }
    this.colCtl.style.left = `${colLeft - cr.left}px`;
    this.colCtl.classList.toggle('is-visible', manyCols && cellR.right > wr.left + 8 && cellR.left < wr.right - 8);
  }

  /** Курсор в ячейку (в конец текста). */
  focusCell(cell, atStart = false) {
    if (!cell) return;
    placeCaret(cell, !atStart);
    cell.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  add(kind) {
    const ed = this.editor;
    const fig = this.fig;
    if (!fig) return;
    if (kind === 'row' && tableRows(fig).length >= TABLE_MAX_ROWS) { ed.toast(tf('Не больше {n} строк', { n: TABLE_MAX_ROWS })); return; }
    if (kind === 'col' && colCount(fig) >= TABLE_MAX_COLS) { ed.toast(tf('Не больше {n} столбцов', { n: TABLE_MAX_COLS })); return; }
    ed.history.commit();
    let target;
    if (kind === 'row') target = addRow(fig).cells[0];
    else target = addColumn(fig);
    normalizeRoot(this.root);
    ed.afterChange({ immediate: true });
    this.focusCell(target, true);
    if (kind === 'col') fig.querySelector(':scope > .ted-table__wrap').scrollLeft = 1e6;
  }

  remove(kind) {
    const ed = this.editor;
    const info = cellInfo(this.cell);
    if (!info) return;
    ed.history.commit();
    const { fig, rowIndex, colIndex } = info;
    const done = kind === 'row' ? removeRow(fig, rowIndex) : removeColumn(fig, colIndex);
    normalizeRoot(this.root);
    const rows = tableRows(fig);
    const r = rows[Math.min(rowIndex, rows.length - 1)];
    const target = r && r.cells[Math.min(colIndex, r.cells.length - 1)];
    this.focusCell(target);
    ed.afterChange({ immediate: true });
    if (done) ed.toast(kind === 'row' ? 'Строка удалена' : 'Столбец удалён', { undo: true });
  }

  // ---------- Перетаскивание строк и столбцов ----------

  /**
   * Перетаскивание строки или столбца — как у шагов и пунктов чек-листа: строка (столбец) едет за курсором,
   * соседи плавно сдвигаются на её место (transform 0.22 s), вокруг — рамка 2 px main/color1/light с отступом 4.
   * При отпускании сдвиги снимаются и DOM переставляется в одном кадре — без скачка.
   */
  startDrag(e, kind) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const info = cellInfo(this.cell);
    if (!info) return;
    e.preventDefault();
    const ed = this.editor;
    ed.popover.close();
    ed.tooltip?.hide();
    const fig = info.fig;
    const rows = tableRows(fig);
    // «ломтики»: строки (их ячейки) или столбцы (ячейки столбца во всех строках)
    const slices = kind === 'row'
      ? rows.map((tr) => [...tr.cells])
      : [...rows[0].cells].map((_, c) => rows.map((tr) => tr.cells[c]).filter(Boolean));
    const box = (cells) => {
      const rs = cells.map((c) => c.getBoundingClientRect());
      return { left: Math.min(...rs.map((r) => r.left)), top: Math.min(...rs.map((r) => r.top)), right: Math.max(...rs.map((r) => r.right)), bottom: Math.max(...rs.map((r) => r.bottom)) };
    };
    const boxes = slices.map(box);
    const pos = boxes.map((r) => (kind === 'row' ? r.top : r.left));
    const size = boxes.map((r) => (kind === 'row' ? r.bottom - r.top : r.right - r.left));
    const index = kind === 'row' ? info.rowIndex : info.colIndex;
    const wrap = fig.querySelector(':scope > .ted-table__wrap');
    this.drag = {
      kind, fig, wrap, slices, pos, size, index, target: index, cell: info.cell, shifts: slices.map(() => 0),
      start: kind === 'row' ? e.clientY : e.clientX, scroll0: wrap.scrollLeft, delta: 0,
    };
    for (const c of slices[index]) c.setAttribute('data-tedui-drag', '');
    this.formulas.hide();
    ed.ui.classList.add('is-dragging');
    this.frame.classList.add('is-visible');
    this.placeFrame();
    const btn = e.currentTarget;
    try { btn.setPointerCapture?.(e.pointerId); } catch (err) { /* без захвата тоже работает */ }
    const move = (ev) => this.onDrag(ev);
    const finish = (cancelled) => {
      btn.removeEventListener('pointermove', move);
      btn.removeEventListener('pointerup', up);
      btn.removeEventListener('pointercancel', cancel);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('keydown', key, true);
      this.endDrag(cancelled);
    };
    const up = () => finish(false);
    const cancel = () => finish(true);
    const key = (ev) => { if (ev.key === 'Escape' && !adminModalOpen(this.editor.ui)) { ev.preventDefault(); ev.stopPropagation(); finish(true); } };
    btn.addEventListener('pointermove', move);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', cancel);
    window.addEventListener('pointerup', up);
    document.addEventListener('keydown', key, true);
  }

  onDrag(e) {
    const d = this.drag;
    if (!d) return;
    const row = d.kind === 'row';
    const n = d.slices.length;
    const i = d.index;
    if (!row) {
      // у края видимой части — прокручиваем таблицу вбок
      const wr = d.wrap.getBoundingClientRect();
      if (e.clientX > wr.right - 24) d.wrap.scrollLeft += 12;
      else if (e.clientX < wr.left + 24) d.wrap.scrollLeft -= 12;
    }
    const scrolled = row ? 0 : d.wrap.scrollLeft - d.scroll0;
    // ломтик идёт за курсором, но не выходит за края таблицы
    const min = d.pos[0] - d.pos[i];
    const max = d.pos[n - 1] + d.size[n - 1] - d.size[i] - d.pos[i];
    const delta = Math.max(min, Math.min(max, (row ? e.clientY : e.clientX) - d.start + scrolled));
    d.delta = delta;
    const shift = (cells, v) => { for (const c of cells) c.style.transform = v ? (row ? 'translateY(' + v + 'px)' : 'translateX(' + v + 'px)') : ''; };
    shift(d.slices[i], delta);
    // новое место: край ломтика прошёл середину соседа
    const a = d.pos[i] + delta;
    const b = a + d.size[i];
    let t = i;
    for (let j = i + 1; j < n; j++) { if (b > d.pos[j] + d.size[j] / 2) t = j; else break; }
    for (let j = i - 1; j >= 0; j--) { if (a < d.pos[j] + d.size[j] / 2) t = j; else break; }
    d.target = t;
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      let v = 0;
      if (t > i && j > i && j <= t) v = -d.size[i];
      else if (t < i && j >= t && j < i) v = d.size[i];
      if (v !== d.shifts[j]) { d.shifts[j] = v; shift(d.slices[j], v); }
    }
    this.placeFrame();
    // кнопки строки (столбца) едут вместе с ней
    if (row) this.rowCtl.style.transform = 'translateY(' + delta + 'px)';
    else this.colCtl.style.transform = 'translateX(' + (delta - scrolled) + 'px)';
  }

  /** Рамка перетаскивания вокруг ломтика: 2 px main/color1/light, отступ 4, r12 (как у шагов и чек-листа). */
  placeFrame() {
    const d = this.drag;
    if (!d) return;
    const rs = d.slices[d.index].map((c) => c.getBoundingClientRect());
    const cr = this.column.getBoundingClientRect();
    const wr = d.wrap.getBoundingClientRect();
    // столбец у края прокрутки рамкой не вылезает за таблицу
    const left = Math.max(Math.min(...rs.map((r) => r.left)), wr.left);
    const right = Math.min(Math.max(...rs.map((r) => r.right)), wr.right);
    const top = Math.min(...rs.map((r) => r.top));
    const bottom = Math.max(...rs.map((r) => r.bottom));
    Object.assign(this.frame.style, {
      left: (left - cr.left - 4) + 'px', top: (top - cr.top - 4) + 'px', width: (right - left + 8) + 'px', height: (bottom - top + 8) + 'px',
    });
  }

  endDrag(cancelled = false) {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    const ed = this.editor;
    // без анимации: снимаем сдвиги и переставляем DOM в одном кадре — позиции совпадают
    ed.ui.classList.add('is-dropping');
    for (const cells of d.slices) for (const c of cells) { c.style.transform = ''; c.removeAttribute('data-tedui-drag'); }
    this.rowCtl.style.transform = '';
    this.colCtl.style.transform = '';
    this.frame.classList.remove('is-visible');
    ed.ui.classList.remove('is-dragging');
    const moved = !cancelled && d.target !== d.index;
    if (moved) {
      ed.history.commit();
      if (d.kind === 'row') moveRow(d.fig, d.index, d.target); else moveColumn(d.fig, d.index, d.target);
      normalizeRoot(this.root);
    }
    const rows = tableRows(d.fig);
    const at = moved ? d.target : d.index;
    // курсор остаётся в той же ячейке (после перестановки шапки ячейка могла смениться на th)
    const target = d.kind === 'row' ? rows[at]?.cells[cellInfoIndex(d.cell, 'col')] : rows[cellInfoIndex(d.cell, 'row')]?.cells[at];
    this.focusCell(target && target.isConnected ? target : d.cell);
    if (moved) ed.afterChange({ immediate: true });
    this.sync();
    requestAnimationFrame(() => requestAnimationFrame(() => ed.ui.classList.remove('is-dropping')));
  }

  // ---------- Клавиши ----------

  /** Enter, Tab, ↑ ↓, Backspace / Delete у края ячейки. true — нажатие обработано. */
  onKeyFirst(e) {
    const r = getRange(this.root);
    if (!r) return false;
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement;
    const fig = n && n.closest('figure.ted-table');
    if (!fig || !this.root.contains(fig)) return false;
    const ed = this.editor;
    const cap = n.closest('figcaption');
    if (cap) {
      // подпись: Enter — новый абзац под таблицей
      if (e.key === 'Enter') { e.preventDefault(); this.exitBelow(fig); return true; }
      if (e.key === 'Backspace' && r.collapsed && atEdge(cap, r, 'start')) { e.preventDefault(); return true; }
      return false;
    }
    const cell = n.closest('td, th');
    if (!cell) return false;
    const info = cellInfo(cell);
    if (e.key === 'Tab') {
      e.preventDefault();
      const cells = tableRows(fig).flatMap((tr) => [...tr.cells]);
      const i = cells.indexOf(cell);
      if (e.shiftKey) { if (i > 0) this.focusCell(cells[i - 1]); return true; }
      if (i < cells.length - 1) { this.focusCell(cells[i + 1]); return true; }
      if (tableRows(fig).length >= TABLE_MAX_ROWS) return true;
      ed.history.commit();
      const tr = addRow(fig);
      normalizeRoot(this.root);
      ed.afterChange({ immediate: true });
      this.focusCell(tr.cells[0], true);
      return true;
    }
    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      // Shift+Enter — перенос строки внутри ячейки
      if (e.shiftKey) {
        ed.history.commit();
        insertBreak(cell, r);
        ed.afterChange({ immediate: false });
        return true;
      }
      // Enter — следующая ячейка; в последней: есть текст — новая строка ниже, пусто — новый блок под таблицей
      const cells = tableRows(fig).flatMap((tr) => [...tr.cells]);
      const i = cells.indexOf(cell);
      if (i < cells.length - 1) { this.focusCell(cells[i + 1]); return true; }
      ed.history.commit();
      if (isCellEmpty(cell)) {
        // пустая последняя строка не остаётся хвостом (как пустой пункт чек-листа), если в теле есть другие строки
        const rows = tableRows(fig);
        const last = rows[rows.length - 1];
        const bodyRows = fig.querySelectorAll('tbody > tr').length;
        if (last.parentElement.tagName === 'TBODY' && bodyRows > 1 && [...last.cells].every(isCellEmpty)) removeRow(fig, rows.length - 1);
        this.exitBelow(fig);
        return true;
      }
      if (tableRows(fig).length >= TABLE_MAX_ROWS) { this.exitBelow(fig); return true; }
      const tr = addRow(fig);
      normalizeRoot(this.root);
      ed.afterChange({ immediate: true });
      this.focusCell(tr.cells[0], true);
      return true;
    }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !e.shiftKey && r.collapsed) {
      const down = e.key === 'ArrowDown';
      if (!onEdgeLine(cell, r, down)) return false;
      const rows = tableRows(fig);
      const next = rows[info.rowIndex + (down ? 1 : -1)];
      if (!next) return false;   // за таблицей — как обычно (браузер переходит к соседнему блоку)
      e.preventDefault();
      this.focusCell(next.cells[info.colIndex], !down);
      return true;
    }
    // Backspace в начале и Delete в конце ячейки не склеивают ячейки и не ломают таблицу
    if (e.key === 'Backspace' && r.collapsed && atEdge(cell, r, 'start')) { e.preventDefault(); return true; }
    if (e.key === 'Delete' && r.collapsed && atEdge(cell, r, 'end')) { e.preventDefault(); return true; }
    return false;
  }

  /** Новый абзац под таблицей (или уже пустой следующий). */
  exitBelow(fig) {
    const ed = this.editor;
    let next = fig.nextElementSibling;
    if (!(next && next.tagName === 'P' && isEmptyBlock(next))) {
      next = emptyBlock(document);
      fig.after(next);
    }
    normalizeRoot(this.root);
    placeCaret(next);
    ed.afterChange({ immediate: true });
  }

  // ---------- Вставка из Excel / Google Таблиц ----------

  /** true — вставка обработана: в пустой абзац — новая таблица, в ячейку — заполнение от неё вправо и вниз. */
  onPaste(cd, block, r) {
    const data = parseClipboardTable(cd.getData('text/html'), cd.getData('text/plain'));
    if (!data) return false;
    const ed = this.editor;
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement;
    const cell = n && n.closest('figure.ted-table td, figure.ted-table th');
    const clean = cleanRows(data);
    if (!clean) return false;
    if (cell) {
      const info = cellInfo(cell);
      ed.history.commit();
      const { fig } = info;
      clean.forEach((cells, i) => {
        let rows = tableRows(fig);
        while (rows.length <= info.rowIndex + i && rows.length < TABLE_MAX_ROWS) { addRow(fig); rows = tableRows(fig); }
        const tr = rows[info.rowIndex + i];
        if (!tr) return;
        cells.forEach((html, j) => {
          while (colCount(fig) <= info.colIndex + j && colCount(fig) < TABLE_MAX_COLS) addColumn(fig);
          const target = tableRows(fig)[info.rowIndex + i].cells[info.colIndex + j];
          if (target) target.innerHTML = html || '<br>';
        });
      });
      normalizeRoot(this.root);
      ed.afterChange({ immediate: true });
      this.focusCell(cell);
      return true;
    }
    if (!(block && block.tagName === 'P' && isEmptyBlock(block))) return false;
    // новая таблица из вставленных данных (через ту же очистку, что и при загрузке)
    const esc = (rowsHtml) => `<table><tbody>${rowsHtml.map((cells) => `<tr>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const frag = sanitizeNodes(templateNodes(esc(clean)));
    const fig = frag.firstChild && isTableBlock(frag.firstChild) ? frag.firstChild : null;
    if (!fig) return false;
    ed.history.commit();
    block.replaceWith(fig);
    normalizeRoot(this.root);
    ed.afterChange({ immediate: true });
    this.focusCell(fig.querySelector('th, td'));
    ed.toast('Таблица вставлена');
    return true;
  }

  /** Раньше кнопок блока: место под «Добавить …» под таблицей; после них — кнопки столбца не наезжают на кнопки блока. */
  syncFirst() { this.sync(); }

  afterSync() { if (this.fig) this.place(); }

  /** Курсор в ячейке или подписи таблицы: стиль блока и выравнивание не действуют (форматирование текста — да). */
  lockStyle() { return !!this.current().fig; }

  destroy() {
    this.formulas.destroy();
    window.removeEventListener('resize', this.onReflow);
    this.ro?.disconnect();
    this.fig?.querySelector(':scope > .ted-table__wrap')?.removeEventListener('scroll', this.onScroll);
    this.drag = null;
  }
}

/** Ячейка рядом с курсором, стоящим между ячейками: в строке — по смещению, до таблицы — первая, после — последняя. */
function nearestCell(fig, r) {
  const rows = tableRows(fig);
  if (!rows.length) return null;
  const c = r.startContainer;
  if (c.nodeType === 1 && c.tagName === 'TR' && c.cells.length) return c.cells[Math.min(r.startOffset, c.cells.length - 1)];
  const table = fig.querySelector('table');
  const probe = document.createRange();
  probe.selectNode(table);
  const before = r.compareBoundaryPoints(Range.START_TO_START, probe) <= 0;
  const row = before ? rows[0] : rows[rows.length - 1];
  return before ? row.cells[0] : row.cells[row.cells.length - 1];
}

/** Пустая ячейка: нет текста (служебные <br> и пробелы не считаются). */
function isCellEmpty(cell) {
  return !cell.textContent.replace(/\u200b/g, '').trim() && !cell.querySelector('img');
}

function cellInfoIndex(cell, axis) {
  const info = cellInfo(cell);
  if (!info) return 0;
  return axis === 'row' ? info.rowIndex : info.colIndex;
}

function templateNodes(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  return tpl.content.childNodes;
}

/** Вставленные ячейки → чистый HTML (жирный, ссылки, переносы), не больше 10 столбцов и 100 строк. */
function cleanRows(rows) {
  const html = `<table><tbody>${rows.slice(0, TABLE_MAX_ROWS).map((cells) => `<tr>${cells.slice(0, TABLE_MAX_COLS).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const frag = sanitizeNodes(templateNodes(html));
  const fig = frag.firstChild;
  if (!fig || !isTableBlock(fig)) return null;
  return tableRows(fig).map((tr) => [...tr.cells].map((c) => c.innerHTML));
}

/** Курсор в самом начале / конце ячейки (в конце допускается только служебный последний <br>). */
function atEdge(el, r, side) {
  const probe = document.createRange();
  probe.selectNodeContents(el);
  if (side === 'start') probe.setEnd(r.startContainer, r.startOffset);
  else probe.setStart(r.endContainer, r.endOffset);
  if (probe.toString().replace(/​/g, '').length) return false;
  const brs = probe.cloneContents().querySelectorAll('br');
  if (side === 'start') return !brs.length;
  return brs.length === 0 || (brs.length === 1 && el.lastChild && el.lastChild.nodeName === 'BR');
}



/** Перенос строки в ячейке: <br> на месте курсора; если после него в ячейке ничего нет — второй <br>, иначе новая строка не видна. */
function insertBreak(cell, r) {
  r.deleteContents();
  const br = document.createElement('br');
  r.insertNode(br);
  let after = br.nextSibling;
  while (after && after.nodeType === 3 && !after.data.length) after = after.nextSibling;
  if (!after) br.after(document.createElement('br'));
  const nr = document.createRange();
  nr.setStartAfter(br);
  nr.collapse(true);
  const sel = document.getSelection();
  sel.removeAllRanges();
  sel.addRange(nr);
}

/** Курсор на первой (вверх) или последней (вниз) строке текста ячейки. */
function onEdgeLine(cell, r, down) {
  const rect = caretRect(r);
  const cr = cell.getBoundingClientRect();
  if (!rect) return true;
  const lh = parseFloat(getComputedStyle(cell).lineHeight) || 20;
  const pad = parseFloat(getComputedStyle(cell)[down ? 'paddingBottom' : 'paddingTop']) || 0;
  return down ? cr.bottom - pad - rect.bottom < lh * 0.6 : rect.top - (cr.top + pad) < lh * 0.6;
}

function caretRect(r) {
  const rects = r.getClientRects();
  if (rects.length) return rects[rects.length - 1];
  const b = r.getBoundingClientRect();
  return b && (b.width || b.height) ? b : null;
}

// ---- blocks/accordion/accordion.js ----
// Блок «Аккордеон» — полностью в папке (этап 5). Контейнер: ответы — «хосты» обычных блоков (общий код — resources/js/core/containers.js).
// На сайте — <details>/<summary> с разметкой FAQ schema.org; её атрибуты и значения — в общем белом списке (allowlist.js = Sanitizer).
const ACCORDION_BLOCK = {
  "type": "accordion",
  "title": "Аккордеон",
  "jsonExample": "{ \"type\": \"accordion\", \"items\": [{ \"question\": \"Вопрос\", \"blocks\": [{ \"type\": \"p\", \"text\": \"Ответ\" }] }] }",
  "figma": "block-accordion",
  "menu": { "group": "Интерактив", "order": 10, "icon": "accordion", "words": "аккордеон вопросы ответы faq раскрывающийся список spoiler accordion", "convert": false, "sample": "<div class=\"ted-accordion\"><details class=\"ted-accordion__item\" open><summary class=\"ted-accordion__q\">Как долго идёт доставка?</summary><div class=\"ted-accordion__a\"><div class=\"ted-accordion__body\"><p>От одного до трёх дней.</p></div></div></details><details class=\"ted-accordion__item\"><summary class=\"ted-accordion__q\">Можно ли вернуть товар?</summary></details></div>" },
  "selector": ".ted-accordion",
  "html": {},
  "toolbar": { "bg": false, "align": false, "style": false },
  "inContainers": false,
  "container": true,
  "unnestText": true
};






const FAQ = 'https://schema.org/FAQPage';
const QUESTION = 'https://schema.org/Question';
const ANSWER = 'https://schema.org/Answer';

/** Пустой пункт аккордеона в правке: вопрос + тело с пустым абзацем. */
function makeAccordionItem(doc, question = null, bodyNodes = null) {
  const item = doc.createElement('div');
  item.className = 'ted-accordion__item';
  const q = doc.createElement('div');
  q.className = 'ted-accordion__q';
  if (question && question.childNodes.length) while (question.firstChild) q.appendChild(question.firstChild);
  else q.appendChild(doc.createElement('br'));
  const body = doc.createElement('div');
  body.className = `ted-accordion__body ${HOST_CLASS}`;
  if (bodyNodes && bodyNodes.childNodes.length) body.appendChild(bodyNodes);
  else { const p = doc.createElement('p'); p.appendChild(doc.createElement('br')); body.appendChild(p); }
  item.append(q, body);
  return item;
}

function makeAccordion(doc, count = 1) {
  const acc = doc.createElement('div');
  acc.className = 'ted-accordion';
  for (let i = 0; i < count; i += 1) acc.appendChild(makeAccordionItem(doc));
  return acc;
}

/**
 * Любой вход (наш вывод с <details>, форма правки, одиночный <details>) → форма правки.
 * cleanInline(src, dst) — строчная очистка вопроса; cleanBlocks(nodes) → DocumentFragment чистых блоков ответа.
 */
function cleanAccordion(node, doc, cleanInline, cleanBlocks, idOk) {
  const items = node.tagName === 'DETAILS' ? [node] : [...node.children].filter((c) => c.tagName === 'DETAILS' || c.classList.contains('ted-accordion__item'));
  if (!items.length) return null;
  const acc = doc.createElement('div');
  acc.className = 'ted-accordion';
  if (idOk && idOk(node.id)) acc.id = node.id;
  for (const it of items) {
    const qSrc = it.tagName === 'DETAILS' ? it.querySelector(':scope > summary') : it.querySelector(':scope > .ted-accordion__q');
    const bodySrc = it.tagName === 'DETAILS'
      ? (it.querySelector(':scope > .ted-accordion__a > .ted-accordion__body') || it.querySelector(':scope > .ted-accordion__a') || it)
      : it.querySelector(':scope > .ted-accordion__body');
    const q = doc.createElement('div');
    if (qSrc) cleanInline(qSrc, q);
    const nodes = bodySrc ? [...bodySrc.childNodes].filter((n) => n !== qSrc && !(n.nodeType === 1 && n.tagName === 'SUMMARY')) : [];
    const frag = cleanBlocks(nodes);
    // внутри ответа нет цветного фона и вложенных контейнеров (решение заказчика: «всё, кроме заливок»)
    for (const el of [...frag.querySelectorAll('[class*="ted-bg-"]')]) {
      for (const c of [...el.classList]) if (c.startsWith('ted-bg-')) el.classList.remove(c);
      if (!el.className) el.removeAttribute('class');
    }
    stripInHost(frag, doc);
    acc.appendChild(makeAccordionItem(doc, q, frag));
  }
  return acc;
}

/** Правка: у каждого пункта вопрос и тело; пустой вопрос — <br>; тело нормализует normalizeBody. Возвращает true, если что-то поправлено. */
function normalizeAccordion(acc, doc, normalizeBody) {
  let changed = false;
  for (const n of [...acc.childNodes]) {
    if (n.nodeType === 1 && n.classList.contains('ted-accordion__item')) continue;
    if (n.nodeType === 1 && n.hasAttribute('data-tedui-m')) continue;
    n.remove();
    changed = true;
  }
  for (const item of acc.children) {
    let q = item.querySelector(':scope > .ted-accordion__q');
    let body = item.querySelector(':scope > .ted-accordion__body');
    if (!q) { q = doc.createElement('div'); q.className = 'ted-accordion__q'; item.insertBefore(q, item.firstChild); changed = true; }
    if (!body) { body = doc.createElement('div'); body.className = `ted-accordion__body ${HOST_CLASS}`; item.appendChild(body); changed = true; }
    if (!body.classList.contains(HOST_CLASS)) { body.classList.add(HOST_CLASS); changed = true; }
    for (const n of [...item.childNodes]) if (n !== q && n !== body && !(n.nodeType === 1 && n.hasAttribute('data-tedui-m'))) { n.remove(); changed = true; }
    // вопрос — одна строка текста: блоки внутри (после склейки браузером) разворачиваются
    for (const el of [...q.querySelectorAll('p, div, h2, h3, h4, h5, h6, li')]) { el.replaceWith(...el.childNodes); changed = true; }
    if (!q.firstChild) { q.appendChild(doc.createElement('br')); changed = true; }
    if (normalizeBody(body)) changed = true;
    for (const el of body.querySelectorAll(':scope > [class*="ted-bg-"]')) {
      for (const c of [...el.classList]) if (c.startsWith('ted-bg-')) el.classList.remove(c);
      if (!el.className) el.removeAttribute('class');
      changed = true;
    }
  }
  return changed;
}

/** Форма правки → HTML сайта: <details>/<summary>, ответ — блоки, разметка FAQ (schema.org microdata). */
function serializeAccordion(acc, serializeBody) {
  const id = acc.id ? ` id="${acc.id}"` : '';
  const items = [...acc.querySelectorAll(':scope > .ted-accordion__item')].map((item) => {
    const q = item.querySelector(':scope > .ted-accordion__q');
    const body = item.querySelector(':scope > .ted-accordion__body');
    const qHtml = q ? q.innerHTML.replace(/<br\s*\/?>$/i, '') : '';
    const bodyHtml = body ? serializeBody(body) : '';
    return `<details class="ted-accordion__item" itemscope itemprop="mainEntity" itemtype="${QUESTION}"><summary class="ted-accordion__q" itemprop="name">${qHtml}</summary><div class="ted-accordion__a" itemscope itemprop="acceptedAnswer" itemtype="${ANSWER}"><div class="ted-accordion__body" itemprop="text">\n${bodyHtml}\n</div></div></details>`;
  });
  return `<div class="ted-accordion"${id} itemscope itemtype="${FAQ}">\n${items.join('\n')}\n</div>`;
}

/** Microdata FAQ: допустимые значения атрибутов (как в PHP). */
const MICRODATA = {
  itemtype: new Set([FAQ, QUESTION, ANSWER]),
  itemprop: new Set(['mainEntity', 'name', 'acceptedAnswer', 'text']),
};


/** Аккордеон без пунктов — абзац; иначе — у каждого пункта вопрос и тело, тело — как корень (как раньше normalizeRoot для контейнеров). */
function normalizeAccordionBlock(el, doc, normalizeBody) {
  if (!el.querySelector('.ted-accordion__item')) {
    const p = doc.createElement('p');
    p.appendChild(doc.createElement('br'));
    el.replaceWith(p);
    return true;
  }
  return normalizeAccordion(el, doc, normalizeBody || ((b) => normalizeRoot(b)));
}

/** Аккордеон в теле другого контейнера (колонка, ответ) раскрывается: вопрос жирным, за ним ответ. */
function unnestAccordion(inner, doc) {
  const flat = doc.createDocumentFragment();
  for (const sub of inner.querySelectorAll('.ted-accordion__item')) {
    const p = doc.createElement('p');
    const s = doc.createElement('strong');
    s.textContent = sub.querySelector('.ted-accordion__q')?.textContent || '';
    p.appendChild(s);
    flat.appendChild(p);
    const b = sub.querySelector('.ted-accordion__body');
    if (b) while (b.firstChild) flat.appendChild(b.firstChild);
  }
  return flat;
}

registerBlock({
  /** Цвет текста одного вопроса (меню «Цвет», 1.0.4): курсор в вопросе — красится он, остальные нет. */
  tcPart: (block, node) => {
    const el = node.nodeType === 1 ? node : node.parentNode;
    const q = el && el.closest('.ted-accordion__q');
    if (!q || !block.contains(q) || !q.textContent.trim()) return null;
    const r = document.createRange();
    r.selectNodeContents(q);
    return r;
  },
  // Ted.toMarkdown (22.11): вопрос жирным, ответ — блоками
  toMarkdown: (el, md) => [...el.querySelectorAll('details')].map((d) => `**${(d.querySelector('summary') || d).textContent.trim()}**\n\n${md.blocks(d.querySelector('.ted-accordion__body') || d)}`).join('\n\n'),
  ...ACCORDION_BLOCK,
  // Ted.fromBlocks (29.11): { "type": "accordion", "items": [{ "question": "Вопрос", "blocks": [ … ], "open": false }] } — ответ любыми блоками; "text" вместо blocks — один абзац
  fromJson: (b) => `<div class="ted-accordion">${(b.items || []).map((i) => `<details class="ted-accordion__item"${i.open ? ' open' : ''}><summary class="ted-accordion__q">${bjEsc(i.question)}</summary><div class="ted-accordion__a"><div class="ted-accordion__body">${blocksToHtml(i.blocks || (i.text ? [{ type: 'p', text: i.text }] : []))}</div></div></details>`).join('')}</div>`,
  toJson: (el, doc) => ({ type: 'accordion', items: [...el.querySelectorAll(':scope > details')].map((d) => { const body = d.querySelector('.ted-accordion__body'); return bjCompact({ question: d.querySelector(':scope > summary')?.textContent || '', blocks: body ? htmlToBlocks(body.innerHTML, doc) : [], open: d.hasAttribute('open') }); }) }),
  match: (el) => el.tagName === 'DIV' && el.classList.contains('ted-accordion'),
  /** Одиночный <details> со страницы — тоже аккордеон (один пункт). */
  adopt: (el) => el.tagName === 'DETAILS',
  /** Макет block-accordion, state=empty: один пункт, курсор в вопросе. */
  create: (doc) => { const acc = makeAccordion(doc, 1); return { el: acc, focus: acc.querySelector('.ted-accordion__q') }; },
  /** Наш вывод (<details>), форма правки или одиночный <details> → форма правки; ответ — чистые блоки; иначе — содержимое как обычные блоки. */
  clean: (node, doc, idOk) => cleanAccordion(node, doc, (from, to) => cleanInlineChildren(from, to, doc), (nodes) => sanitizeNodes(nodes, doc), idOk)
    || sanitizeNodes([...node.childNodes], doc),
  serialize: (el) => serializeAccordion(el, (body) => serializeBlocks(body)),
  normalize: normalizeAccordionBlock,
  unnest: unnestAccordion,
  canAlign: () => false,
  canBg: () => false,
  editorUi: (editor) => new AccordionUI(editor),
  editorUiName: 'accordion',
  /** «Вопрос» в пустом вопросе, «Ответ» в пустом ответе (макет block-accordion, empty). */
  placeholders: (editor, root) => {
    for (const item of root.querySelectorAll('.ted-accordion > .ted-accordion__item')) {
      const q = item.querySelector(':scope > .ted-accordion__q');
      if (q && !q.textContent.replace(/\u200b/g, '').trim()) setPlaceholder(q, 'Вопрос');
      const body = item.querySelector(':scope > .ted-accordion__body');
      const only = body && body.children.length === 1 ? body.firstElementChild : null;
      if (only && only.tagName === 'P' && isEmptyBlock(only)) setPlaceholder(only, 'Ответ');
    }
  },
  /** В наборе без аккордеона — вопрос жирным, за ним блоки ответа; так же на сервере — accordion.php. */
  toText: (el, { p, esc }) => [...el.querySelectorAll(':scope > .ted-accordion__item')].flatMap((it) => {
    const out = [];
    const q = it.querySelector(':scope > .ted-accordion__q');
    if (q && q.textContent.trim()) out.push(p('<strong>' + esc(q.textContent.trim()) + '</strong>'));
    const body = it.querySelector(':scope > .ted-accordion__body');
    if (body) for (const c of body.children) if (c.textContent.trim()) out.push(c.cloneNode(true));
    return out;
  }),
});

// ---- blocks/accordion/accordion.editor.js ----
// Аккордеон в правке (этап 6.3, макет block-accordion).
// Пункт с курсором раскрыт; шеврон справа от вопроса раскрывает и сворачивает пункт (плавно); под блоком — «+ Добавить вопрос»
// (как «Добавить автора»). Кнопки пункта (⠿ 🗑) — общие кнопки элемента (как у шагов): перестановка и удаление вопросов.
// Клавиши — по логике шагов: Enter в вопросе → в ответ; Enter на пустой последней строке ответа → новый вопрос;
// Enter в пустом последнем вопросе → абзац под блоком; Backspace не склеивает вопрос с соседями.





class AccordionUI {
  constructor(editor) {
    this.editor = editor;
    this.root = editor.editable;
    this.column = editor.column;
    this.acc = null;
    this.addBtn = h('button', { type: 'button', class: 'ted-ui-addauthor ted-ui-accadd' }, [icon('plus'), h('span', { text: 'Добавить вопрос' })]);
    this.addBtn.addEventListener('mousedown', (e) => e.preventDefault());
    this.addBtn.addEventListener('click', () => this.addItem());
    this.column.appendChild(this.addBtn);
    // шеврон — правые 32 px строки вопроса (рисует CSS): нажатие раскрывает / сворачивает, курсор не ставится
    this.onDown = (e) => { if (this.chevronHit(e)) e.preventDefault(); };
    this.onClick = (e) => { const item = this.chevronHit(e); if (item) this.toggle(item); };
    this.root.addEventListener('mousedown', this.onDown);
    this.root.addEventListener('click', this.onClick);
    // пункт раскрывается плавно — кнопка «Добавить вопрос» едет вместе с низом блока
    this.ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.place()) : null;
    this.onEnd = (e) => { if (this.acc && this.acc.contains(e.target)) this.place(); };
    this.root.addEventListener('transitionend', this.onEnd);
  }

  /** Пункт аккордеона: кнопки ⠿ 🗑 на уровне строки вопроса; после удаления курсор — в соседний вопрос. */
  itemAt(node) { const it = node && node.closest ? node.closest('div.ted-accordion > .ted-accordion__item') : null; return it && this.editor.editable.contains(it) ? it : null; }

  ownsItem(li) { return li.classList.contains('ted-accordion__item') && !!li.parentNode && li.parentNode.classList.contains('ted-accordion'); }

  itemRow(li) { return li.querySelector(':scope > .ted-accordion__q'); }

  itemCaret(li) { return li.querySelector(':scope > .ted-accordion__q'); }

  get removedToast() { return 'Вопрос удалён'; }

  destroy() {
    this.ro?.disconnect();
    this.root.removeEventListener('transitionend', this.onEnd);
    this.root.removeEventListener('mousedown', this.onDown);
    this.root.removeEventListener('click', this.onClick);
  }

  chevronHit(e) {
    if (this.editor.mode !== 'edit') return null;
    const q = e.target && e.target.closest && e.target.closest('.ted-accordion__q');
    if (!q || !this.root.contains(q)) return null;
    const r = q.getBoundingClientRect();
    return e.clientX >= r.right - 32 ? q.parentElement : null;
  }

  toggle(item) {
    const open = !item.hasAttribute('data-tedui-open');
    item.toggleAttribute('data-tedui-open', open);
    // свернули пункт с курсором в ответе — курсор в конец вопроса
    const r = getRange(this.root);
    const body = item.querySelector(':scope > .ted-accordion__body');
    if (!open && r && body && body.contains(r.startContainer)) placeCaret(item.querySelector(':scope > .ted-accordion__q'), true);
    this.place();
  }

  /** Аккордеон и пункт с курсором. */
  current() {
    const ed = this.editor;
    if (ed.mode !== 'edit' || !ed.isFocused()) return { acc: null, item: null };
    const r = getRange(this.root);
    const n = r && (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode);
    const item = n && n.closest && n.closest('.ted-accordion__item');
    const acc = item && item.parentElement;
    return acc && this.root.contains(acc) ? { acc, item } : { acc: null, item: null };
  }

  sync() {
    const { acc, item } = this.current();
    if (item && !item.hasAttribute('data-tedui-open')) item.setAttribute('data-tedui-open', '');   // пункт с курсором раскрыт
    if (this.acc && this.acc !== acc) { this.acc.removeAttribute('data-tedui-addbtn'); this.ro?.unobserve(this.acc); }
    if (acc && acc !== this.acc) this.ro?.observe(acc);
    this.acc = acc;
    if (!acc || this.editor.handle.drag) { this.addBtn.classList.remove('is-visible'); return; }
    acc.setAttribute('data-tedui-addbtn', '');   // место под «Добавить вопрос»
    this.place();
  }

  place() {
    const acc = this.acc;
    if (!acc || !acc.isConnected) { this.addBtn.classList.remove('is-visible'); return; }
    const cr = this.column.getBoundingClientRect();
    const ar = acc.getBoundingClientRect();
    this.addBtn.style.top = `${ar.bottom - cr.top + 20}px`;
    this.addBtn.style.left = `${ar.left - cr.left}px`;
    this.addBtn.classList.add('is-visible');
  }

  addItem(after = null) {
    const acc = this.acc;
    if (!acc) return;
    const ed = this.editor;
    ed.history.commit();
    const item = makeAccordionItem(document);
    item.setAttribute('data-tedui-open', '');
    if (after) after.after(item); else acc.appendChild(item);
    placeCaret(item.querySelector(':scope > .ted-accordion__q'), false);   // в пустом вопросе — в начало (после служебного <br> браузер уводит курсор в ответ)
    ed.afterChange({ immediate: true });
    return item;
  }

  /** Новый абзац под блоком (или уже пустой следующий). */
  exitBelow(acc) {
    const ed = this.editor;
    let next = acc.nextElementSibling;
    if (!(next && next.tagName === 'P' && isEmptyBlock(next))) { next = emptyBlock(document); acc.after(next); }
    normalizeRoot(this.root);
    placeCaret(next);
    ed.afterChange({ immediate: true });
  }

  /** Enter, Backspace, Delete в вопросе и на краях ответа. true — нажатие обработано. */
  onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const r = getRange(this.root);
    if (!r) return false;
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const item = n && n.closest && n.closest('.ted-accordion__item');
    if (!item || !this.root.contains(item)) return false;
    const acc = item.parentElement;
    const ed = this.editor;
    const q = item.querySelector(':scope > .ted-accordion__q');
    const body = item.querySelector(':scope > .ted-accordion__body');
    const blank = (el) => !el.textContent.replace(/​/g, '').trim() && !el.querySelector(['img, table', wrapSelector(), objectSelector()].filter(Boolean).join(', '));
    const items = () => [...acc.querySelectorAll(':scope > .ted-accordion__item')];

    if (q.contains(n)) {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) return true;   // вопрос — одна строка
        // пустой последний вопрос без ответа — выход из блока (как у шагов); пункт убирается, если он не единственный
        if (blank(q) && blank(body) && item === acc.lastElementChild) {
          ed.history.commit();
          if (items().length > 1) item.remove();
          this.exitBelow(acc);
          return true;
        }
        item.setAttribute('data-tedui-open', '');
        const first = body.firstElementChild;
        placeCaret(first && !first.matches([wrapSelector(), 'figure', objectSelector()].filter(Boolean).join(', ')) ? first : body, false);
        ed.updateState();
        return true;
      }
      if (e.key === 'Backspace' && r.collapsed && atStart(q, r)) {
        e.preventDefault();
        // пустой пункт целиком удаляется, курсор — в конец предыдущего ответа
        if (blank(q) && blank(body) && items().length > 1) {
          ed.history.commit();
          const prev = item.previousElementSibling;
          item.remove();
          if (prev) { prev.setAttribute('data-tedui-open', ''); const last = prev.querySelector(':scope > .ted-accordion__body').lastElementChild; placeCaret(last || prev, true); }
          else placeCaret(acc.querySelector('.ted-accordion__q'), true);
          ed.afterChange({ immediate: true });
        }
        return true;
      }
      if (e.key === 'Delete' && r.collapsed && atEnd(q, r)) { e.preventDefault(); return true; }
      return false;
    }

    if (body.contains(n)) {
      const block = body === n ? body.childNodes[r.startOffset] : [...body.children].find((c) => c.contains(n));
      // Enter на пустой последней строке ответа — новый вопрос под этим (пустая строка убирается)
      if (e.key === 'Enter' && !e.shiftKey && block && block.tagName === 'P' && isEmptyBlock(block) && block === body.lastElementChild && body.children.length > 1) {
        e.preventDefault();
        ed.history.commit();
        block.remove();
        this.acc = acc;
        this.addItem(item);
        return true;
      }
      // Backspace в начале ответа не склеивает его с вопросом
      if (e.key === 'Backspace' && r.collapsed && block === body.firstElementChild && atStart(block, r)) {
        e.preventDefault();
        if (isEmptyBlock(block) && body.children.length > 1) { ed.history.commit(); const next = block.nextElementSibling; block.remove(); placeCaret(next, false); ed.afterChange({ immediate: true }); }
        else placeCaret(q, true);
        return true;
      }
      // Delete в конце ответа не втягивает следующий вопрос
      if (e.key === 'Delete' && r.collapsed && block === body.lastElementChild && atEnd(block, r)) { e.preventDefault(); return true; }
    }
    return false;
  }
}

function atStart(el, r) {
  const t = document.createRange();
  t.selectNodeContents(el);
  t.setEnd(r.startContainer, r.startOffset);
  return !t.toString().replace(/​/g, '').length;
}

function atEnd(el, r) {
  const t = document.createRange();
  t.selectNodeContents(el);
  t.setStart(r.endContainer, r.endOffset);
  return !t.toString().replace(/​/g, '').length;
}

// ---- blocks/tabs/tabs.js ----
// Блок «Вкладки» — полностью в папке (этап 5). Контейнер: тела вкладок — «хосты» обычных блоков (общий код — resources/js/core/containers.js).
const TABS_BLOCK = {
  "type": "tabs",
  "title": "Вкладки",
  "jsonExample": "{ \"type\": \"tabs\", \"items\": [{ \"title\": \"Описание\", \"blocks\": [{ \"type\": \"p\", \"text\": \"Текст вкладки\" }] }] }",
  "figma": "block-tabs (Tabs/main underline m)",
  "menu": { "group": "Интерактив", "order": 20, "icon": "tabs", "words": "вкладки табы разделы переключатель tabs", "convert": false, "sample": "<div class=\"ted-tabs\" data-ted-tabs><div class=\"ted-tabs__bar\"><span class=\"ted-tabs__tab\" aria-selected=\"true\">Описание</span><span class=\"ted-tabs__tab\">Доставка</span></div><div class=\"ted-tabs__panel\"><div class=\"ted-tabs__body\"><p>Первая вкладка объясняет идею.</p></div></div></div>" },
  "selector": ".ted-tabs",
  "html": {},
  "toolbar": { "bg": false, "align": false, "style": false },
  "inContainers": false,
  "container": true,
  "unnestText": true,
  "noBold": ".ted-tabs__title"
};






// Без скрипта — разделы подряд с заголовками; content.js строит ряд вкладок (как в макете) и показывает одну панель.
// Правка: <div class="ted-tabs"><div class="ted-tabs__bar"><div class="ted-tabs__title" data-tedui-key>…</div>…</div>
//          <div class="ted-tabs__body ted-ui-host" data-tedui-key>блоки</div>…</div> — заголовки в ряд, видно тело активной вкладки.

const TABS_MAX = 8;
let tabKey = 0;
const nextKey = () => String(++tabKey);

function emptyBody(doc, cls) {
  const body = doc.createElement('div');
  body.className = `${cls} ${HOST_CLASS}`;
  const p = doc.createElement('p');
  p.appendChild(doc.createElement('br'));
  body.appendChild(p);
  return body;
}

/** Новая вкладка (форма правки): [заголовок, тело] с общим ключом. */
function makeTab(doc, titleNodes = null, bodyFrag = null) {
  const key = nextKey();
  const title = doc.createElement('div');
  title.className = 'ted-tabs__title';
  title.setAttribute('data-tedui-key', key);
  if (titleNodes && titleNodes.childNodes.length) while (titleNodes.firstChild) title.appendChild(titleNodes.firstChild);
  else title.appendChild(doc.createElement('br'));
  let body;
  if (bodyFrag && bodyFrag.childNodes.length) {
    body = doc.createElement('div');
    body.className = `ted-tabs__body ${HOST_CLASS}`;
    body.appendChild(bodyFrag);
  } else body = emptyBody(doc, 'ted-tabs__body');
  body.setAttribute('data-tedui-key', key);
  return [title, body];
}

function makeTabs(doc, count = 3) {
  const tabs = doc.createElement('div');
  tabs.className = 'ted-tabs';
  const bar = doc.createElement('div');
  bar.className = 'ted-tabs__bar';
  tabs.appendChild(bar);
  for (let i = 0; i < count; i += 1) { const [t, b] = makeTab(doc); bar.appendChild(t); tabs.appendChild(b); }
  return tabs;
}

/** Наш вывод (панели) или форма правки → форма правки. */
function cleanTabs(node, doc, cleanInline, cleanBlocks, idOk) {
  let pairs = [];
  const bar = node.querySelector(':scope > .ted-tabs__bar');
  if (bar) {
    const bodies = [...node.querySelectorAll(':scope > .ted-tabs__body')];
    pairs = [...bar.querySelectorAll(':scope > .ted-tabs__title')].map((t, i) => [t, bodies.find((b) => b.getAttribute('data-tedui-key') && b.getAttribute('data-tedui-key') === t.getAttribute('data-tedui-key')) || bodies[i]]);
  } else {
    pairs = [...node.querySelectorAll(':scope > .ted-tabs__panel')].map((p) => [p.querySelector(':scope > .ted-tabs__title'), p.querySelector(':scope > .ted-tabs__body')]);
  }
  if (!pairs.length) return null;
  const tabs = doc.createElement('div');
  tabs.className = 'ted-tabs';
  if (idOk && idOk(node.id)) tabs.id = node.id;
  const outBar = doc.createElement('div');
  outBar.className = 'ted-tabs__bar';
  tabs.appendChild(outBar);
  for (const [t, b] of pairs.slice(0, TABS_MAX)) {
    const title = doc.createElement('div');
    if (t) cleanInline(t, title);
    const frag = cleanBlocks(b ? [...b.childNodes] : []);
    stripInHost(frag, doc);
    const [tt, bb] = makeTab(doc, title, frag);
    outBar.appendChild(tt);
    tabs.appendChild(bb);
  }
  return tabs;
}

/** Правка: ряд заголовков, тело на каждый заголовок в том же порядке (после перестановки заголовков тела идут за ними). */
function normalizeTabs(tabs, doc, normalizeBody) {
  let changed = false;
  let bar = tabs.querySelector(':scope > .ted-tabs__bar');
  if (!bar) { bar = doc.createElement('div'); bar.className = 'ted-tabs__bar'; tabs.insertBefore(bar, tabs.firstChild); changed = true; }
  if (bar !== tabs.firstElementChild) { tabs.insertBefore(bar, tabs.firstChild); changed = true; }
  for (const n of [...bar.childNodes]) {
    if (n.nodeType === 1 && n.classList.contains('ted-tabs__title')) continue;
    if (n.nodeType === 1 && n.hasAttribute('data-tedui-m')) continue;
    if (n.textContent && n.textContent.trim()) {
      const near = n.previousElementSibling || n.nextElementSibling;
      if (near && near.classList.contains('ted-tabs__title')) near.appendChild(doc.createTextNode(n.textContent));
    }
    n.remove();
    changed = true;
  }
  if (!bar.children.length) { const [t, b] = makeTab(doc); bar.appendChild(t); tabs.appendChild(b); changed = true; }
  const bodies = [...tabs.querySelectorAll(':scope > .ted-tabs__body')];
  const titles = [...bar.children];
  const used = new Set();
  let prev = bar;
  for (const t of titles) {
    let key = t.getAttribute('data-tedui-key');
    if (!key) { key = nextKey(); t.setAttribute('data-tedui-key', key); changed = true; }
    let body = bodies.find((b) => !used.has(b) && b.getAttribute('data-tedui-key') === key);
    if (!body) body = bodies.find((b) => !used.has(b) && !titles.some((x) => x.getAttribute('data-tedui-key') === b.getAttribute('data-tedui-key')));
    if (!body) { body = emptyBody(doc, 'ted-tabs__body'); changed = true; }
    if (body.getAttribute('data-tedui-key') !== key) { body.setAttribute('data-tedui-key', key); changed = true; }
    if (!body.classList.contains(HOST_CLASS)) { body.classList.add(HOST_CLASS); changed = true; }
    used.add(body);
    if (prev.nextSibling !== body) { prev.after(body); changed = true; }
    prev = body;
    for (const el of [...t.querySelectorAll('p, div, h2, h3, h4, h5, h6, li')]) { el.replaceWith(...el.childNodes); changed = true; }
    if (!t.firstChild) { t.appendChild(doc.createElement('br')); changed = true; }
    if (normalizeBody(body)) changed = true;
    for (const el of body.querySelectorAll(':scope > [class*="ted-bg-"]')) {
      for (const c of [...el.classList]) if (c.startsWith('ted-bg-')) el.classList.remove(c);
      if (!el.className) el.removeAttribute('class');
      changed = true;
    }
  }
  for (const n of [...tabs.childNodes]) {
    if (n === bar || used.has(n) || (n.nodeType === 1 && n.hasAttribute('data-tedui-m'))) continue;
    n.remove();
    changed = true;
  }
  return changed;
}

/** Форма правки → HTML сайта: панели с заголовком и телом. */
function serializeTabs(tabs, serializeBody) {
  const id = tabs.id ? ` id="${tabs.id}"` : '';
  const bar = tabs.querySelector(':scope > .ted-tabs__bar');
  const bodies = [...tabs.querySelectorAll(':scope > .ted-tabs__body')];
  const panels = (bar ? [...bar.querySelectorAll(':scope > .ted-tabs__title')] : []).map((t, i) => {
    const title = t.innerHTML.replace(/<br\s*\/?>$/i, '');
    return `<div class="ted-tabs__panel"><p class="ted-tabs__title">${title}</p><div class="ted-tabs__body">\n${bodies[i] ? serializeBody(bodies[i]) : ''}\n</div></div>`;
  });
  return `<div class="ted-tabs"${id}>\n${panels.join('\n')}\n</div>`;
}


/** Пустые вкладки (ни одного названия) — абзац; иначе — ряд названий и тело на каждое (как раньше normalizeRoot для контейнеров). */
function normalizeTabsBlock(el, doc, normalizeBody) {
  if (!el.querySelector('.ted-tabs__title')) {
    const p = doc.createElement('p');
    p.appendChild(doc.createElement('br'));
    el.replaceWith(p);
    return true;
  }
  return normalizeTabs(el, doc, normalizeBody || ((b) => normalizeRoot(b)));
}

/** Вкладки в теле другого контейнера раскрываются: название жирным, за ним содержимое. */
function unnestTabs(inner, doc) {
  const flat = doc.createDocumentFragment();
  const titles = [...inner.querySelectorAll('.ted-tabs__title')];
  const bodies = [...inner.querySelectorAll('.ted-tabs__body')];
  titles.forEach((t, i) => {
    const p = doc.createElement('p');
    const s = doc.createElement('strong');
    s.textContent = t.textContent;
    p.appendChild(s);
    flat.appendChild(p);
    const b = bodies[i];
    if (b) while (b.firstChild) flat.appendChild(b.firstChild);
  });
  return flat;
}

registerBlock({
  /** Цвет текста одной вкладки (меню «Цвет», 1.0.4): курсор в названии — красится эта вкладка. */
  tcPart: (block, node) => {
    const el = node.nodeType === 1 ? node : node.parentNode;
    const t = el && el.closest('.ted-tabs__title');
    if (!t || !block.contains(t) || !t.textContent.trim()) return null;
    const r = document.createRange();
    r.selectNodeContents(t);
    return r;
  },
  // Ted.toMarkdown (22.11): название вкладки жирным, содержимое — блоками
  toMarkdown: (el, md) => [...el.querySelectorAll(':scope > .ted-tabs__panel')].map((p) => `**${(p.querySelector('.ted-tabs__title') || p).textContent.trim()}**\n\n${md.blocks(p.querySelector('.ted-tabs__body') || p)}`).join('\n\n'),
  ...TABS_BLOCK,
  // Ted.fromBlocks (29.11): { "type": "tabs", "items": [{ "title": "Описание", "blocks": [ … ] }] } — "text" вместо blocks — один абзац
  fromJson: (b) => `<div class="ted-tabs">${(b.items || []).map((t) => `<div class="ted-tabs__panel"><p class="ted-tabs__title">${bjEsc(t.title)}</p><div class="ted-tabs__body">${blocksToHtml(t.blocks || (t.text ? [{ type: 'p', text: t.text }] : []))}</div></div>`).join('')}</div>`,
  toJson: (el, doc) => ({ type: 'tabs', items: [...el.querySelectorAll(':scope > .ted-tabs__panel')].map((p) => { const body = p.querySelector(':scope > .ted-tabs__body'); return { title: p.querySelector(':scope > .ted-tabs__title')?.textContent || '', blocks: body ? htmlToBlocks(body.innerHTML, doc) : [] }; }) }),
  match: (el) => el.tagName === 'DIV' && el.classList.contains('ted-tabs'),
  /** Макет block-tabs, state=empty: три вкладки, курсор в названии первой. */
  create: (doc) => { const tabs = makeTabs(doc, 3); return { el: tabs, focus: tabs.querySelector('.ted-tabs__title') }; },
  /** Наш вывод (панели) или форма правки → форма правки; не вкладки — содержимое как обычные блоки. */
  clean: (node, doc, idOk) => cleanTabs(node, doc, (from, to) => cleanInlineChildren(from, to, doc), (nodes) => sanitizeNodes(nodes, doc), idOk)
    || sanitizeNodes([...node.childNodes], doc),
  serialize: (el) => serializeTabs(el, (body) => serializeBlocks(body)),
  normalize: normalizeTabsBlock,
  unnest: unnestTabs,
  canAlign: () => false,
  canBg: () => false,
  editorUi: (editor) => new TabsUI(editor),
  editorUiName: 'tabs',
  /** «Вкладка» в пустом названии (макет block-tabs, empty). */
  placeholders: (editor, root) => {
    for (const t of root.querySelectorAll('.ted-tabs > .ted-tabs__bar > .ted-tabs__title')) {
      if (!t.textContent.replace(/\u200b/g, '').trim()) setPlaceholder(t, 'Вкладка');
    }
  },
  /** В наборе без вкладок — название жирным, за ним блоки вкладки; так же на сервере — tabs.php. */
  toText: (el, { p, esc }) => {
    const bodies = [...el.querySelectorAll(':scope > .ted-tabs__body')];
    return [...el.querySelectorAll(':scope > .ted-tabs__bar > .ted-tabs__title')].flatMap((t, i) => {
      const out = [];
      if (t.textContent.trim()) out.push(p('<strong>' + esc(t.textContent.trim()) + '</strong>'));
      if (bodies[i]) for (const c of bodies[i].children) if (c.textContent.trim()) out.push(c.cloneNode(true));
      return out;
    });
  },
});

// ---- blocks/tabs/tabs.editor.js ----
// Вкладки в правке (этап 6.3, макет block-tabs: Tabs/main underline m).
// Названия — в ряд (на узком экране ряд прокручивается вбок), видно тело активной вкладки (вкладка с курсором).
// Под блоком — «+ Добавить вкладку» (как «Добавить автора»); кнопки вкладки ⠿ 🗑 — над её названием (общие кнопки элемента:
// перестановка — плавно, как у шагов; удаление вместе с содержимым, Undo). В просмотре вкладки переключаются нажатием.
// Клавиши: Enter в названии → в содержимое; Enter на пустой последней строке содержимого → абзац под блоком;
// Backspace в пустом названии пустой вкладки — удаляет её; на краях содержимого — не склеивает с названием.






const keyOf = (el) => el.getAttribute('data-tedui-key');

/** Ключи названий и тел на месте и тела идут в порядке названий (после Undo, перетаскивания, вставки — восстанавливаем). */
function ensure(tabs) {
  const titles = [...tabs.querySelectorAll(':scope > .ted-tabs__bar > .ted-tabs__title')];
  const bodies = [...tabs.querySelectorAll(':scope > .ted-tabs__body')];
  const ok = titles.length === bodies.length && titles.every((t, i) => keyOf(t) && keyOf(t) === keyOf(bodies[i]));
  if (!ok) normalizeTabs(tabs, tabs.ownerDocument, (b) => normalizeRoot(b));
}

class TabsUI {
  constructor(editor) {
    this.editor = editor;
    this.root = editor.editable;
    this.column = editor.column;
    this.tabs = null;
    this.addBtn = h('button', { type: 'button', class: 'ted-ui-addauthor ted-ui-tabsadd' }, [icon('plus'), h('span', { text: 'Добавить вкладку' })]);
    this.addBtn.addEventListener('mousedown', (e) => e.preventDefault());
    this.addBtn.addEventListener('click', () => this.addTab());
    this.column.appendChild(this.addBtn);
    // просмотр: вкладка переключается нажатием на название
    this.onClick = (e) => {
      if (this.editor.mode === 'edit') return;
      const t = e.target.closest && e.target.closest('.ted-tabs__title');
      if (t && this.root.contains(t)) this.activate(t.closest('.ted-tabs'), keyOf(t));
    };
    this.root.addEventListener('click', this.onClick);
    this.ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.place()) : null;
  }

  /** Вкладка — пункт этого блока: кнопки ⠿ 🗑 над её названием; удаляется вместе со своим содержимым. */
  itemAt(node) { const t = node && node.closest ? node.closest('div.ted-tabs > .ted-tabs__bar > .ted-tabs__title') : null; return t && this.editor.editable.contains(t) ? t : null; }

  ownsItem(li) { return li.classList.contains('ted-tabs__title') && !!li.parentNode && li.parentNode.classList.contains('ted-tabs__bar'); }

  get itemAbove() { return 'above'; }

  /** Последнюю вкладку удалили — блок целиком (ряд названий лежит внутри блока); сообщение. */
  blockOfItems(bar) { return bar.parentNode; }

  get removedToast() { return 'Вкладка удалена'; }

  itemRemoved(li, bar) { bar.parentNode.querySelector(`:scope > .ted-tabs__body[data-tedui-key="${li.getAttribute('data-tedui-key')}"]`)?.remove(); }

  destroy() {
    this.ro?.disconnect();
    this.root.removeEventListener('click', this.onClick);
  }

  /** Сделать вкладку активной: подсветка названия и видимое содержимое. */
  activate(tabs, key) {
    if (!tabs || !key) return;
    for (const el of tabs.querySelectorAll(':scope > .ted-tabs__bar > .ted-tabs__title, :scope > .ted-tabs__body')) el.toggleAttribute('data-tedui-active', keyOf(el) === key);
  }

  current() {
    const ed = this.editor;
    if (ed.mode !== 'edit' || !ed.isFocused()) return { tabs: null, part: null };
    const r = getRange(this.root);
    const n = r && (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode);
    const part = n && n.closest && n.closest('.ted-tabs__title, .ted-tabs__body');
    const tabs = part && part.closest('.ted-tabs');
    return tabs && this.root.contains(tabs) && tabs.parentNode === this.root ? { tabs, part } : { tabs: null, part: null };
  }

  /** После каждой правки и загрузки статьи (setHTML): у каждого блока вкладок одна активная — по умолчанию первая (проверка 22.11). */
  refresh() {
    for (const tabs of this.root.querySelectorAll(':scope > .ted-tabs')) {
      ensure(tabs);
      if (!tabs.querySelector(':scope > .ted-tabs__bar > [data-tedui-active]')) {
        const first = tabs.querySelector(':scope > .ted-tabs__bar > .ted-tabs__title');
        if (first) this.activate(tabs, keyOf(first));
      }
    }
  }

  sync() {
    this.refresh();
    const { tabs, part } = this.current();
    if (tabs && part) this.activate(tabs, keyOf(part));
    if (this.tabs && this.tabs !== tabs) { this.tabs.removeAttribute('data-tedui-addbtn'); this.ro?.unobserve(this.tabs); }
    if (tabs && tabs !== this.tabs) this.ro?.observe(tabs);
    this.tabs = tabs;
    if (!tabs) { this.addBtn.classList.remove('is-visible'); return; }   // при перетаскивании вкладки «Добавить вкладку» остаётся (22.11)
    tabs.setAttribute('data-tedui-addbtn', '');   // место под «Добавить вкладку»
    this.place();
  }

  place() {
    const tabs = this.tabs;
    if (!tabs || !tabs.isConnected) { this.addBtn.classList.remove('is-visible'); return; }
    const cr = this.column.getBoundingClientRect();
    const r = tabs.getBoundingClientRect();
    this.addBtn.style.top = `${r.bottom - cr.top + 20}px`;
    this.addBtn.style.left = `${r.left - cr.left}px`;
    this.addBtn.classList.add('is-visible');
  }

  addTab() {
    const tabs = this.tabs;
    if (!tabs) return;
    const ed = this.editor;
    const bar = tabs.querySelector(':scope > .ted-tabs__bar');
    if (bar.children.length >= TABS_MAX) { ed.toast(tf('Не больше {n} вкладок', { n: TABS_MAX })); return; }
    ed.history.commit();
    const [title, body] = makeTab(document);
    bar.appendChild(title);
    tabs.appendChild(body);
    this.activate(tabs, keyOf(title));
    placeCaret(title, false);
    title.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    ed.afterChange({ immediate: true });
  }

  exitBelow(tabs) {
    const ed = this.editor;
    let next = tabs.nextElementSibling;
    if (!(next && next.tagName === 'P' && isEmptyBlock(next))) { next = emptyBlock(document); tabs.after(next); }
    normalizeRoot(this.root);
    placeCaret(next);
    ed.afterChange({ immediate: true });
  }

  /** Enter, Backspace, Delete в названии и на краях содержимого. true — нажатие обработано. */
  /** Tab / Shift+Tab в названии — к соседней вкладке (как ячейки таблицы и колонки, проверка 22.11); у крайней — остаётся.
   *  В содержимом (заказчик 30.11: с клавиатуры не перейти на следующую вкладку): Tab — к названию следующей вкладки,
   *  Shift+Tab — к названию своей. В пункте списка Tab, как везде, вкладывает пункт. */
  onKeyFirst(e) {
    if (e.key !== 'Tab' || e.ctrlKey || e.metaKey || e.altKey) return false;
    const r = getRange(this.root);
    const n = r && (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode);
    let title = n && n.closest && n.closest('.ted-tabs__bar > .ted-tabs__title');
    let fromBody = false;
    if (!title) {
      const body = n && n.closest && n.closest('.ted-tabs__body');
      if (!body || n.closest('li') || n.closest('pre')) return false;
      title = body.parentNode.querySelector(`:scope > .ted-tabs__bar > .ted-tabs__title[data-tedui-key="${keyOf(body)}"]`);
      fromBody = true;
    }
    const tabs = title && title.closest('.ted-tabs');
    if (!tabs || !this.root.contains(tabs)) return false;
    e.preventDefault();
    const titles = [...tabs.querySelectorAll(':scope > .ted-tabs__bar > .ted-tabs__title')];
    const next = fromBody && e.shiftKey ? title : titles[titles.indexOf(title) + (e.shiftKey ? -1 : 1)];
    if (next) {
      this.activate(tabs, keyOf(next));
      placeCaret(next, true);
      this.editor.updateState();
    }
    return true;
  }

  onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const r = getRange(this.root);
    if (!r) return false;
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const part = n && n.closest && n.closest('.ted-tabs__title, .ted-tabs__body');
    const tabs = part && part.closest('.ted-tabs');
    if (!tabs || !this.root.contains(tabs)) return false;
    ensure(tabs);
    const ed = this.editor;
    const key = keyOf(part);
    const title = tabs.querySelector(`:scope > .ted-tabs__bar > .ted-tabs__title[data-tedui-key="${key}"]`);
    const body = tabs.querySelector(`:scope > .ted-tabs__body[data-tedui-key="${key}"]`);
    const blank = (el) => !el.textContent.replace(/​/g, '').trim() && !el.querySelector(['img, table', wrapSelector(), objectSelector()].filter(Boolean).join(', '));
    const titles = () => [...tabs.querySelectorAll(':scope > .ted-tabs__bar > .ted-tabs__title')];

    if (part === title) {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) return true;   // название — одна строка
        const first = body.firstElementChild;
        placeCaret(first && !first.matches([wrapSelector(), 'figure', objectSelector()].filter(Boolean).join(', ')) ? first : body, false);
        ed.updateState();
        return true;
      }
      if (e.key === 'Backspace' && r.collapsed && edge(title, r, 'start')) {
        e.preventDefault();
        if (blank(title) && blank(body) && titles().length > 1) {
          ed.history.commit();
          const prev = title.previousElementSibling || title.nextElementSibling;
          title.remove();
          body.remove();
          this.activate(tabs, keyOf(prev));
          placeCaret(prev, true);
          ed.afterChange({ immediate: true });
        }
        return true;
      }
      if (e.key === 'Delete' && r.collapsed && edge(title, r, 'end')) { e.preventDefault(); return true; }
      return false;
    }

    const block = part === n ? part.childNodes[r.startOffset] : [...part.children].find((c) => c.contains(n));
    if (e.key === 'Enter' && !e.shiftKey && block && block.tagName === 'P' && isEmptyBlock(block) && block === part.lastElementChild && part.children.length > 1) {
      e.preventDefault();
      ed.history.commit();
      block.remove();
      this.exitBelow(tabs);
      return true;
    }
    if (e.key === 'Backspace' && r.collapsed && block === part.firstElementChild && edge(block, r, 'start')) {
      e.preventDefault();
      if (isEmptyBlock(block) && part.children.length > 1) { ed.history.commit(); const next = block.nextElementSibling; block.remove(); placeCaret(next, false); ed.afterChange({ immediate: true }); }
      else placeCaret(title, true);
      return true;
    }
    if (e.key === 'Delete' && r.collapsed && block === part.lastElementChild && edge(block, r, 'end')) { e.preventDefault(); return true; }
    return false;
  }
}

function edge(el, r, side) {
  const t = document.createRange();
  t.selectNodeContents(el);
  if (side === 'start') t.setEnd(r.startContainer, r.startOffset);
  else t.setStart(r.endContainer, r.endOffset);
  return !t.toString().replace(/​/g, '').length;
}

// ---- blocks/toc/toc.js ----
// Блок «Содержание» — полностью в папке (этап 5).
const TOC_BLOCK = {
  "type": "toc",
  "title": "Содержание",
  "jsonExample": "{ \"type\": \"toc\", \"title\": \"Содержание\", \"items\": [{ \"text\": \"Глава\", \"anchor\": \"glava\" }] } — anchor = поле anchor у заголовка",
  "figma": "block-navigation",
  "menu": { "group": "Интерактив", "order": 0, "icon": "toc", "words": "содержание оглавление навигация главы якоря toc navigation", "convert": false, "sample": "<nav class=\"ted-toc\"><div class=\"ted-toc__progress\"><div class=\"ted-toc__bar\" style=\"width:30%\"></div></div><div class=\"ted-toc__panel\"><p class=\"ted-toc__title\">Содержание</p><ul class=\"ted-toc__list\"><li><a>Как всё начиналось</a></li><li><a>Что мы сделали</a></li><li><a>Что дальше</a></li></ul></div></nav>" },
  "selector": ".ted-toc",
  "html": {},
  "toolbar": { "tc": false, "align": false, "style": false, "marks": [] },
  "inContainers": false,
  "neverEmpty": true,
  "lineAfter": true
};




// Сайт: <nav class="ted-toc"><div class="ted-toc__progress"><div class="ted-toc__bar"></div></div>
//        <div class="ted-toc__panel"><p class="ted-toc__title">Заголовок</p><ul class="ted-toc__list"><li><a href="#glava-1">Глава</a></li></ul></div></nav>
// content.js: полоса прогресса чтения идёт за читателем (прилипает к верху окна), список свёрнут — «Показать» / «Скрыть».
// Без скрипта — список виден. Правка: заголовок — строка текста, главы правятся окном «Глава содержания» (название + якорь).

const ANCHOR_RE = /^#[A-Za-z][A-Za-z0-9_-]{0,79}$/;
const tocAnchorOk = (href) => typeof href === 'string' && ANCHOR_RE.test(href);

function makeTocItem(doc, title, href) {
  const li = doc.createElement('li');
  li.setAttribute('contenteditable', 'false');
  const a = doc.createElement('a');
  a.setAttribute('href', href);
  a.textContent = title;
  li.appendChild(a);
  return li;
}

/** Блок содержания в правке. */
function makeToc(doc, title = '', items = []) {
  const toc = doc.createElement('div');
  toc.className = 'ted-toc';
  const progress = doc.createElement('div');
  progress.className = 'ted-toc__progress';
  progress.setAttribute('contenteditable', 'false');
  const bar = doc.createElement('div');
  bar.className = 'ted-toc__bar';
  progress.appendChild(bar);
  const panel = doc.createElement('div');
  panel.className = 'ted-toc__panel';
  const t = doc.createElement('p');
  t.className = 'ted-toc__title';
  if (title) t.textContent = title; else t.appendChild(doc.createElement('br'));
  const list = doc.createElement('ul');
  list.className = 'ted-toc__list';
  list.setAttribute('contenteditable', 'false');
  for (const it of items) list.appendChild(makeTocItem(doc, it.title, it.href));
  panel.append(t, list);
  toc.append(progress, panel);
  return toc;
}

/** Наш вывод или форма правки → форма правки (главы — только ссылки на якоря #id). */
function cleanToc(node, doc, idOk) {
  const title = node.querySelector('.ted-toc__title');
  const items = [...node.querySelectorAll('.ted-toc__list > li')].map((li) => {
    const a = li.querySelector('a[href]');
    const href = a ? a.getAttribute('href') : '';
    return { title: (a || li).textContent.replace(/\s+/g, ' ').trim(), href };
  }).filter((it) => it.title && tocAnchorOk(it.href));
  const toc = makeToc(doc, title ? title.textContent.replace(/\s+/g, ' ').trim() : '', items);
  if (idOk && idOk(node.id)) toc.id = node.id;
  const bg = tocBg(node);   // цветной фон панели (меню «Цвет» → «Фон», 27.11)
  if (bg) toc.classList.add(bg);
  return toc;
}

/** Класс цветного фона содержания: ted-bg-gray / color1 / color2 или ''. */
function tocBg(node) {
  return [...(node.classList || [])].find((c) => /^ted-bg-(gray|color1|color2)$/.test(c)) || '';
}

/** Правка: полоса, панель, заголовок одной строкой, главы — нередактируемые ссылки. */
function normalizeToc(toc, doc) {
  let changed = false;
  let progress = toc.querySelector(':scope > .ted-toc__progress');
  let panel = toc.querySelector(':scope > .ted-toc__panel');
  if (!progress || !panel) {
    const fresh = cleanToc(toc, doc);
    if (toc.id) fresh.id = toc.id;   // фон cleanToc переносит сам
    toc.replaceWith(fresh);
    return true;
  }
  let title = panel.querySelector(':scope > .ted-toc__title');
  let list = panel.querySelector(':scope > .ted-toc__list');
  if (!title) { title = doc.createElement('p'); title.className = 'ted-toc__title'; panel.insertBefore(title, panel.firstChild); changed = true; }
  if (!list) { list = doc.createElement('ul'); list.className = 'ted-toc__list'; list.setAttribute('contenteditable', 'false'); panel.appendChild(list); changed = true; }
  for (const el of [...title.querySelectorAll('p, div, h2, h3, h4, h5, h6, li, ul, ol')]) { el.replaceWith(...el.childNodes); changed = true; }
  if (!title.firstChild) { title.appendChild(doc.createElement('br')); changed = true; }
  for (const n of [...panel.childNodes]) if (n !== title && n !== list && !(n.nodeType === 1 && n.hasAttribute('data-tedui-m'))) { n.remove(); changed = true; }
  for (const n of [...toc.childNodes]) if (n !== progress && n !== panel && !(n.nodeType === 1 && n.hasAttribute('data-tedui-m'))) { n.remove(); changed = true; }
  for (const li of list.children) if (li.getAttribute('contenteditable') !== 'false') { li.setAttribute('contenteditable', 'false'); changed = true; }
  return changed;
}

/** Форма правки → HTML сайта. */
function serializeToc(toc) {
  const id = toc.id ? ` id="${toc.id}"` : '';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const title = toc.querySelector('.ted-toc__title');
  const items = [...toc.querySelectorAll('.ted-toc__list > li')].map((li) => {
    const a = li.querySelector('a[href]');
    const href = a && a.getAttribute('href');
    if (!tocAnchorOk(href)) return '';
    return `<li><a href="${esc(href)}">${esc(a.textContent.trim())}</a></li>`;
  }).filter(Boolean);
  const bg = tocBg(toc);
  return `<nav class="ted-toc${bg ? ` ${bg}` : ''}"${id}><div class="ted-toc__progress"><div class="ted-toc__bar"></div></div><div class="ted-toc__panel"><p class="ted-toc__title">${esc(title ? title.textContent.trim() : '')}</p><ul class="ted-toc__list">${items.join('')}</ul></div></nav>`;
}

/** Якоря документа для выбора в окне главы: [{ id, text }]. */
function documentAnchors(root) {
  return [...root.querySelectorAll('[id]')]
    .filter((el) => !el.closest('.ted-toc') && /^[A-Za-z][A-Za-z0-9_-]*$/.test(el.id))
    .map((el) => ({ id: el.id, text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80) }));
}


registerBlock({
  defaultBg: 'gray',   // своя серая плашка — в меню «Цвет» → «Фон» по умолчанию отмечен «Стандартный» (заказчик 28.11)
  toMarkdown: () => '',   // Ted.toMarkdown (22.11): содержание собирается заново по заголовкам
  ...TOC_BLOCK,
  // Ted.fromBlocks (29.11): { "type": "toc", "title": "Содержание", "items": [{ "text": "Глава", "anchor": "glava" }] } — anchor = id заголовка (поле anchor у h2…h6)
  fromJson: (b) => {
    const items = (b.items || []).filter((i) => i && /^[\w-]{1,64}$/.test(String(i.anchor || ''))).map((i) => `<li><a href="#${i.anchor}">${bjEsc(i.text)}</a></li>`).join('');
    const bg = bjBg(b);
    return `<nav class="ted-toc${bg ? ` ${bg}` : ''}"><div class="ted-toc__progress"><div class="ted-toc__bar"></div></div><div class="ted-toc__panel"><p class="ted-toc__title">${bjEsc(b.title ?? 'Содержание')}</p><ul class="ted-toc__list">${items}</ul></div></nav>`;
  },
  toJson: (el) => bjCompact({ type: 'toc', title: el.querySelector('.ted-toc__title')?.textContent ?? '', items: [...el.querySelectorAll('.ted-toc__list > li > a[href^="#"]')].map((a) => ({ text: a.textContent, anchor: a.getAttribute('href').slice(1) })), bg: bjStyle(el).bg }),
  match: (el) => el.classList.contains('ted-toc'),   // <nav> на сайте, <div> в правке
  /** Макет block-navigation, state=empty: заголовок, глав пока нет — «Добавить главу» под блоком; курсор — в заголовке. */
  create: (doc) => { const toc = makeToc(doc); return { el: toc, focus: toc.querySelector('.ted-toc__title') }; },
  /** Наш вывод (<nav>) или форма правки; главы — только ссылки на якоря. */
  clean: (node, doc, idOk) => cleanToc(node, doc, idOk),
  serialize: serializeToc,
  normalize: normalizeToc,   // полоса, панель, заголовок одной строкой, главы — ссылки
  canAlign: () => false,
  editorUi: (editor) => new TocUI(editor),
  editorUiName: 'toc',
  /** «Заголовок» в пустом заголовке (макет block-navigation). */
  placeholders: (editor, root) => {
    for (const t of root.querySelectorAll('.ted-toc > .ted-toc__panel > .ted-toc__title')) {
      if (!t.textContent.replace(/\u200b/g, '').trim()) setPlaceholder(t, 'Заголовок');
    }
  },
  /** В наборе без содержания — заголовок жирным и список ссылок на главы; так же на сервере — toc.php. */
  toText: (el, { p, list, esc }) => {
    const out = [];
    const t = el.querySelector('.ted-toc__title');
    if (t && t.textContent.trim()) out.push(p('<strong>' + esc(t.textContent.trim()) + '</strong>'));
    const links = [...el.querySelectorAll('.ted-toc__list a[href]')].map((a) => '<a href="' + esc(a.getAttribute('href')) + '">' + esc(a.textContent.trim()) + '</a>');
    if (links.length) out.push(list('ul', links));
    return out;
  },
});

// ---- blocks/toc/toc.editor.js ----
// Содержание в правке (этап 6.3, макет block-navigation, окно editor-popover kind=chapter).
// Заголовок — строка текста. Глава — ссылка на якорь страницы: нажатие выбирает главу (кнопки ⠿ 🗑 справа в её строке,
// как у пунктов) и открывает окно «Глава содержания» (как окно «Якорь»: название, якорь, «Сохранить» / «Отмена»).
// Якорь выбирается из существующих на странице (список под полем — общее меню) или вводится вручную.
// Под блоком — «+ Добавить главу» (как «Добавить автора»). Внизу панели — «Скрыть» / «Показать»: сворачивает и в правке
// (признак правки data-tedui-collapsed, в HTML не попадает; решение 22.11). Enter в заголовке — новая глава; стрелки вправо и
// вниз в конце заголовка — в следующий блок (в список глав курсор не встаёт). Окно главы — под главой (новой — под блоком).




const cleanId = (v) => String(v || '').trim().replace(/^#/, '').replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

class TocUI {
  constructor(editor) {
    this.editor = editor;
    this.root = editor.editable;
    this.column = editor.column;
    this.toc = null;
    this.selected = null;
    this.addBtn = h('button', { type: 'button', class: 'ted-ui-addauthor ted-ui-tocadd' }, [icon('plus'), h('span', { text: 'Добавить главу' })]);
    this.addBtn.addEventListener('mousedown', (e) => e.preventDefault());
    this.addBtn.addEventListener('click', () => this.openChapter(null));
    // «Собрать из заголовков» (заказчик 27.11): главы — все заголовки h2 статьи по порядку; рядом с «Добавить главу», тот же вид
    this.fillBtn = h('button', { type: 'button', class: 'ted-ui-addauthor ted-ui-tocfill' }, [icon('toc'), h('span', { text: 'Собрать из заголовков' })]);
    this.fillBtn.addEventListener('mousedown', (e) => e.preventDefault());
    this.fillBtn.addEventListener('click', () => this.fillFromHeadings());
    this.column.appendChild(this.addBtn);
    this.column.appendChild(this.fillBtn);
    this.onClick = (e) => {
      const toggle = e.target.closest && e.target.closest('.ted-toc__toggle');
      if (toggle && this.root.contains(toggle) && this.editor.mode === 'edit') { e.preventDefault(); this.toggle(toggle.closest('.ted-toc')); return; }
      const li = e.target.closest && e.target.closest('.ted-toc__list > li');
      if (!li || !this.root.contains(li)) return;
      e.preventDefault();   // ссылка в правке не уводит со страницы
      if (this.editor.mode !== 'edit') return;
      this.openChapter(li);
    };
    this.root.addEventListener('click', this.onClick);
    this.ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.place()) : null;
    // полоса прогресса чтения и в правке (1.0.1), как на сайте: идёт за читателем под липкой панелью редактора
    this.frame = 0;
    // в скрытой вкладке кадров нет — считаем сразу, иначе отложенный кадр «зависает» и прогресс стоит
    this.onScroll = () => {
      if (document.visibilityState !== 'visible') { this.updateProgress(); return; }
      if (!this.frame) this.frame = requestAnimationFrame(() => { this.frame = 0; this.updateProgress(); });
    };
    window.addEventListener('scroll', this.onScroll, { passive: true, capture: true });
    window.addEventListener('resize', this.onScroll);
    this.onScroll();
  }

  destroy() {
    this.ro?.disconnect();
    this.root.removeEventListener('click', this.onClick);
    window.removeEventListener('scroll', this.onScroll, { capture: true });
    window.removeEventListener('resize', this.onScroll);
    if (this.frame) cancelAnimationFrame(this.frame);
  }

  /**
   * Прогресс чтения в правке — те же правила, что у content.js на сайте (toc.site.js): доля прочитанного поля правки
   * в полосе; пока содержание ушло вверх, полоса прилипает к верху области текста ниже --ted-sticky-top (шапка сайта +
   * панель редактора) с отступом 8. Окно или ближайший прокручиваемый родитель. Стили полосы в HTML не попадают.
   */
  updateProgress() {
    const tocs = this.editor.mode === 'edit' ? this.root.querySelectorAll('.ted-toc') : [];
    if (!tocs.length) return;
    let scroller = null;
    for (let n = this.root.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      const o = getComputedStyle(n).overflowY;
      if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight) { scroller = n; break; }
    }
    const view = scroller ? scroller.getBoundingClientRect() : { top: 0, height: window.innerHeight };
    const sticky = parseFloat(getComputedStyle(this.root).getPropertyValue('--ted-sticky-top')) || 0;
    const a = this.root.getBoundingClientRect();
    const total = a.height - view.height;
    const p = total > 0 ? Math.min(1, Math.max(0, (view.top - a.top) / total)) : (a.bottom <= view.top + view.height ? 1 : 0);
    for (const toc of tocs) {
      const progress = toc.querySelector(':scope > .ted-toc__progress');
      const bar = progress && progress.querySelector('.ted-toc__bar');
      if (!bar) continue;
      bar.style.width = `${(p * 100).toFixed(2)}%`;
      const t = toc.getBoundingClientRect();
      const edge = Math.max(0, view.top) + sticky + 8;
      const stuck = t.top < edge && a.bottom > edge;
      progress.style.position = stuck ? 'fixed' : '';
      progress.style.zIndex = stuck ? '19' : '';
      progress.style.top = stuck ? `${edge}px` : '';
      progress.style.left = stuck ? `${t.left}px` : '';
      progress.style.width = stuck ? `${t.width}px` : '';
      // место полосы в тексте остаётся (отступ у блока): прилипая, она уходила из потока — текст ниже прыгал на 20 px
      // при каждом Enter и первой букве (заказчик 27.11, «внизу трясётся»). Как data-ted-stuck на сайте.
      toc.toggleAttribute('data-tedui-stuck', stuck);
    }
  }

  /** Глава — пункт этого блока: кнопки ⠿ 🗑 внутри её строки; после удаления блок остаётся и без глав. */
  ownsItem(li) { return !!li.parentNode && li.parentNode.nodeType === 1 && li.parentNode.classList.contains('ted-toc__list'); }

  get itemInside() { return true; }

  afterItemRemove() {
    const ed = this.editor;
    ed.popover.close();
    ed.afterChange({ immediate: true });
    ed.toast('Глава удалена', { undo: true });
  }

  /** Глава, выбранная нажатием (пока открыто её окно или её тащат) — для кнопок ⠿ 🗑: при перетаскивании они не пропадают. */
  selectedItem() {
    const drag = this.editor.handle.drag;
    if (drag && drag.itemMode && drag.block.closest && drag.block.closest('.ted-toc__list')) return drag.block;
    const li = this.selected;
    return li && li.isConnected && (this.editor.popover.isOpen || this.keep === li) ? li : null;
  }

  /** «Скрыть» / «Показать» в правке: список глав сворачивается, как на сайте. */
  toggle(toc) {
    if (!toc) return;
    const collapsed = !toc.hasAttribute('data-tedui-collapsed');
    toc.toggleAttribute('data-tedui-collapsed', collapsed);
    const t = toc.querySelector('.ted-toc__toggle');
    if (t) { t.textContent = collapsed ? 'Показать' : 'Скрыть'; t.setAttribute('aria-expanded', String(!collapsed)); }
    this.editor.handle.refresh();
    this.place();
  }

  current() {
    const ed = this.editor;
    if (ed.mode !== 'edit') return null;
    const sel = this.selectedItem();
    if (sel) return sel.closest('.ted-toc');
    if (!ed.isFocused()) return null;
    const r = getRange(this.root);
    const n = r && (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode);
    const toc = n && n.closest && n.closest('.ted-toc');
    return toc && this.root.contains(toc) ? toc : null;
  }

  /** «Скрыть» внизу панели — как на сайте (служебный элемент правки, в HTML не попадает). */
  addToggles() {
    for (const panel of this.root.querySelectorAll('.ted-toc > .ted-toc__panel')) {
      if (!panel.querySelector(':scope > .ted-toc__toggle')) {
        const collapsed = panel.parentNode.hasAttribute('data-tedui-collapsed');
        panel.appendChild(h('div', { class: 'ted-toc__toggle', 'data-tedui-m': '', contenteditable: 'false', role: 'button', 'aria-expanded': String(!collapsed), text: collapsed ? 'Показать' : 'Скрыть' }));
      }
    }
  }

  // текст подставили снаружи (setHTML: черновик сайта, «Сбросить демо», загрузка в CMS) — состояние курсора при этом не
  // обновляется, sync() не зовётся, и без этого у содержания не было «Скрыть» (1.5.6)
  refresh() { this.addToggles(); }

  sync() {
    this.addToggles();
    const toc = this.current();
    if (this.toc && this.toc !== toc) { this.toc.removeAttribute('data-tedui-addbtn'); this.ro?.unobserve(this.toc); }
    if (toc && toc !== this.toc) this.ro?.observe(toc);
    this.toc = toc;
    if (!toc) { this.addBtn.classList.remove('is-visible'); this.fillBtn.classList.remove('is-visible'); return; }   // при перетаскивании главы «Добавить главу» остаётся
    toc.setAttribute('data-tedui-addbtn', '');
    this.place();
  }

  place() {
    const toc = this.toc;
    if (!toc || !toc.isConnected) { this.addBtn.classList.remove('is-visible'); this.fillBtn.classList.remove('is-visible'); return; }
    const cr = this.column.getBoundingClientRect();
    const r = toc.getBoundingClientRect();
    this.addBtn.style.top = `${r.bottom - cr.top + 20}px`;
    this.addBtn.style.left = `${r.left - cr.left}px`;
    this.addBtn.classList.add('is-visible');
    // рядом с «Добавить главу»; не помещается в колонку (телефон) — под ней (макет block-navigation, state=edit mobile)
    const beside = r.left - cr.left + this.addBtn.offsetWidth + 8;
    const fits = beside + this.fillBtn.offsetWidth <= r.right - cr.left;
    this.fillBtn.style.top = fits ? this.addBtn.style.top : `${r.bottom - cr.top + 20 + this.addBtn.offsetHeight + 8}px`;
    this.fillBtn.style.left = fits ? `${beside}px` : `${r.left - cr.left}px`;
    this.fillBtn.classList.toggle('is-visible', !!this.headings().length);
  }

  /** Заголовки h2 статьи (не внутри содержания) — главы для «Собрать из заголовков». */
  headings() {
    return [...this.root.querySelectorAll('h2')].filter((el) => !el.closest('.ted-toc') && el.textContent.trim());
  }

  /** Главы = заголовки h2 по порядку; заголовку без якоря ставится якорь из его текста. Отмена — Ctrl+Z. */
  fillFromHeadings() {
    const ed = this.editor;
    const toc = this.toc;
    const list = toc && toc.querySelector('.ted-toc__list');
    const heads = this.headings();
    if (!list || !heads.length) return;
    ed.popover.close();
    ed.history.commit();
    if (toc.hasAttribute('data-tedui-collapsed')) this.toggle(toc);
    const items = heads.map((el) => {
      if (!el.id || !/^[A-Za-z][A-Za-z0-9_-]*$/.test(el.id)) {
        const base = slugify(el.textContent) || 'glava';
        el.id = uniqueId(this.root, /^[a-z]/.test(base) ? base : `g-${base}`);
      }
      return makeTocItem(document, el.textContent.replace(/\s+/g, ' ').trim(), `#${el.id}`);
    });
    list.replaceChildren(...items);
    ed.editable.focus({ preventScroll: true });
    placeCaret(toc.querySelector('.ted-toc__title'), true);
    ed.afterChange({ immediate: true });
    ed.toast('Содержание собрано из заголовков', { undo: true });
  }

  /** Окно «Глава содержания»: li — правка главы, null — новая глава в конец списка. */
  openChapter(li) {
    const ed = this.editor;
    const toc = li ? li.closest('.ted-toc') : this.toc;
    if (!toc) return;
    const a = li && li.querySelector('a');
    this.selected = li;
    const title = h('input', { class: 'ted-ui-input', type: 'text', autocomplete: 'off', 'aria-label': 'Название', placeholder: 'Первая глава', value: a ? a.textContent : '' });
    const anchor = h('input', { class: 'ted-ui-input', type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Якорь', placeholder: 'glava-1', value: a ? a.getAttribute('href').replace(/^#/, '') : '' });
    const field = (label, input, hint) => h('div', { class: 'ted-ui-field' }, [h('span', { class: 'ted-ui-field__label', text: label }), input, h('span', { class: 'ted-ui-field__hint', text: hint })]);
    const anchors = () => {
      const q = anchor.value.trim().replace(/^#/, '').toLowerCase();
      return documentAnchors(this.root).filter((x) => !q || x.id.toLowerCase().includes(q) || x.text.toLowerCase().includes(q)).slice(0, 8);
    };
    // якоря страницы — списком под полем (общее меню); выбор подставляет якорь, а пустое название — текстом блока
    const showAnchors = () => {
      const list = anchors();
      if (!list.length) { ed.subPopover.close(); return; }
      const items = list.map((x) => menuItem({ value: x.id, label: x.text ? `#${x.id} — ${x.text}` : `#${x.id}`, iconName: 'anchor', onSelect: () => {
        anchor.value = x.id;
        if (!title.value.trim()) title.value = x.text;
        ed.subPopover.close();
        anchor.focus();
      } }));
      ed.subPopover.open(items, anchor, { cls: 'ted-ui-pop--text ted-ui-pop--anchors' });
    };
    anchor.addEventListener('focus', showAnchors);
    anchor.addEventListener('input', showAnchors);
    const save = () => {
      const name = title.value.replace(/\s+/g, ' ').trim();
      const id = cleanId(anchor.value);
      if (!name) { title.focus(); return ed.toast('Введите название главы'); }
      if (!id || !/^[A-Za-z]/.test(id) || !tocAnchorOk(`#${id}`)) { anchor.focus(); return ed.toast('Якорь — латиницей, с буквы'); }
      ed.subPopover.close();
      ed.popover.close();
      ed.history.commit();
      if (toc.hasAttribute('data-tedui-collapsed')) this.toggle(toc);   // новую главу видно
      if (li && li.isConnected) {
        const link = li.querySelector('a') || li.appendChild(document.createElement('a'));
        link.textContent = name;
        link.setAttribute('href', `#${id}`);
      } else toc.querySelector('.ted-toc__list').appendChild(makeTocItem(document, name, `#${id}`));
      // курсор — обратно в блок (в конец заголовка): «Добавить главу» остаётся под рукой
      ed.editable.focus({ preventScroll: true });
      placeCaret(toc.querySelector('.ted-toc__title'), true);
      ed.afterChange({ immediate: true });
    };
    const cancel = () => { ed.subPopover.close(); ed.popover.close(); };
    for (const inp of [title, anchor]) inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } });
    const nodes = [
      h('div', { class: 'ted-ui-form__head' }, [
        h('p', { class: 'ted-ui-form__title', text: 'Глава содержания' }),
        smallButton({ name: 'close', label: 'Закрыть', iconName: 'close-small', onClick: cancel }),
      ]),
      field('Название', title, 'Как глава показывается в содержании.'),
      field('Якорь', anchor, 'Латиницей, без #. Куда ведёт ссылка.'),
      h('div', { class: 'ted-ui-form__footer' }, [
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary', text: 'Сохранить', onclick: save }),
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--gray', text: 'Отмена', onclick: cancel }),
      ]),
    ];
    // окно — по общему правилу: под главой, а новой главы — под блоком (решение 22.11)
    ed.popover.openUnder(nodes, li || toc, {
      onClose: () => { ed.subPopover.close(); this.selected = null; ed.updateState(); },
    });
    ed.updateState();   // кнопки ⠿ 🗑 у выбранной главы
  }

  /** Стрелки вправо / вниз в конце заголовка — в следующий блок: в список глав и «Скрыть» курсор не встаёт (22.11). */
  onKeyFirst(e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowDown') return false;
    if (e.shiftKey) return false;
    const r = getRange(this.root);
    if (!r || !r.collapsed) return false;
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const title = n && n.closest && n.closest('.ted-toc__title');
    if (!title || !this.root.contains(title)) return false;
    const t = document.createRange();
    t.selectNodeContents(title);
    t.setStart(r.endContainer, r.endOffset);
    if (t.toString().replace(/\u200b/g, '').length) return false;
    e.preventDefault();
    const next = title.closest('.ted-toc').nextElementSibling;
    if (next && next.isContentEditable !== false && next.getAttribute('contenteditable') !== 'false') { placeCaret(next, false); this.editor.updateState(); }
    return true;
  }

  /** Заголовок — одна строка: Enter — новая глава (окно «Глава содержания»), Backspace в начале не ломает блок. */
  onKey(e) {
    const r = getRange(this.root);
    if (!r) return false;
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const title = n && n.closest && n.closest('.ted-toc__title');
    if (!title || !this.root.contains(title)) return false;
    if (e.key === 'Enter') { e.preventDefault(); if (!e.shiftKey) { this.toc = title.closest('.ted-toc'); this.openChapter(null); } return true; }
    const t = document.createRange();
    t.selectNodeContents(title);
    if (e.key === 'Backspace' && r.collapsed) { t.setEnd(r.startContainer, r.startOffset); if (!t.toString().length) { e.preventDefault(); return true; } }
    if (e.key === 'Delete' && r.collapsed) { t.setStart(r.endContainer, r.endOffset); if (!t.toString().length) { e.preventDefault(); return true; } }
    return false;
  }
}

// ---- blocks/columns/columns.js ----
// Блок «Колонки» — полностью в папке (этап 5). Контейнер: колонки — «хосты» обычных блоков (общий код — resources/js/core/containers.js).
const COLUMNS_BLOCK = {
  "type": "columns",
  "title": "Колонки",
  "jsonExample": "{ \"type\": \"columns\", \"columns\": [{ \"blocks\": [{ \"type\": \"p\", \"text\": \"Левая\" }] }, { \"blocks\": [{ \"type\": \"p\", \"text\": \"Правая\" }] }] } — от 2 до 4",
  "figma": "block-columns",
  "menu": { "group": "Макет", "order": 0, "icon": "columns", "words": "колонки столбцы сетка карточки columns grid", "convert": false, "sample": "<div class=\"ted-columns ted-columns--2\"><div class=\"ted-columns__col\"><h6>Доставка</h6><p>От одного до трёх дней.</p></div><div class=\"ted-columns__col\"><h6>Возврат</h6><p>В течение двух недель.</p></div></div>" },
  "selector": ".ted-columns",
  "html": {},
  "inContainers": false,
  "narrow": true,
  "container": true,
  "unnestText": true
};






// на планшете не больше двух в ряд, на телефоне одна под другой. Правка: колонка — «хост» блоков.

const COLUMNS_MIN = 2;
const COLUMNS_MAX = 4;

/** Пустая колонка (решение 22.11): один пустой абзац с обычной заглушкой «/» — в колонку пишут что угодно, как в документ. */
function makeColumn(doc, frag = null) {
  const col = doc.createElement('div');
  col.className = `ted-columns__col ${HOST_CLASS}`;
  if (frag && frag.childNodes.length) { col.appendChild(frag); return col; }
  const p = doc.createElement('p');
  p.appendChild(doc.createElement('br'));
  col.append(p);
  return col;
}

function makeColumns(doc, count = 2) {
  const el = doc.createElement('div');
  el.className = `ted-columns ted-columns--${count}`;
  for (let i = 0; i < count; i += 1) el.appendChild(makeColumn(doc));
  return el;
}

/** Наш вывод или форма правки → форма правки. */
function cleanColumns(node, doc, cleanBlocks, idOk) {
  const cols = [...node.querySelectorAll(':scope > .ted-columns__col')].slice(0, COLUMNS_MAX);
  if (!cols.length) return null;
  const el = doc.createElement('div');
  if (idOk && idOk(node.id)) el.id = node.id;
  for (const c of cols) {
    const frag = cleanBlocks([...c.childNodes]);
    stripInHost(frag, doc);
    const col = doc.createElement('div');
    col.className = `ted-columns__col ${HOST_CLASS}`;
    col.appendChild(frag);
    el.appendChild(col);
  }
  el.className = `ted-columns ted-columns--${Math.max(COLUMNS_MIN, el.children.length)}`;
  return el;
}

/** Правка: только колонки, класс числа колонок, тело каждой — как корень. */
function normalizeColumns(el, doc, normalizeBody) {
  let changed = false;
  for (const n of [...el.childNodes]) {
    if (n.nodeType === 1 && (n.classList.contains('ted-columns__col') || n.hasAttribute('data-tedui-m'))) continue;
    n.remove();
    changed = true;
  }
  const cols = [...el.querySelectorAll(':scope > .ted-columns__col')];
  for (const c of cols) {
    if (!c.classList.contains(HOST_CLASS)) { c.classList.add(HOST_CLASS); changed = true; }
    if (normalizeBody(c)) changed = true;
    for (const b of c.querySelectorAll(':scope > [class*="ted-bg-"]')) {
      for (const k of [...b.classList]) if (k.startsWith('ted-bg-')) b.classList.remove(k);
      if (!b.className) b.removeAttribute('class');
      changed = true;
    }
  }
  const want = `ted-columns ted-columns--${Math.min(COLUMNS_MAX, Math.max(COLUMNS_MIN, cols.length))}`;
  if (el.className !== want) { el.className = want; changed = true; }
  return changed;
}

/** Форма правки → HTML сайта. */
function serializeColumns(el, serializeBody) {
  const id = el.id ? ` id="${el.id}"` : '';
  const cols = [...el.querySelectorAll(':scope > .ted-columns__col')];
  const n = Math.min(COLUMNS_MAX, Math.max(COLUMNS_MIN, cols.length));
  return `<div class="ted-columns ted-columns--${n}"${id}>\n${cols.map((c) => `<div class="ted-columns__col">\n${serializeBody(c)}\n</div>`).join('\n')}\n</div>`;
}


/** Колонки без колонок — абзац; иначе — только колонки, класс их числа, тело каждой — как корень. */
function normalizeColumnsBlock(el, doc, normalizeBody) {
  if (!el.querySelector('.ted-columns__col')) {
    const p = doc.createElement('p');
    p.appendChild(doc.createElement('br'));
    el.replaceWith(p);
    return true;
  }
  return normalizeColumns(el, doc, normalizeBody || ((b) => normalizeRoot(b)));
}

/** Колонки в теле другого контейнера раскрываются: блоки колонок подряд. */
function unnestColumns(inner, doc) {
  const flat = doc.createDocumentFragment();
  for (const col of inner.querySelectorAll('.ted-columns__col')) while (col.firstChild) flat.appendChild(col.firstChild);
  return flat;
}

registerBlock({
  toMarkdown: (el, md) => [...el.children].map((c) => md.blocks(c)).join('\n\n'),   // Ted.toMarkdown (22.11): колонки — друг за другом
  ...COLUMNS_BLOCK,
  // Ted.fromBlocks (29.11): { "type": "columns", "columns": [{ "blocks": [ … ] }, { "blocks": [ … ] }] } — от 2 до 4 колонок
  fromJson: (b) => { const cols = (b.columns || []).slice(0, 4); while (cols.length < 2) cols.push({}); return `<div class="ted-columns ted-columns--${cols.length}">${cols.map((c) => `<div class="ted-columns__col">${blocksToHtml(c.blocks || (c.text ? [{ type: 'p', text: c.text }] : []))}</div>`).join('')}</div>`; },
  toJson: (el, doc) => ({ type: 'columns', columns: [...el.querySelectorAll(':scope > .ted-columns__col')].map((c) => ({ blocks: htmlToBlocks(c.innerHTML, doc) })) }),
  match: (el) => el.tagName === 'DIV' && el.classList.contains('ted-columns'),
  /** Две колонки рядом, в каждой — пустой абзац с обычной заглушкой (решение 22.11); курсор в первой. */
  create: (doc) => { const el = makeColumns(doc, 2); return { el, focus: el.querySelector('p') }; },
  /** Наш вывод или форма правки → форма правки (2–4 колонки); не колонки — содержимое как обычные блоки. */
  clean: (node, doc, idOk) => cleanColumns(node, doc, (nodes) => sanitizeNodes(nodes, doc), idOk) || sanitizeNodes([...node.childNodes], doc),
  serialize: (el) => serializeColumns(el, (body) => serializeBlocks(body)),
  normalize: normalizeColumnsBlock,
  unnest: unnestColumns,
  canAlign: () => false,
  canBg: () => false,
  editorUi: (editor) => new ColumnsUI(editor),
  editorUiName: 'columns',
  /** Пустая колонка — обычная заглушка абзаца с «/» (как в документе), во всех колонках сразу (решение 22.11). */
  placeholders: (editor, root) => {
    // колонка узкая — короткая заглушка с «/» (решение заказчика 22.11: полная обрезалась многоточием)
    const text = editor.options.placeholder || 'Введите «/» или текст';
    for (const col of root.querySelectorAll('.ted-columns > .ted-columns__col')) {
      const only = col.children.length === 1 ? col.firstElementChild : null;
      if (only && only.tagName === 'P' && isEmptyBlock(only)) setPlaceholder(only, text);
    }
  },
  /** В наборе без колонок — блоки колонок подряд; так же на сервере — columns.php. */
  toText: (el) => [...el.querySelectorAll(':scope > .ted-columns__col')].flatMap((c) => [...c.children].filter((b) => b.textContent.trim()).map((b) => b.cloneNode(true))),
});

// ---- blocks/columns/columns.editor.js ----
// Колонки в правке (этап 6.2, макет block-columns).
// Колонка — тело с любыми блоками (кроме фона и других контейнеров). Кнопки колонки (⠿ 🗑) — общие кнопки элемента
// (как у шагов): в правом верхнем углу колонки; перестановка — перетаскиванием по сетке. Колонок 2–4: у двух корзины нет.
// Под блоком — «+ Добавить колонку» (как «Добавить автора»), пока колонок меньше четырёх.
// Клавиши: Backspace в начале колонки и Delete в её конце не склеивают соседние колонки; Tab / Shift+Tab — в соседнюю колонку;
// Enter в пустой строке последней колонки после ещё одной пустой — выход из колонок (новый абзац под блоком, решение 22.11).





class ColumnsUI {
  constructor(editor) {
    this.editor = editor;
    this.root = editor.editable;
    this.column = editor.column;
    this.cols = null;
    this.addBtn = h('button', { type: 'button', class: 'ted-ui-addauthor ted-ui-coladd' }, [icon('plus'), h('span', { text: 'Добавить колонку' })]);
    this.addBtn.addEventListener('mousedown', (e) => e.preventDefault());
    this.addBtn.addEventListener('click', () => this.addColumn());
    this.column.appendChild(this.addBtn);
    this.ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.place()) : null;
  }

  /** Колонка — пункт блока: кнопки над её правым верхним углом; колонок не меньше двух; после удаления — класс их числа. */
  itemAt(node) { const c = node && node.closest ? node.closest('div.ted-columns > .ted-columns__col') : null; return c && this.editor.editable.contains(c) ? c : null; }

  ownsItem(li) { return li.classList.contains('ted-columns__col') && !!li.parentNode && li.parentNode.classList.contains('ted-columns'); }

  get itemAbove() { return 'card'; }

  canRemove(li) { return li.parentNode.querySelectorAll(':scope > .ted-columns__col').length > 2; }

  itemRemoved(li, el) { el.className = `ted-columns ted-columns--${el.querySelectorAll(':scope > .ted-columns__col').length}`; }

  /** Курсор после удаления соседней колонки — в первую строку текста (не в картинку). */
  itemCaret(col) { return col.firstElementChild && !col.firstElementChild.matches([wrapSelector(), 'figure', objectSelector()].filter(Boolean).join(', ')) ? col.firstElementChild : (col.querySelector(':scope > :is(p, h2, h3, h4, h5, h6)') || col); }

  get removedToast() { return 'Колонка удалена'; }

  /** Меню ⠿ колонки (клик без перетаскивания): удалить весь блок колонок (заказчик 02.12). */
  itemMenu(col, close) {
    const el = col.parentNode;
    return [menuItem({ value: 'delete', label: 'Удалить колонки', iconName: 'trash-danger', danger: true, onSelect: () => { close(); this.editor.handle.remove(el); } })];
  }

  destroy() { this.ro?.disconnect(); }

  current() {
    const ed = this.editor;
    if (ed.mode !== 'edit' || !ed.isFocused()) return null;
    const r = getRange(this.root);
    const n = r && (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode);
    const col = n && n.closest && n.closest('.ted-columns > .ted-columns__col');
    const el = col && col.parentElement;
    return el && this.root.contains(el) ? el : null;
  }

  sync() {
    const el = this.current();
    if (this.cols && this.cols !== el) { this.cols.removeAttribute('data-tedui-addbtn'); this.ro?.unobserve(this.cols); }
    if (el && el !== this.cols) this.ro?.observe(el);
    this.cols = el;
    const full = el && el.querySelectorAll(':scope > .ted-columns__col').length >= COLUMNS_MAX;
    if (!el || full) {   // при перетаскивании колонки «Добавить колонку» остаётся (22.11)
      if (el) el.removeAttribute('data-tedui-addbtn');
      this.addBtn.classList.remove('is-visible');
      return;
    }
    el.setAttribute('data-tedui-addbtn', '');   // место под «Добавить колонку»
    this.place();
  }

  place() {
    const el = this.cols;
    if (!el || !el.isConnected || !el.hasAttribute('data-tedui-addbtn')) { this.addBtn.classList.remove('is-visible'); return; }
    const cr = this.column.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    this.addBtn.style.top = `${r.bottom - cr.top + 20}px`;
    this.addBtn.style.left = `${r.left - cr.left}px`;
    this.addBtn.classList.add('is-visible');
  }

  /** Новая колонка в конец — пустой абзац с обычной заглушкой; курсор в него. */
  addColumn() {
    const el = this.cols;
    if (!el || el.querySelectorAll(':scope > .ted-columns__col').length >= COLUMNS_MAX) return null;
    const ed = this.editor;
    ed.history.commit();
    const col = makeColumn(document);
    el.appendChild(col);
    el.className = `ted-columns ted-columns--${el.querySelectorAll(":scope > .ted-columns__col").length}`;
    placeCaret(col.firstElementChild || col, false);
    ed.afterChange({ immediate: true });
    return col;
  }

  /** Колонка и блок в ней, где стоит курсор (свёрнутое выделение). */
  caretCol() {
    const r = getRange(this.root);
    if (!r || !r.collapsed) return null;
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const col = n && n.closest && n.closest('.ted-columns > .ted-columns__col');
    if (!col || !this.root.contains(col)) return null;
    const block = [...col.children].find((c) => c.contains(n)) || null;
    return { r, n, col, block };
  }

  /** Tab / Shift+Tab — в соседнюю колонку (в начало её первого блока / конец последнего); в списке и коде Tab свой. */
  onTab(e) {
    const at = this.caretCol();
    if (!at || !at.block || at.n.closest('li, pre, td, th')) return false;
    const cols = [...at.col.parentNode.querySelectorAll(':scope > .ted-columns__col')];
    const next = cols[cols.indexOf(at.col) + (e.shiftKey ? -1 : 1)];
    e.preventDefault();
    if (!next) return true;   // за краем колонок — ничего (Tab в обычном тексте ничего не делает)
    const target = e.shiftKey ? next.lastElementChild : next.firstElementChild;
    placeCaret(target || next, !e.shiftKey ? false : true);
    this.editor.updateState();
    return true;
  }

  /** Enter в пустой строке в конце колонки, когда строкой выше тоже пусто: обе пустые строки убираются; из последней
   *  колонки курсор уходит в новый абзац под колонками, из остальных — в начало следующей колонки (заказчик 30.11: из первой
   *  колонки выйти было нельзя). Две пустые строки подряд в колонке поставить можно, Enter в третьей — выход. */
  onEnter(e) {
    const at = this.caretCol();
    if (!at || !at.block) return false;
    const cols = [...at.col.parentNode.querySelectorAll(':scope > .ted-columns__col')];
    if (at.block !== at.col.lastElementChild) return false;
    const next = cols[cols.indexOf(at.col) + 1];
    const prev = at.block.previousElementSibling;
    if (at.block.tagName !== 'P' || !isEmptyBlock(at.block) || !prev || prev.tagName !== 'P' || !isEmptyBlock(prev)) return false;
    e.preventDefault();
    const ed = this.editor;
    ed.history.commit();
    at.block.remove();
    prev.remove();
    if (!at.col.firstElementChild) { const p = document.createElement('p'); p.appendChild(document.createElement('br')); at.col.appendChild(p); }
    if (next) {
      const target = next.firstElementChild || next;
      placeCaret(target, false);   // в начало следующей колонки
      ed.afterChange({ immediate: true, focus: target });
      return true;
    }
    const out = document.createElement('p');
    out.appendChild(document.createElement('br'));
    at.col.parentNode.after(out);
    placeCaret(out, false);
    ed.afterChange({ immediate: true, focus: out });
    return true;
  }

  /** Backspace в начале колонки и Delete в конце не склеивают колонки. true — нажатие обработано. */
  /** Tab и Enter — раньше общих клавиш редактора (Tab в тексте ничего не делает, Enter делит абзац). */
  onKeyFirst(e) {
    if (e.key === 'Tab') return this.onTab(e);
    if (e.key === 'Enter' && !e.shiftKey) return this.onEnter(e);
    return false;
  }

  onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    if (e.key !== 'Backspace' && e.key !== 'Delete') return false;
    const r = getRange(this.root);
    if (!r || !r.collapsed) return false;
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const col = n && n.closest && n.closest('.ted-columns > .ted-columns__col');
    if (!col || !this.root.contains(col)) return false;
    // только на краю колонки: в начале её первого блока / в конце последнего
    const block = [...col.children].find((c) => c.contains(n)) || col.childNodes[r.startOffset] || null;
    if (block !== (e.key === 'Backspace' ? col.firstElementChild : col.lastElementChild)) return false;
    const t = document.createRange();
    t.selectNodeContents(block && block.nodeType === 1 ? block : col);
    if (e.key === 'Backspace') t.setEnd(r.startContainer, r.startOffset);
    else t.setStart(r.endContainer, r.endOffset);
    if (t.toString().replace(/​/g, '').length) return false;
    // пустой первый абзац перед другими блоками убирается (как в теле аккордеона); иначе — ничего не склеивается
    const first = e.key === 'Backspace' ? col.firstElementChild : null;
    if (first && first.tagName === 'P' && !first.textContent.trim() && !first.querySelector('img') && col.children.length > 1 && first.contains(n)) {
      const ed = this.editor;
      ed.history.commit();
      const next = first.nextElementSibling;
      first.remove();
      placeCaret(next, false);
      ed.afterChange({ immediate: true });
    }
    e.preventDefault();
    return true;
  }
}

// ---- resources/js/ui/widgets.js ----
// Элементы интерфейса по библиотеке «Симфлекс АИ»: кнопка панели (Tabs/main soft),
// маленькая кнопка (Buttons/icon-small), подсказка (Tooltip/main),
// выпадающая панель (Dropdown/main) с уголком.



const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

function h(tag, attrs = {}, children = []) {
  const el = document.createElement(tag);
  // подписи интерфейса — на языке редактора (resources/js/core/i18n.js); русские запоминаются для смены языка на лету
  let ruText;
  let ruAttrs = null;
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') { ruText = String(v); el.textContent = t(ruText); }
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (I18N_ATTRS.includes(k) && typeof v === 'string') { (ruAttrs = ruAttrs || {})[k] = v; el.setAttribute(k, t(v)); }
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of [].concat(children)) {
    if (c === null || c === undefined || c === false) continue;
    if (typeof c === 'string') { const span = c; el.appendChild(document.createTextNode(t(span))); if (attrs.text === undefined && [].concat(children).length === 1) ruText = span; continue; }
    el.appendChild(c);
  }
  i18nMark(el, ruText, ruAttrs);
  return el;
}

/**
 * Открыто окно админки поверх редактора (файловый менеджер CMS и др.: у <html> класс modal-open) — клавиши (Esc, стрелки)
 * принадлежат ему: обработчики редактора на document их не трогают (иначе Esc закрывал меню редактора, а не менеджер; 22.11).
 */
function adminModalOpen(ui) {
  if (typeof document === 'undefined' || !document.documentElement.classList.contains('modal-open')) return false;
  if (!ui) return true;
  if (expandedBox(ui)) return false;   // развёрнутый редактор — поверх всех окон
  // редактор сам лежит в этом окне — клавиши его, пока его не закрыло другое окно (Team, 26.12: Esc в «Добавить блок» закрывал
  // всё окно, и текст пропадал)
  let own = false;
  for (let el = ui.parentElement; el && !own; el = el.parentElement) own = getComputedStyle(el).position === 'fixed' || el.matches('dialog, [role="dialog"], [aria-modal="true"]');
  if (!own) return true;
  const bar = (ui.querySelector('.ted-ui-toolbar') || ui).getBoundingClientRect();
  const top = document.elementFromPoint(bar.left + bar.width / 2, bar.top + bar.height / 2);
  return !!top && !ui.contains(top) && !(ui.tedPortal && ui.tedPortal.contains(top)) && !top.contains(ui);
}

function icon(name) {
  const tpl = document.createElement('template');
  tpl.innerHTML = ICONS[name] || ICONS.help;
  return tpl.content.firstElementChild;
}

/** Mod+Shift+2 → Ctrl+Shift+2 / ⌘⇧2 */
function formatKeys(keys) {
  if (!keys) return '';
  if (IS_MAC) return keys.replace(/Mod\+/g, '⌘').replace(/Shift\+/g, '⇧').replace(/Alt\+/g, '⌥');
  return keys.replace(/Mod/g, 'Ctrl');
}

const keepFocus = (el) => el.addEventListener('mousedown', (e) => e.preventDefault());

/** Кнопка панели: иконка 24 (+ шеврон 24 у выпадающих), p 8, r 12. */
function button({ name, label, keys, iconName, text, chevron = false, cls = '', soon = 0, onClick }) {
  const btn = h('button', {
    type: 'button',
    class: `ted-ui-btn${soon ? ' is-soon' : ''} ${cls}`.trim(),
    'data-act': name,
    'aria-label': label,
    'data-tip': soon ? `${label} — этап ${soon}` : label,
    'data-keys': keys || null,
  });
  if (iconName) btn.appendChild(icon(iconName));
  if (text) btn.appendChild(h('span', { text }));
  if (chevron) {
    // стрелка списка: открыт список — плавно поворачивается вверх (aria-expanded ставит Popover)
    const arrow = icon('chevron-down');
    arrow.classList.add('ted-ui-btn__chevron');
    btn.appendChild(arrow);
    btn.setAttribute('aria-haspopup', 'true');
    btn.setAttribute('aria-expanded', 'false');
  }
  keepFocus(btn);
  if (onClick && !soon) btn.addEventListener('click', onClick);
  return btn;
}

/** Buttons/icon-small: 24 × 24, r 8. */
function smallButton({ name, label, iconName, flat = false, onClick }) {
  const btn = h('button', {
    type: 'button',
    class: `ted-ui-small${flat ? ' ted-ui-small--flat' : ''}`,
    'data-act': name,
    'aria-label': label,
    'data-tip': label,
  }, [icon(iconName)]);
  keepFocus(btn);
  if (onClick) btn.addEventListener('click', onClick);
  return btn;
}

/** Пункт меню (Dropdown/main item). */
function menuItem({ value, label, iconName, iconColor = null, iconClass = null, active = false, soon = 0, danger = false, submenu = false, onSelect }) {
  const item = h('button', {
    type: 'button',
    class: `ted-ui-item${active ? ' is-active' : ''}${soon ? ' is-soon' : ''}${danger ? ' ted-ui-item--danger' : ''}`,
    'data-value': value,
    role: 'menuitem',
    'aria-disabled': soon ? 'true' : null,
    'aria-haspopup': submenu ? 'menu' : null,
    'data-tip': soon ? `Появится на этапе ${soon}` : null,
  }, [
    iconName ? (() => { const i = icon(iconName); if (iconColor) i.style.color = iconColor; if (iconClass) i.classList.add(iconClass); return i; })() : null,
    h('span', { class: 'ted-ui-item__label', text: label }),
    submenu ? icon('chevron-right') : null,
  ]);
  keepFocus(item);
  if (onSelect && !soon) item.addEventListener('click', () => onSelect(value, item));
  return item;
}

// ---------------------------------------------------------------------------
// Подсказки без задержки, под элементом, уголок по центру.
// ---------------------------------------------------------------------------

class Tooltip {
  constructor(host) {
    this.host = host;
    this.corner = h('div', { class: 'ted-ui-tip__corner' });
    this.body = h('div', { class: 'ted-ui-tip__body' });
    this.el = h('div', { class: 'ted-ui-tip', role: 'tooltip' }, [this.corner, this.body]);
    host.appendChild(this.el);
    this.current = null;
    this.flash = null;
    host.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[data-tip]');
      if (target === this.current) return;
      this.hide();
      if (!target || !host.contains(target) || target.getAttribute('aria-expanded') === 'true') return;
      this.current = target;
      this.show(target);
    });
    host.addEventListener('mouseleave', () => this.hide());
    // подсказка стоит на экране, а кнопка у блока при прокрутке уезжает — подсказку прячем (у кнопок шапки — остаётся)
    this._scroll = () => { if (this.current && !this.current.closest('.ted-ui-toolbar')) this.hide(); };
    window.addEventListener('scroll', this._scroll, true);
    this.destroy = () => window.removeEventListener('scroll', this._scroll, true);
    host.addEventListener('mousedown', (e) => {
      if (!e.target.closest('.is-soon')) this.hide();
    });
  }

  show(target, text) {
    // открыто меню — подсказки элементов под ним не нужны
    const PANEL = '.ted-ui-pop:not(.is-closing), .ted-ui-picker:not(.is-closing)';   // и «Все блоки» (26.12: подсказка ложилась на них)
    const open = this.host.querySelector(PANEL) || this.host.tedPortal?.querySelector(PANEL);
    if (!text && open && !target.closest('.ted-ui-pop, .ted-ui-picker')) return;
    // редактор в окне с transform: подсказка — в обёртке выше окна, иначе fixed считается от окна и она встаёт не там
    const trap = fixedTrap(this.host);
    const parent = trap ? portalFor(this.host, trap) : this.host;
    if (this.el.parentElement !== parent) parent.appendChild(this.el);
    const keys = target.getAttribute('data-keys');
    this.body.textContent = text || target.getAttribute('data-tip');
    if (keys && !text) this.body.appendChild(h('kbd', { text: formatKeys(keys) }));
    const r = target.getBoundingClientRect();
    this.el.style.left = '0px';
    this.el.style.top = '0px';
    this.el.style.setProperty('--corner-x', '0px');
    const w = this.el.offsetWidth;
    const center = r.left + r.width / 2;
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, center - w / 2));
    this.el.style.left = `${left}px`;
    this.el.style.top = `${r.bottom + 4}px`;
    // уголок указывает на элемент, даже если подсказку прижало к краю окна
    this.el.style.setProperty('--corner-x', `${Math.round((center - left - w / 2) * 2)}px`);
    this.el.classList.add('is-visible');
  }

  /** Короткое сообщение у элемента (например, «появится на этапе 5»). */
  notify(target, text) {
    this.current = target;
    this.show(target, text);
    clearTimeout(this.flash);
    this.flash = setTimeout(() => this.hide(), 1600);
  }

  hide() {
    clearTimeout(this.flash);
    this.current = null;
    this.el.classList.remove('is-visible');
  }
}

// ---------------------------------------------------------------------------
// Выпадающая панель с уголком 8×4 (в 24 px от левого края)
// ---------------------------------------------------------------------------

let popSeq = 0;
/** Видимые элементы, на которые встаёт фокус с клавиатуры (Tab внутри окна). */
function focusables(root) {
  return Array.from(root.querySelectorAll('button, input, textarea, select, a[href], [tabindex]:not([tabindex="-1"])'))
    .filter((el) => !el.disabled && el.getAttribute('aria-hidden') !== 'true' && el.offsetParent !== null);
}

/**
 * Предок, из-за которого position: fixed считается не от экрана (transform, filter, perspective, contain, will-change),
 * — самый внешний такой, или null. Так бывает, когда редактор во всплывающем окне админки: у Bootstrap-диалога transform
 * (заказчик 18.12: меню шапки в окне открывались не там и отставали при прокрутке окна).
 */
function fixedTrap(node) {
  // редактор во весь экран: виден только он сам, и fixed внутри него считается от экрана — обёртка не нужна (и не была бы видна)
  if (expandedBox(node)) return null;
  let trap = null;
  for (let el = node && node.parentElement; el && el !== document.documentElement; el = el.parentElement) {
    const cs = getComputedStyle(el);
    if (cs.transform !== 'none' || cs.perspective !== 'none' || cs.filter !== 'none'
      || (cs.backdropFilter && cs.backdropFilter !== 'none')
      || /paint|layout|strict|content/.test(cs.contain || '') || /transform|perspective|filter/.test(cs.willChange || '')
      || (cs.containerType && cs.containerType !== 'normal')) trap = el;
  }
  return trap;
}

/** Обёртка для меню вне такого предка: тот же класс и тема редактора (стили и цвета), сама без блока (display: contents). */
function portalFor(host, trap) {
  let p = host.tedPortal;
  if (!p || !p.isConnected || p.parentElement !== trap.parentElement) {
    if (p) p.remove();
    p = document.createElement('div');
    trap.after(p);
    host.tedPortal = p;
  }
  p.className = `${host.className} ted-ui-portal`;
  for (const a of ['data-ted-theme', 'lang', 'dir']) {
    if (host.hasAttribute(a)) p.setAttribute(a, host.getAttribute(a)); else p.removeAttribute(a);
  }
  return p;
}

class Popover {
  constructor(host) {
    this.host = host;
    this.el = null;
    this.anchor = null;
    this.onClose = null;
    this.keyHandler = null;
    this._outside = (e) => {
      if (!this.el) return;
      if (this.el.contains(e.target)) return;
      if (this.child && this.child.el && this.child.el.contains(e.target)) return;
      if (this.parent && this.parent.el && this.parent.el.contains(e.target)) return;
      if (this.anchor && this.anchor.contains && this.anchor.contains(e.target)) return;
      // кнопки блока и пункта (⠿ 🗑): окно закрывает их действие. Закрытие по нажатию укорачивало страницу, она
      // сдвигалась под курсором — кнопку отпускали мимо, и корзина не срабатывала (сайт texted 27.11, 1.0.4)
      if (e.target.closest && e.target.closest('.ted-ui-controls, .ted-ui-itemctl')) return;
      this.close();
    };
    this._key = (e) => {
      if (!this.el || adminModalOpen(this.host)) return;
      if (this.child?.isOpen && e.key !== 'Delete') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        this.close(true);
        return;
      }
      // окно с полями (диалог): Tab и Shift+Tab ходят по кругу внутри окна, не уходят в статью (доступность, 29.11)
      if (e.key === 'Tab' && this.el.getAttribute('role') === 'dialog' && this.el.contains(document.activeElement)) {
        const list = focusables(this.el);
        if (list.length) {
          const i = list.indexOf(document.activeElement);
          const next = e.shiftKey ? (i <= 0 ? list.length - 1 : i - 1) : (i === list.length - 1 ? 0 : i + 1);
          e.preventDefault();
          e.stopPropagation();
          list[next].focus();
          return;
        }
      }
      if (this.keyHandler) this.keyHandler(e);
      else if (this.el.querySelector('.ted-ui-item')) this.menuKeys(e);
    };
    this._reflow = () => this.place();
    this.resizeObserver = new ResizeObserver(this._reflow);
  }

  get isOpen() { return !!this.el; }

  /**
   * anchor — элемент или DOMRect. Уголок встаёт над точкой anchorX
   * (по умолчанию — центр иконки кнопки: left + 20).
   */
  open(content, anchor, { cls = '', onClose = null, focus = null, anchorX = null, keyHandler = null, side = null, align = 'start' } = {}) {
    this.close();
    this.side = side;
    this.align = align;   // 'end': окно раскрывается влево от кнопки (уголок у правого края), чтобы не уходить за край
    this.anchor = anchor;
    this.onClose = onClose;
    this.keyHandler = keyHandler;
    this.anchorX = anchorX;
    this.rel = null;
    this.anchorDX = undefined;
    // меню панели редактора (и их подменю) — под липкой панелью, прикреплены к окну (1.0.1): при прокрутке страницы не
    // уезжают, а не помещаются по высоте — прокручиваются внутри (страница под меню не докручивается)
    this.fixed = !!(anchor && anchor.closest && (anchor.closest('.ted-ui-toolbar')
      || (this.parent && this.parent.fixed && this.parent.el && this.parent.el.contains(anchor))));
    // место курсора до окна — Esc возвращает туда (afterKeyboardClose ставит редактор, проверка 22.11)
    const sel = typeof document !== 'undefined' ? document.getSelection() : null;
    this.returnRange = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    this.box = h('div', { class: 'ted-ui-pop__box' }, content);
    this.el = h('div', { class: `ted-ui-pop ${cls} is-opening`.trim() }, [h('div', { class: 'ted-ui-pop__corner' }), this.box]);
    // окно у блока или строки едет вместе с текстом — под шапку, а не поверх неё (заказчик 26.12)
    if (!this.fixed) this.el.classList.add('is-inline');
    const opening = this.el;
    setTimeout(() => opening.classList.remove('is-opening'), 480);   // каскад пунктов — только при открытии, не при фильтре
    // меню шапки в окне с transform — в обёртке выше этого окна: fixed от экрана, меню стоит под шапкой без отставания
    const trap = this.fixed ? fixedTrap(this.host) : null;
    (trap ? portalFor(this.host, trap) : this.host).appendChild(this.el);
    this.resizeObserver.observe(this.el);
    if (anchor && anchor.setAttribute) anchor.setAttribute('aria-expanded', 'true');
    // окно с заголовком (ссылка, якорь, медиа, iFrame, товар, «Заменить статью?»…) — диалог с этим названием (29.11)
    const title = this.el.querySelector('.ted-ui-form__title');
    this.el.id = `ted-pop-${++popSeq}`;
    if (title) {
      title.id = `${this.el.id}-title`;
      this.el.setAttribute('role', 'dialog');
      this.el.setAttribute('aria-labelledby', title.id);
    }
    if (anchor && anchor.setAttribute) anchor.setAttribute('aria-controls', this.el.id);
    this.place();
    // панель целиком в окне — докручиваем страницу плавно, когда редактор уже вытянулся под панель (без рывка)
    const panel = this.el;
    setTimeout(() => {
      if (this.el !== panel || this.fixed) return;
      const bottom = this.host.getBoundingClientRect().top - this.host.scrollTop + panel.offsetTop + panel.offsetHeight;
      const overflow = bottom - document.documentElement.clientHeight;
      if (overflow > 0) (expandedBox(this.host) || window).scrollBy({ top: overflow + 8, behavior: 'smooth' });
    }, 120);
    document.addEventListener('mousedown', this._outside, true);
    document.addEventListener('keydown', this._key, true);
    window.addEventListener('resize', this._reflow);
    window.addEventListener('scroll', this._reflow, true);
    if (focus) {
      const f = this.el.querySelector(focus);
      // кнопка в фокусе при открытии — без рамки фокуса (её видно только при переходе клавиатурой): иначе «Заменить» выглядела
      // кнопкой не из дизайна (сайт texted 27.11, 1.0.4)
      if (f) setTimeout(() => f.focus({ preventScroll: true, focusVisible: f.tagName !== 'BUTTON' }), 0);
    }
    return this.el;
  }

  /**
   * Окно настроек блока (решение 22.11): под блоком, левым краем по левому краю блока; уголок касается подложки
   * выбранного блока (8 px вокруг). Якорь живой — окно идёт за блоком, когда он меняет высоту.
   * Не помещается до конца редактора — редактор растёт вниз (grow), окно не переворачивается.
   */
  openUnder(nodes, el, opts = {}) {
    const anchor = {
      getBoundingClientRect: () => {
        // как меню блока (проверка 22.11): подложка выделения 8 вокруг блока, окно — по её левому краю, уголок на 8 ниже неё
        const r = el.getBoundingClientRect();
        const left = r.left - 8;
        return { left, right: left + 56, top: r.bottom + 12, bottom: r.bottom + 12, width: 56, height: 0 };
      },
    };
    return this.open(nodes, anchor, { cls: 'ted-ui-pop--link', focus: '.ted-ui-input', anchorX: (r) => r.left + 28, ...opts });
  }

  /**
   * Панель стоит внутри редактора (position: absolute) и прокручивается вместе с ним,
   * поэтому не отрывается от строки. Не помещается — редактор удлиняется снизу.
   */
  place() {
    if (!this.el || !this.anchor) return;
    if (this.fixed) { this.placeFixed(); return; }
    // место меню — от начала содержимого редактора: во весь экран он прокручивается сам (заказчик 25.12: меню блока вставало выше
    // своего блока на величину прокрутки)
    const box = this.host.getBoundingClientRect();
    const host = { left: box.left, top: box.top - this.host.scrollTop };
    let r;
    if (this.anchor.getBoundingClientRect) {
      r = this.anchor.getBoundingClientRect();
    } else {
      // неподвижная точка (строка с «/», выделение) — пересчитываем от редактора
      if (!this.rel) this.rel = { left: this.anchor.left - host.left, right: this.anchor.right - host.left, top: this.anchor.top - host.top, bottom: this.anchor.bottom - host.top, width: this.anchor.width || 0 };
      r = { left: this.rel.left + host.left, right: this.rel.right + host.left, top: this.rel.top + host.top, bottom: this.rel.bottom + host.top, width: this.rel.width };
    }
    if (this.anchorX !== null && this.anchorX !== undefined && this.anchorDX === undefined) {
      const ax = typeof this.anchorX === 'function' ? this.anchorX(r) : this.anchorX;
      this.anchorDX = ax - r.left;
    }
    const x = this.anchorDX !== undefined ? r.left + this.anchorDX : r.left + Math.min(20, r.width / 2);
    const w = this.el.offsetWidth;
    const viewportWidth = document.documentElement.clientWidth;
    const minL = Math.max(8, 8 - host.left);
    const maxL = Math.min(this.host.clientWidth, viewportWidth - host.left) - w - 8;
    let preferredLeft;
    let top;
    if (this.side === 'right') {
      const parent = this.parent?.el;
      const right = parent ? parent.offsetLeft + parent.offsetWidth + 8 : r.right + 8 - host.left;
      const left = parent ? parent.offsetLeft - w - 8 : r.left - w - 8 - host.left;
      preferredLeft = right <= maxL ? right : left;
      // подменю открылось слева — стрелка пункта смотрит влево (заказчик 22.11: «стрелка не в ту сторону»)
      if (this.anchor && this.anchor.classList) this.anchor.classList.toggle('is-sub-left', right > maxL);
      top = r.top - 12 - host.top;
      if (right > maxL && left < minL && parent) {
        preferredLeft = parent.offsetLeft;
        top = parent.offsetTop + parent.offsetHeight + 8;
      }
    } else {
      // уголок 8 px шириной стоит в 24 px от края → центр уголка = left + 28
      preferredLeft = this.align === 'end' ? x + 28 - w - host.left : x - 28 - host.left;
      top = r.bottom + 4 - host.top;
    }
    const left = Math.max(minL, Math.min(maxL, preferredLeft));
    this.el.style.setProperty('--corner-x', `${Math.max(16, Math.min(w - 24, x - host.left - left - 4))}px`);
    this.el.style.left = `${left}px`;
    this.el.style.top = `${Math.max(0, top)}px`;
    if (this.child?.isOpen) this.child.place();
    else (this.parent || this).grow();
  }

  /**
   * Меню панели редактора (1.0.1): координаты окна, под кнопкой, в пределах экрана; высота — до низа окна с отступом 8,
   * лишнее прокручивается внутри (полоса Scrollbar/scrollbar). Подменю — справа от меню (не помещается — слева, затем под ним).
   */
  placeFixed() {
    const r = this.anchor.getBoundingClientRect();
    if (r.bottom < 0) { this.close(); return; }   // шапка с кнопкой ушла за край экрана — меню не висит само по себе
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    this.el.style.position = 'fixed';
    this.box.style.overflowY = 'auto';
    const w = this.el.offsetWidth;
    let left;
    let top;
    let x;
    if (this.side === 'right' && this.parent?.el) {
      const pr = this.parent.el.getBoundingClientRect();
      const fitsRight = pr.right + 8 + w <= vw - 8;
      left = fitsRight ? pr.right + 8 : pr.left - w - 8;
      if (this.anchor.classList) this.anchor.classList.toggle('is-sub-left', !fitsRight);
      top = r.top - 12;
      if (!fitsRight && left < 8) { left = pr.left; top = pr.bottom + 8; }
      x = left + 28;
    } else {
      if (this.anchorX !== null && this.anchorX !== undefined && this.anchorDX === undefined) {
        const ax = typeof this.anchorX === 'function' ? this.anchorX(r) : this.anchorX;
        this.anchorDX = ax - r.left;
      }
      x = this.anchorDX !== undefined ? r.left + this.anchorDX : r.left + Math.min(20, r.width / 2);
      left = this.align === 'end' ? x + 28 - w : x - 28;
      top = r.bottom + 4;
    }
    left = Math.max(8, Math.min(vw - w - 8, left));
    top = Math.max(8, top);
    this.el.style.left = `${left}px`;
    this.el.style.top = `${top}px`;
    this.el.style.setProperty('--corner-x', `${Math.max(16, Math.min(w - 24, x - left - 4))}px`);
    this.box.style.maxHeight = `${Math.max(120, vh - top - this.box.offsetTop - 8)}px`;
    if (this.child?.isOpen) this.child.place();
  }

  /** Основное меню и подменю делят один запас высоты редактора. */
  grow() {
    if (this.fixed) return;
    const panels = this.host.querySelectorAll(':scope > .ted-ui-pop:not([style*="position: fixed"])');
    // «Все блоки» держатся за шапкой: места нужно столько, чтобы они помещались под ней в начале редактора
    const dock = this.host.querySelector(':scope > .ted-ui-dock > .ted-ui-picker');
    const under = dock ? dock.parentElement.previousElementSibling.offsetHeight + dock.offsetTop + dock.offsetHeight + 16 : 0;
    const bottom = Math.max(under, ...Array.from(panels, (panel) => panel.offsetTop + panel.offsetHeight + 16));
    if (bottom) this.host.style.setProperty('--ted-pop-min-height', `${bottom}px`);
    else this.host.style.removeProperty('--ted-pop-min-height');
  }
  close(byKeyboard = false) {
    if (!this.el) return;
    if (this.child) this.child.close();
    const el = this.el;
    this.resizeObserver.unobserve(el);
    const cb = this.onClose;
    if (this.anchor && this.anchor.setAttribute) this.anchor.setAttribute('aria-expanded', 'false');
    if (this.activeHolder) { this.activeHolder.removeAttribute('aria-activedescendant'); this.activeHolder = null; }
    this.owner = null;
    this.el = null;
    this.anchor = null;
    this.onClose = null;
    this.keyHandler = null;
    document.removeEventListener('mousedown', this._outside, true);
    document.removeEventListener('keydown', this._key, true);
    window.removeEventListener('resize', this._reflow);
    window.removeEventListener('scroll', this._reflow, true);
    el.classList.add('is-closing');
    setTimeout(() => {
      el.remove();
      (this.parent || this).grow();
    }, 100);
    if (cb) cb(byKeyboard);
    if (byKeyboard && this.afterKeyboardClose) this.afterKeyboardClose(this.returnRange);
  }

  /** Простое меню из пунктов. items: [{value,label,icon,soon}] или '-' (линия). */
  menu(items, anchor, { cls = '', active = null, onSelect, onClose } = {}) {
    // { heading: 'Текст' } — подпись раздела меню (text/t4, gray/medium; макет editor-dropdown style=color)
    const isActive = (v) => (Array.isArray(active) ? active.includes(v) : v === active);
    const nodes = items.map((it) => (it === '-'
      ? h('div', { class: 'ted-ui-pop__line' })
      : it.heading ? h('div', { class: 'ted-ui-pop__label', text: t(it.heading) })
      : menuItem({
        value: it.value,
        label: it.label,
        iconName: it.icon,
        iconColor: it.iconColor,
        iconClass: it.iconClass,
        active: isActive(it.value),
        soon: it.soon,
        danger: it.danger,
        submenu: it.submenu,
        onSelect: (v, item) => {
          if (it.submenu) return it.onOpen && it.onOpen(item);
          this.close();
          onSelect(v);
        },
      })));
    const el = this.open(nodes, anchor, { cls, onClose });
    el.setAttribute('role', 'menu');
    return el;
  }

  /**
   * Клавиши меню: ↑ ↓, Home / End — пункт; Enter или пробел — выбрать; → — открыть подменю, ← — закрыть подменю.
   * Курсор остаётся в статье (выделение для форматирования), поэтому выбранный пункт — подсветка и aria-activedescendant
   * у элемента в фокусе: программа чтения с экрана называет пункт (доступность, 29.11).
   */
  menuKeys(e) {
    const items = Array.from(this.el.querySelectorAll('.ted-ui-item:not(.is-soon)'));
    if (!items.length) return;
    let i = items.findIndex((x) => x.classList.contains('is-focus'));
    const stop = () => { e.preventDefault(); e.stopPropagation(); };
    const go = (n) => {
      items.forEach((x) => x.classList.remove('is-focus'));
      const it = items[n];
      it.classList.add('is-focus');
      it.scrollIntoView({ block: 'nearest' });
      if (!it.id) it.id = `${this.el.id || 'ted-pop'}-item-${n}`;
      const holder = document.activeElement;
      if (holder && holder !== document.body) holder.setAttribute('aria-activedescendant', it.id);
      this.activeHolder = holder;
    };
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      stop();
      if (i < 0) i = items.findIndex((x) => x.classList.contains('is-active'));
      go(e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length);
    } else if (e.key === 'Home' || e.key === 'End') {
      stop();
      go(e.key === 'Home' ? 0 : items.length - 1);
    } else if ((e.key === 'Enter' || e.key === ' ') && i >= 0) {
      stop();
      items[i].click();
    } else if (e.key === 'ArrowRight' && i >= 0 && items[i].getAttribute('aria-haspopup') === 'menu') {
      stop();
      items[i].click();   // подменю: первый пункт подсветит клавиша ↓
    } else if (e.key === 'ArrowLeft' && this.parent) {
      stop();
      this.close();
    }
  }
}

// ---------------------------------------------------------------------------
// Тостеры (Feedback/toast из дизайн-системы): чёрная плашка внизу по центру,
// текст 13, действие #63A1F7 (без значка, решение 22.11), таймер 2 px. Не больше трёх одновременно.
// Контейнер лежит в body (fixed), поэтому не обрезается контейнерами с overflow.
// ---------------------------------------------------------------------------

class Toaster {
  constructor() {
    this.stack = h('div', { class: 'ted-ui-toasts', role: 'status', 'aria-live': 'polite' });
    document.body.appendChild(this.stack);
  }

  show(text, { action = null, onAction = null, timeout = 3500, dark = false, status = '' } = {}) {
    // не больше трёх: лишние старые закрываем (считаем только те, что ещё не закрываются —
    // закрывающийся тост удаляется по таймеру, и ждать его в цикле нельзя)
    const open = Array.from(this.stack.children).filter((t) => !t.classList.contains('is-closing'));
    while (open.length >= 3) this.close(open.shift());
    const timer = h('span', { class: 'ted-ui-toast__timer' });
    timer.style.animationDuration = `${timeout}ms`;
    // dark — страница тёмная: тостер светлый (иначе чёрный сливается с фоном). Только в редакторе, в дизайн-системе такого варианта нет
    const variant = status === 'success' || status === 'error' ? ` ted-ui-toast--${status}` : dark ? ' ted-ui-toast--on-dark' : '';
    const toast = h('div', { class: `ted-ui-toast${variant}` }, [
      h('p', { class: 'ted-ui-toast__text', text }),
      action ? h('button', { type: 'button', class: 'ted-ui-toast__action' }, [h('span', { text: action })]) : null,
      timer,
    ]);
    if (action) {
      toast.querySelector('button').addEventListener('click', () => {
        if (onAction) onAction();
        this.close(toast);
      });
    }
    // пока курсор над тостом — таймер стоит
    let left = timeout;
    let started = Date.now();
    let id = setTimeout(() => this.close(toast), left);
    // только мышь: касание на телефоне браузер выдаёт за mouseenter без mouseleave — тост вставал на паузу навсегда
    // (заказчик 27.11, «тостер зависает»)
    let paused = false;
    toast.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || paused) return;
      paused = true;
      clearTimeout(id); left -= Date.now() - started; timer.style.animationPlayState = 'paused';
      this.layout(true);
    });
    toast.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse' || !paused) return;
      paused = false;
      started = Date.now(); id = setTimeout(() => this.close(toast), Math.max(300, left)); timer.style.animationPlayState = 'running';
      setTimeout(() => { if (!this.stack.matches(':hover')) this.layout(false); }, 30);
    });
    this.stack.appendChild(toast);
    this.layout(false);
    return toast;
  }

  /** Колода: новое уведомление спереди, старые за ним — чуть меньше и выглядывают сверху; expanded — списком (наведение). */
  layout(expanded) {
    const list = Array.from(this.stack.children).filter((t) => !t.classList.contains('is-closing')).reverse();   // новое — первое
    let y = 0;
    list.forEach((t, k) => {
      if (expanded) {
        t.style.setProperty('--toast-y', `${-y}px`);
        t.style.setProperty('--toast-scale', '1');
        y += t.offsetHeight + 8;
      } else {
        t.style.setProperty('--toast-y', `${-k * 8}px`);
        t.style.setProperty('--toast-scale', String(1 - k * 0.05));
      }
      t.toggleAttribute('data-back', !expanded && k > 0);
      t.style.zIndex = String(10 - k);
    });
  }

  close(toast) {
    if (!toast || toast.classList.contains('is-closing')) return;
    toast.classList.add('is-closing');
    this.layout(this.stack.matches(':hover'));
    setTimeout(() => toast.remove(), 160);
  }

  destroy() {
    this.stack.remove();
  }
}

// ---- resources/js/ui/exchange.js ----
// Перенос статей и нейросети (решения заказчика 22.11): выгрузка и загрузка JSON, Markdown и Word (.docx, 1.0.5), промт для нейросети.
// Меню «Ещё ⋯» → «Скопировать промт», «Загрузить .md или .json», «Выгрузить в Markdown», «Выгрузить в JSON». Загрузка заменяет статью — после предупреждения;
// «Отменить» в уведомлении возвращает прежнюю. Всё загруженное проходит обычную очистку и набор блоков поля.









/** Сохранить текст (или Blob) файлом — скачивание в браузере. */
function download(name, text, type) {
  const url = URL.createObjectURL(text instanceof Blob ? text : new Blob([text], { type }));
  const a = h('a', { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Выбрать файл и прочитать его как текст. */
function pickText(accept) {
  return new Promise((resolve) => {
    const input = h('input', { type: 'file', accept, hidden: true });
    input.addEventListener('change', async () => {
      const file = input.files && input.files[0];
      input.remove();
      resolve(file ? { name: file.name, text: await file.text() } : null);
    });
    document.body.appendChild(input);
    input.click();
  });
}

/**
 * Имя файла выгрузки без расширения (30.11): из названия статьи (опция title) или fileName, кириллица остаётся —
 * убираются только знаки, недопустимые в именах файлов (\ / : * ? " < > | и управляющие); до 100 знаков; пусто — «statya».
 */
function exportName(ed) {
  const raw = String(ed.options.title || ed.options.fileName || '');
  const name = raw.replace(/[\\/:*?"<>|\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100).replace(/[. ]+$/, '');
  return name || 'statya';
}
const fileName = (ed, ext) => `${exportName(ed)}.${ext}`;
const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Название документа (опция title) — для печати, Word и Markdown; без него — как раньше. */
const docTitle = (ed) => String(ed.options.title || '').trim();

/** Статья в JSON: { format, version, blocks } — блоки как у Ted.fromBlocks. */
function exportJson(ed) {
  const data = { format: 'texted-blocks', version: 1, blocks: htmlToBlocks(ed.getInnerHTML()) };
  download(fileName(ed, 'json'), JSON.stringify(data, null, 2), 'application/json');
}

/** Статья в Markdown; с названием (title) — первой строкой «# Название». */
function exportMarkdown(ed) {
  const title = docTitle(ed);
  download(fileName(ed, 'md'), (title ? `# ${title.replace(/\s+/g, ' ')}\n\n` : '') + htmlToMarkdown(ed.getInnerHTML()), 'text/markdown');
}

/** JSON (массив блоков или { blocks }) или Markdown → HTML; ошибка — понятное сообщение. */
function toHtml(kind, text) {
  if (kind === 'md') return { html: markdownToHtml(text) };
  let data;
  try { data = JSON.parse(text); } catch { return { error: 'Файл не похож на JSON' }; }
  const list = Array.isArray(data) ? data : data && Array.isArray(data.blocks) ? data.blocks : null;
  if (!list) return { error: 'В JSON нет списка блоков (blocks)' };
  const skipped = [];
  const html = blocksToHtml(list, skipped);
  return { html, skipped: skipped.filter((t) => t !== null) };
}

/** Заменить статью загруженным: история сохраняется — «Отменить» вернёт прежнюю. */
function replaceDoc(ed, html, skipped = [], prepare = null) {
  ed.history.commit();
  ed.editable.replaceChildren(ed.restrict(sanitizeHTML(html)));
  if (prepare) prepare();   // до записи в историю: «Отменить» сразу возвращает прежнюю статью
  if (!ed.editable.firstElementChild) ed.editable.appendChild(h('p', {}, [h('br')]));
  normalizeRoot(ed.editable);
  ed.afterChange({ immediate: true });
  const text = skipped.length ? tf('Статья заменена (пропущены неизвестные блоки: {types})', { types: [...new Set(skipped)].join(', ') }) : 'Статья заменена';
  ed.toast(text, { undo: true, timeout: skipped.length ? 8000 : undefined });
}

/** Предупреждение перед заменой: окно у кнопки «Ещё» (как «Ссылка»), «Заменить» / «Отмена». */
function confirmReplace(ed, anchor, onYes) {
  if (!ed.getInnerHTML()) { onYes(); return; }   // пустая статья — заменять нечего
  const yes = h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary', text: 'Заменить', onclick: () => { ed.popover.close(); onYes(); } });
  const no = h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--gray', text: 'Отмена', onclick: () => ed.popover.close() });
  ed.popover.open([
    h('div', { class: 'ted-ui-form__head' }, [h('p', { class: 'ted-ui-form__title', text: 'Заменить статью?' })]),
    h('p', { class: 'ted-ui-field__hint', text: 'Всё, что сейчас в редакторе, заменится загруженным. Вернуть можно кнопкой «Отменить» в уведомлении или Ctrl+Z.' }),
    h('div', { class: 'ted-ui-pop__line' }),
    h('div', { class: 'ted-ui-form__footer' }, [yes, no]),
  ], anchor, { cls: 'ted-ui-pop--link', align: 'end', focus: '.ted-ui-action--primary' });
}

/** «Загрузить»: файл .json или .md (формат — по расширению, иначе по содержимому) и, после предупреждения, замена статьи. */
async function importFile(ed, anchor) {
  const file = await pickText('.json,.md,.markdown,.txt,application/json,text/markdown,text/plain');
  if (!file) return;
  const kind = /\.json$/i.test(file.name) || /^\s*[[{]/.test(file.text) ? 'json' : 'md';
  const { html, error, skipped } = toHtml(kind, file.text);
  if (error) { ed.toast(error, { status: 'error' }); return; }
  confirmReplace(ed, anchor, () => replaceDoc(ed, html, skipped));
}

/** Выбрать файл и прочитать его целиком (ArrayBuffer). */
function pickBinary(accept) {
  return new Promise((resolve) => {
    const input = h('input', { type: 'file', accept, hidden: true });
    input.addEventListener('change', async () => {
      const file = input.files && input.files[0];
      input.remove();
      resolve(file ? { name: file.name, size: file.size, buffer: await file.arrayBuffer() } : null);
    });
    document.body.appendChild(input);
    input.click();
  });
}

// Word (.docx) нужен редко, а весит 35 КБ: в сборке — отдельный файл ted.docx.js рядом с ted.js, грузится при первом
// обращении (29.11; bin/build.json → lazy). В исходниках — обычный динамический import.
let docxModule = null;
async function loadDocx() {
  docxModule ??= await tedLazy('docx');
  return docxModule;
}

/** «Выгрузить в Word»: .docx; картинки встраиваются, не скачанные (чужой сайт без разрешения) — ссылкой. */
async function exportWord(ed) {
  let htmlToDocx;
  try { ({ htmlToDocx } = await loadDocx()); } catch { ed.toast('Не удалось загрузить выгрузку в Word (файл ted.docx.js). Обновите страницу', { status: 'error' }); return; }
  // с названием (title) документ начинается с заголовка 1 — как первая страница печати (30.11)
  const title = docTitle(ed);
  const html = (title ? `<h1>${escHtml(title)}</h1>` : '') + ed.getInnerHTML();
  const { blob, missedImages } = await htmlToDocx(html, { title: title || ed.options.fileName || document.title || '' });
  download(fileName(ed, 'docx'), blob);
  if (missedImages) ed.toast(tf('Выгружено в Word. Картинок не удалось встроить: {n} — вместо них ссылки', { n: missedImages }), { timeout: 8000 });
}

/** Word (.docx) → HTML статьи; ошибка — понятное сообщение. */
async function wordToHtml(name, buffer) {
  if (/\.doc$/i.test(name)) return { error: 'Старый формат .doc не поддерживается — сохраните файл в Word как .docx' };
  let docx;
  try { docx = await loadDocx(); } catch { return { error: 'Не удалось загрузить чтение Word (файл ted.docx.js). Обновите страницу' }; }
  try {
    return { ...(await docx.docxToHtml(buffer)), marker: docx.WORD_IMAGE };
  } catch {
    return { error: 'Файл не похож на документ Word (.docx)' };
  }
}

/**
 * Заменить статью документом Word. Картинки: на месте метки [[texted-word-image-N]] — блок «Изображение» с загрузкой
 * файла на сервер, как при вставке файла (хук pasteFiles блоков). Загрузки нет (upload) или блок не встал (набор без
 * изображений) — метка убирается. → сколько картинок не встало.
 */
function replaceWithWord(ed, { html, images = [], skippedImages = 0, marker = '[[texted-word-image-' }) {
  const canUpload = typeof ed.options.upload === 'function';
  const slots = [];
  let missed = skippedImages;
  replaceDoc(ed, html, [], () => {
    for (const p of [...ed.editable.querySelectorAll('p')]) {
      const text = p.textContent.trim();
      if (!text.startsWith(marker)) continue;
      const file = images[parseInt(text.slice(marker.length), 10) - 1];
      if (canUpload && file) { p.replaceChildren(h('br')); slots.push([p, file]); } else { p.remove(); missed++; }
    }
  });
  for (const [p, file] of slots) {
    const event = { clipboardData: { files: [file] } };
    if (!p.isConnected || !ed.blockUis.some((u) => u.pasteFiles && u.pasteFiles(event, p))) { if (p.isConnected) p.remove(); missed++; }
  }
  if (missed) ed.toast(tf('Статья заменена. Картинок не загружено: {n}', { n: missed }), { undo: true, timeout: 8000 });
  return missed;
}

/** «Загрузить из Word»: .docx и, после предупреждения, замена статьи. */
async function importWord(ed, anchor) {
  const file = await pickBinary('.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  if (!file) return;
  const doc = await wordToHtml(file.name, file.buffer);
  if (doc.error) { ed.toast(doc.error, { status: 'error' }); return; }
  confirmReplace(ed, anchor, () => replaceWithWord(ed, doc));
}

/** Промт для нейросети: как вернуть статью, чтобы редактор её принял (Markdown или JSON блоков). Собирается из реестра блоков. */
function aiPrompt() {
  const json = [...new Set(registeredBlocks().map((d) => d.jsonExample).filter(Boolean)),
    '{ "type": "markdown", "text": "Кусок статьи в Markdown — для всего остального" }'];
  return `Подготовь статью для редактора texted. Верни ТОЛЬКО результат, без пояснений, в одном из двух форматов.

Вариант 1 — Markdown:
- заголовки разделов: ## (подразделы — ###), заголовок «#» превратится в раздел;
- абзацы через пустую строку; **жирный**, *курсив*, \`код\`, [ссылка](https://…);
- списки «- пункт» и «1. пункт», задачи «- [ ] пункт» / «- [x] пункт»;
- цитата «> текст»; выноска «> [!NOTE] Заголовок» и следующие строки «> текст»;
- таблица | столбец | столбец | со строкой | --- | --- |;
- код в \`\`\`язык … \`\`\`; картинка ![описание](https://…); линия ---.

Вариант 2 — JSON: { "format": "texted-blocks", "version": 1, "blocks": [ … ] }, где блоки:
${json.map((j) => '  ' + j).join('\n')}

Правила: пиши по-русски, без HTML-тегов, без эмодзи в заголовках; не придумывай факты, которых нет в исходном тексте;
картинки — только по ссылкам из исходного текста. Ответ сохрани файлом .md или .json и загрузи в редактор: «Ещё» → «Загрузить .md или .json».

Исходный текст:
`;
}

/** Скопировать промт в буфер обмена. */
function copyPrompt(ed) {
  const text = aiPrompt();
  const done = () => ed.toast('Промт скопирован — вставьте его в нейросеть вместе с текстом статьи');
  // и без https: запасной способ сразу при нажатии (core/clipboard.js, 1.0.4) — раньше на http была только ошибка
  copyText(text).then((ok) => (ok ? done() : ed.toast('Не удалось скопировать промт', { status: 'error' })));
}

/** Смена языка интерфейса: название языка, на который переключит, — на нём самом (English / Русский). */
function langItem(ed) {
  const next = ed.lang === 'en' ? 'ru' : 'en';
  const item = menuItem({ value: 'lang', label: next === 'en' ? 'English' : 'Русский', iconName: 'type', onSelect: () => { ed.popover.close(); ed.setLang(next); } });
  const label = item.querySelector('.ted-ui-item__label');
  if (label) { label.textContent = next === 'en' ? 'English' : 'Русский'; delete label.__ru; }
  item.setAttribute('lang', next);
  return item;
}

/** Пункты «Ещё ⋯» (решения заказчика 22.11): промт для нейросети, загрузка (.md или .json — по файлу), выгрузка — отдельными пунктами, без подменю. */
function exchangeItems(ed, anchor) {
  const close = () => ed.popover.close();
  return [
    menuItem({ value: 'ai-prompt', label: 'Скопировать промт', iconName: 'copy', onSelect: () => { close(); copyPrompt(ed); } }),
    menuItem({ value: 'import', label: 'Загрузить .md или .json', iconName: 'file', onSelect: () => { close(); importFile(ed, anchor); } }),
    menuItem({ value: 'import-word', label: 'Загрузить из Word', iconName: 'file', onSelect: () => { close(); importWord(ed, anchor); } }),
    menuItem({ value: 'out-md', label: 'Выгрузить в Markdown', iconName: 'save', onSelect: () => { close(); exportMarkdown(ed); } }),
    menuItem({ value: 'out-json', label: 'Выгрузить в JSON', iconName: 'save', onSelect: () => { close(); exportJson(ed); } }),
    menuItem({ value: 'out-word', label: 'Выгрузить в Word', iconName: 'save', onSelect: () => { close(); exportWord(ed); } }),
    // «Microsoft Print to PDF» пишет файл со сдвигом ссылок — Яндекс Браузер его не открывает (22.11); подсказываем пункт браузера
    menuItem({ value: 'print', label: 'Печать и PDF', iconName: 'printer', onSelect: () => { close(); printWithHint(ed); } }),
    langItem(ed),
  ];
}

/**
 * Печать и PDF (решение заказчика 22.11): статья — в скрытой странице со стилями сайта и правилами для бумаги
 * (A4, поля; заголовок не отрывается от текста; картинки, таблицы, код, выноски не рвутся между страницами;
 * аккордеон раскрыт, вкладки — разделами подряд, как без скрипта). Дальше — окно печати браузера («Сохранить как PDF»).
 */
/** Печать с подсказкой про PDF: пункт «Ещё → Печать и PDF» и кнопка-принтер в просмотре (29.11). */
function printWithHint(ed) {
  ed.toast('Для PDF выберите в окне печати «Сохранить как PDF»', { timeout: 6000 });
  printDoc(ed);
}

function printDoc(ed) {
  // прежний кадр печати (если afterprint не пришёл) — убираем
  for (const old of document.querySelectorAll('iframe[data-ted-print]')) old.remove();
  const css = [...detectTedCss(), ...[].concat(ed.options.contentCss || [])];
  const frame = h('iframe', { title: 'Печать', 'data-ted-print': '', 'aria-hidden': 'true', style: 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden' });
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  doc.open();
  doc.write(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><base href="${esc(document.baseURI)}"><title>${esc(docTitle(ed) || ed.options.fileName || document.title || 'Статья')}</title>
${css.map((u) => `<link rel="stylesheet" href="${esc(u)}">`).join('\n')}
<style>
  @page { size: A4; margin: 18mm 16mm; }
  html, body { margin: 0; background: #fff; }
  .ted-content { --ted-u: 1px; }
  .ted-content :is(h2, h3, h4, h5, h6) { break-after: avoid; page-break-after: avoid; }
  /* общие правила для любых блоков; своё (полоса прогресса содержания…) — в @media print стилей блока */
  .ted-content > :not(p, ul, ol), .ted-content li, .ted-content img { break-inside: avoid; page-break-inside: avoid; }
  .ted-content p { orphans: 3; widows: 3; }
  .ted-content details > :not(summary) { display: block !important; height: auto !important; }
  .ted-content details::details-content { block-size: auto !important; content-visibility: visible !important; }
  .ted-content :is(iframe, video, audio, button) { display: none !important; }
  .ted-content a { color: inherit; }
  /* название статьи (опция title, 30.11) — первым на странице, как заголовок статьи */
  .ted-content > .ted-print-title { margin: 0 0 calc(var(--ted-gap) * var(--ted-u)); font-family: var(--ted-font-heading); font-weight: 700; font-size: calc(var(--ted-h2) * var(--ted-u)); line-height: 1.1; color: var(--ted-c-heading); break-after: avoid; page-break-after: avoid; }
  .ted-content > .ted-print-title + :is(h2, h3, h4, h5, h6) { margin-top: calc(var(--ted-gap-h) * var(--ted-u)); }
</style></head><body><div class="ted-content">${docTitle(ed) ? `<h1 class="ted-print-title">${esc(docTitle(ed))}</h1>` : ''}${ed.getInnerHTML()}</div></body></html>`);
  doc.close();
  for (const d of doc.querySelectorAll('details')) d.open = true;
  const done = () => setTimeout(() => frame.remove(), 500);
  const go = () => {
    if (!frame.isConnected || !frame.contentWindow) return;   // кадр уже убран (новая печать)
    frame.contentWindow.addEventListener('afterprint', done, { once: true });
    frame.contentWindow.focus();
    frame.contentWindow.print();
  };
  const ready = () => (doc.fonts && doc.fonts.ready ? doc.fonts.ready.then(go) : go());
  if (doc.readyState === 'complete') setTimeout(ready, 300); else frame.addEventListener('load', () => setTimeout(ready, 100), { once: true });
}

// ---- resources/js/ui/toolbar.js ----
// Верхняя панель (макет editor-toolbar). Кнопки по центру; не помещаются —
// панель прокручивается по горизонтали. Набор зависит от выбранного:
//   default — ничего не выбрано: стиль ▾, выравнивание ▾, цвет ▾ | вставка блоков | помощь, режим
//   text    — курсор в тексте:    стиль ▾, выравнивание ▾, цвет ▾ | B I U S код ссылка якорь | удалить, ✨ | помощь, режим
//   view    — режим просмотра:    только кнопка режима
// Кнопки будущих этапов показаны как в макете, по клику — подсказка «появится на этапе N».







/** Инструкция в «Помощи» — тексты шагов из макета (editor-help-text, step-text-1…4). */
const HELP_STEPS = [
  'Добавить блок: нажмите «/» в пустой строке или «+» слева.',
  'Все блоки с примерами: кнопка «Все блоки» на панели.',
  'Панель сверху меняется под выбранный блок. Выделите текст, чтобы его оформить.',
  'Поменять порядок: перетащите блок за ручку. Клик по ручке открывает меню с удалением.',
];

/** «Помощь» → «Статья с помощью нейросети» (решение заказчика 22.11). */
const AI_STEPS = [
  '«Ещё» → «Скопировать промт». Вставьте промт в нейросеть (ChatGPT, YandexGPT, GigaChat…) и добавьте после него текст или тезисы статьи.',
  'Нейросеть вернёт статью в Markdown или JSON. Сохраните ответ файлом .md или .json и загрузите: «Ещё» → «Загрузить .md или .json». Статья заменится, вернуть прежнюю — «Отменить».',
  'Можно проще: скопируйте ответ нейросети и вставьте в редактор — заголовки, списки, таблицы и код станут блоками.',
  'Проверьте факты и ссылки: нейросеть может ошибаться. Картинки загрузите в блоки «Изображение» сами.',
  'Чтобы доработать статью в нейросети, «Ещё» → «Выгрузить в Markdown» и отправьте файл ей вместе с просьбой.',
];

const ALIGNS = [
  { value: 'left', label: 'Слева', icon: 'align-left' },
  { value: 'center', label: 'По центру', icon: 'align-center' },
  { value: 'right', label: 'Справа', icon: 'align-right' },
];

class Toolbar {
  constructor(editor) {
    this.editor = editor;
    this.pop = editor.popover;
    const run = (cmd) => () => editor.exec(cmd);
    const soon = (stage) => (e) => editor.toast(`«${e.currentTarget.getAttribute('aria-label')}» появится на этапе ${stage}`);
    const b = (o) => {
      const btn = button(o);
      if (o.soon) btn.addEventListener('click', soon(o.soon));
      return btn;
    };

    // общие для default и text
    this.styleBtn = b({ name: 'style', label: 'Стиль текста', iconName: 'type', chevron: true, onClick: () => this.openStyleMenu() });
    this.alignBtn = b({ name: 'align', label: 'Выравнивание', iconName: 'align-left', chevron: true, onClick: () => this.openAlignMenu() });
    this.colorBtn = b({ name: 'color', label: 'Цвет', iconName: 'color', chevron: true, onClick: () => this.openColorMenu() });

    this.common = [this.styleBtn, this.alignBtn, this.colorBtn];

    // default: вставка блоков
    // «Все блоки»: вставка после блока с курсором (если курсора нет — в конец)
    this.allBlocksBtn = b({ name: 'all', label: 'Все блоки', iconName: 'layout-list', onClick: () => editor.blockMenu.openPicker((editor.isFocused() && editor.currentBlock()) || editor.lastBlock()) });
    // «Медиа ▾»: изображение, видео, аудио, файл — один выпадающий список (как стиль текста)
    this.mediaBtn = b({ name: 'media', label: 'Медиа', iconName: 'image', chevron: true, onClick: () => this.openMediaMenu() });
    // «Ещё ⋯ ▾»: действия с блоком и документом — список, поэтому со стрелкой, как у всех кнопок со списком (решение заказчика 19.11)
    this.moreBtn = b({ name: 'more', label: 'Ещё', iconName: 'dots-horizontal', chevron: true, onClick: () => this.openMoreMenu() });
    this.magicBtn = b({ name: 'magic', label: 'Форматировать текст', iconName: 'magic', onClick: run('format') });

    // text: форматирование
    this.marks = {
      bold: b({ name: 'bold', label: 'Жирный', iconName: 'bold', keys: keysFor('bold'), onClick: run('bold') }),
      italic: b({ name: 'italic', label: 'Курсив', iconName: 'italic', keys: keysFor('italic'), onClick: run('italic') }),
      underline: b({ name: 'underline', label: 'Подчёркнутый', iconName: 'underline', keys: keysFor('underline'), onClick: run('underline') }),
      strike: b({ name: 'strike', label: 'Зачёркнутый', iconName: 'strike', keys: keysFor('strike'), onClick: run('strike') }),
      code: b({ name: 'code', label: 'Код', iconName: 'code-inline', keys: keysFor('code'), onClick: run('code') }),
      link: b({ name: 'link', label: 'Ссылка', iconName: 'link', keys: keysFor('link'), onClick: run('link') }),
    };
    this.anchorBtn = b({ name: 'anchor', label: 'Якорь', iconName: 'anchor', onClick: run('anchor') });

    // помощь и режим
    this.helpBtn = b({ name: 'help', label: 'Помощь', iconName: 'help', keys: keysFor('help'), onClick: () => this.openHelp() });
    // кнопка режима есть только в просмотре («Редактировать»); в правке глаза нет — только «Сохранить»
    this.modeBtn = b({ name: 'mode', label: 'Редактировать', iconName: 'edit', keys: keysFor('mode'), onClick: () => editor.toggleMode() });
    // печать в просмотре (29.11): слева от «Редактировать», та же печать, что «Ещё → Печать и PDF»
    this.printBtn = b({ name: 'print', label: 'Печать и PDF', iconName: 'printer', onClick: () => printWithHint(editor) });
    this.saveBtn = b({ name: 'save', label: 'Сохранить', iconName: 'save', keys: keysFor('save'), onClick: () => editor.save() });
    // сводка в режиме просмотра: слов, время чтения, блоков, состояние сохранения
    this.stats = h('div', { class: 'ted-ui-stats', role: 'status' });
    // во весь экран (25.12): полноэкранный режим браузера для редактора во всплывающем окне CMS — включает настройка fullscreen
    this.fullBtn = b({ name: 'fullscreen', label: 'Во весь экран', iconName: 'maximize', onClick: () => (this.expander.on ? this.expander.close() : this.expander.open()) });
    this.fullBtn.dataset.icon = 'maximize';
    const tail = [this.helpBtn];
    if (editor.options.fullscreen && expandSupported(editor.ui)) tail.push(this.fullBtn);
    this.expander = new Expander(editor.ui, () => this.syncFullscreen());
    // на всю вкладку Esc сворачивает редактор (во весь экран это делает браузер); открыто меню или плитки — сначала закрываются
    // они. Окно админки под редактором этот Esc не получает
    this.onExpandKey = (e) => {
      if (e.key !== 'Escape' || !this.expander.tab || e.isComposing) return;
      if (editor.popover?.isOpen || editor.subPopover?.isOpen || editor.blockMenu?.picker || editor.handle?.drag) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      this.expander.close();
    };
    window.addEventListener('keydown', this.onExpandKey, true);
    // «Сохранить» есть там, где есть просмотр (документация, полный экран): сохраняет и уводит в просмотр.
    // В админке (previewMode: false) своё сохранение на странице — в шапке ни «Сохранить», ни глаза; работает Ctrl+S.
    if (editor.options.previewMode !== false) tail.push(this.saveBtn);

    const div = () => h('div', { class: 'ted-ui-divider' });
    this.sets = {
      // стиль ▾ выравнивание ▾ цвет ▾ | медиа ▾, все блоки | ✨, ещё | помощь, сохранить
      default: [...this.common, div(), this.mediaBtn, this.allBlocksBtn, div(), this.magicBtn, this.moreBtn, div(), ...tail],
      // + | B I U S код ссылка якорь | медиа ▾, все блоки, ✨, ещё | помощь, сохранить
      // «Медиа ▾» остаётся и при наборе текста (28.11): вставка как из меню «/» — на место пустого абзаца или под блоком
      text: [...this.common, div(), ...Object.values(this.marks), this.anchorBtn, div(), this.mediaBtn, this.allBlocksBtn, this.magicBtn, this.moreBtn, div(), ...tail],
      // editor-toolbar style=line; «Цвет» — у разделителя, кнопки, товара (фон и текст, 1.0.4), у остальных скрыт
      line: [this.colorBtn, this.lineDiv = div(), this.moreBtn, div(), ...tail],
      view: [this.stats, this.printBtn, this.modeBtn],
      viewRo: [this.stats, this.printBtn],   // только просмотр: сводка и печать, без «Редактировать»
    };

    this.el = h('div', { class: 'ted-ui-toolbar', role: 'toolbar', 'aria-label': 'Панель редактора' });
    // шаблон ARIA toolbar (доступность, 29.11): ← → Home End — между видимыми кнопками шапки; Tab, как и раньше, — по ним же
    this.el.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
      const list = Array.from(this.el.querySelectorAll(':scope > button')).filter((b) => !b.hidden && !b.disabled && b.offsetParent !== null);
      const i = list.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      const n = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length;
      list[n].focus();
    });
    this.variant = null;
    // кнопки не помещаются → горизонтальная прокрутка с тонкой полосой
    this.ro = new ResizeObserver(() => this.checkScroll());
    this.ro.observe(this.el);
    // колёсико мыши прокручивает панель по горизонтали, пока она не упрётся в край (дальше — страница)
    this.el.addEventListener('wheel', (e) => {
      const max = this.el.scrollWidth - this.el.clientWidth;
      if (max <= 1 || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const next = Math.max(0, Math.min(max, this.el.scrollLeft + e.deltaY));
      if (next === this.el.scrollLeft) return;
      e.preventDefault();
      this.el.scrollLeft = next;
    }, { passive: false });
  }

  destroy() {
    if (this.ro) this.ro.disconnect();
    window.removeEventListener('keydown', this.onExpandKey, true);
    this.expander.destroy();
  }

  /** Режим сменился (кнопка, Esc, F11): значок и подсказка кнопки, открытые меню закрываются — они в другом слое страницы. */
  syncFullscreen() {
    const on = this.expander.on;
    this.editor.ui.classList.toggle('is-fullscreen', on);
    const name = on ? 'minimize' : 'maximize';
    if (this.fullBtn.dataset.icon !== name) {
      this.fullBtn.firstElementChild.replaceWith(icon(name));
      this.fullBtn.dataset.icon = name;
    }
    const label = t(on ? 'Свернуть' : 'Во весь экран');
    this.fullBtn.setAttribute('aria-label', label);
    this.fullBtn.setAttribute('data-tip', label);
    this.fullBtn.setAttribute('aria-pressed', String(on));
    if (this.pop.isOpen) this.pop.close();
    this.editor.tooltip?.hide();
    // тостеры лежат в body — из развёрнутого редактора их не видно: на это время они внутри него
    const toasts = this.editor.toaster?.stack;
    if (toasts) (on ? this.editor.ui : document.body).appendChild(toasts);
    this.editor.syncStickyTop?.();
  }

  checkScroll() {
    // ширина кнопок без анимации: при смене набора кнопки плавно переезжают (FLIP) и scrollWidth на время переезда больше
    const cs = getComputedStyle(this.el);
    const kids = [...this.el.children].filter((el) => el.offsetWidth);
    const need = kids.reduce((sum, el) => sum + el.offsetWidth, 0) + Math.max(0, kids.length - 1) * (parseFloat(cs.columnGap) || 0)
      + (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    this.el.classList.toggle('is-scroll', need > this.el.clientWidth + 1);
    // толщина полосы как в браузере: Chrome — 4 px (::-webkit-scrollbar), Firefox — 0 (полоса поверх) или своя; высота шапки та же
    if (this.el.classList.contains('is-scroll')) {
      const sb = this.el.offsetHeight - this.el.clientHeight - (parseFloat(cs.borderTopWidth) || 0) - (parseFloat(cs.borderBottomWidth) || 0);
      this.el.style.setProperty('--ted-ui-sb', Math.max(0, Math.min(8, Math.round(sb))) + 'px');
    }
  }

  setVariant(name) {
    if (this.variant === name) return;
    const first = this.variant === null;
    this.variant = name;
    this.el.dataset.variant = name;
    // позиции до смены: общие кнопки не прыгают, а плавно переезжают (FLIP), новые появляются
    const before = new Map();
    if (!first) for (const el of this.el.children) before.set(el, el.getBoundingClientRect());
    const scroll = this.el.scrollLeft;
    this.el.replaceChildren(...this.sets[name]);
    this.el.scrollLeft = scroll;
    this.checkScroll();
    const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (first || calm || !this.el.animate) return;
    const ease = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
    for (const el of this.el.children) {
      const was = before.get(el);
      if (was) {
        const dx = was.left - el.getBoundingClientRect().left;
        if (Math.abs(dx) > 0.5) el.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 220, easing: ease });
      } else {
        el.animate([{ opacity: 0, transform: 'scale(0.8)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: ease });
      }
    }
  }

  /** Сводка для режима просмотра: слов · символов · время чтения · блоков (из editor.getStats()). */
  refreshStats() {
    const s = this.editor.getStats();
    if (getLang() === 'en') {
      const en = (n, one, many) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
      this.stats.textContent = [en(s.words, 'word', 'words'), en(s.chars, 'character', 'characters'), `${s.minutes} min read`, en(s.blocks, 'block', 'blocks')].join(' · ');
      return;
    }
    const plural = (n, one, few, many) => {
      const m = n % 100, d = n % 10;
      const f = m > 10 && m < 15 ? many : d === 1 ? one : d > 1 && d < 5 ? few : many;
      return `${n.toLocaleString('ru-RU')} ${f}`;
    };
    this.stats.textContent = [
      plural(s.words, 'слово', 'слова', 'слов'),
      plural(s.chars, 'символ', 'символа', 'символов'),
      `чтение ${s.minutes} мин`,
      plural(s.blocks, 'блок', 'блока', 'блоков'),
    ].join(' · ');
  }

  update(state) {
    const { type, align, marks, mode, focused } = state;
    if (mode !== 'edit') {
      this.setVariant(this.editor.options.readOnly ? 'viewRo' : 'view');
      this.refreshStats();
      // «Правит одна» (29.11): в другой вкладке правят — вместо сводки надпись, «Редактировать» забирает правку сюда
      const locked = !!this.editor.tabLocked;
      if (locked) this.stats.textContent = t('Статьёй правят в другой вкладке');
      const label = t(locked ? 'Править здесь' : 'Редактировать');
      if (this.modeBtn.getAttribute('aria-label') !== label) { this.modeBtn.setAttribute('aria-label', label); this.modeBtn.dataset.tip = label; }
    } else {
      if (!focused) this.setVariant('default');
      else this.setVariant(type === 'raw' || isObjectType(type) ? 'line' : 'text');   // блок без текста — панель «line»
    }

    // кнопка «Редактировать» видна только в просмотре; глаза в режиме правки больше нет
    const viewing = mode !== 'edit';
    if (viewing) return;

    const alignIcon = (ALIGNS.find((a) => a.value === align) || ALIGNS[0]).icon;
    if (this.alignBtn.dataset.icon !== alignIcon) {
      this.alignBtn.firstElementChild.replaceWith(icon(alignIcon));
      this.alignBtn.dataset.icon = alignIcon;
    }
    // кнопки, которые в этом месте не работают, убираем из панели
    const tb = (blockDef(type) || {}).toolbar || {};   // block.json → toolbar: что убрать из панели в этом блоке
    // «Цвет»: есть цвет текста или фон (block.json → toolbar.bg; в ответе аккордеона фона нет; фон отключён опцией blocks)
    const parts = this.colorParts();
    this.colorBtn.hidden = !parts.canTc && !parts.canBgMenu;
    if (this.lineDiv) this.lineDiv.hidden = this.colorBtn.hidden;
    this.mediaBtn.hidden = !this.mediaItems().length;
    this.alignBtn.hidden = tb.align === false;   // block.json → toolbar.align: код, чек-лист, шаги, цифры, плюсы и минусы, таблица, кнопка
    this.styleBtn.hidden = tb.style === false;
    // заголовок шага и заголовки h2–h6 и так жирные — «Жирный» в них ничего не меняет, кнопку убираем (сайт texted 27.11, 1.0.4)
    this.marks.bold.hidden = !!state.stepTitle || /^h[2-6]$/.test(type);
    for (const k of ['italic', 'underline', 'strike']) this.marks[k].hidden = false;
    if (Array.isArray(tb.marks)) for (const [k, b] of Object.entries(this.marks)) if (!tb.marks.includes(k)) b.hidden = true;
    this.anchorBtn.classList.toggle('is-active', !!state.anchor);
    for (const [k, btn] of Object.entries(this.marks)) {
      btn.classList.toggle('is-active', !!(marks && marks[k]));
      btn.setAttribute('aria-pressed', marks && marks[k] ? 'true' : 'false');
    }
    this.checkScroll();   // кнопки скрылись или вернулись — полоса прокрутки и её место под кнопками по факту, высота панели не меняется
  }

  // ---------- Выпадающие списки (editor-dropdown) ----------

  openStyleMenu() {
    if (this.pop.isOpen && this.pop.anchor === this.styleBtn) return this.pop.close();
    const ed = this.editor;
    ed.rememberSelection();
    const noCaret = !ed.saved;
    this.pop.menu(styleTypes().filter((t) => blockAllowed(ed.allowedBlocks, t.type)).map((t) => ({ value: t.type, label: t.label, icon: t.icon })), this.styleBtn, {
      cls: 'ted-ui-pop--text',
      active: ed.state.type,
      // курсора в тексте не было (меню открыли, не ставя курсор) — стиль получает новый блок в конце, а не первый блок статьи (1.0.4)
      onSelect: (type) => { if (!noCaret) return ed.exec(`block:${type}`); ed.caretToNewBlock(); ed.exec(`block:${type}`); ed.rememberSelection(); },
      onClose: () => ed.restoreRemembered(),
    });
  }

  openAlignMenu() {
    if (this.pop.isOpen && this.pop.anchor === this.alignBtn) return this.pop.close();
    const ed = this.editor;
    ed.rememberSelection();
    this.pop.menu(ALIGNS, this.alignBtn, {
      cls: 'ted-ui-pop--align',
      active: ed.state.align,
      onSelect: (a) => ed.exec(`align:${a}`),
      onClose: () => ed.restoreRemembered(),
    });
  }

  /**
   * «Цвет» (макет editor-dropdown style=color, точки — решение 28.11): «Текст» и «Фон» — по строке точек Switches/radio-color
   * (Стандартный, Акцентный, Дополнительный, Ошибка, Предупреждение, Успех), название — подсказкой; ниже «Удалить фон».
   * Разделы, которые в этом месте не работают, не показываются.
   */
  openColorMenu() {
    if (this.pop.isOpen && this.pop.anchor === this.colorBtn) return this.pop.close();
    const ed = this.editor;
    ed.rememberSelection();
    // открыли с клавиатуры (Esc → Tab, фокус на панели, курсора в тексте нет): курсор — на последнее место, чтобы меню знало
    // секцию (только для «Цвета»: «Стиль текста» без курсора по-прежнему ставит новый блок)
    if (!ed.saved && !ed.pickedObject() && ed.lastRange && ed.editable.contains(ed.lastRange.startContainer)) {
      ed.saved = ed.lastRange.cloneRange();
      ed.restoreRemembered();
      ed.updateState();
    }
    const { canTc, canBgMenu, obj } = this.colorParts();
    if (!canTc && !canBgMenu) return;
    const curTc = obj ? (tcOfBlock(obj) || 'gray') : (ed.state.tc || 'gray');
    // блок со своей серой плашкой (цифры, выноска, код…) — «Стандартный» отмечен и без класса фона (block → defaultBg)
    const dflt = (el) => { const d = el && defOf(el); const v = d && d.defaultBg; return (typeof v === 'function' ? v(el) : v) || null; };
    const curBg = obj ? (bgOfBlock(obj) || dflt(obj)) : (ed.state.bg || null);
    const COLORS = [['gray', 'Стандартный'], ['color1', 'Акцентный'], ['color2', 'Дополнительный'], ['error', 'Ошибка'], ['alert', 'Предупреждение'], ['success', 'Успех']];
    // наведение (и фокус с клавиатуры) — предпросмотр: цвет сразу примеряется на то, что поменяется (заказчик 28.11)
    const pick = (cmd) => { ed.clearPreview(); this.pop.close(); ed.exec(cmd); };
    const row = (kind, active) => {
      const r = h('div', { class: 'ted-ui-swatches', role: 'radiogroup', 'aria-label': t(kind === 'tc' ? 'Текст' : 'Фон') });
      for (const [name, label] of COLORS) {
        const on = name === active;
        // Tab попадает в ряд на выбранную точку (или первую), дальше — стрелки (радиогруппа, заказчик 28.11)
        const first = active ? on : name === COLORS[0][0];
        const b = h('button', { type: 'button', class: `ted-ui-swatch${on ? ' is-active' : ''}`, role: 'radio', 'aria-checked': String(on), tabindex: first ? '0' : '-1', 'aria-label': t(label), 'data-tip': label, 'data-value': `${kind}:${name}` }, [
          h('span', { class: `ted-ui-swatch__dot ted-ui-swatch--${kind}-${name}` }),
        ]);
        keepFocus(b);
        b.addEventListener('click', () => pick(`${kind}:${name}`));
        b.addEventListener('pointerenter', () => ed.previewColor(`${kind}:${name}`));
        b.addEventListener('focus', () => ed.previewColor(`${kind}:${name}`));
        r.appendChild(b);
      }
      // примерка снимается, когда мышь или фокус ушли с ряда, а не с точки: между точками 4 px, и цвет мигал (заказчик 28.11)
      r.addEventListener('pointerleave', () => ed.clearPreview());
      r.addEventListener('focusout', (e) => { if (!r.contains(e.relatedTarget)) ed.clearPreview(); });
      return r;
    };
    const nodes = [];
    if (canTc) nodes.push(h('div', { class: 'ted-ui-pop__label', text: t('Текст') }), row('tc', curTc));
    if (canTc && canBgMenu) nodes.push(h('div', { class: 'ted-ui-pop__line' }));
    if (canBgMenu) nodes.push(h('div', { class: 'ted-ui-pop__label', text: t('Фон') }), row('bg', curBg));
    // «Сбросить цвет» (заказчик 28.11, вместо «Удалить фон»): секция — к виду по умолчанию: цвет текста, фон, покрашенные слова
    const reset = menuItem({ value: 'color:reset', label: 'Сбросить цвет', iconName: 'no-color', onSelect: () => pick('color:reset') });
    reset.addEventListener('pointerenter', () => ed.previewColor('color:reset'));
    reset.addEventListener('pointerleave', () => ed.clearPreview());
    nodes.push(h('div', { class: 'ted-ui-pop__line' }), reset);
    // Клавиатура (заказчик 28.11): стрелки — по точкам (← →) и между рядами (↑ ↓), точка под рамкой сразу примеряется;
    // Enter или пробел — выбрать; Esc — закрыть (окно). Работает и без фокуса в меню (курсор остаётся в тексте), и с фокусом на точке
    let el = null;
    let pos = null;
    const grid = () => [...el.querySelectorAll('.ted-ui-swatches')].map((r) => [...r.children]).concat([[reset]]);
    const show = (r, c) => {
      const g = grid();
      r = (r + g.length) % g.length;
      c = Math.max(0, Math.min(c, g[r].length - 1));
      pos = [r, c];
      el.querySelectorAll('.is-focus').forEach((x) => x.classList.remove('is-focus'));
      const it = g[r][c];
      it.classList.add('is-focus');
      if (el.contains(document.activeElement) && document.activeElement !== it) it.focus({ preventScroll: true });
      ed.previewColor(it.dataset.value);
    };
    const startPos = () => {
      const g = grid();
      const fromFocus = g.findIndex((row) => row.includes(document.activeElement));
      if (fromFocus >= 0) return [fromFocus, g[fromFocus].indexOf(document.activeElement)];
      const c = g[0].findIndex((x) => x.classList.contains('is-active'));
      return [0, Math.max(0, c)];
    };
    const keyHandler = (e) => {
      const dir = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
      if (dir) {
        e.preventDefault();
        e.stopPropagation();
        if (!pos) pos = startPos();   // первое нажатие — сразу от выбранной точки (или первой) на соседнюю
        const row = grid()[pos[0]];
        if (dir[1]) return show(pos[0], (pos[1] + dir[1] + row.length) % row.length);
        return show(pos[0] + dir[0], pos[1]);
      }
      if ((e.key === 'Enter' || e.key === ' ') && pos) {
        e.preventDefault();
        e.stopPropagation();
        grid()[pos[0]][pos[1]].click();
      }
    };
    el = this.pop.open(nodes, this.colorBtn, { cls: 'ted-ui-pop--align ted-ui-pop--color', keyHandler, onClose: () => { ed.clearPreview(); ed.restoreRemembered(); } });
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', t('Цвет'));
    // фокус Tab-ом на точке: рамка и примерка идут за фокусом (стрелки дальше двигают от неё)
    el.addEventListener('focusin', (e) => { const g = grid(); const r = g.findIndex((row) => row.includes(e.target)); if (r >= 0) { pos = [r, g[r].indexOf(e.target)]; el.querySelectorAll('.is-focus').forEach((x) => x.classList.remove('is-focus')); e.target.classList.add('is-focus'); } });
  }

  /** Что умеет меню «Цвет» в этом месте: цвет текста — блок с текстом; фон — блок с фоном, набор с «Цветным фоном». */
  colorParts() {
    const ed = this.editor;
    const state = ed.state;
    const obj = ed.pickedObject && ed.pickedObject();   // выбран разделитель, кнопка, товар — меню для него
    // у блока без курсора (медиа, файл, карточка…) «Цвет» есть, только если блок сам его разрешил (canBg / canTc)
    if (obj) { const od = defOf(obj) || {}; return { canTc: !!(od.canTc && od.canTc(obj)), canBgMenu: !!(od.canBg && od.canBg(obj)) && blockAllowed(ed.allowedBlocks, 'background'), obj }; }
    const tb = (blockDef(state.type) || {}).toolbar || {};
    const canTc = !!state.canTc;
    const canBgMenu = !(tb.bg === false || !!state.inHost) && blockAllowed(ed.allowedBlocks, 'background');
    return { canTc, canBgMenu };
  }

  /** «Медиа ▾» (editor-dropdown style=media). */
  openMediaMenu() {
    if (this.pop.isOpen && this.pop.anchor === this.mediaBtn) return this.pop.close();
    const editor = this.editor;
    const items = this.mediaItems();
    const anchor = editor.currentBlock() || editor.lastBlock();
    this.pop.menu(items, this.mediaBtn, { cls: 'ted-ui-pop--align', onSelect: (type) => blockDef(type).insert(editor, anchor) });
  }

  /** Пункты «Медиа ▾»: блоки с block.json → insertMenu: 'media', только виды из набора (этап 2). */
  mediaItems() {
    const allowed = this.editor.allowedBlocks;
    return registeredBlocks().filter((d) => d.insertMenu === 'media' && d.insert && blockAllowed(allowed, d.type)).map((d) => ({ value: d.type, label: d.title, icon: d.menu.icon }));
  }

  /** «Ещё ⋯» (editor-dropdown style=more): действия с блоком и документом. */
  openMoreMenu() {
    if (this.pop.isOpen && this.pop.anchor === this.moreBtn) return this.pop.close();
    const ed = this.editor;
    const block = ed.handle.focused || (ed.isFocused() ? ed.currentBlock() : null);
    const line = () => h('div', { class: 'ted-ui-pop__line' });
    const nodes = [
      ...(block ? [menuItem({ value: 'trash', label: 'Удалить блок', iconName: 'trash', onSelect: () => { this.pop.close(); ed.handle.remove(block); } }), line()] : []),
      // перенос статьи и нейросети (22.11): выгрузка / загрузка JSON и Markdown, подменю «Нейросети»
      ...exchangeItems(ed, this.moreBtn),
      line(),
      menuItem({ value: 'clear', label: 'Очистить всё', iconName: 'eraser', onSelect: () => { this.pop.close(); ed.clearAll(); } }),
    ];
    this.pop.open(nodes, this.moreBtn, { cls: 'ted-ui-pop--block', keyHandler: (e) => this.pop.menuKeys(e) }).setAttribute('role', 'menu');
  }

  openHelp() {
    if (this.pop.isOpen && this.pop.anchor === this.helpBtn) return this.pop.close();
    const row = (l, k) => h('div', { class: 'ted-ui-help__row' }, [h('span', { text: l }), h('kbd', { text: k })]);
    const rows = HOTKEYS.filter((k) => !k.hidden).map((k) => row(k.label, formatKeys(k.keys)));
    const extra = [
      ['Меню блоков', '/'],
      ['Новая строка в блоке', 'Shift+Enter'],
      ['Пустая первая строка', 'Enter в начале документа'],
      ['Удалить выбранную секцию', 'Delete'],
      ['Вложить / вынести пункт', 'Tab / Shift+Tab'],
      ['Отметить пункт чек-листа', 'Ctrl+Enter или клик по галочке'],
      ['Выйти из кода', 'Enter на пустой строке'],
      ['Выйти из текста к панели', 'Esc, затем Tab'],
    ].map(([l, k]) => row(l, k));
    // ниже горячих клавиш — инструкция из макета (editor-help-text 7527:121550): шаг — текст и картинка интерфейса (tiles/help-N-light|dark.webp)
    const guide = HELP_STEPS.map((text, i) => h('div', { class: 'ted-ui-help__step' }, [
      h('p', { class: 'ted-ui-help__text', text }),
      h('div', { class: 'ted-ui-help__shot', 'data-step': String(i + 1), role: 'img', 'aria-hidden': 'true' }),
    ]));
    this.pop.open([
      h('div', { class: 'ted-ui-form__head' }, [h('p', { class: 'ted-ui-form__title', text: 'Горячие клавиши' })]),
      ...extra,
      h('div', { class: 'ted-ui-pop__line' }),
      ...rows,
      h('div', { class: 'ted-ui-pop__line' }),
      h('div', { class: 'ted-ui-form__head' }, [h('p', { class: 'ted-ui-form__title', text: 'Как работать с редактором' })]),
      h('div', { class: 'ted-ui-help__guide' }, guide),
      // работа с нейросетью (решение заказчика 22.11): промт, ответ файлом или вставкой, выгрузка
      h('div', { class: 'ted-ui-pop__line' }),
      h('div', { class: 'ted-ui-form__head' }, [h('p', { class: 'ted-ui-form__title', text: 'Статья с помощью нейросети' })]),
      h('div', { class: 'ted-ui-help__guide' }, AI_STEPS.map((text) => h('div', { class: 'ted-ui-help__step' }, [h('p', { class: 'ted-ui-help__text', text })]))),
    ], this.helpBtn, { cls: 'ted-ui-pop--help' });
  }
}

// ---- resources/js/ui/handle.js ----
// Строка блока (макет editor-row, block-controls, editor-block-menu).
//
//  • наведение — слева от колонки «+» и ⠿ (gap 4, pt 4, в 8 px от текста);
//  • правка (курсор в блоке) — кнопки ⠿ и 🗑 в рамке: left −42 (в макете −34; −42 — снаружи рамки блока + 8, решение 19.11), top 0
//    (на мобильном — в строку справа сверху);
//  • клик по ⠿ — блок выделяется (selected) и открывается меню блока;
//  • нажать и тянуть ⠿ — перетаскивание (dragging): рамка 2 px и линия места.






/**
 * Вид рамки слоя взаимодействия: у блока с outline (block.json, например линия) рамка рисуется обводкой вокруг элемента,
 * у остальных — подложкой ::after (ui/interaction.css). Признак ставится только на время выделения или перетаскивания.
 */
function frameKind(block, on) {
  if (!block || block.nodeType !== 1) return;
  const def = defOf(block);
  if (on && def && def.outline) block.setAttribute('data-tedui-frame', 'outline');
  else block.removeAttribute('data-tedui-frame');
}



/** Блок лежит в теле контейнера (ответ аккордеона, вкладка, колонка). */
const inHostOf = (block) => !!(block && block.parentNode && isHost(block.parentNode));

/** Блок можно положить в тело контейнера: не контейнер и не запрещён внутри (block.json → inContainers: false). */
function hostAllows(block, host = null) {
  const def = defOf(block);
  if (def && host && def.inNarrow === false && inNarrowHost(host)) return false;   // широкий блок — не в колонку (22.11)
  return !(def && (def.inContainers === false || def.container));
}

const DRAG_START = 4; // px до начала перетаскивания

/** Кнопки и поля редактора, которые стоят у блока с курсором и едут вместе с ним при перетаскивании. */
const CARRY = '.ted-ui-addauthor.is-visible, .ted-ui-tableadd.is-visible, .ted-ui-tablectl.is-visible, .ted-ui-tablefill.is-visible, .ted-ui-itemctl.is-visible, .ted-ui-codehead.is-visible';

/** Подложка выделенного блока — 8 px вокруг него (решение 22.11, --ui-selected); окна блока встают от неё одинаково. */
const UNDERLAY = 8;

class BlockHandle {
  constructor(editor) {
    this.editor = editor;
    this.canvas = editor.canvas;
    this.column = editor.column;
    this.root = editor.editable;
    this.hovered = null;
    this.focused = null;
    this.selected = null;
    this.drag = null;

    // наведение: «+» и ⠿
    this.addBtn = smallButton({ name: 'add', label: 'Добавить блок ниже', iconName: 'plus', flat: true, onClick: () => this.addBelow(this.hovered) });
    this.gutterGrip = smallButton({ name: 'grip', label: 'Меню блока, перетащить', iconName: 'grip', flat: true });
    this.gutter = h('div', { class: 'ted-ui-gutter' }, [this.addBtn, this.gutterGrip]);

    // правка: ⠿ и 🗑
    this.ctrlGrip = smallButton({ name: 'grip', label: 'Меню блока, перетащить', iconName: 'grip', flat: true });
    this.ctrlTrash = smallButton({ name: 'trash', label: 'Удалить блок', iconName: 'trash', flat: true, onClick: () => {
      if (Date.now() < (this.trashLock || 0)) return;   // сразу после удаления корзина следующего блока под курсором не срабатывает (проверка 22.11)
      // блок запомнен при нажатии: открытое окно блока («Настройки товара», «Ссылка»…) закрывается раньше щелчка, и выбранный
      // блок успевал сброситься — корзина ничего не удаляла (сайт texted 27.11, 1.0.4)
      const target = this.trashTarget && this.trashTarget.isConnected ? this.trashTarget : this.focused;
      this.trashTarget = null;
      this.remove(target);
    } });
    this.ctrlTrash.addEventListener('pointerdown', () => { this.trashTarget = this.focused; }, true);
    // якорь: кнопка видна только у блока с id; клик открывает окно «Якорь» (там можно изменить или удалить)
    this.ctrlAnchor = smallButton({ name: 'anchor', label: 'Якорь блока', iconName: 'anchor', flat: true, onClick: () => this.focused && this.editor.openAnchor(this.focused) });
    this.ctrlAnchor.hidden = true;
    this.controls = h('div', { class: 'ted-ui-controls' }, [this.ctrlGrip, this.ctrlTrash, this.ctrlAnchor]);


    // шаги: кнопки справа у активного шага (item-controls) и «Добавить шаг» под блоком
    this.itemGrip = smallButton({ name: 'item-grip', label: 'Перетащить', iconName: 'grip', flat: true });
    this.itemTrash = smallButton({ name: 'item-trash', label: 'Удалить', iconName: 'trash', flat: true, onClick: () => this.removeItem(this.item) });
    this.itemControls = h('div', { class: 'ted-ui-itemctl' }, [this.itemGrip, this.itemTrash]);
    this.itemGrip.addEventListener('contextmenu', (e) => e.preventDefault());
    this.itemGrip.addEventListener('pointerdown', (e) => this.onGripDown(e, () => this.item, this.itemGrip, { item: true }));
    this.item = null;
    // цитата: «Добавить автора» под блоком
    this.authorBtn = h('button', { type: 'button', class: 'ted-ui-addauthor' }, [icon('plus'), h('span', { text: 'Добавить автора' })]);
    this.authorBtn.addEventListener('mousedown', (e) => e.preventDefault());
    this.authorBtn.addEventListener('click', () => this.authorQuote && this.pickAuthor(this.authorQuote, this.authorBtn));
    this.authorQuote = null;
    // шапка блока кода: настоящие кнопки (язык, копирование) поверх нарисованной шапки — для клавиатуры, сенсора и скринридеров
    this.codeLang = h('button', { type: 'button', class: 'ted-ui-codebtn is-lang', 'aria-label': 'Язык кода', 'data-tip': 'Язык кода', 'data-keys': 'Mod+Alt+L' });   // подсказка — общая (Tooltip), не браузерная
    this.codeCopy = h('button', { type: 'button', class: 'ted-ui-codebtn is-copy', 'aria-label': 'Копировать код', 'data-tip': 'Копировать код', 'data-keys': 'Mod+Alt+C' });
    this.codeHead = h('div', { class: 'ted-ui-codehead', hidden: true }, [this.codeLang, this.codeCopy]);
    this.codePre = null;
    for (const b of [this.codeLang, this.codeCopy]) b.addEventListener('mousedown', (e) => e.preventDefault());
    this.codeLang.addEventListener('click', () => this.codePre && this.openLangMenu(this.codePre));
    this.codeCopy.addEventListener('click', () => this.codePre && this.copyText(this.codePre.textContent, 'Код скопирован', 'Не удалось скопировать код'));
    this.line = h('div', { class: 'ted-ui-drop', hidden: true });
    this.column.append(this.gutter, this.controls, this.itemControls, this.authorBtn, this.codeHead, this.line);

    this.canvas.addEventListener('mousemove', (e) => this.onMove(e));
    this.canvas.addEventListener('mouseleave', () => { if (!this.drag) this.hideGutter(); });
    for (const g of [this.gutterGrip, this.ctrlGrip]) g.addEventListener('contextmenu', (e) => e.preventDefault());
    this.gutterGrip.addEventListener('pointerdown', (e) => this.onGripDown(e, () => this.hovered, this.gutterGrip));
    this.ctrlGrip.addEventListener('pointerdown', (e) => this.onGripDown(e, () => this.focused, this.ctrlGrip));
    // скрытые кнопки блока и пунктов (шаги, таблица…) — к левому краю колонки: прозрачные, но со старым местом они раздвигали
    // страницу вбок, когда окно стало уже (1.0.2)
    this.onWinResize = () => {
      this.refresh();
      for (const el of this.column.querySelectorAll('.ted-ui-itemctl:not(.is-visible), .ted-ui-controls:not(.is-visible)')) { el.style.left = '0px'; el.style.right = ''; }
    };
    window.addEventListener('resize', this.onWinResize);
    // высота содержимого изменилась (раскрылся аккордеон, загрузилась картинка выше) — кнопки идут за блоком (22.11)
    // ResizeObserver и так вызывается раз в кадр, после раскладки; requestAnimationFrame не нужен (в фоновой вкладке он не срабатывает)
    this.ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => this.onLayout());
    this.ro?.observe(this.root);
  }

  /** Высота содержимого изменилась: кнопки и открытое окно — снова у своего блока. */
  onLayout() {
    if (this.drag || !this.root.isConnected) return;
    this.refresh();
    if (this.editor.popover.isOpen) this.editor.popover.place();   // окно у блока идёт за ним (выше раскрылся аккордеон)
  }

  blocks() {
    return Array.from(this.root.children);
  }

  // ---------- Наведение ----------

  /** Блок под курсором: полоса блока — от его верха до верха следующего (отступ между блоками снаружи блока, этап 0). */
  blockAtY(y) {
    const list = this.blocks();
    for (let i = 0; i < list.length; i++) {
      const r = list[i].getBoundingClientRect();
      const next = list[i + 1] ? list[i + 1].getBoundingClientRect().top : r.bottom + (parseFloat(getComputedStyle(list[i]).marginBottom) || 0);
      if (y >= r.top && y < Math.max(r.bottom, next)) return list[i];
    }
    return null;
  }

  /** Блок в теле контейнера под точкой (видимое тело, полоса блока по высоте), иначе null. */
  innerAt(top, x, y) {
    if (!top || !top.querySelector) return null;
    for (const host of top.querySelectorAll('.ted-ui-host')) {
      const hr = host.getBoundingClientRect();
      if (!hr.height || x < hr.left - 8 || x > hr.right + 8 || y < hr.top || y > hr.bottom) continue;
      const list = Array.from(host.children);
      for (let i = 0; i < list.length; i++) {
        const r = list[i].getBoundingClientRect();
        const next = list[i + 1] ? list[i + 1].getBoundingClientRect().top : r.bottom;
        if (y >= r.top && y < Math.max(r.bottom, next)) return list[i];
      }
    }
    return null;
  }

  /** Слева от внутреннего блока лежит соседняя колонка: кнопкам там места нет — они строкой над блоком справа. */
  noRoomLeft(block) {
    if (!inHostOf(block)) return false;
    const top = rootBlockOf(this.root, block);
    const br = block.getBoundingClientRect();
    return Array.from(top.querySelectorAll('.ted-ui-host')).some((h) => {
      if (h === block.parentNode) return false;
      const r = h.getBoundingClientRect();
      return r.height && r.right > br.left - 48 && r.left < br.left && r.bottom > br.top && r.top < br.bottom;
    });
  }

  onMove(e) {
    if (this.drag || this.editor.mode !== 'edit') return;
    if (this.gutter.contains(e.target)) return;
    // курсор на кнопках выбранного блока — ручка «+ ⠿» соседа, над которым он прошёл, не остаётся висеть (заказчик 19.11)
    if (this.controls.contains(e.target)) return this.hideGutter();
    const top = this.blockAtY(e.clientY);
    if (!top) return this.hideGutter();
    // в теле контейнера — ручка у внутреннего блока (решение 22.11); где места слева нет (вторая колонка) — у контейнера
    const inner = this.innerAt(top, e.clientX, e.clientY);
    this.showGutter(inner && !this.noRoomLeft(inner) ? inner : top);
  }

  showGutter(block) {
    if (block === this.focused || block === this.selected) return this.hideGutter();
    // ⠿ есть у любого блока, и у пустого — его тоже можно перетащить (решение заказчика 19.11)
    this.gutterGrip.hidden = false;
    this.hovered = block;
    const cr = this.column.getBoundingClientRect();
    const br = block.getBoundingClientRect();
    // ручка у верхнего края блока: кнопки 24 по центру первой строки текста (pt 4 у ручки)
    const cs = getComputedStyle(block);
    const textBlock = /^(P|H[2-6]|UL|OL)$/.test(block.tagName);
    const pt = textBlock ? parseFloat(cs.paddingTop) || 0 : 0;
    const lh = parseFloat(cs.lineHeight) || 24;
    const def = defOf(block);
    // блок из реестра с handleAt: 'middle' (линия): ручка по центру всей высоты блока
    const first = def && def.handleAt === 'middle' ? (parseFloat(cs.height) || 2) : Math.min(lh, br.height - pt);
    this.gutter.style.top = `${br.top - cr.top + pt + (first - 24) / 2 - 4}px`;
    // правый край ⠿ — в 12 от блока, как у рамки кнопок ⠿ 🗑 выбранного блока (заказчик 19.11)
    this.gutter.style.left = `${br.left - cr.left - (this.gutter.offsetWidth || 48) - 12}px`;
    this.gutter.classList.add('is-visible');
    // ручка соседа не ложится на кнопки выбранного блока (кнопки никогда не лежат на других кнопках)
    if (this.controls.classList.contains('is-visible')) {
      const g = this.gutter.getBoundingClientRect();
      const c = this.controls.getBoundingClientRect();
      if (g.left < c.right && g.right > c.left && g.top < c.bottom && g.bottom > c.top) this.hideGutter();
    }
  }

  hideGutter() {
    this.hovered = null;
    this.gutter.classList.remove('is-visible');
  }

  // ---------- Правка ----------

  setFocused(block) {
    if (block && !this.root.contains(block)) block = null;
    if (this.focused && this.focused !== block) this.focused.removeAttribute('data-tedui-focus');
    const changed = this.focused !== block;
    this.focused = block;
    if (!block || this.editor.mode !== 'edit') {
      this.controls.classList.remove('is-visible');
      return;
    }
    block.setAttribute('data-tedui-focus', '');
    // выбран другой блок (вставка, клавиатура) — «+ ⠿» соседа под мышью прячутся до следующего движения мыши: одна пара кнопок (проверка 22.11)
    if (this.hovered === block || changed) this.hideGutter();
    this.placeControls();
  }

  placeControls() {
    const block = this.focused;
    if (!block || !block.isConnected) return;
    const cr = this.column.getBoundingClientRect();
    const br = block.getBoundingClientRect();
    // то же условие, что у CSS (@container ted (width < 480px)): ширина редактора, а не колонки
    const side = this.noRoomLeft(block);   // вторая и следующие колонки: слева соседняя колонка
    const mobile = this.editor.ui.clientWidth < 480 || side;   // во второй колонке — как на телефоне
    this.ctrlAnchor.hidden = !block.id;
    // единственный пустой блок статьи удалять нечего — корзины нет; в колонках, ответах, вкладках корзина у любого блока
    // (заказчик 02.12)
    this.ctrlTrash.hidden = block.parentNode === this.root && this.root.children.length === 1 && isEmptyBlock(block);
    // строкой: узкий редактор и вторая колонка (заказчик 02.12: в широком редакторе кнопки стояли столбиком и наезжали на ⠿ колонки)
    this.controls.classList.toggle('is-row', mobile);
    // узкий редактор: строка кнопок над блоком, над его рамкой (рамка — 8 вокруг блока), поверх — блок не сдвигается.
    // Одно правило для всех блоков
    const lift = mobile ? (this.controls.offsetHeight || 30) + 10 : 0;
    this.controls.style.top = `${br.top - cr.top - lift}px`;
    // На мобильном группа расширяется влево, когда к ней добавляется кнопка якоря.
    this.controls.style.left = mobile ? '' : `${br.left - cr.left - 42}px`;   // −42: кнопки снаружи рамки (блок + 8), решение 19.11
    this.controls.style.right = mobile ? `${cr.right - br.right}px` : '';
    this.controls.classList.add('is-visible');
    // строка кнопок блока не ложится на ⠿ пункта (колонки, вкладки), который стоит там же: встаёт левее (проверка 22.11)
    if (mobile && this.itemControls.classList.contains('is-visible')) {
      // целевое место строки (а не текущий прямоугольник: top и left у неё плавно анимируются, прямоугольник ещё старый)
      const aw = this.controls.offsetWidth, ah = this.controls.offsetHeight;
      const a = { width: aw, height: ah, right: br.right, left: br.right - aw, top: br.top - lift, bottom: br.top - lift + ah };
      const b = this.itemControls.getBoundingClientRect();
      // ⠿ пункта рядом (та же строка над блоком) — кнопки блока встают вплотную левее него, по его центру (заказчик 02.12: стояли
      // на 9 px выше и наезжали)
      const overlap = a.width && b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const near = side && a.width && b.width && a.left < b.right + 8 && b.left < a.right + 8 && a.top < b.bottom + 16 && b.top < a.bottom + 16;
      if (overlap || near) this.controls.style.right = `${cr.right - b.left + 4}px`;
      if (near) this.controls.style.top = `${b.top + b.height / 2 - a.height / 2 - cr.top}px`;
    }
  }

  refresh() {
    this.syncItem();
    if (this.focused) this.placeControls();
    if (this.hovered && !this.drag) this.showGutter(this.hovered);
  }

  // ---------- Шаги: активный шаг и кнопки справа (ручка, корзина) ----------

  /** Синхронизация с курсором: у активного шага справа ручка и корзина. */
  /** Кнопки шапки показываем у блока кода, в котором стоит курсор. */
  syncCodeHead() {
    const ed = this.editor;
    const r = ed.mode === 'edit' && ed.isFocused() ? getRange(ed.editable) : null;
    const n = r && (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode);
    const pre = n && n.closest ? n.closest('pre') : null;
    this.codePre = pre && ed.editable.contains(pre) && (pre.parentNode === ed.editable || pre.parentNode.classList.contains('ted-ui-host')) ? pre : null;
    if (!this.codePre) { this.codeHead.hidden = true; return; }
    const cr = this.column.getBoundingClientRect();
    const pr = this.codePre.getBoundingClientRect();
    const head = parseFloat(getComputedStyle(this.codePre, '::before').height) || 36;
    const u = head / 36;
    const padTop = parseFloat(getComputedStyle(this.codePre).paddingTop) || 0;   // узкий редактор: над шапкой строка кнопок блока
    Object.assign(this.codeHead.style, { top: `${pr.top - cr.top + padTop}px`, left: `${pr.left - cr.left}px`, width: `${pr.width}px`, height: `${head}px` });
    Object.assign(this.codeCopy.style, { width: `${24 * u}px`, height: `${24 * u}px`, right: `${6 * u}px`, top: `${6 * u}px` });
    Object.assign(this.codeLang.style, { right: `${36 * u}px` });
    this.codeHead.hidden = false;
  }

  syncItem() {
    this.syncAuthor();
    this.syncCodeHead();
    if (this.drag) return;   // при перетаскивании кнопки остаются у шага
    const ed = this.editor;
    const r = ed.mode === 'edit' && ed.isFocused() ? getRange(ed.editable) : null;
    // пункт, выбранный нажатием (глава содержания: курсора в ней нет) — кнопки ⠿ 🗑 у него (editorUi → selectedItem)
    const li = (r ? ed.listItem(r.startContainer) : null) || ed.blockUis.map((u) => (u.selectedItem ? u.selectedItem() : null)).find(Boolean) || null;
    if (this.item && this.item !== li) this.item.removeAttribute('data-tedui-item');
    this.item = li;
    if (!li) {
      this.itemControls.classList.remove('is-visible');
      return;
    }
    li.setAttribute('data-tedui-item', '');
    this.placeItemControls();
    // кнопки блока ставятся раньше ⠿ пункта (щелчок мышью): пересчёт, чтобы встали ровно левее него (заказчик 02.12)
    if (this.focused) this.placeControls();
  }

  /** Снять глобальные слушатели и прервать перетаскивание — вызывается при уничтожении редактора. */
  destroy() {
    window.removeEventListener('resize', this.onWinResize);
    this.ro?.disconnect();
    if (this.drag) this.endDrag(true);
    this.item = null;
  }

  /** Кнопки у элемента (шаг, плитка, пункт): положение зависит от вида блока. */
  placeItemControls() {
    const li = this.item;
    if (!li || !li.isConnected) return;
    // у ключевых цифр меньше двух плиток не бывает: корзина не нужна
    // у цифр меньше двух плиток не бывает, карточки плюсов и минусов только меняются местами — корзина не нужна
    this.itemTrash.hidden = (li.parentNode.classList.contains('ted-facts') && li.parentNode.children.length <= 2) || (li.parentNode.classList.contains('ted-proscons') && li.parentNode.children.length <= 2)
      || !!(itemOwner(this.editor, li)?.canRemove && !itemOwner(this.editor, li).canRemove(li));   // колонок не меньше двух
    const cr = this.column.getBoundingClientRect();
    const lr = li.getBoundingClientRect();
    // кнопки справа от блока, чтобы не закрывать текст; если места нет (узкий экран) — в правом верхнем углу элемента
    const block = li.closest('.ted-ui-editable > *');
    const br = block ? block.getBoundingClientRect() : lr;
    const w = this.itemControls.offsetWidth;
    const room = this.column.getBoundingClientRect().right - br.right;
    const outside = this.editor.ui.getBoundingClientRect().right - br.right >= w + 12;
    // плитки цифр и карточки плюсов-минусов: кнопки рядом с карточкой — над её правым верхним углом
    const nearCard = li.parentNode.classList.contains('ted-facts') || li.parentNode.classList.contains('ted-proscons');
    // пункт плюсов и минусов: кнопки у правого края своей карточки, в строке пункта
    const prosCard = !nearCard && li.closest('ul.ted-proscons > li');
    if (prosCard) {
      const pr = prosCard.getBoundingClientRect();
      this.itemControls.dataset.place = 'inside';
      this.itemControls.style.top = `${lr.top - cr.top + (lr.height - this.itemControls.offsetHeight) / 2}px`;
      // кнопки правее своей карточки (можно поверх соседней): текст, с которым работают, остаётся виден
      const fits = this.editor.ui.getBoundingClientRect().right - pr.right >= w + 8;
      this.itemControls.style.left = `${fits ? pr.right - cr.left + 4 : pr.right - cr.left - w - 8}px`;
      this.itemControls.classList.add('is-visible');
      return;
    }
    // узкий редактор: над карточкой стоит строка кнопок блока — кнопки карточки в её правом верхнем углу, внутри
    if (nearCard && this.editor.ui.clientWidth < 480) {
      this.itemControls.dataset.place = 'corner';
      this.itemControls.style.top = `${lr.top - cr.top + 8}px`;
      this.itemControls.style.left = `${lr.right - cr.left - w - 8}px`;
      this.itemControls.classList.add('is-visible');
      return;
    }
    // вопрос аккордеона: кнопки на уровне строки вопроса (центр строки), справа от блока; на узком экране — над шевроном
    // пункт блока с кнопками внутри строки (глава содержания: справа, внутри панели — макет block-navigation, edit)
    if (itemOwner(this.editor, li)?.itemInside) {
      const pr = li.parentNode.getBoundingClientRect();
      const hgt = this.itemControls.offsetHeight || 24;
      this.itemControls.dataset.place = 'inside';
      this.itemControls.style.top = `${lr.top - cr.top + (lr.height - hgt) / 2}px`;
      this.itemControls.style.left = `${pr.right - cr.left - w}px`;
      this.itemControls.classList.add('is-visible');
      return;
    }
    // пункт с кнопками над ним — у правого края, на узком экране не на кнопках блока: вкладка — над названием (как кнопки столбца
    // таблицы), колонка — над правым верхним углом (как у карточек цифр; в углу колонки картинка со своими кнопками)
    const above = itemOwner(this.editor, li)?.itemAbove;
    if (above) {
      let left = lr.right - w;
      if (this.editor.ui.clientWidth < 480) { const bw = this.controls.offsetWidth || 56; left = Math.min(left, br.right - bw - 8 - w); }
      left = Math.max(left, br.left);
      this.itemControls.dataset.place = typeof above === 'string' ? above : 'above';
      this.itemControls.style.top = `${lr.top - cr.top - 28}px`;
      this.itemControls.style.left = `${left - cr.left}px`;
      this.itemControls.classList.add('is-visible');
      return;
    }
    const accQ = itemOwner(this.editor, li)?.itemRow?.(li) || null;   // строка пункта (вопрос аккордеона) — кнопки на её уровне
    if (accQ) {
      const qr = accQ.getBoundingClientRect();
      const hgt = this.itemControls.offsetHeight || 24;
      this.itemControls.dataset.place = outside ? 'outside' : 'corner';
      this.itemControls.style.top = `${qr.top - cr.top + (qr.height - hgt) / 2}px`;
      this.itemControls.style.left = outside ? `${br.right - cr.left + 8}px` : `${qr.right - cr.left - w - 36}px`;
      this.itemControls.classList.add('is-visible');
      return;
    }
    this.itemControls.dataset.place = nearCard ? 'card' : (outside ? 'outside' : 'corner');
    this.itemControls.style.top = `${lr.top - cr.top - (nearCard ? 28 : 0)}px`;
    this.itemControls.style.left = nearCard ? `${lr.right - cr.left - w}px` : (outside ? `${br.right - cr.left + 8}px` : `${lr.right - cr.left - w}px`);
    void room;
    this.itemControls.classList.add('is-visible');
  }

  removeItem(li) {
    const ed = this.editor;
    if (!li || !li.isConnected) return;
    const ol = li.parentNode;
    const facts = ol.classList.contains('ted-facts');
    const inPros = !!ol.closest('ul.ted-proscons');
    const owner = itemOwner(ed, li);   // пункт блока из реестра (глава содержания)
    if (owner && owner.canRemove && !owner.canRemove(li)) return;   // меньше двух колонок не бывает
    if ((facts && ol.children.length <= 2) || (ol.classList.contains('ted-proscons') && ol.children.length <= 2)) return;   // меньше двух плиток не бывает; карточки плюсов и минусов не удаляются
    ed.history.commit();
    const next = li.nextElementSibling || li.previousElementSibling;
    if (inPros && !next) {
      // последний пункт карточки не удаляем, а очищаем
      li.replaceChildren(document.createElement('br'));
      this.item = null;
      placeCaret(li, true);
      ed.afterChange({ immediate: true });
      return;
    }
    li.remove();
    if (owner && owner.itemRemoved) owner.itemRemoved(li, ol);   // вкладка — вместе со своим содержимым; у колонок — класс их числа
    this.item = null;
    if (owner && owner.afterItemRemove) { owner.afterItemRemove(); return; }   // блок остаётся и без пунктов (главы добавляют кнопкой)
    if (!next) {
      const p = emptyBlock(document);
      (owner && owner.blockOfItems ? owner.blockOfItems(ol) : ol).replaceWith(p);   // последняя вкладка — вместе с блоком
      normalizeRoot(this.root);
      placeCaret(p);
    } else {
      const parent = next.parentNode;
      if (parent.classList.contains('ted-steps') || parent.classList.contains('ted-facts')) ed.caretToStepTitleEnd(next);
      else if (owner && owner.itemCaret) placeCaret(owner.itemCaret(next), true);   // вопрос аккордеона, первая строка колонки
      else placeCaret(next, true);
    }
    ed.afterChange({ immediate: true });
    ed.toast(ol.classList.contains('ted-checklist') ? 'Пункт удалён' : facts ? 'Плитка удалена' : inPros ? 'Пункт удалён' : owner && owner.removedToast ? owner.removedToast : 'Шаг удалён', { undo: true });
  }

  // ---------- Блок кода: выбор языка ----------

  /** Язык блока кода: автоопределение, список или свой (вписать). */
  openLangMenu(pre) {
    const ed = this.editor;
    ed.tooltip.hide();
    const cur = pre.hasAttribute('data-tedui-auto') ? '' : (pre.getAttribute('data-lang') || '');
    const apply = (lang) => {
      ed.history.commit();
      const code = pre.querySelector(':scope > code');
      const nums = !pre.hasAttribute('data-nonums');
      if (lang) { pre.removeAttribute('data-tedui-auto'); applyCodeMeta(pre, lang, nums); } else { pre.setAttribute('data-tedui-auto', ''); applyCodeMeta(pre, '', nums); }
      ed.popover.close();
      ed.afterChange({ immediate: true });
    };
    const input = h('input', { class: 'ted-ui-input', type: 'text', placeholder: 'Свой язык, например ruby', 'aria-label': 'Свой язык' });
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); const v = normalizeLang(input.value); if (v) apply(v); }
      if (e.key === 'Escape') ed.popover.close();
    });
    const items = [
      menuItem({ value: 'auto', label: 'Определить автоматически', iconName: 'magic', active: !cur, onSelect: () => apply('') }),
      h('div', { class: 'ted-ui-pop__line' }),
      ...CODE_LANGS.map((l) => menuItem({ value: l.id, label: l.label, active: l.id === cur, onSelect: () => apply(l.id) })),
      h('div', { class: 'ted-ui-pop__line' }),
      h('div', { class: 'ted-ui-pop__field' }, [input]),
    ];
    const anchor = { getBoundingClientRect() { const r = pre.getBoundingClientRect(); return { left: r.left + 16, right: r.left + 16, top: r.top, bottom: r.top + 36, width: 0 }; } };
    ed.popover.open(items, anchor, { cls: 'ted-ui-pop--text' });
  }

  // ---------- Автор цитаты: кнопка под цитатой ----------

  /** Кнопка «Добавить автора» под цитатой, пока в ней курсор и автора ещё нет. */
  syncAuthor() {
    const ed = this.editor;
    const r = ed.mode === 'edit' && ed.isFocused() ? getRange(ed.editable) : null;
    const q = r && !this.drag ? ed.quoteBlock(r.startContainer) : null;
    const show = q && !q.querySelector(':scope > p.ted-author') ? q : null;
    for (const x of this.root.querySelectorAll('blockquote[data-tedui-qbtn]')) if (x !== show) x.removeAttribute('data-tedui-qbtn');
    this.authorQuote = show;
    if (!show) { this.authorBtn.classList.remove('is-visible'); return; }
    show.setAttribute('data-tedui-qbtn', '');
    const cr = this.column.getBoundingClientRect();
    const qr = show.getBoundingClientRect();
    this.authorBtn.style.top = `${qr.bottom - cr.top + 20}px`;
    this.authorBtn.style.left = `${qr.left - cr.left}px`;
    this.authorBtn.classList.add('is-visible');
  }

  /** Добавить автора: если сайт передал список авторов (опция authors) — выбрать из него или ввести вручную. */
  async pickAuthor(quote, anchorEl) {
    const ed = this.editor;
    ed.popover.close();
    const list = await ed.loadAuthors('');
    if (!list || !list.length) { ed.addAuthor(quote); return; }
    const items = [
      ...list.slice(0, 12).map((a) => menuItem({
        value: String(a.id ?? a.name), label: a.role ? `${a.name} — ${a.role}` : a.name, iconName: 'edit',
        onSelect: () => { ed.popover.close(); ed.addAuthor(quote, a); },
      })),
      h('div', { class: 'ted-ui-pop__line' }),
      menuItem({ value: 'manual', label: 'Ввести вручную', iconName: 'edit', onSelect: () => { ed.popover.close(); ed.addAuthor(quote); } }),
    ];
    ed.popover.open(items, anchorEl || this.authorBtn, { cls: 'ted-ui-pop--text' });
  }

  // ---------- Выделение и меню блока ----------

  select(block) {
    if (this.selected && this.selected !== block) { this.selected.removeAttribute('data-tedui-selected'); frameKind(this.selected, false); }
    this.selected = block || null;
    if (block) { block.setAttribute('data-tedui-selected', ''); frameKind(block, true); }
  }

  /** Меню пункта по клику на его ⠿ (без перетаскивания): пункты даёт правка блока (itemMenu); нет — ничего. */
  openItemMenu(li, anchorBtn) {
    const ed = this.editor;
    const owner = itemOwner(ed, li);
    const items = owner && owner.itemMenu ? owner.itemMenu(li, () => ed.popover.close()) : null;
    if (!items || !items.length) return;
    ed.tooltip.hide();
    ed.popover.open(items, anchorBtn, { cls: 'ted-ui-pop--block', keyHandler: (e) => ed.popover.menuKeys(e) });
    ed.popover.el.setAttribute('role', 'menu');
  }

  openMenu(block, anchorBtn) {
    const ed = this.editor;
    if (!block) return;
    ed.tooltip.hide();
    this.select(block);
    this.hideGutter();
    const type = blockType(block);
    // «Превратить в…» — только у блоков, которые можно превратить в другой вид (признак в общем списке блоков)
    const canConvert = blockCanConvert(block);   // признак — в общем списке блоков (convert: false)
    const items = [
      // у медиа, линии и HTML-блока превращать не во что: пункт не показываем, чтобы не было «мёртвой» кнопки
      ...(canConvert ? [menuItem({ value: 'convert', label: 'Превратить в…', iconName: 'type', submenu: true, onSelect: (v, el) => this.openConvert(block, el) })] : []),
      ...this.extraItems(block),
      menuItem({ value: 'duplicate', label: 'Дублировать', iconName: 'copy', onSelect: () => { ed.popover.close(); this.duplicate(block); } }),
      // в начало / в конец своего уровня (статьи или тела контейнера); у крайнего блока пункта нет (заказчик 22.11)
      block.previousElementSibling ? menuItem({ value: 'to-top', label: 'Отправить в начало', iconName: 'to-top', onSelect: () => { ed.popover.close(); this.moveToEdge(block, 'start'); } }) : null,
      block.nextElementSibling ? menuItem({ value: 'to-bottom', label: 'Отправить в конец', iconName: 'to-bottom', onSelect: () => { ed.popover.close(); this.moveToEdge(block, 'end'); } }) : null,
      menuItem({ value: 'link', label: 'Копировать ссылку', iconName: 'link', onSelect: () => { ed.popover.close(); this.copyLink(block, anchorBtn); } }),
      block.id ? menuItem({ value: 'unanchor', label: 'Удалить якорь', iconName: 'anchor', onSelect: () => { ed.popover.close(); this.removeAnchor(block); } }) : null,
      h('div', { class: 'ted-ui-pop__line' }),
      menuItem({ value: 'delete', label: 'Удалить', iconName: 'trash-danger', danger: true, onSelect: () => { ed.popover.close(); this.remove(block); } }),
    ].filter(Boolean);
    // единое правило для всех блоков (проверка 22.11): подложка выделения — 8 px вокруг блока, уголок окна — ещё на 8 ниже неё,
    // левый край окна — по левому краю подложки (раньше у кода, у блоков с обводкой расчёт давал другое место)
    const anchor = {
      getBoundingClientRect() {
        const rect = block.getBoundingClientRect();
        const left = rect.left - UNDERLAY;
        // Popover добавляет ещё 4 px от якоря до уголка
        return { left, right: left, top: rect.top, bottom: rect.bottom + UNDERLAY + 4, width: 0 };
      },
    };
    ed.popover.open(items, anchor, {
      cls: 'ted-ui-pop--block',
      anchorX: (rect) => rect.left + 28,
      keyHandler: (e) => {
        if (e.key === 'Delete') {
          e.preventDefault();
          e.stopPropagation();
          ed.popover.close();
          this.remove(block);
        } else if (this.drill && (e.key === 'ArrowLeft' || e.key === 'Backspace')) {
          e.preventDefault();
          e.stopPropagation();
          this.drill.back();
        } else {
          ed.popover.menuKeys(e);
        }
      },
      onClose: () => { this.select(null); this.drill = null; this.menuBlock = null; },
    });
    ed.popover.el.setAttribute('role', 'menu');   // для программ чтения с экрана — как «Ещё» (проверка доступности 22.11)
    ed.popover.el.setAttribute('aria-label', t('Меню блока'));
    this.menuBlock = block;
  }

  /**
   * «Превратить в…»: где рядом есть место (редактор ≥ 640 px) — боковое меню справа;
   * в узком контейнере и на мобильном — замена содержимого той же панели
   * со строкой «‹ Превратить в…» для возврата (панель не растёт вниз).
   */
  openConvert(block, itemEl) {
    const ed = this.editor;
    const type = blockType(block);
    const pick = (to) => {
      ed.popover.close();
      ed.history.commit();
      convertBlocks(this.root, [block], to);
      normalizeRoot(this.root);
      ed.afterChange({ immediate: true });
      if (to !== type) ed.toast('Тип блока изменён', { undo: true });
    };
    const types = () => styleTypes().filter((b) => blockAllowed(ed.allowedBlocks, b.type)).map((b) => menuItem({
      value: b.type, label: b.label, iconName: b.icon, active: b.type === type, onSelect: () => pick(b.type),
    }));

    this.openSub('Превратить в…', types, itemEl);
  }

  /** Пункты меню, зависящие от вида блока: автор цитаты, язык и номера строк кода. */
  extraItems(block) {
    const ed = this.editor;
    const done = (msg) => { ed.popover.close(); ed.afterChange({ immediate: true }); if (msg) ed.toast(msg, { undo: true }); };
    if (defOf(block) && defOf(block).type === 'blockquote') {
      const author = block.querySelector(':scope > p.ted-author');
      return [
        menuItem({
          value: 'author', label: author ? 'Убрать автора' : 'Добавить автора', iconName: 'edit',
          onSelect: (v, el) => {
            if (author) { ed.popover.close(); ed.removeAuthor(block); return; }
            this.pickAuthor(block, el);
          },
        }),
      ];
    }
    const own = defOf(block);   // свои пункты меню блока из реестра (таблица — «Шапка», «Границы»)
    if (own && own.blockMenu) return own.blockMenu(ed, block, done);
    if (block.tagName === 'PRE') {
      const code = block.querySelector(':scope > code');
      const hasNums = !block.hasAttribute('data-nonums');
      return [
        menuItem({
          value: 'lang', label: 'Язык кода…', iconName: 'code-block', submenu: true,
          onSelect: () => { ed.popover.close(); this.openLangMenu(block); },
        }),
        menuItem({
          value: 'nums', label: hasNums ? 'Скрыть номера строк' : 'Показать номера строк', iconName: 'list',
          onSelect: () => {
            ed.history.commit();
            applyCodeMeta(block, block.getAttribute('data-lang'), !hasNums);
            done();
          },
        }),
        menuItem({
          value: 'copycode', label: 'Копировать код', iconName: 'copy',
          onSelect: () => { ed.popover.close(); this.copyText(block.textContent, 'Код скопирован', 'Не удалось скопировать код'); },
        }),
      ];
    }
    return [];
  }

  /** Подменю: справа от пункта (широкий редактор) или с заменой меню и кнопкой «назад» (узкий). */
  openSub(title, makeItems, itemEl) {
    const ed = this.editor;
    if (ed.ui.clientWidth >= 640 && ed.subPopover) {
      ed.subPopover.open(makeItems(), itemEl, { cls: 'ted-ui-pop--text ted-ui-pop--side', side: 'right' });
      return;
    }

    const pop = ed.popover;
    const box = pop.box;
    const el = pop.el;
    const saved = Array.from(box.childNodes);
    const back = () => {
      if (!this.drill) return;
      this.drill = null;
      box.replaceChildren(...saved);
      el.classList.replace('ted-ui-pop--text', 'ted-ui-pop--block');
      pop.place();
    };
    const head = menuItem({ value: 'back', label: title, iconName: 'chevron-left', onSelect: back });
    head.classList.add('ted-ui-item--back');
    box.replaceChildren(head, h('div', { class: 'ted-ui-pop__line' }), ...makeItems());
    el.classList.replace('ted-ui-pop--block', 'ted-ui-pop--text');
    this.drill = { back };
    pop.place();
  }

  // ---------- Действия ----------

  addBelow(block) {
    const ed = this.editor;
    if (!block) return;
    ed.history.commit();
    const p = document.createElement('p');
    p.appendChild(document.createElement('br'));
    block.after(p);
    placeCaret(p);
    ed.afterChange({ immediate: true });
    ed.blockMenu.openInsert(this.addBtn, p);
  }

  /** Блок на одно место выше (-1) или ниже (1) на своём уровне — с клавиатуры (Ctrl+Shift+↑/↓); курсор остаётся в блоке. */
  moveBy(block, step) {
    const ed = this.editor;
    const sib = step < 0 ? block.previousElementSibling : block.nextElementSibling;
    if (!sib) return;
    const r = getRange(this.root);
    // место курсора — числами: живой Range при переносе узла сбрасывается на родителя
    const keep = r && block.contains(r.startContainer) ? { node: r.startContainer, offset: r.startOffset } : null;
    ed.history.commit();
    if (step < 0) sib.before(block); else sib.after(block);
    normalizeRoot(this.root);
    if (keep && keep.node.isConnected) {
      const nr = document.createRange();
      nr.setStart(keep.node, Math.min(keep.offset, keep.node.nodeType === 3 ? keep.node.length : keep.node.childNodes.length));
      nr.collapse(true);
      const sel = document.getSelection(); sel.removeAllRanges(); sel.addRange(nr);
    }
    ed.afterChange({ immediate: true });
    block.scrollIntoView({ block: 'nearest' });
  }

  /** Блок — первым или последним на своём уровне (в статье или в теле контейнера); Undo возвращает. */
  moveToEdge(block, edge) {
    const ed = this.editor;
    const parent = block.parentNode;
    if (!parent) return;
    ed.history.commit();
    if (edge === 'start') parent.insertBefore(block, parent.firstElementChild);
    else parent.appendChild(block);
    normalizeRoot(this.root);
    const object = block.getAttribute('contenteditable') === 'false' || isWrap(block) || isObjectBlock(block);
    ed.afterChange({ immediate: true, focus: object ? null : block });
    if (object && block.isConnected) { ed.selectObject(block); ed.updateState(); }
    block.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    ed.toast(edge === 'start' ? 'Блок перенесён в начало' : 'Блок перенесён в конец', { undo: true });
  }

  duplicate(block) {
    const ed = this.editor;
    ed.history.commit();
    const copy = block.cloneNode(true);
    // служебные поля правки (поле ссылки пустого встраивания, iFrame) — без обработчиков в копии: их соберут заново
    for (const el of copy.querySelectorAll('[data-tedui-m]')) el.remove();
    for (const el of [copy, ...copy.querySelectorAll('*')]) {
      for (const a of Array.from(el.attributes)) if ((a.name.startsWith('data-tedui-') && a.name !== 'data-tedui-empty') || a.name === 'id') el.removeAttribute(a.name);
    }
    block.after(copy);
    // нередактируемый блок (карточка, товар, фрейм, медиа): курсор в него не встаёт — кнопки блока держим выделением
    const object = copy.getAttribute('contenteditable') === 'false' || isWrap(copy);
    ed.afterChange({ immediate: true, focus: object ? null : copy });
    if (object && copy.isConnected) { ed.selectObject(copy); ed.updateState(); }
    ed.toast('Блок продублирован', { undo: true });
  }

  /**
   * Ссылка на блок = адрес страницы + #id блока. id создаётся из текста блока при первом
   * копировании и сохраняется в HTML (<h2 id="...">), на сайте работает как якорь.
   * Адрес страницы берётся из опции pageUrl (в админке это адрес публичной страницы,
   * а не админки), по умолчанию — адрес текущей страницы.
   */
  copyLink(block) {
    const ed = this.editor;
    if (!block.id) {
      ed.history.commit();
      block.id = uniqueId(this.root, slugify(block.textContent) || 'block');
      ed.afterChange({ immediate: true });
    }
    this.copyText(this.urlFor(block, block.id));
  }

  /** Убрать якорь блока (id); ссылки на него перестанут работать, поэтому «Отменить» в тосте. */
  removeAnchor(block) {
    const ed = this.editor;
    if (!block || !block.id) return;
    ed.history.commit();
    block.removeAttribute('id');
    ed.afterChange({ immediate: true });
    this.placeControls();
    ed.toast('Якорь удалён', { undo: true });
  }
  /** Адрес страницы + #id (pageUrl задаёт публичный адрес страницы). */
  urlFor(block, id) {
    const opt = this.editor.options.pageUrl;
    const base = String((typeof opt === 'function' ? opt(block) : opt) || location.href).split('#')[0];
    return `${base}#${id}`;
  }

  /** Копирует текст в буфер обмена (core/clipboard.js: без https — запасной способ сразу при нажатии) и говорит, вышло ли. */
  copyText(text, okMsg = 'Ссылка скопирована', failMsg = 'Не удалось скопировать ссылку') {
    const ed = this.editor;
    copyText(text).then((ok) => { ed.toast(ok ? okMsg : failMsg, ok ? {} : { status: 'error' }); });
  }

  remove(block) {
    const ed = this.editor;
    if (!block || !block.isConnected) return;
    const wasEmpty = isEmptyBlock(block);
    // единственный пустой блок удалять нечего: остаётся он сам с заглушкой «Введите «/»…»
    if (wasEmpty && block.parentNode.children.length === 1) {
      this.hideGutter();
      placeCaret(block);
      ed.afterChange({ record: false });
      return;
    }
    this.hideGutter();
    if (ed.popover.isOpen) ed.popover.close();   // окно удаляемого блока («Настройки товара»…) — вместе с ним
    ed.history.commit();
    let next = block.nextElementSibling || block.previousElementSibling;
    const host = inHostOf(block) ? block.parentNode : null;
    block.remove();
    // последний блок колонки, ответа, вкладки удалён — в теле остаётся пустой абзац (тело не бывает пустым; заказчик 02.12:
    // удаляться должен любой блок)
    if (host && !host.firstElementChild) next = host.appendChild(emptyBlock(document));
    normalizeRoot(this.root);   // если блоков не осталось — появится пустой абзац с заглушкой
    if (!next || !next.isConnected) next = this.root.firstElementChild;
    this.setFocused(null);
    this.trashLock = Date.now() + 600;   // двойной клик по корзине не удаляет и следующий блок
    ed.afterChange({ immediate: true, focus: next });
    if (!wasEmpty) ed.toast('Блок удалён', { undo: true });
  }

  // ---------- Перетаскивание ----------

  onGripDown(e, getBlock, btn, opts = {}) {
    const block = getBlock();
    if (!block || e.button !== 0) return;
    e.preventDefault();
    // меню этого блока уже открыто — клик по ⠿ его закрывает (pointerdown раньше mousedown, который закроет панели)
    const wasOpen = this.menuBlock === block && this.editor.popover.isOpen;
    const start = { x: e.clientX, y: e.clientY };
    let dragging = false;
    let done = false;
    try { btn.setPointerCapture(e.pointerId); } catch (err) { /* захват не обязателен */ }

    const move = (ev) => {
      // кнопку отпустили вне окна или вкладки, а pointerup не пришёл — завершаем перетаскивание
      if (ev.buttons === 0 && ev.pointerType === 'mouse') return finish(false);
      if (!dragging && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > DRAG_START) {
        dragging = true;
        this.startDrag(block, start.y, opts.item ? (opts.siblings ? opts.siblings() : Array.from(block.parentNode.children)) : null, start.x);
        if (opts.onDrop && this.drag) this.drag.onDrop = opts.onDrop;   // свой способ применить новый порядок (галерея перерисовывается по состоянию)
      }
      if (dragging) this.onDrag(ev);
    };
    const finish = (cancelled) => {
      if (done) return;
      done = true;
      btn.removeEventListener('pointermove', move);
      btn.removeEventListener('pointerup', up);
      btn.removeEventListener('pointercancel', cancel);
      btn.removeEventListener('lostpointercapture', cancel);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('blur', cancel);
      document.removeEventListener('keydown', key, true);
      try { btn.releasePointerCapture(e.pointerId); } catch (err) { /* уже снят */ }
      if (dragging) this.endDrag(cancelled);
      else if (cancelled) return;
      else if (wasOpen) this.editor.popover.close();   // preventDefault у pointerdown отменяет mousedown — «клик снаружи» не сработает
      else if (!opts.item) this.openMenu(block, btn);
      else this.openItemMenu(block, btn);
    };
    const up = () => finish(false);
    const cancel = () => finish(true);
    const key = (ev) => { if (ev.key === 'Escape' && !adminModalOpen(this.editor.ui)) { ev.preventDefault(); ev.stopPropagation(); finish(true); } };
    btn.addEventListener('pointermove', move);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', cancel);
    btn.addEventListener('lostpointercapture', cancel);
    window.addEventListener('pointerup', up);
    window.addEventListener('blur', cancel);
    document.addEventListener('keydown', key, true);
  }

  /**
   * Перетаскивание: блок следует за курсором, а блоки между старым и новым местом
   * плавно сдвигаются на его высоту — видно, куда он встанет и что подвинется.
   * При отпускании сдвиги снимаются, а DOM переставляется в том же кадре (без скачка).
   */
  startDrag(block, startY, siblings = null, startX = null) {
    const ed = this.editor;
    const blocks = siblings || Array.from(block.parentNode.children);
    const sy = this.editor.scrollBox().y;   // во весь экран прокручивается сам редактор
    const rects = blocks.map((b) => b.getBoundingClientRect());
    const tops = rects.map((r) => r.top + sy);
    const slots = blocks.map((b, i) => (i < blocks.length - 1
      ? tops[i + 1] - tops[i]
      : rects[i].height + (parseFloat(getComputedStyle(b).marginBottom) || 0)));
    const centers = rects.map((r) => r.top + sy + r.height / 2);
    const index = blocks.indexOf(block);
    const heights = rects.map((r) => r.height);
    this.drag = { block, parent: block.parentNode, blocks, index, tops, slots, heights, centers, startY: (startY ?? rects[index].top) + sy, target: index, shifts: blocks.map(() => 0) };
    // окно закрывается, когда перетаскивание уже началось: кнопки выбранного пункта (глава содержания) не пропадают (22.11)
    ed.popover.close();
    ed.tooltip.hide();
    // плитки в сетке (ключевые цифры) переносятся и по горизонтали, и по вертикали
    if (siblings && getComputedStyle(block.parentNode).display === 'grid') {
      const sx = window.scrollX;
      this.drag.grid = true;
      this.drag.cells = rects.map((r) => ({ x: r.left + sx, y: r.top + sy, w: r.width, h: r.height }));
      this.drag.startX = (startX ?? rects[index].left) + sx;
    }
    // ручка «+ ⠿» другого блока (курсор прошёл над ним по пути к ⠿) не остаётся на старом месте, пока блоки сдвигаются
    if (this.hovered !== block) this.hideGutter();
    block.setAttribute('data-tedui-drag', '');
    frameKind(block, true);
    ed.ui.classList.add('is-dragging');
    this.drag.itemMode = !!siblings;
    // кнопки выбранного блока (⠿ 🗑, строки и столбцы таблицы, «Добавить …», шапка кода, кнопки пункта) всегда там же, где блок:
    // тащат его — едут за пальцем; тащат другой блок и выбранный отодвигается — плавно отодвигаются вместе с ним (заказчик 18–19.11)
    this.drag.carry = [];
    this.drag.focusIndex = -1;
    if (!siblings && this.focused && blocks.includes(this.focused)) {
      this.drag.focusIndex = blocks.indexOf(this.focused);
      this.drag.carry = [this.controls, ...ed.ui.querySelectorAll(CARRY)].filter((el, k, all) => all.indexOf(el) === k && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')
        .map((el) => ({ el, transform: el.style.transform, transition: el.style.transition }));
      ed.ui.classList.add('is-carrying');
    }
    // тащат пункт (главу, шаг, колонку) — кнопки блока ⠿ 🗑 остаются на месте: блок не двигается (решение 22.11)
    this.line.hidden = true;
    this.drag.startX = this.drag.startX ?? (startX ?? rects[index].left) + window.scrollX;
    this.drag.cross = null;
  }

  /**
   * Куда положить блок, если курсор ушёл из его родителя (решение 22.11: внутренние блоки переносятся между контейнерами
   * и наружу, блоки документа — в тело контейнера): тело контейнера под курсором или корень. null — свой родитель (сдвиги).
   */
  crossTarget(x, y) {
    const d = this.drag;
    const block = d.block;
    let parent = this.root;
    for (const host of this.root.querySelectorAll('.ted-ui-host')) {
      if (block.contains(host)) continue;
      const r = host.getBoundingClientRect();
      if (!r.height || x < r.left || x > r.right || y < r.top - 4 || y > r.bottom + 4) continue;
      if (hostAllows(block, host)) parent = host;
      break;
    }
    if (parent === d.parent) return null;
    const kids = Array.from(parent.children).filter((c) => c !== block && !c.contains(block));
    let before = null;
    for (const c of kids) {
      const r = c.getBoundingClientRect();
      if (y < r.top + r.height / 2) { before = c; break; }
    }
    // в корне нельзя встать внутрь контейнера: место — до или после контейнера, в котором курсор
    return { parent, before };
  }

  /** Линия места вставки: на границе между блоками родителя. */
  showLine(t) {
    const cr = this.column.getBoundingClientRect();
    const pr = t.parent === this.root ? this.root.getBoundingClientRect() : t.parent.getBoundingClientRect();
    const kids = Array.from(t.parent.children).filter((c) => c !== this.drag.block);
    let y;
    if (t.before) {
      const r = t.before.getBoundingClientRect();
      const prev = t.before.previousElementSibling && t.before.previousElementSibling !== this.drag.block ? t.before.previousElementSibling.getBoundingClientRect() : null;
      y = prev ? (prev.bottom + r.top) / 2 : r.top - 4;
    } else {
      const last = kids[kids.length - 1];
      y = last ? last.getBoundingClientRect().bottom + 4 : pr.top + 4;
    }
    Object.assign(this.line.style, { top: `${y - cr.top - 1}px`, left: `${pr.left - cr.left}px`, width: `${pr.width}px` });
    this.line.hidden = false;
  }

  /** Автопрокрутка у края экрана: страница или редактор во весь экран. */
  scrollEdge(dy) {
    const sb = this.editor.scrollBox();
    sb.to(sb.y + dy);
  }

  onDrag(e) {
    const d = this.drag;
    if (!d) return;
    d.lastEvent = e;
    const sy = this.editor.scrollBox().y;   // во весь экран прокручивается сам редактор
    if (d.grid) {
      const sx = window.scrollX;
      const i0 = d.index;
      const c0 = d.cells[i0];
      // плитка идёт за курсором, но не выходит за края сетки блока (заказчик 27.11: уносилась за края)
      const box = d.cells.reduce((b, c) => ({ l: Math.min(b.l, c.x), t: Math.min(b.t, c.y), r: Math.max(b.r, c.x + c.w), b: Math.max(b.b, c.y + c.h) }), { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity });
      const gx = Math.max(box.l - c0.x, Math.min(box.r - c0.x - c0.w, e.clientX + sx - d.startX));
      const gy = Math.max(box.t - c0.y, Math.min(box.b - c0.y - c0.h, e.clientY + sy - d.startY));
      d.block.style.transform = `translate(${gx}px, ${gy}px)`;
      // новое место — ячейка под курсором (или ближайшая по центру)
      const px = e.clientX + sx;
      const py = e.clientY + sy;
      let t = i0;
      let best = Infinity;
      d.cells.forEach((c, j) => {
        const dist = Math.hypot(px - (c.x + c.w / 2), py - (c.y + c.h / 2));
        if (dist < best) { best = dist; t = j; }
      });
      d.target = t;
      d.blocks.forEach((b, j) => {
        if (j === i0) return;
        let p = j;
        if (t > i0 && j > i0 && j <= t) p = j - 1;
        else if (t < i0 && j >= t && j < i0) p = j + 1;
        const dx = d.cells[p].x - d.cells[j].x;
        const dy = d.cells[p].y - d.cells[j].y;
        b.style.transform = dx || dy ? `translate(${dx}px, ${dy}px)` : '';
      });
      const edge = e.clientY < 60 ? -12 : e.clientY > window.innerHeight - 60 ? 12 : 0;
      if (edge) {
        this.scrollEdge(edge);
        requestAnimationFrame(() => { if (this.drag === d) this.onDrag(d.lastEvent); });
      }
      if (this.item === d.block) this.placeItemControls();
      return;
    }
    if (!d.itemMode) {
      const cross = this.crossTarget(e.clientX, e.clientY);
      if (cross) {
        // курсор над другим родителем: соседи на местах, блок идёт за курсором, линия показывает место
        d.cross = cross;
        for (let j = 0; j < d.blocks.length; j++) if (d.shifts[j]) { d.shifts[j] = 0; d.blocks[j].style.transform = ''; }
        d.target = d.index;
        const dx = e.clientX + window.scrollX - d.startX;
        const dyFree = e.clientY + sy - d.startY;
        d.block.style.transform = `translate(${dx}px, ${dyFree}px)`;
        for (const c of d.carry) { c.el.style.transition = 'none'; c.el.style.transform = `${c.transform} translate(${dx}px, ${dyFree}px)`.trim(); }
        if (this.hovered === d.block) this.gutter.style.transform = `translate(${dx}px, ${dyFree}px)`;
        this.showLine(cross);
        const edgeX = e.clientY < 60 ? -12 : e.clientY > window.innerHeight - 60 ? 12 : 0;
        if (edgeX) { this.scrollEdge(edgeX); requestAnimationFrame(() => { if (this.drag === d) this.onDrag(d.lastEvent); }); }
        return;
      }
      if (d.cross) { d.cross = null; this.line.hidden = true; }
    }
    const n = d.blocks.length;
    const i = d.index;
    // блок идёт за курсором, но не выходит за пределы списка блоков
    const minDy = d.tops[0] - d.tops[i];
    // низ — не ниже низа последнего (без его нижнего отступа: пункт содержания уходил под край панели, заказчик 27.11)
    const maxDy = Math.min((d.tops[n - 1] - d.slots[i] + d.slots[n - 1]) - d.tops[i], d.tops[n - 1] + d.heights[n - 1] - d.heights[i] - d.tops[i]);
    const dy = Math.max(minDy, Math.min(maxDy, e.clientY + sy - d.startY));
    d.block.style.transform = `translateY(${dy}px)`;
    if (!d.itemMode && this.hovered === d.block) this.gutter.style.transform = `translateY(${dy}px)`;   // блок не выбран: ручка «+ ⠿» тоже едет за ним
    if (this.item === d.block) this.placeItemControls();

    // новое место: нижний край блока прошёл центр нижнего соседа (вниз) или верхний край — центр верхнего (вверх);
    // центры считаются по «слоту» (блок + отступ), поэтому блок любой высоты доходит и до последнего места
    const top = d.tops[i] + dy;
    const bottom = top + d.slots[i];
    let t = i;
    for (let j = i + 1; j < n; j++) { if (bottom > d.tops[j] + d.slots[j] / 2) t = j; else break; }
    for (let j = i - 1; j >= 0; j--) { if (top < d.tops[j] + d.slots[j] / 2) t = j; else break; }
    d.target = t;

    // сдвиги: вниз по списку → блоки (i, t] вверх, вверх по списку → блоки [t, i) вниз
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      let shift = 0;
      if (t > i && j > i && j <= t) shift = -d.slots[i];
      else if (t < i && j >= t && j < i) shift = d.slots[i];
      if (shift !== d.shifts[j]) {
        d.shifts[j] = shift;
        d.blocks[j].style.transform = shift ? `translateY(${shift}px)` : '';
      }
    }

    // кнопки выбранного блока — там же, где блок: за пальцем (его тащат) или со сдвигом соседа (плавно, как блоки)
    if (d.focusIndex >= 0) {
      const own = d.focusIndex === i;
      const off = own ? dy : d.shifts[d.focusIndex];
      for (const c of d.carry) {
        c.el.style.transition = own ? 'none' : 'transform 0.22s var(--ui-ease)';
        c.el.style.transform = off ? `${c.transform} translateY(${off}px)`.trim() : c.transform;
      }
    }

    // автопрокрутка у краёв окна (продолжается, пока курсор у края)
    const edge = e.clientY < 60 ? -12 : e.clientY > window.innerHeight - 60 ? 12 : 0;
    if (edge) {
      this.scrollEdge(edge);
      requestAnimationFrame(() => { if (this.drag === d) this.onDrag(d.lastEvent); });
    }
  }

  endDrag(cancelled = false) {
    const d = this.drag;
    this.drag = null;
    this.line.hidden = true;
    const ed = this.editor;
    if (!d) return;
    // без анимации: снимаем сдвиги и переставляем DOM в одном кадре — позиции совпадают
    ed.ui.classList.add('is-dropping');
    for (const b of d.blocks) b.style.transform = '';
    this.controls.style.transform = '';
    for (const c of d.carry || []) { c.el.style.transform = c.transform; c.el.style.transition = c.transition; }
    this.gutter.style.transform = '';
    ed.ui.classList.remove('is-carrying');
    d.block.removeAttribute('data-tedui-drag');
    if (d.block !== this.selected) frameKind(d.block, false);
    ed.ui.classList.remove('is-dragging');
    if (!cancelled && d.cross) {
      ed.history.commit();
      d.cross.parent.insertBefore(d.block, d.cross.before && d.cross.before.parentNode === d.cross.parent ? d.cross.before : null);
      normalizeRoot(this.root);   // тело контейнера, из которого ушёл последний блок, получает пустой абзац
      ed.afterChange({ immediate: true, focus: d.block.getAttribute('contenteditable') === 'false' || isWrap(d.block) ? null : d.block });
    } else if (!cancelled && d.target !== d.index && d.onDrop) {
      ed.history.commit();
      d.onDrop(d.index, d.target);
    } else if (!cancelled && d.target !== d.index) {
      ed.history.commit();
      const others = d.blocks.filter((b) => b !== d.block);
      d.parent.insertBefore(d.block, others[d.target] || null);
      ed.afterChange({ immediate: true });
    }
    this.refresh();
    this.syncItem();
    requestAnimationFrame(() => requestAnimationFrame(() => ed.ui.classList.remove('is-dropping')));
  }
}
function slugify(text) {
  const map = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  return String(text || '').toLowerCase().trim().slice(0, 60)
    .replace(/[а-яё]/g, (c) => map[c] || '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function uniqueId(root, base) {
  let id = base;
  let i = 2;
  while (root.querySelector(`#${CSS.escape(id)}`)) id = `${base}-${i++}`;
  return id;
}

/** Правка блока из реестра, которой принадлежит пункт (editorUi → ownsItem), или null. */
function itemOwner(ed, li) {
  return (li && ed.blockUis.find((u) => u.ownsItem && u.ownsItem(li))) || null;
}

// ---- resources/js/ui/blockmenu.js ----
// Меню блоков (макет editor-menu): открывается по «/», кнопкой «+» у строки,
// строкой «Добавить блок» под последним блоком и кнопкой «Все блоки» в панели.
// Поиск, группы библиотеки, стрелки ↑↓, Enter / Tab — вставить, Esc — закрыть.




const PICKER_ORDER = ['Текст', 'Акцент', 'Списки', 'Медиа', 'Встраивание', 'Файлы', 'Таблицы', 'Макет', 'Интерактив', 'Действия'];

function pickerItems(title, groups = menuGroups()) {
  const out = [];
  for (const g of groups) {
    for (const it of g.items) {
      const own = it.picker || g.title;   // block.json → menu.picker: своя группа в «Все блоки» (файл, таблица)
      if (own === title) out.push(it);
    }
  }
  return out;
}

// Образцы для миниатюр готовых блоков (остальные плитки — значок и «появится на этапе N»)
const TILE_SAMPLES = {
  h2: '<h2>Заголовок 2</h2>',
  h3: '<h3>Заголовок 3</h3>',
  h4: '<h4>Заголовок 4</h4>',
  p: '<p>Всё это создал один человек с простой целью: сделать разработку сайтов быстрее и эффективнее. Моя миссия — помогать командам запускать магазины без лишней сложности.</p>',
  background: '<p class="ted-bg-gray">Всё это создал один человек с простой целью: сделать разработку сайтов быстрее и эффективнее.</p>',
};

class BlockMenu {
  constructor(editor) {
    this.editor = editor;
    this.picker = null;     // нижнее меню с плитками (openPicker)
    this.mode = null;       // 'slash' | 'insert'
    this.slash = null;      // Range: от «/» до курсора
    this.target = null;     // блок, после которого вставлять (insert)
    this.index = 0;
    this.visible = [];
  }

  /** Блоки, доступные в меню (опция blocks редактора). */
  groups() {
    const groups = filterGroups(menuGroups(), this.editor.allowedBlocks);
    // в ответе аккордеона — всё, кроме цветного фона и других контейнеров (решение заказчика 16.11)
    const t = this.picker || this.pickerBuilding ? this.pickerTarget : this.target;
    const host = t && t.parentNode && t.parentNode.nodeType === 1 && t.parentNode.classList.contains('ted-ui-host');
    if (!host) return groups;
    // block.json → inContainers: false — блок нельзя вставить внутрь контейнера
    // block.json → inNarrow: false — в узкое тело (колонку) не вставляется слишком широкий блок (товар, таблица; решение 22.11)
    const narrow = inNarrowHost(t.parentNode);
    const NO = new Set(registeredBlocks().filter((d) => d.inContainers === false || (narrow && d.inNarrow === false)).map((d) => d.type));
    return groups.map((g) => ({ ...g, items: g.items.filter((it) => !NO.has(it.type)) })).filter((g) => g.items.length);
  }

  get isOpen() {
    return this.mode !== null && this.editor.popover.isOpen && this.editor.popover.owner === this;
  }

  // ---------- Открытие ----------

  /** Пользователь ввёл «/» — node/offset указывают на этот символ. */
  openAtSlash(node, offset) {
    const r = document.createRange();
    r.setStart(node, offset);
    r.setEnd(node, offset + 1);
    this.mode = 'slash';
    this.slash = r;
    this.target = topBlockOf(this.editor.editable, node);
    const rect = r.getBoundingClientRect();
    // макет editor-screen-start: строка 163…187, меню (уголок) с y = 193 → верх строки + 30
    const line = this.target ? this.target.getBoundingClientRect() : rect;
    const lineTop = Math.max(line.top + (parseFloat(getComputedStyle(this.target || document.body).paddingTop) || 0), rect.top - 2);
    const anchor = { left: rect.left, right: rect.right, width: rect.width, top: lineTop, bottom: lineTop + 26, height: 26 };
    this.open(anchor, rect.left + 28, false);
  }

  /** Вставка нового блока после target (или в конец), меню у кнопки anchor. */
  openInsert(anchor, target) {
    this.mode = 'insert';
    this.slash = null;
    this.target = target || null;
    const r = anchor.getBoundingClientRect();
    this.open(anchor, r.left + r.width / 2, true);
  }

  open(anchor, anchorX, focusSearch) {
    const ed = this.editor;
    this.input = h('input', { type: 'text', placeholder: 'Найти блок', 'aria-label': 'Найти блок', autocomplete: 'off' });
    this.list = h('div', { class: 'ted-ui-menu__list', role: 'menu' });
    const content = [
      h('div', { class: 'ted-ui-search' }, [this.input]),
      h('div', { class: 'ted-ui-menu__scroll' }, [this.list]),
    ];
    this.input.addEventListener('input', () => this.render(this.input.value));
    this.input.addEventListener('keydown', (e) => this.onKey(e));
    ed.popover.open(content, anchor, {
      cls: 'ted-ui-pop--menu',
      anchorX,
      keyHandler: (e) => this.onKey(e),
      onClose: () => {
        this.reset();
        ed.scheduleState();
      },
    });
    ed.popover.owner = this;
    this.render('');
    if (focusSearch) {
      const input = this.input;
      setTimeout(() => input.focus({ preventScroll: true }), 0);
    }
  }

  reset() {
    if (this.activeHolder) { this.activeHolder.removeAttribute('aria-activedescendant'); this.activeHolder = null; }
    this.mode = null;
    this.slash = null;
    this.target = null;
    this.visible = [];
  }

  close() {
    if (this.isOpen) this.editor.popover.close();
    this.reset();
  }

  // ---------- Список ----------

  render(query) {
    const q = String(query || '').trim().toLowerCase();
    this.list.replaceChildren();
    this.visible = [];
    let first = true;
    for (const group of this.groups()) {
      const items = group.items.filter((it) => !q || it.label.toLowerCase().includes(q) || (it.words || '').includes(q));
      if (!items.length) continue;
      if (!first) this.list.appendChild(h('div', { class: 'ted-ui-menu__divider' }));
      first = false;
      this.list.appendChild(h('div', { class: 'ted-ui-menu__group', text: group.title }));
      for (const it of items) {
        const el = menuItem({
          value: it.type,
          label: it.label,
          iconName: it.icon,
          soon: it.soon,
          onSelect: () => this.choose(it),
        });
        if (it.soon) el.addEventListener('click', () => this.editor.toast(`«${it.label}» появится на этапе ${it.soon}`));
        el.addEventListener('mousemove', () => {
          if (it.soon) return;
          const i = this.visible.findIndex((v) => v.item === it);
          if (i >= 0 && i !== this.index) this.highlight(i, false);
        });
        this.list.appendChild(el);
        if (!it.soon) this.visible.push({ item: it, el });
      }
    }
    if (first) this.list.appendChild(h('div', { class: 'ted-ui-menu__empty', text: 'Ничего не найдено' }));
    this.highlight(0, false);
    this.list.scrollTop = 0;
  }

  highlight(i, scroll = true) {
    this.visible.forEach((v) => v.el.classList.remove('is-active'));
    if (!this.visible.length) return;
    this.index = (i + this.visible.length) % this.visible.length;
    const cur = this.visible[this.index].el;
    cur.classList.add('is-active');
    // курсор остаётся в тексте (или в поиске) — выбранный пункт называем программе чтения с экрана (доступность, 29.11)
    if (!cur.id) cur.id = `ted-blockmenu-${Math.random().toString(36).slice(2, 8)}`;
    const holder = document.activeElement;
    if (holder && holder !== document.body) { holder.setAttribute('aria-activedescendant', cur.id); this.activeHolder = holder; }
    if (scroll) {
      const item = cur.getBoundingClientRect();
      const bounds = this.list.getBoundingClientRect();
      if (item.top < bounds.top) this.list.scrollTop += item.top - bounds.top;
      else if (item.bottom > bounds.bottom) this.list.scrollTop += item.bottom - bounds.bottom;
    }
  }

  onKey(e) {
    if (!this.mode) return false;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      this.highlight(this.index + (e.key === 'ArrowDown' ? 1 : -1));
      return true;
    }
    if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      const cur = this.visible[this.index];
      if (cur) this.choose(cur.item);
      else this.close();
      return true;
    }
    return false;
  }

  /** Ввод в редакторе при открытом меню по «/»: обновить запрос или закрыть. */
  syncWithEditor() {
    if (this.mode !== 'slash' || !this.slash) return;
    const ed = this.editor;
    const r = getRange(ed.editable);
    const slashStart = this.slash.startContainer;
    if (!r || !slashStart.isConnected || topBlockOf(ed.editable, r.startContainer) !== this.target) return this.close();
    const span = document.createRange();
    try {
      span.setStart(this.slash.startContainer, this.slash.startOffset);
      span.setEnd(r.startContainer, r.startOffset);
    } catch (err) {
      return this.close();
    }
    const text = span.toString();
    if (!text.startsWith('/') || text.includes('\n') || text.length > 32) return this.close();
    const q = text.slice(1);
    // пробел без совпадений — пользователь просто пишет текст
    if (/\s$/.test(q) && !this.hasMatches(q.trim())) return this.close();
    this.input.value = q;
    this.render(q);
  }

  hasMatches(q) {
    q = q.toLowerCase();
    return this.groups().some((g) => g.items.some((it) => !it.soon && (it.label.toLowerCase().includes(q) || (it.words || '').includes(q))));
  }

  // ---------- Плитки с предпросмотром (макет editor-block-picker) ----------

  get pickerOpen() {
    return !!this.picker;
  }

  /**
   * Всплывающее меню всех блоков: панель внутри редактора под шапкой (страница не прокручивается),
   * поиск, плитки-миниатюры по группам. Нажатие на плитку вставляет блок после target (по умолчанию — в конец).
   * Редактор при необходимости удлиняется плавно (Popover.grow). Закрытие: ×, Esc, клик мимо окна.
   */
  openPicker(target) {
    const ed = this.editor;
    if (this.picker) return this.closePicker();
    this.close();
    ed.popover.close();
    this.pickerTarget = target || ed.lastBlock();
    const sel0 = document.getSelection();
    this.pickerReturn = sel0.rangeCount ? sel0.getRangeAt(0).cloneRange() : null;   // Esc — курсор обратно (проверка 22.11)
    this.pickerBuilding = true;   // плитки собираются для этой цели (в ответе аккордеона — без фона и контейнеров)
    this.pickerIndex = 0;

    const input = h('input', { type: 'text', placeholder: 'Найти блок', 'aria-label': 'Найти блок', autocomplete: 'off' });
    const list = h('div', { class: 'ted-ui-picker__list' });
    const scroll = h('div', { class: 'ted-ui-picker__scroll' }, [list]);
    // Buttons/main secondary size s (иконка по центру, 40 × 40)
    const closeBtn = h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--gray ted-ui-action--icon ted-ui-action--s', 'aria-label': 'Закрыть', 'data-tip': 'Закрыть' }, [icon('close')]);
    closeBtn.addEventListener('mousedown', (e) => e.preventDefault());
    closeBtn.addEventListener('click', () => this.closePicker());
    const panel = h('section', { class: 'ted-ui-picker', role: 'dialog', 'aria-label': 'Добавить блок' }, [
      h('div', { class: 'ted-ui-picker__head' }, [
        h('p', { class: 'ted-ui-picker__title', text: 'Добавить блок' }),
        h('div', { class: 'ted-ui-search' }, [input]),
        closeBtn,
      ]),
      h('div', { class: 'ted-ui-picker__headline' }),
      scroll,
    ]);
    this.picker = { panel, input, list, scroll, tiles: [] };

    input.addEventListener('input', () => { panel.classList.add('is-kbd'); this.renderPicker(input.value); });
    input.addEventListener('keydown', (e) => this.onPickerKey(e));
    // наведение мышью — только :hover; подсветка выбора с клавиатуры гаснет, как только мышь пошла
    panel.addEventListener('mousemove', () => panel.classList.remove('is-kbd'));

    this.pickerOutside = (e) => {
      if (!this.picker || panel.contains(e.target)) return;
      if (ed.toolbar.allBlocksBtn.contains(e.target) || ed.addBlock.contains(e.target)) return;   // эти кнопки сами переключают
      this.closePicker();
    };
    this.pickerKeyDown = (e) => {
      if (adminModalOpen(ed.ui)) return;   // клавиши — окну админки (файловый менеджер)
      if (e.key === 'Escape' && this.picker) { e.preventDefault(); e.stopPropagation(); const r = this.pickerReturn; this.closePicker(); ed.returnCaret(r); return; }
      // буквы, набранные сразу после «+» (пока поиск ещё не в фокусе), — в поиск, а не в текст (проверка 22.11)
      if (this.picker && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && document.activeElement !== input) input.focus({ preventScroll: true });
    };
    this.pickerReflow = () => this.placePicker();
    document.addEventListener('mousedown', this.pickerOutside, true);
    document.addEventListener('keydown', this.pickerKeyDown, true);
    window.addEventListener('resize', this.pickerReflow);
    this.pickerRO = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(this.pickerReflow) : null;
    if (this.pickerRO) this.pickerRO.observe(ed.ui);

    // панель держится за шапкой: строка нулевой высоты прилипает сразу под шапкой, панель стоит в ней (заказчик 26.12). Так она не
    // отстаёт при прокрутке страницы, окна и самого редактора
    this.dock = h('div', { class: 'ted-ui-dock' }, [panel]);
    ed.toolbar.el.after(this.dock);
    window.addEventListener('scroll', this.pickerReflow, true);   // стало больше места под шапкой — панель выше
    this.renderPicker('');
    this.placePicker();
    requestAnimationFrame(() => { if (this.picker) input.focus({ preventScroll: true }); });
  }

  /** Панель под шапкой, по ширине колонки (на мобильном — во всю ширину); высота подгоняется под окно. */
  placePicker() {
    const ed = this.editor;
    const p = this.picker;
    if (!p) return;
    const host = ed.ui.getBoundingClientRect();
    const bar = ed.toolbar.el.getBoundingClientRect();
    const col = ed.column.getBoundingClientRect();
    const narrow = ed.ui.clientWidth < 480;
    const left = narrow ? 8 : Math.max(8, col.left - host.left);
    const width = narrow ? host.width - 16 : Math.min(col.width, host.width - 16);
    this.dock.style.top = `${(parseFloat(getComputedStyle(ed.toolbar.el).top) || 0) + ed.toolbar.el.offsetHeight}px`;
    Object.assign(p.panel.style, { left: `${left}px`, top: '8px', width: `${width}px` });
    // прокручивается только список плиток; всё меню помещается в окно, чтобы страницу не уводило вниз
    const chrome = p.panel.offsetHeight - p.scroll.offsetHeight;
    // низ — у окна браузера или у прокручиваемого окна с редактором: панель держится за шапкой, и обрезанный низ не докрутить
    // (окно «Новое уведомление» в Team, 26.12)
    let floor = window.innerHeight;
    if (!ed.toolbar.expander?.on) {
      for (let el = ed.ui.parentElement; el && el !== document.body; el = el.parentElement) {
        if (/auto|scroll|hidden|clip/.test(getComputedStyle(el).overflowY)) floor = Math.min(floor, el.getBoundingClientRect().bottom);
      }
    }
    const room = floor - Math.max(bar.bottom, 0) - 8 - 16;
    p.scroll.style.maxHeight = `${Math.max(160, Math.min(420, room - chrome))}px`;
    this.fitPicker();
    ed.popover.grow();
  }

  closePicker() {
    const p = this.picker;
    if (!p) return;
    this.picker = null;
    this.pickerBuilding = false;
    this.pickerTarget = null;
    document.removeEventListener('mousedown', this.pickerOutside, true);
    document.removeEventListener('keydown', this.pickerKeyDown, true);
    window.removeEventListener('resize', this.pickerReflow);
    window.removeEventListener('scroll', this.pickerReflow, true);
    const dock = this.dock;
    if (this.pickerRO) { this.pickerRO.disconnect(); this.pickerRO = null; }
    p.panel.classList.add('is-closing');
    setTimeout(() => { dock.remove(); this.editor.popover.grow(); }, 120);
  }

  renderPicker(query) {
    const p = this.picker;
    if (!p) return;
    const q = String(query || '').trim().toLowerCase();
    p.list.replaceChildren();
    p.tiles = [];
    let first = true;
    for (const title of PICKER_ORDER) {
      const items = pickerItems(title, this.groups()).filter((it) => !q || it.label.toLowerCase().includes(q) || (it.words || '').includes(q) || title.toLowerCase().includes(q));
      if (!items.length) continue;
      if (!first) p.list.appendChild(h('div', { class: 'ted-ui-picker__line' }));
      first = false;
      const tiles = h('div', { class: 'ted-ui-picker__tiles' });
      for (const it of items) {
        const tile = this.makeTile(it);
        tiles.appendChild(tile);
        if (!it.soon) p.tiles.push({ item: it, el: tile });
      }
      p.list.appendChild(h('div', { class: 'ted-ui-picker__group' }, [h('p', { class: 'ted-ui-picker__label', text: title }), tiles]));
    }
    if (first) p.list.appendChild(h('div', { class: 'ted-ui-menu__empty', text: 'Ничего не найдено' }));
    this.pickerIndex = 0;
    this.highlightTile(0, false);
    p.scroll.scrollTop = 0;
    this.fitPicker();
    // список стал короче или длиннее — пересчитать высоту окна
    if (this.picker) this.placePicker();
  }

  makeTile(it) {
    // готовые блоки — живая миниатюра из настоящей разметки; остальные — картинка из макета (tiles/<тип>-light|dark.webp)
    const preview = h('div', { class: 'ted-ui-tile__preview' });
    const sample = TILE_SAMPLES[it.type] || it.sample;   // у блоков из реестра образец — в block.json (menu.sample)
    if (sample && !it.soon) preview.appendChild(h('div', { class: 'ted-content ted-ui-tile__sample', 'data-ted-unit': 'px', html: sample }));
    else preview.classList.add('is-image');
    const tile = h('button', {
      type: 'button',
      class: `ted-ui-tile${it.soon ? ' is-soon' : ''}`,
      'data-type': it.type,
      'aria-label': it.label,
      'aria-disabled': it.soon ? 'true' : null,
      'data-tip': it.soon ? `Появится на этапе ${it.soon}` : null,
    }, [preview, h('span', { class: 'ted-ui-tile__name', text: it.label })]);
    tile.addEventListener('mousedown', (e) => e.preventDefault());
    tile.addEventListener('click', () => {
      if (it.soon) return this.editor.toast(`«${it.label}» появится на этапе ${it.soon}`);
      this.chooseFromPicker(it);
    });
    return tile;
  }

  /** Миниатюры — настоящая разметка блока, уменьшенная до ширины плитки. */
  fitPicker() {
    const p = this.picker;
    if (!p) return;
    for (const sample of p.panel.querySelectorAll('.ted-ui-tile__sample')) {
      const box = sample.parentElement;
      const k = Math.max(0.1, Math.min(0.5, (box.clientWidth - 16) / 700));
      sample.style.setProperty('--k', String(k));
    }
  }

  highlightTile(i, scroll = true) {
    const p = this.picker;
    if (!p) return;
    p.tiles.forEach((t) => t.el.classList.remove('is-active'));
    if (!p.tiles.length) return;
    this.pickerIndex = (i + p.tiles.length) % p.tiles.length;
    const el = p.tiles[this.pickerIndex].el;
    el.classList.add('is-active');
    if (scroll) {
      const r = el.getBoundingClientRect();
      const b = p.scroll.getBoundingClientRect();
      if (r.top < b.top) p.scroll.scrollTop += r.top - b.top;
      else if (r.bottom > b.bottom) p.scroll.scrollTop += r.bottom - b.bottom;
    }
  }

  onPickerKey(e) {
    const p = this.picker;
    if (!p) return;
    const w = p.tiles[0] ? p.tiles[0].el.offsetWidth + 12 : 1;
    const cols = Math.max(1, Math.round(p.list.clientWidth / w));
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (step) {
      e.preventDefault();
      p.panel.classList.add('is-kbd');
      this.highlightTile(Math.max(0, Math.min(p.tiles.length - 1, this.pickerIndex + step)));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const cur = p.tiles[this.pickerIndex];
      if (cur) this.chooseFromPicker(cur.item);
    }
  }

  chooseFromPicker(item) {
    const target = this.pickerTarget;
    this.closePicker();
    this.mode = 'insert';
    this.slash = null;
    this.target = target;
    this.choose(item);
  }

  // ---------- Вставка ----------

  choose(item) {
    const ed = this.editor;
    const root = ed.editable;
    const mode = this.mode;
    let block = this.target;
    const slash = this.slash;
    this.close();
    ed.editable.focus({ preventScroll: true });
    ed.history.commit();

    // убираем «/запрос» из текста
    if (mode === 'slash' && slash && slash.startContainer.isConnected) {
      const r = getRange(root);
      const del = document.createRange();
      del.setStart(slash.startContainer, slash.startOffset);
      if (r) del.setEnd(r.startContainer, r.startOffset);
      else del.setEnd(slash.startContainer, slash.startOffset + 1);
      del.deleteContents();
      if (block && !block.textContent && !block.querySelector('br')) block.appendChild(document.createElement('br'));
    }

    if (!block || !block.isConnected) block = root.lastElementChild;
    const type = item.type;
    const insDef = blockDef(type);
    if (insDef && insDef.insert) return insDef.insert(ed, block);   // блок вставляет себя сам (медиа: выбор файла)
    const before = new Set(Array.from(root.children));   // чтобы плавно показать новые блоки
    const reuse = block && isEmptyBlock(block) && blockType(block) === 'p';
    let focusEl = null;
    let inserted = null;

    const regDef = blockDef(type);
    if (regDef && regDef.object && typeof regDef.create === 'function') {
      // блок без текста из реестра (линия…): встаёт на место пустого абзаца или после блока, за ним — абзац для курсора
      const el = regDef.create(document);
      if (reuse) block.replaceWith(el);
      else block.after(el);
      let next = el.nextElementSibling;
      if (!next || !isEmptyBlock(next)) {
        next = emptyBlock(document);
        el.after(next);
      }
      focusEl = next;
    } else if (regDef && !regDef.style && typeof regDef.create === 'function') {
      // блок из реестра, который не превращается из абзаца (выноска, цветной фон…): текстовые блоки со «Стилем текста» — ниже: create → элемент или { el, focus } — куда поставить курсор
      const made0 = regDef.create(document);
      const made = made0 && made0.el ? made0 : { el: made0, focus: null };
      inserted = made.el;
      if (reuse) block.replaceWith(made.el);
      else if (block) block.after(made.el);
      else root.appendChild(made.el);
      focusEl = made.focus;
    } else if (type === 'steps' && reuse) {
      // пустой абзац заменяется блоком шагов (макет state=empty), курсор в заголовке первого шага
      const ol = emptyStepsBlock(document);
      block.replaceWith(ol);
      focusEl = ol.firstElementChild.firstElementChild;
    } else if (reuse) {
      if (type !== 'p') convertBlocks(root, [block], type);
      focusEl = null; // курсор остаётся в преобразованном блоке
      const r = getRange(root);
      if (!r || !root.contains(r.startContainer)) focusEl = topBlockOf(root, root.childNodes[0]);
    } else {
      const el = type === 'blockquote' ? (() => { const q = document.createElement('blockquote'); q.appendChild(emptyBlock(document, 'p')); return q; })() : (type === 'steps' ? emptyStepsBlock(document) : emptyBlock(document, type === 'checklist' ? 'ul' : type));
      if (type === 'checklist') el.classList.add('ted-checklist');
      if (block) block.after(el);
      else root.appendChild(el);
      focusEl = type === 'steps' ? el.firstElementChild.firstElementChild : (type === 'blockquote' || type === 'ul' || type === 'ol' || type === 'checklist' ? el.firstElementChild : el);
    }

    normalizeRoot(root);
    // кнопка: курсор — в строку под блоком, сразу открывается окно «Настройки кнопки»
    if ((regDef && regDef.caretBelow) && inserted && inserted.isConnected) {
      // курсор — в строку текста под блоком (если под ним другой нередактируемый блок — новая пустая строка)
      let next = inserted.nextElementSibling;
      if (!next || !/^(P|H[2-6])$/.test(next.tagName)) { next = emptyBlock(document); inserted.after(next); }
      focusEl = next;
    }
    for (const c of Array.from(root.children)) {
      if (before.has(c)) continue;
      c.setAttribute('data-tedui-in', '');
      setTimeout(() => c.removeAttribute('data-tedui-in'), 300);
    }
    if (focusEl && focusEl.isConnected) placeCaret(focusEl);
    ed.afterChange({ immediate: true });
    ed.toast('Блок вставлен', { undo: true });
    if (regDef && regDef.afterInsert && inserted && inserted.isConnected) regDef.afterInsert(ed, inserted);   // окно настроек блока
  }
}

// ---- resources/js/ui/preview.js ----
// Предпросмотр «как на сайте».
// Контент рендерится в iframe нужной ширины (1920 / 1366 / 768 / 414) и
// масштабируется под панель. Внутри iframe работают настоящие медиа-запросы
// и vw — ровно как на сайте, поэтому vw-режим виден честно.


const SCREENS = [
  { w: 1920, title: 'Десктоп' },
  { w: 1366, title: 'Ноутбук' },
  { w: 768, title: 'Планшет' },
  { w: 414, title: 'Телефон' },
];

// Ширина колонки контента и поля страницы в предпросмотре (пиксели макета)
const PAGE = { desktop: { width: 1000, padY: 64, padX: 40 }, mobile: { padY: 32, padX: 16 } };

class FramePreview {
  constructor(editor) {
    this.editor = editor;
    const matchEditor = editor.options.previewScreen === 'editor';
    this.screen = matchEditor ? null : SCREENS[0].w;
    this.contentH = 600;
    this.html = '';

    this.buttons = SCREENS.map((s) => {
      const b = button({ name: `screen-${s.w}`, label: tf('{title}, {w}px', { title: t(s.title), w: s.w }), text: String(s.w), onClick: () => this.setScreen(s.w) });
      b.dataset.w = s.w;
      return b;
    });
    this.editorView = matchEditor ? new InlineView(editor) : null;
    if (this.editorView) {
      this.editorView.hide();
      this.buttons.unshift(button({
        name: 'screen-editor', label: 'Ширина редактора', text: 'Как в редакторе',
        onClick: () => this.setScreen(null),
      }));
    }
    this.info = h('span', { class: 'ted-ui-preview__info' });
    // sandbox без allow-scripts: скрипты старого содержимого в предпросмотре не выполняются; allow-same-origin нужен только для измерения высоты
    this.iframe = h('iframe', { class: 'ted-ui-preview__frame', title: 'Предпросмотр', loading: 'lazy', sandbox: 'allow-same-origin' });
    this.viewport = h('div', { class: 'ted-ui-preview__viewport' }, [this.iframe]);
    this.stage = h('div', { class: 'ted-ui-preview__stage' }, [this.viewport]);
    this.el = h('div', { class: 'ted-ui-preview', hidden: true }, [
      h('div', { class: 'ted-ui-preview__bar' }, [...this.buttons, this.info]),
      this.stage,
    ]);
    if (this.editorView) this.el.append(this.editorView.el);

    this.iframe.addEventListener('load', () => this.onLoad());
    this.ro = new ResizeObserver(() => this.layout());
    this.ro.observe(this.stage);
  }

  cssLinks() {
    const opts = this.editor.options;
    const own = detectTedCss();
    const list = [...own];
    if (opts.unit === 'vw' && !list.some((u) => /ted\.vw\.css/.test(u))) {
      const base = own.find((u) => /\/(content|ted)\.css(\?|$)/.test(u));
      if (base) list.push(base.replace(/[^/]+\.css(\?.*)?$/, 'ted.vw.css'));
    }
    if (opts.unit !== 'vw') {
      for (let i = list.length - 1; i >= 0; i--) if (/ted\.vw\.css/.test(list[i])) list.splice(i, 1);
    }
    return [...list, ...[].concat(opts.contentCss || [])];
  }

  pageCss() {
    const vw = this.editor.options.unit === 'vw';
    const u = (px, base) => (vw ? `${+(px / base * 100).toFixed(4)}vw` : `${px}px`);
    const d = PAGE.desktop;
    const m = PAGE.mobile;
    return `
      html, body { margin: 0; background: #fff; }
      .ted-preview-page { box-sizing: border-box; width: 100%; max-width: ${vw ? u(d.width + d.padX * 2, 1920) : `${d.width + d.padX * 2}px`}; margin: 0 auto; padding: ${u(d.padY, 1920)} ${u(d.padX, 1920)}; }
      @media (width <= 1401px) { .ted-preview-page { max-width: ${vw ? u(d.width + d.padX * 2, 1366) : `${d.width + d.padX * 2}px`}; padding: ${u(d.padY, 1366)} ${u(d.padX, 1366)}; } }
      @media (width <= 811px) { .ted-preview-page { max-width: none; padding: ${u(m.padY, 768)} ${u(m.padX, 768)}; } }
      @media (width <= 481px) { .ted-preview-page { padding: ${u(m.padY, 414)} ${u(m.padX, 414)}; } }
    `;
  }

  render(innerHTML) {
    this.html = innerHTML;
    const unit = this.editor.options.unit === 'vw' ? 'vw' : 'px';
    const empty = innerHTML.trim() ? '' : '<p style="color:#919599">Пока пусто — вернитесь в редактор и добавьте текст.</p>';
    if (this.editorView) this.editorView.render(innerHTML || empty);
    const links = this.cssLinks().map((href) => `<link rel="stylesheet" href="${escapeAttr(href)}">`).join('\n');
    this.iframe.srcdoc = `<!doctype html>
<html lang="ru"><head><meta charset="utf-8">
<base href="${escapeAttr(document.baseURI)}">
${links}
<style>${this.pageCss()}</style>
</head><body>
<div class="ted-preview-page"><div class="ted-content" data-ted-unit="${unit}"${this.editor.options.dir ? ` dir="${this.editor.options.dir}"` : ''}>
${innerHTML}${empty}
</div></div>
</body></html>`;
    this.updateButtons();
    this.layout();
  }

  onLoad() {
    const doc = this.iframe.contentDocument;
    if (!doc || !doc.body) return;
    const measure = () => {
      this.contentH = Math.max(200, Math.ceil(doc.body.getBoundingClientRect().height));
      this.layout();
    };
    measure();
    if (doc.__tedReady) return;
    doc.__tedReady = true;
    globalThis.TedContent?.mount(doc);
    // ссылки в предпросмотре не уводят со страницы админки
    doc.addEventListener('click', (e) => {
      if (e.target.closest && e.target.closest('a')) e.preventDefault();
    });
    const RO = this.iframe.contentWindow.ResizeObserver || ResizeObserver;
    this.docRo = new RO(measure);
    this.docRo.observe(doc.body);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measure);
  }

  destroy() {
    if (this.ro) this.ro.disconnect();
    if (this.docRo) this.docRo.disconnect();
  }

  setScreen(w) {
    this.screen = w;
    this.updateButtons();
    this.layout();
  }

  updateButtons() {
    for (const b of this.buttons) {
      const active = (b.dataset.w ? Number(b.dataset.w) : null) === this.screen;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    }
    this.stage.hidden = this.screen === null;
    if (this.editorView) this.editorView.el.hidden = this.screen !== null;
    this.info.textContent = t(this.screen !== null && this.editor.options.unit === 'vw' ? 'vw-режим' : 'px-режим');
  }

  layout() {
    if (this.el.hidden || this.screen === null) return;
    const avail = Math.max(1, this.stage.clientWidth - 32);
    const scale = Math.min(1, avail / this.screen);
    this.iframe.style.width = `${this.screen}px`;
    this.iframe.style.height = `${this.contentH}px`;
    this.iframe.style.transform = `scale(${scale})`;
    this.viewport.style.width = `${Math.round(this.screen * scale)}px`;
    this.viewport.style.height = `${Math.round(this.contentH * scale)}px`;
  }

  show() {
    this.el.hidden = false;
    this.layout();
  }

  hide() {
    this.el.hidden = true;
  }
}

/** Просмотр прямо на странице (режим документации «как Notion»). */
class InlineView {
  constructor(editor) {
    this.editor = editor;
    this.content = h('div', { class: 'ted-content' });
    // та же колонка, что в редакторе (700 / 628 / 480 / 382) — текст не прыгает при смене режима
    this.el = h('div', { class: 'ted-ui-view', hidden: true }, [h('div', { class: 'ted-ui-column' }, [this.content])]);
    this.el.addEventListener('dblclick', () => {
      if (editor.options.dblclickToEdit !== false) editor.setMode('edit');
    });
    // ссылка на раздел (#якорь: глава «Содержания», ссылка в тексте) — к заголовку в просмотре (1.0.1): те же id есть
    // и в скрытом поле правки, браузер шёл к первому (скрытому) и страница не прокручивалась
    this.el.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || !this.el.contains(a) || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const id = decodeURIComponent(a.getAttribute('href').slice(1));
      const target = id && this.content.querySelector(`[id="${CSS.escape(id)}"]`);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', `#${encodeURIComponent(id)}`);
    });
  }

  render(innerHTML) {
    this.content.innerHTML = innerHTML;
    if (this.editor.options.dir) this.content.setAttribute('dir', this.editor.options.dir); else this.content.removeAttribute('dir');   // статья справа налево (29.11)
    globalThis.TedContent?.mount(this.content);
  }

  show() {
    this.el.hidden = false;
  }

  hide() {
    this.el.hidden = true;
  }
}

function detectTedCss() {
  return Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
    .map((l) => l.href)
    .filter((href) => /\/ted[^/]*\.css(\?|$)|\/ted\/(styles|dist)\/[^/]+\.css/.test(href) || /\/styles\/(fonts|theme\.default|content|ui)\.css/.test(href));
}

function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

// ---- blocks/table/table-formula.js ----
// Формулы в таблице: правка (этап 6.1б).
// «=» в ячейке — под ячейкой список функций (Popover + menuItem, как меню «/»): выбрать стрелками / мышью или писать самому.
// Пока пишется формула, клик по другой ячейке (после «=», «(», знака действия, «;») вставляет её адрес; протяжка — диапазон.
// Ссылки формулы подсвечены маской (цвет выделения текста). В ячейке с курсором — формула, в остальных — результат.
// Квадрат в углу ячейки с курсором — протягивание (как в Google Таблицах) вбок, вниз или сразу прямоугольником: маска плавно растёт, формула
// копируется со сдвигом ссылок ($ не сдвигается), простое значение — как есть.




const FORMULA_START = /^\s*=/;
const REF_SLOT = /[=(+\-−–—*/;:,%]\s*$/;   // после этих знаков клик по ячейке вставляет её адрес

class TableFormulas {
  constructor(table) {
    this.table = table;
    this.editor = table.editor;
    this.root = table.root;
    this.column = table.column;
    this.fcell = null;          // ячейка, в которой правится формула
    this.menuFor = null;        // запрос, для которого открыт список функций
    this.masks = [];
    this.fill = h('div', { class: 'ted-ui-tablefill', 'aria-hidden': 'true', 'data-tip': 'Протянуть' });
    this.fillMask = h('div', { class: 'ted-ui-tablemask ted-ui-tablemask--fill', 'aria-hidden': 'true' });
    this.column.append(this.fill, this.fillMask);
    this.fill.addEventListener('pointerdown', (e) => this.startFill(e));
    this.fill.addEventListener('mousedown', (e) => e.preventDefault());
    this.onDown = (e) => this.pickRef(e);
    this.root.addEventListener('pointerdown', this.onDown, true);
  }

  destroy() {
    this.root.removeEventListener('pointerdown', this.onDown, true);
  }

  // ---------- состояние ячейки ----------

  /** Вызывается из TableUI.sync: вход и выход из правки формулы, пересчёт, список функций, маски, квадрат протягивания. */
  sync(fig, cell) {
    // ячейки, оставшиеся в правке (после Undo, перестановки), — закрываем
    for (const c of [...this.root.querySelectorAll('[data-tedui-fedit]')]) if (c !== cell) this.commit(c);
    if (this.fcell && this.fcell !== cell) this.commit(this.fcell);
    if (cell && cell !== this.fcell) {
      if (cell.hasAttribute('data-formula')) this.begin(cell, true);
      else if (FORMULA_START.test(cell.textContent)) this.begin(cell, false);
    }
    if (this.fcell) {
      const text = this.fcell.textContent.replace(/​/g, '').trim();
      if (!FORMULA_START.test(text)) { this.fcell.removeAttribute('data-formula'); this.end(this.fcell); }
      else if (formulaAllowed(text)) this.fcell.setAttribute('data-formula', text);
    }
    if (fig) this.recalc(fig);
    this.menu();
    this.showRefs();
    this.placeFill(fig, cell);
  }

  begin(cell, showFormula) {
    this.fcell = cell;
    cell.setAttribute('data-tedui-fedit', '');
    cell.removeAttribute('data-tedui-ferr');
    if (showFormula) {
      cell.textContent = cell.getAttribute('data-formula');
      placeCaret(cell, true);
    }
  }

  end(cell) {
    cell.removeAttribute('aria-expanded');   // метка списка функций (Popover) у ячейки
    cell.removeAttribute('data-tedui-fedit');
    cell.removeAttribute('data-tedui-fval');
    if (this.fcell === cell) this.fcell = null;
  }

  /** Закончить правку: «=…» — формула (результат в ячейке), иначе обычный текст. */
  commit(cell) {
    const text = cell.textContent.replace(/​/g, '').trim();
    if (FORMULA_START.test(text) && formulaAllowed(text)) cell.setAttribute('data-formula', text);
    else cell.removeAttribute('data-formula');
    this.end(cell);
    const fig = cell.closest('figure.ted-table');
    if (fig && cell.isConnected) this.recalc(fig);
    if (!cell.firstChild) cell.appendChild(document.createElement('br'));
    if (this.menuFor !== null) this.closeMenu();
  }

  /** Пересчитать формулы таблицы: в ячейках — результат (в ячейке с правкой — только служебный data-tedui-fval). */
  recalc(fig) {
    if (!fig.querySelector('[data-formula], [data-tedui-fedit]')) return;
    const rows = tableRows(fig);
    const grid = rows.map((tr) => [...tr.cells].map((c) => {
      if (c === this.fcell) {
        const t = c.textContent.replace(/​/g, '').trim();
        return FORMULA_START.test(t) && formulaAllowed(t) ? { formula: t, text: '' } : { text: t };
      }
      const f = c.getAttribute('data-formula');
      return f ? { formula: f, text: '' } : { text: c.textContent.replace(/​/g, '') };
    }));
    const res = computeGrid(grid);
    for (const [key, val] of res) {
      const [r, c] = key.split(':').map(Number);
      const cell = rows[r].cells[c];
      const txt = resultText(val);
      if (cell === this.fcell) { cell.setAttribute('data-tedui-fval', txt); continue; }
      if (cell.textContent !== txt) cell.textContent = txt;
      cell.toggleAttribute('data-tedui-ferr', !!val.err);
    }
  }

  // ---------- список функций под ячейкой ----------

  menu() {
    const cell = this.fcell;
    const r = cell && getRange(this.root);
    const m = cell && /^=\s*([A-Za-zА-Яа-яЁё]*)$/.exec(cell.textContent.replace(/​/g, '').trim());
    const atEnd = r && r.collapsed && cell.contains(r.startContainer) && !caretText(cell, r, 'after').trim();
    if (!m || !atEnd) { if (this.menuFor !== null) this.closeMenu(); return; }
    const q = m[1].toUpperCase();
    const list = FORMULA_FUNCS.filter((f) => !q || f.name.startsWith(q) || f.en.startsWith(q));
    if (!list.length) { if (this.menuFor !== null) this.closeMenu(); return; }
    if (this.menuFor === q && this.editor.popover.isOpen) return;
    this.menuFor = q;
    const items = list.map((f) => menuItem({ value: f.name, label: `${f.name} — ${f.hint.toLowerCase()}`, onSelect: () => this.insertFunc(f.name) }));
    items[0].classList.add('is-focus');   // Enter выбирает первую
    const pop = this.editor.popover;
    // список уже открыт у этой ячейки — меняем пункты на месте (без мигания при каждой букве)
    if (pop.isOpen && pop.anchor === cell && pop.el.classList.contains('ted-ui-pop--formula')) { pop.box.replaceChildren(...items); pop.place(); return; }
    pop.open(items, cell, { cls: 'ted-ui-pop--text ted-ui-pop--formula', onClose: () => { this.menuFor = null; } });
  }

  closeMenu() {
    this.menuFor = null;
    if (this.editor.popover.el && this.editor.popover.el.classList.contains('ted-ui-pop--formula')) this.editor.popover.close();
  }

  insertFunc(name) {
    const cell = this.fcell;
    if (!cell) return;
    this.closeMenu();
    this.editor.history.commit();
    cell.textContent = `=${name}(`;
    placeCaret(cell, true);
    this.editor.afterChange({ immediate: false });
  }

  // ---------- выбор ячеек мышью / пальцем ----------

  pickRef(e) {
    const cell = this.fcell;
    if (!cell || (e.button !== 0 && e.pointerType === 'mouse')) return;
    const target = e.target.closest && e.target.closest('td, th');
    const fig = cell.closest('figure.ted-table');
    if (!target || target === cell || target.closest('figure.ted-table') !== fig) return;
    const r = getRange(this.root);
    if (!r || !cell.contains(r.startContainer) || !REF_SLOT.test(caretText(cell, r, 'before'))) return;   // иначе — обычный клик: формула закрывается
    e.preventDefault();
    const start = cellInfo(target);
    r.deleteContents();
    const node = document.createTextNode(refName(start.colIndex, start.rowIndex));
    r.insertNode(node);
    const caret = () => { const nr = document.createRange(); nr.setStartAfter(node); nr.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(nr); };
    caret();
    this.editor.history.commit();
    const move = (ev) => {
      const under = document.elementFromPoint(ev.clientX, ev.clientY);
      const c2 = under && under.closest && under.closest('td, th');
      if (!c2 || c2.closest('figure.ted-table') !== fig) return;
      const end = cellInfo(c2);
      const a = refName(start.colIndex, start.rowIndex);
      node.data = end.cell === start.cell ? a : `${a}:${refName(end.colIndex, end.rowIndex)}`;
      caret();
      this.showRefs();
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      this.editor.afterChange({ immediate: true });
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    this.showRefs();
  }

  /** Маски ссылок формулы (цвет выделения текста): видно, какие ячейки считаются. */
  showRefs() {
    const cell = this.fcell;
    const ranges = cell ? formulaRanges(cell.textContent.replace(/​/g, '')) : [];
    const fig = cell && cell.closest('figure.ted-table');
    let used = 0;
    if (fig) {
      const rows = tableRows(fig);
      for (const rg of ranges) {
        const a = rows[rg.r1] && rows[rg.r1].cells[rg.c1];
        const b = rows[rg.r2] && rows[rg.r2].cells[rg.c2];
        if (!a || !b) continue;
        if (!this.masks[used]) { this.masks[used] = h('div', { class: 'ted-ui-tablemask', 'aria-hidden': 'true' }); this.column.appendChild(this.masks[used]); }
        this.placeMask(this.masks[used], fig, a, b);
        used += 1;
      }
    }
    for (let i = used; i < this.masks.length; i += 1) this.masks[i].classList.remove('is-visible');
  }

  placeMask(mask, fig, a, b) {
    const cr = this.column.getBoundingClientRect();
    const wr = fig.querySelector(':scope > .ted-table__wrap').getBoundingClientRect();
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    const left = Math.max(Math.min(ra.left, rb.left), wr.left);
    const right = Math.min(Math.max(ra.right, rb.right), wr.right);
    const top = Math.min(ra.top, rb.top);
    const bottom = Math.max(ra.bottom, rb.bottom);
    Object.assign(mask.style, { left: `${left - cr.left}px`, top: `${top - cr.top}px`, width: `${Math.max(0, right - left)}px`, height: `${bottom - top}px` });
    mask.classList.toggle('is-visible', right > left);
  }

  // ---------- протягивание ----------

  placeFill(fig, cell) {
    // квадрат есть и у ячейки с формулой (тянут чаще всего её); пока выбирается адрес ячейки (список функций открыт) — нет
    const show = fig && cell && !this.table.drag && this.menuFor === null && this.editor.mode === 'edit';
    if (!show) { this.fill.classList.remove('is-visible'); return; }
    const cr = this.column.getBoundingClientRect();
    const r = cell.getBoundingClientRect();
    const wr = fig.querySelector(':scope > .ted-table__wrap').getBoundingClientRect();
    const visible = r.right > wr.left + 4 && r.right <= wr.right + 1;
    this.fill.style.left = `${r.right - cr.left}px`;
    this.fill.style.top = `${r.bottom - cr.top}px`;
    this.fill.classList.toggle('is-visible', visible);
  }

  startFill(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const src = this.table.cell;
    const info = src && cellInfo(src);
    if (!info) return;
    e.preventDefault();
    const fig = info.fig;
    const rows = tableRows(fig);
    const wrap = fig.querySelector(':scope > .ted-table__wrap');
    const state = { r: info.rowIndex, c: info.colIndex, dr: 0, dc: 0 };
    this.filling = state;
    this.fill.classList.remove('is-visible');
    this.placeMask(this.fillMask, fig, src, src);
    const btn = e.currentTarget;
    try { btn.setPointerCapture(e.pointerId); } catch (err) { /* без захвата тоже работает */ }
    const target = (x, y) => {
      // ячейка под пальцем; за краем таблицы — крайняя в этом направлении
      let ri = rows.findIndex((tr) => { const b = tr.getBoundingClientRect(); return y < b.bottom; });
      if (ri < 0) ri = rows.length - 1;
      const cells = [...rows[0].cells];
      let ci = cells.findIndex((c) => c.getBoundingClientRect().right > x);
      if (ci < 0) ci = cells.length - 1;
      return { ri, ci };
    };
    const move = (ev) => {
      const wr = wrap.getBoundingClientRect();
      if (ev.clientX > wr.right - 24) wrap.scrollLeft += 12;
      else if (ev.clientX < wr.left + 24) wrap.scrollLeft -= 12;
      const t = target(ev.clientX, ev.clientY);
      let dr = t.ri - state.r;
      let dc = t.ci - state.c;
      // тянем и вбок, и вниз сразу — заполняется прямоугольник (решение заказчика 17.11)
      state.dr = dr; state.dc = dc;
      const end = rows[state.r + dr].cells[state.c + dc];
      this.placeMask(this.fillMask, fig, src, end);
    };
    const finish = (cancel) => {
      btn.removeEventListener('pointermove', move);
      btn.removeEventListener('pointerup', up);
      btn.removeEventListener('pointercancel', cancelUp);
      document.removeEventListener('keydown', key, true);
      this.fillMask.classList.remove('is-visible');
      this.filling = null;
      if (!cancel && (state.dr || state.dc)) this.applyFill(fig, src, state);
      this.table.sync();
    };
    const up = () => finish(false);
    const cancelUp = () => finish(true);
    const key = (ev) => { if (ev.key === 'Escape' && !adminModalOpen(this.editor.ui)) { ev.preventDefault(); ev.stopPropagation(); finish(true); } };
    btn.addEventListener('pointermove', move);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', cancelUp);
    document.addEventListener('keydown', key, true);
  }

  /** Заполнить ячейки протянутым значением: формула — со сдвигом ссылок, текст — как есть. */
  applyFill(fig, src, { r, c, dr, dc }) {
    const rows = tableRows(fig);
    const formula = src.getAttribute('data-formula');
    const html = src.innerHTML;
    this.editor.history.commit();
    const r1 = Math.min(r, r + dr); const r2 = Math.max(r, r + dr);
    const c1 = Math.min(c, c + dc); const c2 = Math.max(c, c + dc);
    for (let ri = r1; ri <= r2; ri += 1) {
      for (let ci = c1; ci <= c2; ci += 1) {
        const cell = rows[ri].cells[ci];
        if (!cell || cell === src) continue;
        if (formula) {
          cell.setAttribute('data-formula', shiftFormula(formula, ri - r, ci - c));
          cell.textContent = '';
        } else {
          cell.removeAttribute('data-formula');
          cell.innerHTML = html;
        }
      }
    }
    this.recalc(fig);
    this.editor.afterChange({ immediate: true });
  }

  hide() {
    this.fill.classList.remove('is-visible');
    for (const m of this.masks) m.classList.remove('is-visible');
  }
}

/** Текст ячейки до курсора ('before') или после ('after'). */
function caretText(cell, r, side) {
  const t = document.createRange();
  t.selectNodeContents(cell);
  if (side === 'before') t.setEnd(r.startContainer, r.startOffset);
  else t.setStart(r.endContainer, r.endOffset);
  return t.toString().replace(/​/g, '');
}

// ---- resources/js/core/editor.js ----
// Ted — главный класс редактора.

















const smallButtonEl = (name, label, iconName, onClick) => smallButton({ name, label, iconName, onClick });





const DEFAULTS = {
  value: null,            // начальный HTML (по умолчанию — из textarea/элемента)
  unit: 'px',             // 'px' | 'vw' — как считать размеры в предпросмотре
  theme: 'light',         // 'light' | 'dark' | 'auto' — тема интерфейса; 'auto' следует за data-theme на <html> (тема админки Simflex), без него — за темой системы
  mode: 'edit',           // 'edit' | 'view' — режим при открытии
  preview: 'frame',       // 'frame' — iframe с экранами; 'inline' — просмотр на странице (документация)
  previewScreen: null,    // 'editor' — начать с колонки редактора
  contentCss: [],         // доп. CSS сайта для предпросмотра (переменные, шрифты)
  wrap: true,             // оборачивать результат в <div class="ted-content">
  placeholder: null,      // текст подсказки в пустом абзаце
  startWithHeading: false,// пустой документ начинается с заголовка (как в макете)
  autofocus: false,
  dblclickToEdit: true,   // двойной клик в режиме просмотра → редактирование
  readOnly: false,        // только просмотр: правки нет (нет кнопки «Редактировать», двойной клик и Ctrl+Shift+P не работают) — для доступов без редактирования; меняется на лету: editor.setReadOnly(true|false)
  onChange: null,         // (html, editor) => {}
  onSave: null,           // (html, editor) => {} — при выходе из редактирования
  onModeChange: null,     // (mode, editor) => {}
  pageUrl: null,          // адрес публичной страницы для «Копировать ссылку»: строка или (block) => строка; по умолчанию адрес текущей страницы
  mediaPageUrl: null,     // публичный адрес документа для загрузки медиа
  mediaSource: 'direct', // 'direct' | 'manager'
  upload: null,           // (file, { kind, pagePath, signal, onProgress }) => Promise<{ url, name }>
  pickFile: null,         // ({ kind, multiple, pagePath, editor }) => Promise<asset | asset[] | null>
  products: null,         // каталог CMS для «Товара»: { search: async (q) => [{ id, name, sku, price, oldPrice, image, url }], get: async (id) => {...} }
  articles: null,         // статьи CMS для «Встраивания»: { search: async (q) => [{ id, title, url, text, image, site, date, views, likes }], get: async (id) => {...} }
  server: null,           // настройки с сервера (ted.config.php → Config::getClientJson()): { filesUrl, limits, opengraph, iframeHosts } — см. core/server.js
  opengraph: null,        // карточка по ссылке для «Встраивания»: async (url) => { url, title, text, image, site } — читает сервер CMS (Ted.createOpenGraph('/…'))
  toasts: true,           // показывать тостеры («Ссылка скопирована», «Блок удалён»…)
  previewMode: true,      // false — режима просмотра нет (админка): вместо кнопки режима в панели «Сохранить»
  fullscreen: false,      // true — кнопка «Во весь экран» в шапке (полноэкранный режим браузера): для редактора во всплывающем окне CMS
  linkBlank: true,        // новые и вставленные ссылки по умолчанию открываются в новой вкладке (переключатель в окне «Ссылка»)
  markdown: true,         // Markdown-сокращения в начале абзаца: «# », «- », «1. », «> », «---» + Enter, «```» + Enter
  typograf: {},           // ✨ «Форматировать текст»: { off: ['yo'] — выключенные категории, protect: ['iPhone'] — слова-исключения, terms: [['вайфай','Wi-Fi']] — свои термины, yo: ['щётка'] — слова для ё, review: false — без панели проверки }
  stats: true,            // писать в обёртку .ted-content data-words / data-chars / data-minutes / data-blocks (для SEO и «время чтения» на сайте)
  title: '',              // название документа (30.11): первым заголовком в печати и PDF, Word и Markdown, имя файла выгрузки (кириллица остаётся); меняется на лету — editor.setTitle()
  dir: null,              // направление письма всей статьи: 'rtl' — справа налево (иврит, арабский); null — по тексту: блок с такими буквами сам получает dir="auto" (29.11). Интерфейс остаётся слева направо
  lang: null,             // язык интерфейса: 'ru' | 'en'; null — выбор пользователя («Ещё» → English / Русский) или русский (22.11)
  presence: true,         // один документ в нескольких вкладках: правит одна, остальные — просмотр с «Править здесь» (29.11); подтверждение перед сохранением поверх чужого (22.11)
  autosave: false,        // true или строка-ключ: черновик в localStorage, восстанавливается после перезагрузки, пока не сохранён
  autosaveDelay: 800,     // мс после последнего изменения
  saveAfterUpload: true,  // после загрузки файлов сразу сохранять страницу (onSave): файл привязан к сохранённому тексту и не остаётся на сервере «сиротой»
  blocks: 'all',          // какие блоки доступны: 'all' | имя набора ('mini', 'text'…) | 'basic' | массив типов ['p','h2','ul'…]; запрещённые из меню, панели и Markdown убираются, а при загрузке, вставке и сохранении превращаются в текст
  preset: null,           // набор (этап 2): 'full' | 'mini' | 'text' | 'readonly' | 'docs' | свой (Ted.definePreset) — блоки и режим открытия; в CMS набор задаёт сервер (server.preset)
};

const EXEC_MARKS = { bold: 'bold', italic: 'italic', underline: 'underline', strike: 'strikeThrough' };

class Editor {
  constructor(target, options = {}) {
    this.options = { ...DEFAULTS, ...options };
    this.server = serverOptions(this.options.server);   // этап 1: папка файлов, лимиты, карточки, сайты iFrame — с сервера
    if (!this.server.opengraph) this.options.opengraph = null;   // карточки по ссылке выключены на сервере
    this.applyPreset(options);   // этап 2: набор поля и право на правку
    this.allowedBlocks = resolveBlocks(this.options.blocks, this.server.presets);   // Set типов или null (всё разрешено)
    // язык интерфейса — до того, как рисуются панель и окна
    let savedLang = null;
    try { savedLang = localStorage.getItem('ted-lang'); } catch (e) { /* без запоминания */ }
    setLang(this.options.lang || savedLang || 'ru');
    setRawPolicy(this.options.rawHtml);   // 'trusted' — старый «сырой» HTML без вычистки тегов (только для доверенных авторов); по умолчанию строго
    this.target = target;
    this.isTextarea = target.tagName === 'TEXTAREA';
    this.mode = 'edit';
    this.state = { type: 'p', align: 'left', marks: {}, hasSelection: false, mode: 'edit', canEdit: true, focused: false };
    this.saved = null;
    this.lastHTML = null;
    this.savedHTML = null;
    this.changeTimer = null;
    this.composing = false;
    this.disposers = [];
    this.toaster = null;

    const initial = this.options.value !== null && this.options.value !== undefined
      ? this.options.value
      : (this.isTextarea ? target.value : target.innerHTML);

    this.buildDOM();
    this.mediaUploaded = new Set();   // адреса, загруженные в этой сессии: после сохранения лишние удаляются с сервера (cleanupMedia)
    this.history = new History(this.editable, { onRestore: () => this.afterChange({ record: false }) });
    this.setHTML(initial, { silent: true });
    this.savedHTML = this.lastHTML;
    this.baseHTML = this.lastHTML;   // текст, с которым открыли редактор (для проверки черновика)
    this.bindEvents();
    this.setDir(this.options.dir);
    // тот же документ в другой вкладке (22.11): ключ — как у черновика (или адрес страницы + поле)
    if (this.options.presence !== false) {
      const key = this.draftKey() || `${location.pathname}#${this.target.id || this.target.getAttribute('name') || ''}`;
      this.presence = new Presence(key, (type, data) => this.onPresence(type, data), () => this.mode === 'edit' && !this.options.readOnly && !this.tabLocked);
    }
    // открытие: панель и блоки появляются по очереди сверху вниз (motion.css → .is-appearing), без сдвигов раскладки
    if (this.options.appear !== false) {
      this.ui.classList.add('is-appearing');
      this.markAppear();
      setTimeout(() => {
        this.ui.classList.remove('is-appearing');
        for (const el of this.editable.querySelectorAll(':scope > [data-tedui-appear]')) el.removeAttribute('data-tedui-appear');
      }, 1000);
    }
    this.updateState();
    if (this.options.autosave) this.restoreDraft();
    if (this.options.mode === 'view' || this.options.readOnly) this.setMode('view', { silent: true });
    if (this.options.autofocus) this.focus();
  }

  // -------------------------------------------------------------------------
  // DOM
  // -------------------------------------------------------------------------

  buildDOM() {
    const o = this.options;
    this.ui = h('div', { class: 'ted-ui', 'data-mode': 'edit', lang: getLang() });
    if (o.preview === 'inline') this.ui.classList.add('is-inline-view');
    // тема — до вставки на страницу: иначе тёмный редактор на миг показывался с белой шапкой и плавно темнел (Team, 25.12)
    this.setTheme(o.theme);

    this.editable = h('div', {
      class: 'ted-content ted-ui-editable',
      contenteditable: 'true',
      role: 'textbox',
      'aria-multiline': 'true',
      'aria-label': 'Текст',
      spellcheck: 'true',
      'data-ted-unit': 'px',
    });
    // строка «Добавить блок» под последним блоком (editor-add-block)
    this.addBlock = h('button', { type: 'button', class: 'ted-ui-addblock', 'aria-label': 'Добавить блок' }, [
      h('span', { class: 'ted-ui-addblock__btn' }, [icon('plus-small')]),
    ]);
    this.addBlock.addEventListener('mousedown', (e) => e.preventDefault());
    this.addBlock.addEventListener('click', () => this.blockMenu.openPicker(this.lastBlock()));
    this.column = h('div', { class: 'ted-ui-column' }, [this.editable, this.addBlock]);
    this.canvas = h('div', { class: 'ted-ui-canvas' }, [this.column]);
    this.popover = new Popover(this.ui);
    this.subPopover = new Popover(this.ui);
    this.popover.afterKeyboardClose = (r) => this.returnCaret(r);   // Esc в окне — курсор обратно в текст
    this.subPopover.afterKeyboardClose = (r) => this.returnCaret(r);
    this.popover.child = this.subPopover;
    this.subPopover.parent = this.popover;
    this.blockMenu = new BlockMenu(this);
    this.toolbar = new Toolbar(this);
    this.preview = o.preview === 'inline' ? new InlineView(this) : new FramePreview(this);
    this.body = h('div', { class: 'ted-ui-body' }, [this.canvas, this.preview.el]);
    this.ui.append(this.toolbar.el, this.body);
    this.tooltip = new Tooltip(this.ui);

    if (this.isTextarea) {
      this.target.style.display = 'none';
      this.target.insertAdjacentElement('afterend', this.ui);
    } else {
      this.target.innerHTML = '';
      this.target.appendChild(this.ui);
    }
    this.ui.__ted = this;
    this.syncStickyTop();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => this.syncStickyTop());
      ro.observe(this.toolbar.el);
      this.disposers.push(() => ro.disconnect());
    }
    this.handle = new BlockHandle(this);
    // правка блоков из реестра (blocks/<тип>/<тип>.editor.js → editorUi): клавиши, sync, рамка, destroy; у семейства — одна
    const uis = new Map();
    for (const d of registeredBlocks()) {
      if (!d.editorUi || uis.has(d.editorUi)) continue;
      const ui = d.editorUi(this);
      uis.set(d.editorUi, ui);
      if (d.editorUiName) this[d.editorUiName] = ui;
    }
    this.blockUis = [...uis.values()];
    this.refreshBlockUis();   // текст загружен раньше — блоки дорисовывают свои панели (медиа)
    // встроенные ручки правки таблиц и размеров (Firefox) не нужны — у таблицы свои кнопки
    try { document.execCommand('enableObjectResizing', false, false); document.execCommand('enableInlineTableEditing', false, false); } catch { /* не поддерживается */ }
  }

  listen(el, type, fn, opts) {
    el.addEventListener(type, fn, opts);
    this.disposers.push(() => el.removeEventListener(type, fn, opts));
  }

  bindEvents() {
    const ed = this.editable;
    this.listen(ed, 'keydown', (e) => this.onKeyDown(e));
    this.listen(ed, 'beforeinput', (e) => this.onBeforeInput(e));
    this.listen(ed, 'input', (e) => this.onInput(e));
    this.listen(ed, 'paste', (e) => this.onPaste(e));
    this.listen(ed, 'mousedown', (e) => this.onChecklistDown(e));
    this.listen(ed, 'mousedown', (e) => this.onCodeHeadDown(e));
    this.listen(ed, 'mousemove', (e) => this.onChecklistMove(e));
    this.listen(ed, 'mouseleave', () => { ed.style.cursor = ''; });
    this.listen(ed, 'compositionstart', () => { this.composing = true; });
    this.listen(ed, 'compositionend', () => { this.composing = false; this.onInput(); });
    this.listen(ed, 'focus', () => {
      document.execCommand('defaultParagraphSeparator', false, 'p');
      document.execCommand('styleWithCSS', false, false);
      this.scheduleState();
    });
    this.listen(ed, 'blur', () => setTimeout(() => { this.scheduleState(); this.handle.syncItem(); }, 0));
    this.listen(ed, 'click', (e) => {
      // клик по линии или HTML-блоку — ставим курсор после него
      const t = e.target;
      if (t !== ed && (isObjectBlock(t) || t.closest('.ted-ui-raw') ||
          (t.closest(wrapSelector()) && !t.closest('button, input, select, textarea')))) {
        // ссылки в медиа в правке не открываются; кнопка «Смотреть на YouTube» — как превью: первый щелчок выбирает блок, второй открывает видео
        // линия / HTML-блок: выделяем целиком — у блока появляются ⠿ 🗑, панель «line»
        const block = topBlockOf(ed, t);
        if (block) this.selectObject(block);
      }
    });
    this.listen(document, 'selectionchange', () => {
      if (this.mode === 'edit' && document.activeElement === ed) this.scheduleState();
    });
    // клик по пустому месту под текстом — курсор в конец
    this.listen(this.canvas, 'mousedown', (e) => {
      if (e.target !== this.canvas && e.target !== this.column) return;
      e.preventDefault();
      const last = ed.lastElementChild;
      if (last) placeCaret(last.tagName === 'UL' || last.tagName === 'OL' ? last.lastElementChild : last, true);
      ed.focus();
    });
    if (this.isTextarea && this.target.form) {
      this.listen(this.target.form, 'submit', () => this.flush());   // черновик не стираем: если сервер откажет, текст не потеряется; устаревший черновик отсекает проверка base
    }
    // в режиме просмотра Ctrl+Shift+P тоже работает
    this.listen(this.ui, 'keydown', (e) => {
      if (this.mode !== 'view' || e.defaultPrevented) return;
      const hk = findHotkey(e);
      if (hk && hk.cmd === 'mode') {
        e.preventDefault();
        this.setMode('edit');
      }
    });
  }

  // -------------------------------------------------------------------------
  // Содержимое
  // -------------------------------------------------------------------------

  // -------------------------------------------------------------------------
  // Черновик (автосохранение)
  // -------------------------------------------------------------------------

  draftKey() {
    const a = this.options.autosave;
    if (!a) return null;
    if (typeof a === 'string') return a;
    const id = this.target.id || this.target.getAttribute('name') || '';
    if (!id && !this._draftWarned) {
      this._draftWarned = true;
      if (typeof console !== 'undefined') console.warn('Ted: у поля нет id/name, черновик общий для страницы. Передайте autosave: "ключ" с идентификаторами документа и поля.');
    }
    return `ted-draft:${location.pathname}#${id}`;
  }

  /** Черновик действителен, пока текст на сервере не изменился (base) — иначе он устарел. */
  readDraft() {
    const key = this.draftKey();
    if (!key) return null;
    try {
      const d = JSON.parse(localStorage.getItem(key) || 'null');
      return d && typeof d.html === 'string' && d.base === this.baseHTML ? d : null;
    } catch (e) { return null; }
  }

  writeDraft(html) {
    const key = this.draftKey();
    if (!key) return;
    clearTimeout(this.draftTimer);
    this.draftTimer = setTimeout(() => {
      try {
        if (html === this.baseHTML || html === this.savedHTML) localStorage.removeItem(key);
        else {
          localStorage.setItem(key, JSON.stringify({ html, base: this.baseHTML, t: Date.now() }));
          // один раз за сессию — спокойное подтверждение, что текст не потеряется
          if (!this._draftToast) { this._draftToast = true; this.toast('Черновик сохранён'); }
        }
      } catch (e) { /* localStorage недоступен или переполнен — черновик не критичен */ }
    }, this.options.autosaveDelay);
  }

  clearDraft() {
    const key = this.draftKey();
    clearTimeout(this.draftTimer);
    if (key) { try { localStorage.removeItem(key); } catch (e) { /* ничего */ } }
  }

  restoreDraft() {
    const d = this.readDraft();
    if (!d || d.html === this.baseHTML) return;
    this.setHTML(d.html, { silent: true });
    this.savedHTML = this.baseHTML;          // на сервере — прежний текст
    if (this.isTextarea) this.target.value = d.html;
    this.updateState();
    setTimeout(() => this.toast('Черновик восстановлен', {
      action: 'Сбросить',
      onAction: () => { this.setHTML(this.baseHTML, { silent: true }); this.clearDraft(); },
    }), 0);
  }

  /** Очередь появления (motion.css): метка у первых 16 блоков, а не :nth-child — тот замедлял вставку блоков в длинной
   *  статье (29.11). Ставится при открытии и при загрузке текста, пока идёт появление (сайт texted грузит текст после create). */
  markAppear() {
    if (!this.ui.classList.contains('is-appearing')) return;
    Array.from(this.editable.children).slice(0, 16).forEach((el, i) => el.setAttribute('data-tedui-appear', String(i + 1)));
  }

  setHTML(html, { silent = false, undoable = false } = {}) {
    // статья, сохранённая справа налево (<div class="ted-content" dir="rtl">), так и открывается, если опция dir не задана (29.11)
    const wrapDir = /^\s*<div class="ted-content"[^>]*\sdir="(rtl|ltr)"/.exec(html || '');
    if (wrapDir && !this.options.dir && this.editable) this.setDir(wrapDir[1]);
    // undoable: замена записывается в историю — Ctrl+Z и «Отменить» в уведомлении вернут прежний текст (сброс демо, 1.0.4)
    if (undoable) this.history.commit();
    // разбор и очистка — в отдельном пустом документе (как getInnerHTML): картинки статьи создаются сразу с loading="lazy" (30.11)
    const work = this.inertDoc();
    const frag = this.restrict(withoutTokens(() => sanitizeHTML(html || '', work)), work);
    this.editable.replaceChildren(document.importNode(frag, true));
    if (!this.editable.firstChild) {
      if (this.options.startWithHeading) this.editable.appendChild(emptyBlock(document, 'h2'));
      this.editable.appendChild(emptyBlock(document, 'p'));
    }
    normalizeRoot(this.editable);
    this.markAppear();
    this.seenBlocks = new WeakSet(this.editable.children);   // загруженные блоки — не «новые» для revealCaret
    if (!undoable) this.history.reset();
    this.refreshBlockUis();
    this.updatePlaceholders();
    if (silent) {
      this.lastHTML = this.getHTML();
      this.savedHTML = this.lastHTML;   // загруженное снаружи — уже сохранено
    } else {
      this.emitChange();
    }
    if (this.mode === 'view') {
      this.preview.render(this.getInnerHTML());
      if (this.toolbar) this.toolbar.update(this.state);   // сводка в панели просмотра
    }
  }

  /** Сводка по тексту: слов, символов (с пробелами), минут чтения (200 слов/мин), блоков. */
  getStats() {
    // блоки склеиваем пробелом, иначе последнее слово блока слипается с первым словом следующего
    const st = (b) => { for (const u of this.blockUis || []) { const s = u.statsOf && u.statsOf(b); if (s) return s; } return null; };   // блок с обёрткой (медиа) — сводка от него
    const text = Array.from(this.editable.children).map((b) => (st(b) ? st(b).text : b.textContent)).join(' ').replace(/​/g, '').trim();
    const words = (text.match(/\S+/g) || []).length;
    const blocks = [...this.editable.children].filter((b) => (st(b) ? st(b).filled : !isEmptyBlock(b))).length;
    return { words, chars: text.length, minutes: words ? Math.max(1, Math.ceil(words / 200)) : 0, blocks };
  }

  /** Привести блоки фрагмента к разрешённым (опция blocks): запрещённые становятся обычным текстом. */
  restrict(frag, doc = document) { return this.allowedBlocks ? restrictBlocks(frag, this.allowedBlocks, doc) : frag; }

  /** Отдельный пустой документ для разбора и копий: его картинки не грузятся, а правки не трогают страницу. */
  inertDoc() {
    if (!this.workDoc) this.workDoc = document.implementation.createHTMLDocument('');
    return this.workDoc;
  }

  /** Чистый HTML блоков без обёртки. */
  getInnerHTML() {
    // копия правки — в отдельном рабочем документе: в Safari каждое изменение документа пересчитывает все «живые» диапазоны
    // подсветки кода (тысячи у длинного кода), и сборка HTML кода на 2000 строк шла 17 с (проверка 22.11)
    const doc = this.inertDoc();
    const clone = doc.importNode(this.editable, true);
    clone.querySelectorAll('[data-tedui-m]').forEach((m) => m.remove());
    // ячейка, в которой правится формула: сохраняется результат, а не текст формулы
    clone.querySelectorAll('[data-tedui-fedit]').forEach((c) => { c.textContent = c.getAttribute('data-tedui-fval') || ''; });
    for (const el of clone.querySelectorAll('*')) {
      for (const a of Array.from(el.attributes)) if (a.name.startsWith('data-tedui-')) el.removeAttribute(a.name);
    }
    return serializeBlocks(this.restrict(sanitizeNodes(clone.childNodes, doc), doc));
  }

  /** Название документа (30.11): для печати и PDF, Word, Markdown и имени файла выгрузки; статью переименовали — без пересоздания редактора. */
  setTitle(title) {
    this.options.title = String(title ?? '').trim();
  }

  /** Итоговый HTML для сохранения. */
  /** Направление письма всей статьи (29.11): 'rtl' — справа налево, 'ltr' или null — как обычно (блоки — по тексту). */
  setDir(dir) {
    this.options.dir = dir === 'rtl' || dir === 'ltr' ? dir : null;
    if (this.options.dir) this.editable.setAttribute('dir', this.options.dir); else this.editable.removeAttribute('dir');   // просмотр берёт из опции при показе
  }

  getHTML() {
    const inner = this.getInnerHTML();
    if (!inner) return '';
    if (!this.options.wrap) return inner;
    let attrs = '';
    if (this.options.stats) {
      const s = this.getStats();
      attrs = ` data-words="${s.words}" data-chars="${s.chars}" data-minutes="${s.minutes}" data-blocks="${s.blocks}"`;
    }
    if (this.options.dir === 'rtl' || this.options.dir === 'ltr') attrs = ` dir="${this.options.dir}"${attrs}`;   // статья справа налево (29.11)
    return `<div class="ted-content"${attrs}>\n${inner}\n</div>`;
  }

  /** Текст без разметки (например, для подсчёта символов). */
  getText() {
    return this.editable.innerText.trim();
  }

  flush() {
    clearTimeout(this.changeTimer);
    this.history.commit();
    this.emitChange();
  }

  emitChange() {
    clearTimeout(this.changeTimer);
    const html = this.getHTML();
    if (html === this.lastHTML) return;
    this.lastHTML = html;
    if (this.isTextarea) {
      this.target.value = html;
      this.target.dispatchEvent(new Event('input', { bubbles: true }));
      this.target.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (this.options.onChange) this.options.onChange(html, this);
    this.writeDraft(html);
    this.ui.dispatchEvent(new CustomEvent('ted:change', { bubbles: true, detail: { html, editor: this } }));
  }

  /** Правка блоков из реестра дорисовывает свои части (панель медиа у нового блока). */
  refreshBlockUis() {
    for (const u of this.blockUis || []) if (u.refresh) u.refresh();
  }

  afterChange({ immediate = false, record = true, focus = null, typing = false } = {}) {
    this.refreshBlockUis();
    if (focus && focus.isConnected) {
      const target = focus.tagName === 'UL' || focus.tagName === 'OL' ? focus.firstElementChild : focus;
      placeCaret(target);
    }
    if (record) {
      if (immediate) this.history.commit();
      else this.history.schedule();
    }
    this.updatePlaceholders();
    // обычный ввод текста: шапка и кнопки блока — один раз после паузы, а не на каждую букву (каждое чтение состояния
    // заставляло браузер пересчитывать стили: на статье из 300 блоков ввод символа занимал ~80 мс, проверка 22.11)
    if (typing) {
      clearTimeout(this.typingTimer);
      this.typingTimer = setTimeout(() => { if (!this.destroyed) { this.updateState(); this.handle.refresh(); } }, 60);
    } else {
      clearTimeout(this.typingTimer);
      this.updateState();
      this.handle.refresh();
    }
    clearTimeout(this.changeTimer);
    this.changeTimer = setTimeout(() => this.emitChange(), immediate ? 0 : 250);
    // правка или новый блок за краем окна — экран идёт за ним (сайт texted 27.11, 1.0.4)
    if (!this.destroyed) requestAnimationFrame(() => this.revealCaret());
  }

  /**
   * Место правки (курсор или выделенный блок) ушло за край окна — плавно подводим к нему с запасом: снизу 72 (над нижними
   * панелями сайта), сверху — под панелью редактора. Высокий блок (больше окна) — показываем его начало.
   */
  revealCaret() {
    // новые блоки верхнего уровня (вставка из меню, дублирование, медиа) — показываем блок целиком, а не только строку
    // курсора: у вставленной таблицы, выноски, фото курсор в первой строке, а сам блок оставался за нижним краем
    // (заказчик 27.11). Первый вызов только запоминает блоки.
    const kids = Array.from(this.editable.children);
    const seen = this.seenBlocks;
    this.seenBlocks = new WeakSet(kids);
    let fresh = seen ? kids.filter((c) => !seen.has(c)) : [];
    if (fresh.length === kids.length) fresh = [];   // заменено всё (отмена, повтор, загрузка) — ведём только за курсором
    if (this.destroyed || this.mode !== 'edit' || !this.isFocused()) return;
    const top = this.toolbar.el.getBoundingClientRect().bottom + 16;
    const bottom = window.innerHeight - 72;
    let rect = null;
    if (fresh.length) {
      const a = fresh[0].getBoundingClientRect();
      const b = fresh[fresh.length - 1].getBoundingClientRect();
      if (b.bottom - a.top <= bottom - top) rect = { top: a.top, bottom: b.bottom, height: b.bottom - a.top };
    }
    const r = getRange(this.editable);
    if (!rect && !r) return;
    if (!rect) rect = r.getBoundingClientRect();
    if (!rect.height) {
      // пустая строка: у свёрнутого курсора нет размеров — берём элемент, где он стоит (абзац, ячейку), а не весь блок
      const el = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement;
      if (!el || el === this.editable) return;
      rect = el.getBoundingClientRect();
    }
    let dy = 0;
    if (rect.height > bottom - top) {
      if (rect.bottom < top || rect.top > bottom) dy = rect.top - top;   // высокий — только если целиком за краем, к его началу
    } else if (rect.top < top) dy = rect.top - top;
    else if (rect.bottom > bottom) dy = rect.bottom - bottom;
    if (Math.abs(dy) < 1) return;
    this.scrollFollow(dy);
  }

  /**
   * Плавно сдвигает страницу на dy. Одна анимация с общей целью: при наборе каждая клавиша лишь сдвигает цель, а не
   * запускает новую плавную прокрутку (браузерная smooth на каждое нажатие сбивала предыдущую — экран дёргался, строка
   * оставалась у края; заказчик 27.11). Колесо или касание пользователя останавливают анимацию. «Уменьшить движение» —
   * сразу, без анимации.
   */
  /** Что прокручивается: редактор во весь экран прокручивается сам, иначе — страница. */
  scrollBox() {
    const box = expandedBox(this.ui);
    return {
      get y() { return box ? box.scrollTop : window.scrollY; },
      get max() { return box ? box.scrollHeight - box.clientHeight : document.documentElement.scrollHeight - window.innerHeight; },
      to(y) { if (box) box.scrollTop = y; else window.scrollTo(0, y); },
    };
  }

  scrollFollow(dy) {
    const sb = this.scrollBox();
    const max = Math.max(0, sb.max);
    const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = Math.min(max, Math.max(0, sb.y + dy));   // dy посчитан от текущего положения
    if (calm) { this.stopFollow(); sb.to(target); return; }
    if (this.follow) { this.follow.target = target; return; }
    const stop = () => this.stopFollow();
    const f = this.follow = { target, raf: 0, stop };
    window.addEventListener('wheel', stop, { passive: true, once: true });
    window.addEventListener('touchstart', stop, { passive: true, once: true });
    const step = () => {
      if (this.follow !== f || this.destroyed) return;
      const left = f.target - sb.y;
      if (Math.abs(left) < 1) { sb.to(f.target); this.stopFollow(); return; }
      // мягкое замедление к цели: за кадр — пятая часть остатка (≈ 250 мс), не меньше 1 px
      const move = Math.sign(left) * Math.max(1, Math.abs(left) * 0.2);
      const before = sb.y;
      sb.to(before + move);
      if (sb.y === before) { this.stopFollow(); return; }   // дальше некуда (край страницы)
      f.raf = requestAnimationFrame(step);
    };
    f.raf = requestAnimationFrame(step);
  }

  stopFollow() {
    const f = this.follow;
    if (!f) return;
    this.follow = null;
    cancelAnimationFrame(f.raf);
    window.removeEventListener('wheel', f.stop);
    window.removeEventListener('touchstart', f.stop);
  }

  // -------------------------------------------------------------------------
  // Режимы и тема
  // -------------------------------------------------------------------------

  setMode(mode, { silent = false, save = !silent } = {}) {
    if (this.options.readOnly || (this.tabLocked && mode === 'view')) mode = 'view';   // только просмотр / правят в другой вкладке
    else if (mode !== 'view' || this.options.previewMode === false) mode = 'edit';
    // в другой вкладке правят («Правит одна», 29.11): «Редактировать», двойной клик, Ctrl+Shift+P — забрать правку сюда
    if (mode === 'edit' && this.tabLocked) { this.takeEditing(); return; }
    if (mode === this.mode) return;
    this.popover.close();
    this.blockMenu.closePicker();
    this.tooltip.hide();

    if (mode === 'view') {
      this.flush();
      this.handle.hideGutter();
      this.handle.setFocused(null);
      this.handle.syncItem();
      this.handle.select(null);
      this.preview.render(this.getInnerHTML());
      this.canvas.hidden = true;
      this.preview.show();
      if (save && this.options.onSave && this.lastHTML !== this.savedHTML) {
        this.persist(this.lastHTML).then(() => this.toast('Сохранено'), () => this.toast('Не удалось сохранить'));
      }
    } else {
      this.preview.hide();
      this.canvas.hidden = false;
      if (!silent) this.focus();
    }
    this.mode = mode;
    this.handle.syncItem();
    this.ui.dataset.mode = mode;
    this.state.mode = mode;
    this.toolbar.update(this.state);
    this.presence?.state(mode === 'edit');   // другим вкладкам: здесь правят / больше не правят
    if (!silent && this.options.onModeChange) this.options.onModeChange(mode, this);
    this.ui.dispatchEvent(new CustomEvent('ted:mode', { bubbles: true, detail: { mode, editor: this } }));
  }

  /** «Очистить всё»: документ становится одним пустым абзацем; отмена — в тосте или Ctrl+Z. */
  clearAll() {
    if (this.mode !== 'edit') return;
    const was = !!(this.editable.textContent.trim() || this.editable.querySelector(['pre, table, img', objectSelector()].filter(Boolean).join(', ')));
    this.popover.close();
    this.history.commit();
    this.handle.setFocused(null);
    this.handle.syncItem();
    this.handle.select(null);
    this.handle.hideGutter();
    this.editable.replaceChildren(emptyBlock(document, 'p'));
    normalizeRoot(this.editable);
    this.focus();
    placeCaret(this.editable.firstElementChild);
    this.afterChange({ immediate: true });
    if (was) this.toast('Всё очищено', { undo: true });
  }

  /**
   * Единая отправка в onSave. Снимок html фиксируется в момент вызова, запросы идут по очереди,
   * «сохранённым» версия становится только после успеха (при отказе повторный выход в просмотр отправит снова).
   * Если пока шёл запрос текст изменился, черновик с более свежим текстом не стирается.
   */
  persist(html) {
    if (!this.options.onSave) return Promise.resolve(false);
    if (this.inflightHTML === html && this.saveQueue) return this.saveQueue;   // тот же текст уже отправляется
    const run = () => {
      let res;
      try { res = Promise.resolve(this.options.onSave(html, this)); } catch (e) { res = Promise.reject(e); }
      return res.then(() => {
        this.cleanupMedia(this.savedHTML, html);
        this.history.reset();   // после сохранения Ctrl+Z не возвращает то, что уже убрано с сервера (удалённые файлы)
        this.savedHTML = html;
        this.baseHTML = html;
        this.presence?.saved();   // другим вкладкам с этим документом — «здесь сохранили»
        if (this.lastHTML === html) this.clearDraft(); else this.writeDraft(this.lastHTML);
        return true;
      });
    };
    this.inflightHTML = html;
    // первый запрос уходит сразу, следующие — после завершения предыдущего
    const queue = this.saving ? this.saveQueue.catch(() => {}).then(run) : run();
    this.saving = (this.saving || 0) + 1;
    const clear = () => { this.saving -= 1; if (this.saveQueue === queue) this.inflightHTML = null; };
    this.saveQueue = queue;
    queue.then(clear, clear);
    return queue;
  }

  /**
   * Файлы, которых после сохранения в документе больше нет, удаляются с сервера (upload.remove, тот же маршрут, что и загрузка).
   * До сохранения ничего не удаляется, поэтому Ctrl+Z возвращает файл. Файл, который нужен текущему тексту (загружен или возвращён, пока шло сохранение), не трогаем.
   */
  cleanupMedia(previousHTML, savedHTML) {
    const remove = this.options.upload && this.options.upload.remove;
    if (this.options.mediaSource === 'manager' || typeof remove !== 'function') { this.mediaUploaded.clear(); return; }
    const base = this.server.filesUrl;   // свои файлы — по адресу папки файлов из настроек сервера
    const live = filesOf(this.getInnerHTML(), base);
    const saved = filesOf(savedHTML, base);
    const candidates = new Set([...filesOf(previousHTML, base), ...[...this.mediaUploaded].filter((url) => url.startsWith(base + '/'))]);
    const gone = [...candidates].filter((url) => !saved.has(url) && !live.has(url));
    this.mediaUploaded = new Set([...this.mediaUploaded].filter((url) => live.has(url) && !saved.has(url)));
    if (!gone.length) return;
    Promise.resolve(remove(gone, { pagePath: mediaPagePath(this) })).catch(() => {});   // сбой удаления не мешает сохранению
  }

  /** Для обычной и AJAX-формы: CMS сама сообщает, что сервер принял данные. */
  markSaved() {
    this.flush();
    this.cleanupMedia(this.savedHTML, this.lastHTML);
    this.history.reset();
    this.savedHTML = this.lastHTML;
    this.baseHTML = this.lastHTML;
    this.clearDraft();
    this.toast('Сохранено');
    this.toolbar.update(this.state);
  }

  /** Сохранить: onSave(html) — результат по Promise; без него — отправка формы textarea (успех сообщает CMS через markSaved). */
  save({ force = false } = {}) {
    // в другой вкладке уже сохранили — сначала спрашиваем (22.11)
    if (!force && this.presence && this.presence.otherSaved) {
      this.toast('Документ сохранён в другой вкладке позже. Сохранить здесь и перезаписать те правки?', { action: 'Сохранить', onAction: () => this.save({ force: true }), timeout: 10000 });
      return;
    }
    if (this.options.previewMode !== false && this.mode === 'edit') return this.setMode('view');   // уход в просмотр сохраняет сам (onSave)
    this.flush();
    const html = this.getHTML();
    if (this.options.onSave) {
      this.persist(html).then(() => { this.toast('Сохранено'); this.toolbar.update(this.state); }, () => this.toast('Не удалось сохранить'));
    } else if (this.isTextarea && this.target.form) {
      // значение поля уже записано flush(); форму отправляет браузер, проверку полей делает он же, «Сохранено» не показываем
      this.presence?.saved();
      this.target.form.requestSubmit();
    } else {
      this.toast('Не задан onSave — сохранять некуда');
    }
  }

  /**
   * «Правит одна» (29.11): события вкладок (core/presence.js). busy — в другой вкладке правят: здесь просмотр с надписью
   * и «Править здесь»; take — другая вкладка забрала правку: отдать ей несохранённое и уйти в просмотр; free — там закончили.
   */
  onPresence(type, data) {
    if (type === 'saved') this.toast('В другой вкладке документ сохранён. Сохранение здесь перезапишет те правки', { status: 'error', timeout: 8000 });
    if (type === 'busy' && !this.tabLocked && !this.options.readOnly) {
      this.flush();   // своё несохранённое (если успели набрать) остаётся в черновике
      this.lockTab(true);
      this.tabToast = this.toast('Статьёй правят в другой вкладке', { action: 'Править здесь', onAction: () => this.takeEditing(), timeout: 8000 });
    }
    if (type === 'take' && this.mode === 'edit' && !this.tabLocked) {
      this.flush();
      this.presence.handover(data.from, { html: this.lastHTML, saved: this.savedHTML, base: this.baseHTML });
      this.lockTab(true);
      this.tabToast = this.toast('Правку забрали в другую вкладку — несохранённое передано туда', { action: 'Править здесь', onAction: () => this.takeEditing(), timeout: 8000 });
    }
    if (type === 'free' && this.tabLocked) {
      this.lockTab(false);
      this.toast('В другой вкладке правку закончили — можно править здесь');
    }
  }

  /** Вкладка уступила правку (on) или снова может править. В просмотре надпись в шапке и «Править здесь» вместо «Редактировать». */
  lockTab(on) {
    this.tabLocked = !!on;
    if (!on) this.closeTabToast();
    if (on) {
      this.popover.close();
      // своё уже передано или лежит в черновике — не отправляем поверх чужого; в админке (previewMode: false) — тоже просмотр
      this.setMode('view', { save: false });
    }
    this.toolbar.variant = null;
    this.toolbar.update(this.state);
  }

  /** Уведомление «правят в другой вкладке» больше не нужно (правка здесь или там закончили). */
  closeTabToast() {
    if (this.tabToast && this.toaster) this.toaster.close(this.tabToast);
    this.tabToast = null;
  }

  /** «Править здесь»: другая вкладка отдаёт несохранённые правки и уходит в просмотр, эта — в правку с ними. */
  async takeEditing() {
    if (this.taking) return;
    this.taking = true;
    try {
      const got = await this.presence?.take();
      this.tabLocked = false;
      this.closeTabToast();
      if (got && typeof got.html === 'string' && got.html !== this.lastHTML) {
        this.setHTML(got.html, { silent: true });
        this.savedHTML = got.saved ?? this.savedHTML;
        this.baseHTML = got.base ?? this.baseHTML;
        if (this.lastHTML !== this.savedHTML) this.writeDraft(this.lastHTML);
      }
      this.toolbar.variant = null;
      this.setMode('edit');
      this.presence?.state(true);
    } finally {
      this.taking = false;
    }
  }

  toggleMode() {
    this.setMode(this.mode === 'edit' ? 'view' : 'edit');
  }

  /**
   * Только просмотр (доступ без права редактирования): true — уйти в просмотр и закрыть правку
   * (кнопки «Редактировать» нет, двойной клик и Ctrl+Shift+P не работают); false — вернуть правку.
   */
  setReadOnly(on) {
    if (!on && this.lockedReadOnly) return;   // нет права правки (сервер: canEdit false) или набор readonly — правку не возвращаем
    this.options.readOnly = !!on;
    if (on && this.mode === 'edit') this.setMode('view');
    this.toolbar.variant = null;   // набор кнопок просмотра зависит от readOnly
    this.toolbar.update(this.state);
  }

  /**
   * Набор (этап 2): сервер задаёт набор поля (server.preset) и право на правку (server.canEdit) — они главнее опций браузера.
   * Без сервера — опция preset. Набор задаёт блоки (blocks) и как открыться: 'edit', 'view' (просмотр на странице,
   * «Редактировать» включает правку) или 'readonly' (правки нет). Явная опция blocks / mode / preview в браузере
   * уточняет набор, только если набор задан в браузере, а не сервером.
   */
  applyPreset(given) {
    const o = this.options;
    const fromServer = !!this.server.preset;
    const name = this.server.preset || (typeof o.preset === 'string' ? o.preset : null);
    this.preset = null;
    if (name) {
      const def = presetOf(name, this.server.presets);
      if (!def) {
        console.warn(`Ted: нет набора «${name}», доступны: ${presetNames(this.server.presets).join(', ')}`);
      } else {
        this.preset = { name, ...def };
        if (fromServer || given.blocks === undefined) o.blocks = def.blocks === 'all' ? 'all' : def.blocks.slice();
        if (def.mode === 'readonly') o.readOnly = true;
        if (def.mode === 'view') {
          if (fromServer || given.mode === undefined) o.mode = 'view';
          if (given.preview === undefined) o.preview = 'inline';
        }
      }
    }
    this.lockedReadOnly = this.server.canEdit === false || (this.preset && this.preset.mode === 'readonly');
    if (this.lockedReadOnly) o.readOnly = true;
  }

  /**
   * Тема интерфейса: 'light' | 'dark' | 'auto'. 'auto' следует за темой админки — атрибутом data-theme на <html>
   * (Simflex: Admin\Page::getTheme(), этап 4); если атрибута нет — за темой системы (prefers-color-scheme).
   */
  setTheme(theme) {
    this.options.theme = theme;
    // смена темы — цвета перетекают (motion.css → .is-theming); первая установка — без анимации
    if (this._themed) {
      this.ui.classList.add('is-theming');
      clearTimeout(this._themingTimer);
      this._themingTimer = setTimeout(() => this.ui.classList.remove('is-theming'), 320);
    }
    this._themed = true;
    if (this._themeMq) {
      this._themeMq.removeEventListener('change', this._themeFn);
      this._themeMq = null;
    }
    if (this._themeMo) { this._themeMo.disconnect(); this._themeMo = null; }
    const root = document.documentElement;
    if (theme === 'auto' && root.hasAttribute('data-theme')) {
      const sync = () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        if (this.ui.dataset.tedTheme && this.ui.dataset.tedTheme !== next) {   // тема админки сменилась — тоже плавно
          this.ui.classList.add('is-theming');
          clearTimeout(this._themingTimer);
          this._themingTimer = setTimeout(() => this.ui.classList.remove('is-theming'), 320);
        }
        this.ui.dataset.tedTheme = next;
      };
      this._themeMo = new MutationObserver(sync);
      this._themeMo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
      sync();
    } else if (theme === 'auto' && window.matchMedia) {
      this._themeMq = window.matchMedia('(prefers-color-scheme: dark)');
      this._themeFn = () => { this.ui.dataset.tedTheme = this._themeMq.matches ? 'dark' : 'light'; };
      this._themeMq.addEventListener('change', this._themeFn);
      this._themeFn();
    } else {
      this.ui.dataset.tedTheme = theme === 'dark' ? 'dark' : 'light';
    }
  }

  focus() {
    if (this.mode !== 'edit') return;
    this.editable.focus();
    if (!getRange(this.editable)) {
      const first = this.editable.firstElementChild;
      if (first) placeCaret(first.tagName === 'UL' || first.tagName === 'OL' ? first.firstElementChild : first, false);
    }
  }

  /**
   * Уничтожить редактор: сохраняет изменения в textarea, снимает все слушатели и наблюдатели,
   * закрывает меню и окна, убирает подсветку кода и снимает редактор с реестра Ted. Повторный вызов безопасен.
   */
  /**
   * Верх области текста под липкими панелями (1.0.1): шапка сайта (--ted-sticky-top снаружи редактора) + липкая панель
   * редактора. Ставится на .ted-ui как --ted-sticky-top — его учитывают полоса прогресса «Содержания» (правка и просмотр)
   * и переход по якорям: полоса больше не прячется под панелью редактора.
   */
  syncStickyTop() {
    // во весь экран шапки сайта над редактором нет
    const outer = expandedBox(this.ui) ? 0 : this.ui.parentElement ? parseFloat(getComputedStyle(this.ui.parentElement).getPropertyValue('--ted-sticky-top')) || 0 : 0;
    const bar = this.toolbar && this.toolbar.el.isConnected ? this.toolbar.el.offsetHeight : 0;
    this.ui.style.setProperty('--ted-sticky-top', `${outer + bar}px`);
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.stopFollow();
    this.presence?.destroy();
    this.flush();
    this.popover.close();
    if (this.blockMenu) { this.blockMenu.close(); if (this.blockMenu.picker) this.blockMenu.closePicker(); }
    for (const d of this.disposers) d();
    this.disposers = [];
    if (this.handle) this.handle.destroy();
    for (const u of this.blockUis || []) if (u.destroy) u.destroy();
    if (this.toolbar) this.toolbar.destroy();
    if (this.preview && this.preview.destroy) this.preview.destroy();
    clearTimeout(this.changeTimer);
    clearTimeout(this.draftTimer);
    releaseEditorHighlight(this.editable);
    if (this._themeMq) this._themeMq.removeEventListener('change', this._themeFn);
    if (this._themeMo) this._themeMo.disconnect();
    if (this.toaster) this.toaster.destroy();
    this.tooltip.destroy();
    this.ui.remove();
    if (this.isTextarea) this.target.style.display = '';
    if (this.target && this.target.__ted === this) delete this.target.__ted;
    if (this.registry) { const i = this.registry.indexOf(this); if (i >= 0) this.registry.splice(i, 1); }
  }

  // -------------------------------------------------------------------------
  // Выделение
  // -------------------------------------------------------------------------

  rememberSelection() {
    const r = getRange(this.editable);
    this.saved = r ? r.cloneRange() : null;
  }

  /**
   * Курсор обратно в текст после Esc в окне или меню (проверка 22.11): туда, где он был до окна; если того места уже нет
   * (блок заменён) — в начало строки под выбранным блоком. Если окно само поставило курсор (в заголовок баннера…) — не трогаем.
   */
  returnCaret(r) {
    setTimeout(() => {
      if (this.mode !== 'edit' || this.popover.isOpen || this.blockMenu?.picker) return;
      const active = document.activeElement;
      if (active === this.ui) return;   // успели нажать Esc ещё раз — пользователь выходит из текста к панели
      if (active && this.editable.contains(active) && active !== this.editable) return;   // поле в блоке
      if (active === this.editable && getRange(this.editable)) return;
      if (r && r.startContainer.isConnected && this.editable.contains(r.startContainer)) {
        this.editable.focus({ preventScroll: true });
        const sel = document.getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
      } else {
        const block = this.handle?.focused;
        const next = block && block.isConnected ? block.nextElementSibling : null;
        this.editable.focus({ preventScroll: true });
        if (next && !isObjectBlock(next)) placeCaret(next);
        else if (block && block.isConnected && isObjectBlock(block)) this.selectObject(block);
      }
      this.updateState();
    }, 0);
  }

  restoreRemembered() {
    if (this.mode !== 'edit') return;
    this.editable.focus({ preventScroll: true });
    if (this.saved && this.editable.contains(this.saved.startContainer)) {
      const sel = document.getSelection();
      sel.removeAllRanges();
      sel.addRange(this.saved);
    }
  }

  ensureRange() {
    let r = getRange(this.editable);
    if (!r) {
      this.restoreRemembered();
      r = getRange(this.editable);
    }
    if (!r) {
      this.focus();
      r = getRange(this.editable);
    }
    return r;
  }

  currentBlock() {
    return this.blockFromRange(this.fieldRange() || getRange(this.editable));
  }

  /** Фокус в поле внутри блока (поле товара): Firefox не переносит туда выделение документа — блок берём по полю. */
  fieldRange() {
    const a = document.activeElement;
    if (!a || a === this.editable || !this.editable.contains(a) || !a.matches('input, textarea, select')) return null;
    const r = document.createRange();
    r.selectNode(a);
    r.collapse(true);
    return r;
  }

  /**
   * Курсор в новый пустой абзац в конце статьи (сайт texted 27.11, 1.0.4): выбор в панели без курсора создаёт блок, а не меняет
   * первый. Пустой последний абзац (и единственный пустой в пустой статье) берётся сам — второй пустой не добавляем.
   */
  caretToNewBlock() {
    const last = this.editable.lastElementChild;
    let p = last && last.tagName === 'P' && !last.className && isEmptyBlock(last) ? last : null;
    if (!p) {
      p = emptyBlock(document);
      this.editable.appendChild(p);
    }
    this.editable.focus({ preventScroll: true });
    placeCaret(p);
    p.scrollIntoView({ block: 'nearest' });
    return p;
  }

  scheduleState() {
    if (this._stateFrame) return;
    this._stateFrame = requestAnimationFrame(() => {
      this._stateFrame = null;
      this.updateState();
      this.updatePlaceholders();
    });
  }

  updateState() {
    const r = getRange(this.editable);
    if (r) this.lastRange = r.cloneRange();   // последнее место курсора: меню, открытое с клавиатуры (Esc → Tab), знает, что красить
    const block = this.blockFromRange(this.fieldRange() || r);
    const type = blockType(block) || 'p';
    const inNode = (sel) => {
      if (!r) return false;
      const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
      const found = n && n.closest(sel);
      return !!(found && this.editable.contains(found));
    };
    let marks = {};
    if (r) {
      try {
        marks = {
          // заголовки и так жирные — кнопку «Жирный» в них не подсвечиваем
          bold: /^h[2-6]$/.test(type) ? inNode('b, strong') : document.queryCommandState('bold'),
          italic: document.queryCommandState('italic'),
          // у ссылок тоже есть подчёркивание — проверяем сами теги
          underline: inNode('u'),
          strike: inNode('s, strike, del'),
        };
      } catch (e) { /* старые браузеры */ }
      marks.code = inNode('code');
      marks.link = inNode('a');
    }
    const startMenu = this.blockMenu.isOpen && this.blockMenu.mode === 'slash' && this.editable.textContent.trim() === '/';
    Object.assign(this.state, {
      type: kindOf(block) || type,
      align: alignOfBlock(block),
      // фон и цвет части (карточка плюсов или минусов), если блок их так разделяет (bgPart / tcPart → элемент)
      bg: (() => {
        const d = block && defOf(block);
        const part = r && d && d.bgPart ? d.bgPart(block, r.startContainer) : null;
        const own = bgOfBlock(part) || bgOfBlock(block);   // фон части, иначе всего блока
        if (own || !d) return own;
        const v = d.defaultBg;   // своя плашка блока или части (цифры, выноска, карточка плюсов…) — отмечена в меню (28.11)
        return (typeof v === 'function' ? v(part || block) : v) || '';
      })(),
      // цвет текста под курсором: выделение в mark ted-tc-* или класс блока (меню «Цвет» → «Текст»)
      tc: (() => { const el = r && (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode); const m = el && el.closest && el.closest('mark[class*="ted-tc-"]'); const c = m && this.editable.contains(m) && (m.className.match(/ted-tc-([a-z0-9]+)/) || [])[1]; if (c) return c; const d = block && defOf(block); const part = r && r.collapsed && d && d.tcPart ? d.tcPart(block, r.startContainer) : null; return (part && part.nodeType === 1 ? tcOfBlock(part) : '') || tcOfBlock(block) || 'gray'; })(),
      canTc: tcAllowed(block),
      anchor: !!(block && block.id),
      marks,
      hasSelection: !!(r && !r.collapsed && r.toString().trim()),
      canEdit: type !== 'raw' && !isObjectType(type),
      mode: this.mode,
      focused: this.isFocused() && !startMenu,
      // курсор в заголовке шага, карточки плюсов-минусов, названии вкладки или заголовке выноски: «Жирный» там не действует
      // (заголовок уже жирный по виду блока; решение 22.11 — у вкладок и выноски выбора «жирный / нет» нет)
      stepTitle: !!(r && this.boldLocked(r.startContainer)),
      // блок внутри тела контейнера (ответ аккордеона): цветного фона там нет
      inHost: !!(block && block.parentNode && block.parentNode.nodeType === 1 && block.parentNode.classList.contains('ted-ui-host')),
    });
    // кнопки блока (⠿ 🗑) у блока с курсором
    // у пустого блока ручек нет — перетаскивать и удалять нечего
    // правка блока, которой нужно раньше кнопок блока (таблица: когда курсор уходит из таблицы, под ней убирается место под
    // «Добавить …», блоки ниже сдвигаются, и кнопки блока считаются уже по новому положению)
    for (const u of this.blockUis) if (u.syncFirst) u.syncFirst();
    // кнопки блока — у блока с курсором; в теле контейнера (ответ аккордеона, вкладка, колонка) — у внутреннего блока,
    // как у обычного (решение 22.11); курсор в части самого контейнера (вопрос, название вкладки) — у контейнера
    const topBlock = block && this.editable.contains(block) ? block : null;
    // кнопка, которую правят в окне «Настройки кнопки», — курсора в ней нет, но кнопки блока (⠿ 🗑) у неё, как в макете
    const btnBlock = this.blockUis.map((u) => (u.focusBlock ? u.focusBlock() : null)).find(Boolean) || null;
    if (this.mode === 'edit') this.handle.setFocused(btnBlock || (this.state.focused && topBlock ? topBlock : null));
    this.handle.syncItem();
    for (const u of this.blockUis) if (u.sync && !u.syncFirst) u.sync();
    for (const u of this.blockUis) if (u.afterSync) u.afterSync();   // ширина кнопок блока могла измениться (якорь) — кнопки столбца таблицы не наезжают на них
    this.toolbar.update(this.state);
  }

  /** Курсор в редакторе или фокус в его поповере (поиск блоков, поле ссылки). */
  isFocused() {
    const a = document.activeElement;
    if (a === this.editable) return !!getRange(this.editable);
    return !!(a && this.popover.el && this.popover.el.contains(a) && this.saved);
  }

  /** Язык интерфейса ('ru' | 'en'): переводит уже показанную панель и окна, запоминает выбор (22.11). */
  setLang(lang) {
    const now = setLang(lang);
    try { localStorage.setItem('ted-lang', now); } catch (e) { /* без запоминания */ }
    this.popover.close();
    relabel(this.ui);
    this.ui.setAttribute('lang', now);
    this.updatePlaceholders();
    this.updateState();
    return now;
  }

  get lang() { return getLang(); }

  /** Короткое сообщение (тостер из дизайн-системы). opts: { undo, action, onAction, timeout } */
  toast(text, opts = {}) {
    if (this.options.toasts === false) return null;
    if (!this.toaster) {
      this.toaster = new Toaster();
      if (expandedBox(this.ui)) this.ui.appendChild(this.toaster.stack);   // развёрнутый редактор закрывает всё, что вне его
    }
    let { action = null, onAction = null } = opts;
    if (opts.undo) {
      // «Отменить» работает, пока после действия не было других правок
      const mark = this.history.index;
      action = 'Отменить';
      onAction = () => { if (this.history.index === mark) this.history.undo(); };
    }
    // по центру видимой части редактора, а не окна: в админке с боковым меню уведомление не уезжает на меню (проверка 22.11)
    const r = this.ui.getBoundingClientRect();
    const l = Math.max(r.left, 0);
    const rt = Math.min(r.right, window.innerWidth);
    this.toaster.stack.style.left = rt > l ? `${Math.round((l + rt) / 2)}px` : '';
    return this.toaster.show(t(text), { action: t(action), onAction, timeout: opts.timeout, status: opts.status, dark: this.ui.dataset.tedTheme === 'dark' });
  }

  lastBlock() {
    return this.editable.lastElementChild;
  }

  chooseMedia(kind, options) {
    return chooseMedia(this, kind, options);
  }

  /** Выделить блок без текста (линия, HTML-блок) целиком. */
  selectObject(block) {
    this.editable.focus({ preventScroll: true });
    const r = document.createRange();
    r.selectNode(block);
    const sel = document.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
    this.scheduleState();
  }

  /** Блок, который сейчас в правке (с курсором или выделенный целиком). */
  blockFromRange(r) {
    if (!r) return null;
    if (r.startContainer === this.editable) {
      return this.editable.childNodes[r.startOffset] || this.editable.lastElementChild;
    }
    // курсор между блоками тела контейнера (ответ аккордеона)
    if (r.startContainer.nodeType === 1 && r.startContainer.classList.contains('ted-ui-host')) {
      return r.startContainer.childNodes[r.startOffset] || r.startContainer.lastElementChild;
    }
    return topBlockOf(this.editable, r.startContainer);
  }

  updatePlaceholders() {
    const ed = this.editable;
    // выделение — до любых правок: чтение выделения заставляет браузер пересчитать стили
    const r = getRange(ed);
    let current = null;
    if (r) {
      const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
      // блок внутри тела контейнера (аккордеон, вкладки, колонки) — сам, а не весь контейнер
      let inHost = n;
      while (inHost && inHost !== ed && !(inHost.parentNode && isHost(inHost.parentNode) && ed.contains(inHost.parentNode))) inHost = inHost.parentNode;
      if (inHost === ed) inHost = null;
      current = (n.closest && n.closest('li, blockquote > p')) || inHost || topBlockOf(ed, r.startContainer);
      if (current && !ed.contains(current)) current = null;
    }
    stagePlaceholders(ed, (stage) => {
      // До ввода показываем подсказку в единственном абзаце пустого документа.
      // Если курсор уже в абзаце, подсказка следует за ним.
      const paragraphs = ed.querySelectorAll(':scope > p');
      const only = !current && paragraphs.length === 1 && !ed.textContent.trim() ? paragraphs[0] : null;
      // блок кода: заглушки «Выберите язык» (шапка) и «// Вставьте или напишите код» (тело) рисует CSS по признаку data-tedui-empty
      for (const pre of ed.querySelectorAll(':scope > pre')) pre.toggleAttribute('data-tedui-empty', isEmptyBlock(pre));
      for (const el of ed.children) {
        const t = blockType(el);
        if (t === 'pre') continue;
        if (!isEmptyBlock(el)) continue;
        // у списка и цитаты подсказка ставится на пункт / абзац внутри, а не на весь блок
        if (t === 'ul' || t === 'ol' || t === 'blockquote') continue;
        if (/^h[2-6]$/.test(t) || el === current || el === only) {
          const bgText = /ted-bg-/.test(el.className) ? 'Текст на цветном фоне' : null;
          const text = bgText || (t === 'p' && this.options.placeholder ? this.options.placeholder : (placeholderOf(t) || placeholderOf('p')));
          setPlaceholder(el, text);
        }
      }
      // шаги: заглушки «Шаг» / «Описание шага», пока заголовок или описание пусты
      for (const li of ed.querySelectorAll('ol.ted-steps > li, ul.ted-facts > li, blockquote > p.ted-author')) {
        const title = li.firstElementChild;
        const noTitle = !(title && title.textContent.replace(/​/g, '').trim());
        clearPlaceholder(li);
        li.toggleAttribute('data-tedui-notitle', noTitle);
        li.toggleAttribute('data-tedui-nodesc', !this.stepDescription(li).trim() && !li.querySelector('br:nth-of-type(2)'));
      }
      // плюсы и минусы: заглушки в пустых заголовках и пунктах
      for (const card of ed.querySelectorAll('ul.ted-proscons > li')) {
        const title = card.firstElementChild;
        card.toggleAttribute('data-tedui-notitle', !(title && title.textContent.replace(/​/g, '').trim()));
        // заглушка «Пункт» — пока в карточке нет ни одного заполненного пункта или курсор стоит в этом пункте;
        // пустые «хвосты» после заполненных пунктов не светятся серым (при сохранении они отбрасываются)
        const items = Array.from(card.querySelectorAll(':scope > ul > li'));
        const filled = items.some((i) => i.textContent.replace(/​/g, '').trim());
        for (const item of items) {
          clearPlaceholder(item);
          const isEmpty = !item.textContent.replace(/​/g, '').trim();
          item.toggleAttribute('data-tedui-empty', isEmpty && (!filled || item === current));
          item.toggleAttribute('data-tedui-tail', isEmpty && filled && item !== current);
        }
      }
      // заглушки пустых частей блоков из реестра (block.js → placeholders(editor, root))
      for (const d of registeredBlocks()) if (d.placeholders) d.placeholders(this, ed);
      this.refreshCode();
      // «Добавить блок» — только если последний блок уже заполнен
      const last = ed.lastElementChild;
      // строка скрывается плавно (высота и прозрачность), а не пропадает рывком
      // под пустой строкой (абзац, заголовок) «+» не нужен — в ней и так пишут; под пустыми вкладками, аккордеоном, колонками,
      // медиа — нужен: иначе после них блок не добавить (сайт texted 27.11, 1.0.4)
      const hideAdd = !last || (isEmptyBlock(last) && /^(P|H[2-6])$/.test(last.tagName));
      this.addBlock.classList.toggle('is-hidden', hideAdd);
      this.addBlock.setAttribute('aria-hidden', hideAdd ? 'true' : 'false');
      this.addBlock.tabIndex = hideAdd ? -1 : 0;
      // новая пустая строка внутри блока, где стоит курсор, — тоже с заглушкой (решение 22.11): блок внутри контейнера — как
      // абзац документа (там работает «/»); абзац выноски — block.json → linePlaceholder; пункт — «Пункт»
      if (current && current.parentNode !== ed && isEmptyBlock(current) && !hasPlaceholder(current)) {   // topBlockOf видит блок в теле контейнера блоком
        const host = current.parentNode && isHost(current.parentNode);
        const top = rootBlockOf(ed, current);
        const def = top ? defOf(top) : null;
        const skip = !host && current.closest(['ol.ted-steps, ul.ted-facts, ul.ted-proscons, p.ted-author', ...registeredBlocks().filter((d) => d.placeholders && !d.container && !d.linePlaceholder).map((d) => d.selector)].join(', '));
        if (!skip) {
          const t = blockType(current);
          const text = current.tagName === 'LI' ? (current.closest('ul.ted-checklist') ? 'Пункт' : placeholderOf('li'))
            : host ? (t === 'p' && this.options.placeholder ? this.options.placeholder : (placeholderOf(t) || placeholderOf('p')))
            : (def && def.linePlaceholder) || placeholderOf('blockquote');
          setPlaceholder(current, text);
        }
      }
      // заглушки блоков записаны по-русски — показываем на языке редактора (1.0.2)
      if (getLang() !== 'ru') for (const [el, text] of stage) stage.set(el, t(text));
    });
    for (const el of ed.querySelectorAll('[data-tedui-phline]')) el.removeAttribute('data-tedui-phline');
    this.lineHolder(r, current);
  }

  /**
   * Пустая строка внутри непустого абзаца (Enter в цветном фоне — перенос строки) или кода, где стоит курсор:
   * заглушка этого блока лежит в начале строки (data-tedui-phline, место — --ted-ph-x / --ted-ph-y от курсора).
   */
  lineHolder(r, current) {
    if (!r || !r.collapsed || this.mode !== 'edit') return;
    const n = r.startContainer;
    const el = (n.nodeType === 1 ? n : n.parentNode).closest('pre > code, p');   // у пункта ::before занят (чек-лист), заголовки — одна строка
    if (!el || !this.editable.contains(el) || isEmptyBlock(el) || el.hasAttribute('data-tedui-ph')) return;
    const isPre = el.tagName === 'CODE';
    // строка пуста: слева от курсора — начало или перенос, справа — конец или перенос
    const before = document.createRange();
    before.setStart(el, 0);
    before.setEnd(r.startContainer, r.startOffset);
    const after = document.createRange();
    after.setStart(r.startContainer, r.startOffset);
    after.setEnd(el, el.childNodes.length);
    const lineOf = (range, end) => {
      const frag = range.cloneContents();
      for (const br of frag.querySelectorAll('br')) br.replaceWith('\n');
      const text = frag.textContent.replace(/​/g, '');
      const parts = text.split('\n');
      return end ? parts[parts.length - 1] : parts[0];
    };
    const beforeText = before.cloneContents();
    const hasBreakBefore = beforeText.querySelector('br') || beforeText.textContent.includes('\n');
    if (!hasBreakBefore || lineOf(before, true) !== '' || lineOf(after, false) !== '') return;
    const top = topBlockOf(this.editable, el);
    const def = top ? defOf(top) : null;
    const text = isPre ? (placeholderOf('pre') || 'Код')
      : /ted-bg-/.test(el.className) ? 'Текст на цветном фоне'
      : (def && def.linePlaceholder) || placeholderOf(blockType(el)) || placeholderOf('p');
    let rect = r.getBoundingClientRect();
    if (!rect.height) {
      const next = r.startContainer.childNodes ? r.startContainer.childNodes[r.startOffset] : null;
      if (next && next.nodeType === 1) rect = next.getBoundingClientRect();
    }
    const box = el.getBoundingClientRect();
    if (isPre) {
      // код не переносит строки: строка = число переносов до курсора, слева — начало текста
      const cs = getComputedStyle(el);
      const lh = parseFloat(cs.lineHeight) || 20;
      const line = (beforeText.textContent.match(/\n/g) || []).length;
      rect = { left: box.left + (parseFloat(cs.paddingLeft) || 0), top: box.top + (parseFloat(cs.paddingTop) || 0) + line * lh, height: lh };
    }
    if (!rect.height) return;
    // место — переменными на поле правки (наследуются), чтобы не писать style в содержимое
    this.editable.style.setProperty('--ted-ph-x', `${Math.round(rect.left - box.left)}px`);
    this.editable.style.setProperty('--ted-ph-y', `${Math.round(rect.top - box.top)}px`);
    el.setAttribute('data-tedui-phline', t(text));
  }

  // -------------------------------------------------------------------------
  // Команды
  // -------------------------------------------------------------------------

  exec(cmd) {
    if (cmd === 'save') return this.save();
    if (cmd === 'blockmenu' || cmd === 'moveup' || cmd === 'movedown') {   // блок с курсором — без мыши (доступность, 22.11)
      const block = this.handle.focused || this.currentBlock();
      if (!block) return;
      if (cmd === 'blockmenu') { this.handle.openMenu(block, this.handle.ctrlGrip); this.popover.el?.querySelector('.ted-ui-item')?.classList.add('is-focus'); return; }
      this.handle.moveBy(block, cmd === 'moveup' ? -1 : 1);
      return;
    }
    if (cmd === 'mode') return this.toggleMode();
    if (this.mode !== 'edit') return;
    if (cmd === 'undo') { this.history.undo(); return; }
    if (cmd === 'redo') { this.history.redo(); return; }
    if (cmd === 'help') return this.toolbar.openHelp();
    if (cmd === 'link') return this.openLink();
    if (cmd === 'anchor') return this.openAnchor();
    if (cmd === 'format') return this.formatText();

    const r = this.ensureRange();
    if (!r) return;
    const type = blockType(topBlockOf(this.editable, r.startContainer));

    if (EXEC_MARKS[cmd]) {
      if (type === 'pre') return;
      // заголовок шага — это <strong>: «Жирный» снимал бы сам заголовок, поэтому в нём команда не действует (и в названии вкладки, заголовке выноски)
      if (cmd === 'bold' && (this.boldLocked(r.startContainer) || /^h[2-6]$/.test(type))) return;   // и в заголовке h2–h6 — он уже жирный (1.0.4)
      this.history.commit();
      document.execCommand(EXEC_MARKS[cmd], false, null);
      this.afterChange({ immediate: true });
      return;
    }
    if (cmd === 'code') return this.toggleInlineCode();
    if (cmd.startsWith('insert:')) return this.insertBlock(cmd.slice(7));   // горячая клавиша блока из реестра (block.json → hotkey)

    if (cmd.startsWith('block:')) {
      if (!blockAllowed(this.allowedBlocks, cmd.slice(6))) return;   // блок отключён опцией blocks
      // блок без «Превратить в…» (товар, цифры, плюсы-минусы: block.json → menu.convert: false) стилем текста не меняется (проверка 22.11)
      const list = selectedBlocks(this.editable).filter(blockCanConvert);
      if (!list.length) return;
      this.history.commit();
      convertBlocks(this.editable, list, cmd.slice(6));
      normalizeRoot(this.editable);
      this.afterChange({ immediate: true });
      return;
    }
    if (cmd === 'color:reset') return this.resetColor();
    if (cmd.startsWith('tc:')) return this.applyTc(cmd.slice(3));
    if (cmd.startsWith('bg:')) return blockAllowed(this.allowedBlocks, 'background') ? this.applyBg(cmd.slice(3)) : undefined;
    if (cmd.startsWith('align:')) {
      this.history.commit();
      setAlign(selectedBlocks(this.editable), cmd.slice(6));
      this.afterChange({ immediate: true });
    }
  }

  /**
   * Цветной фон. Выделен фрагмент внутри одного блока — подложка только под ним (<mark class="ted-bg-…">, как у кода);
   * курсор, весь блок или несколько блоков — подложка у блока. name '' — убрать фон.
   */
  /**
   * Цвет текста (1.0.4): часть текста в одном блоке — <mark class="ted-tc-…">, иначе — класс ted-tc-… у блоков.
   * 'gray' (Стандартный) снимает цвет; внутри цветного блока выделенная часть становится стандартной (mark ted-tc-gray).
   */
  applyTc(name) {
    // выбран блок без курсора (баннер, товар): красится он
    const obj = this.pickedObject();
    if (obj) {
      if (!tcAllowed(obj)) return;
      this.history.commit();
      setTc([obj], name === 'gray' ? '' : name);
      this.afterChange({ immediate: true });
      return;
    }
    const r = this.ensureRange();
    if (!r) return;
    const ed = this.editable;
    // выделение через несколько блоков (и «Выделить всё»): красятся те, где цвет текста есть; код, медиа, карточки пропускаются
    const block = topBlockOf(ed, r.startContainer === ed ? ed.childNodes[r.startOffset] || ed.firstChild : r.startContainer);
    const targets = selectedBlocks(ed).filter((b) => tcAllowed(b));
    if (!targets.length && !(block && tcAllowed(block))) return;
    const SEL = 'mark[class*="ted-tc-"]';
    const unwrap = (marks) => { if (marks.length) withMarkers(ed, () => marks.forEach((m) => m.replaceWith(...m.childNodes))); };
    const marksIn = (root) => Array.from(root.querySelectorAll(SEL));
    // курсор без выделения в части блока, которая красится отдельно (вопрос, название вкладки, заголовок или описание шага):
    // блок отдаёт её диапазон (block.json → tcPart, 1.0.4)
    const bd = block && defOf(block);
    const part = r.collapsed && block && tcAllowed(block) && bd && bd.tcPart ? bd.tcPart(block, r.startContainer) : null;
    if (part && part.nodeType === 1) {   // часть-элемент (карточка плюсов или минусов): класс на ней
      this.history.commit();
      for (const n of TC_NAMES) part.classList.remove(`ted-tc-${n}`);
      if (name && name !== 'gray') part.classList.add(`ted-tc-${name}`);
      this.afterChange({ immediate: true });
      return;
    }
    const rr = part || r;
    const sameBlock = block === topBlockOf(ed, r.endContainer);
    const text = rr.toString();
    const partial = !!part || (!!block && tcAllowed(block) && !r.collapsed && sameBlock && !!text.trim() && text.trim() !== block.textContent.trim());
    const startEl = rr.startContainer.nodeType === 1 ? rr.startContainer : rr.startContainer.parentNode;
    const inMark = part ? null : startEl.closest(SEL);
    const plain = name === 'gray' || !name;
    this.history.commit();
    if (partial) {
      if (part) unwrap(marksIn(block).filter((m) => rr.intersectsNode(m)));
      if (plain && !tcOfBlock(block)) {
        unwrap(marksIn(block).filter((m) => rr.intersectsNode(m)));
      } else if (inMark && ed.contains(inMark) && inMark.contains(r.endContainer)) {
        inMark.className = `ted-tc-${plain ? 'gray' : name}`;
      } else {
        const frag = rr.extractContents();
        frag.querySelectorAll(SEL).forEach((m) => m.replaceWith(...m.childNodes));
        const mark = document.createElement('mark');
        mark.className = `ted-tc-${plain ? 'gray' : name}`;
        mark.appendChild(frag);
        rr.insertNode(mark);
        block.normalize();
        const sel = document.getSelection();
        const nr = document.createRange();
        nr.selectNodeContents(mark);
        sel.removeAllRanges();
        sel.addRange(nr);
      }
    } else {
      const blocks = targets.length ? targets : [block];
      setTc(blocks, plain ? '' : name);
      blocks.forEach((b) => unwrap(marksIn(b)));   // весь блок одного цвета — прежние цвета частей снимаются
    }
    this.afterChange({ immediate: true });
  }

  /**
   * Предпросмотр цвета (меню «Цвет», наведение на точку — заказчик 28.11): то, что поменяется, сразу примеряет цвет —
   * блок или часть (карточка) — временным классом, кусок текста (выделение, заголовок шага, вопрос) — подсветкой
   * CSS Highlight. В HTML и историю ничего не попадает; clearPreview() возвращает как было.
   */
  /** Плавная смена цвета (CSS .is-recoloring) на время примерки и применения. */
  smoothRecolor() {
    this.editable.classList.add('is-recoloring');
    clearTimeout(this.recolorTimer);
    this.recolorTimer = setTimeout(() => this.editable.classList.remove('is-recoloring'), 400);
  }

  previewColor(cmd) {
    this.smoothRecolor();
    this.clearPreview();
    if (cmd === 'color:reset') {   // примерка «Сбросить цвет»: классы цвета снимаются, покрашенные слова — без цвета (data-tedui-pv)
      const els = this.colorSection();
      const saved = els.map((el) => [el, el.getAttribute('class')]);
      for (const el of els) for (const c of Array.from(el.classList)) if (/^ted-(tc|bg)-/.test(c)) el.classList.remove(c);
      const marks = els.flatMap((el) => Array.from(el.querySelectorAll('mark[class*="ted-tc-"], mark[class*="ted-bg-"]')));
      marks.forEach((m) => m.setAttribute('data-tedui-pv', ''));
      this.colorPreview = { saved, hl: null, marks };
      return;
    }
    const [kind, name] = String(cmd).split(':');
    const isTc = kind === 'tc';
    const NAMES = isTc ? TC_NAMES : BG_NAMES;
    const prefix = isTc ? 'ted-tc-' : 'ted-bg-';
    const can = (b) => (isTc ? tcAllowed(b) : bgAllowed(b));
    const els = [];
    let range = null;
    const obj = this.pickedObject();
    if (obj) {
      const od = defOf(obj) || {};
      if (isTc ? od.canTc && od.canTc(obj) : od.canBg && od.canBg(obj)) els.push(obj);
    } else {
      const r = getRange(this.editable);
      if (!r) return;
      const ed = this.editable;
      const block = topBlockOf(ed, r.startContainer === ed ? ed.childNodes[r.startOffset] || ed.firstChild : r.startContainer);
      const d = block && defOf(block);
      let part = null;
      if (r.collapsed && block && d) {
        if (isTc && d.tcPart && tcAllowed(block)) part = d.tcPart(block, r.startContainer);
        if (!isTc && d.bgPart) part = d.bgPart(block, r.startContainer);
      }
      const sameBlock = !!block && block === topBlockOf(ed, r.endContainer);
      const text = r.toString().trim();
      if (part && part.nodeType === 1) els.push(part);
      else if (part) range = part;
      else if (!r.collapsed && sameBlock && text && text !== block.textContent.trim() && can(block)) range = r.cloneRange();
      else els.push(...selectedBlocks(ed).filter(can));
      if (!els.length && !range && block && can(block)) els.push(block);
    }
    const saved = els.map((el) => [el, el.getAttribute('class')]);
    for (const el of els) {
      for (const n of NAMES) el.classList.remove(prefix + n);
      if (NAMES.includes(name) && !(isTc && name === 'gray')) el.classList.add(prefix + name);
    }
    let hl = null;
    if (range && typeof Highlight !== 'undefined' && window.CSS && CSS.highlights) {
      hl = `ted-pv-${kind}-${name}`;
      CSS.highlights.set(hl, new Highlight(range));
    }
    this.colorPreview = { saved, hl };
  }

  clearPreview() {
    const p = this.colorPreview;
    if (!p) return;
    this.smoothRecolor();
    this.colorPreview = null;
    for (const [el, cls] of p.saved) {
      if (cls == null) el.removeAttribute('class');
      else el.setAttribute('class', cls);
    }
    if (p.hl && window.CSS && CSS.highlights) CSS.highlights.delete(p.hl);
    if (p.marks) p.marks.forEach((m) => m.removeAttribute('data-tedui-pv'));
  }

  /**
   * Секция для «Сбросить цвет» (заказчик 28.11): выбранный блок без курсора, карточка (часть, bgPart) вместе с её блоком,
   * иначе блоки под выделением или блок с курсором.
   */
  colorSection() {
    const obj = this.pickedObject();
    if (obj) return [obj];
    const r = getRange(this.editable);
    if (!r) return [];
    const ed = this.editable;
    const block = topBlockOf(ed, r.startContainer === ed ? ed.childNodes[r.startOffset] || ed.firstChild : r.startContainer);
    const d = block && defOf(block);
    const part = r.collapsed && d && d.bgPart ? d.bgPart(block, r.startContainer) : null;
    if (part) return [part, block];
    const list = selectedBlocks(ed);
    return list.length ? list : (block ? [block] : []);
  }

  /** «Сбросить цвет»: у секции снимаются цвет текста и фон — и у блока, и у покрашенных слов внутри (Ctrl+Z вернёт). */
  resetColor() {
    const els = this.colorSection();
    if (!els.length) return;
    this.history.commit();
    const ed = this.editable;
    const marks = els.flatMap((el) => Array.from(el.querySelectorAll('mark[class*="ted-tc-"], mark[class*="ted-bg-"]')));
    if (marks.length) withMarkers(ed, () => marks.forEach((m) => { if (m.isConnected) m.replaceWith(...m.childNodes); }));
    for (const el of els) {
      for (const c of Array.from(el.classList)) if (/^ted-(tc|bg)-/.test(c)) el.classList.remove(c);
      if (!el.className) el.removeAttribute('class');
    }
    this.afterChange({ immediate: true });
  }

  /** Выбранный ручкой блок без курсора внутри (разделитель, кнопка, товар, медиа) — его красит меню «Цвет», 1.0.4. */
  pickedObject() {
    const b = this.handle && this.handle.focused;
    if (!b || !this.editable.contains(b)) return null;
    const r = getRange(this.editable);
    if (r && b.contains(r.startContainer) && b.isContentEditable !== false && b.getAttribute('contenteditable') !== 'false' && !isObjectBlock(b)) return null;
    return isObjectBlock(b) || b.getAttribute('contenteditable') === 'false' ? b : null;
  }

  applyBg(name) {
    const obj = this.pickedObject();
    if (obj) {
      const od = defOf(obj) || {};
      if (!(od.canBg && od.canBg(obj)) || !bgAllowed(obj)) return;   // фон у блока без курсора — только если он его разрешил
      this.history.commit();
      setBg([obj], name);
      this.afterChange({ immediate: true });
      return;
    }
    const r = this.ensureRange();
    if (!r) return;
    const ed = this.editable;
    const block = topBlockOf(ed, r.startContainer);
    if (!block || !bgAllowed(block)) return;
    const bpd = defOf(block);
    const bpart = r.collapsed && bpd && bpd.bgPart ? bpd.bgPart(block, r.startContainer) : null;
    if (bpart) {   // фон части блока (карточка плюсов или минусов), 1.0.4
      this.history.commit();
      for (const n of BG_NAMES) bpart.classList.remove(`ted-bg-${n}`);
      if (BG_NAMES.includes(name)) bpart.classList.add(`ted-bg-${name}`);
      this.afterChange({ immediate: true });
      return;
    }
    // блок без строчного оформления (block.json → toolbar.marks: []) красится только целиком
    const wholeOnly = Array.isArray(((defOf(block) || {}).toolbar || {}).marks) && !defOf(block).toolbar.marks.length;
    const unwrap = (marks) => { if (marks.length) withMarkers(ed, () => marks.forEach((m) => m.replaceWith(...m.childNodes))); };
    const marksIn = (root) => Array.from(root.querySelectorAll('mark[class*="ted-bg-"]'));
    const sameBlock = block === topBlockOf(ed, r.endContainer);
    const text = r.toString();
    const partial = !wholeOnly && !r.collapsed && sameBlock && !!text.trim() && text.trim() !== block.textContent.trim();
    const startEl = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const inMark = startEl.closest('mark[class*="ted-bg-"]');

    this.history.commit();
    if (partial) {
      if (!name) {
        unwrap(marksIn(block).filter((m) => r.intersectsNode(m)));
      } else if (inMark && ed.contains(inMark) && inMark.contains(r.endContainer)) {
        inMark.className = `ted-bg-${name}`;
      } else {
        const frag = r.extractContents();
        frag.querySelectorAll('mark[class*="ted-bg-"]').forEach((m) => m.replaceWith(...m.childNodes));
        const mark = document.createElement('mark');
        mark.className = `ted-bg-${name}`;
        mark.appendChild(frag);
        r.insertNode(mark);
        block.normalize();
        const sel = document.getSelection();
        const nr = document.createRange();
        nr.selectNodeContents(mark);
        sel.removeAllRanges();
        sel.addRange(nr);
      }
    } else {
      const blocks = selectedBlocks(ed);
      setBg(blocks, name);
      if (!name || !sameBlock) blocks.forEach((b) => unwrap(marksIn(b)));
      else if (inMark && !r.collapsed) unwrap([inMark]);
    }
    this.afterChange({ immediate: true });
  }

  /**
   * ✨ «Форматировать текст»: типографика (кавычки, тире, пробелы, неразрывные пробелы) для русского и английского.
   * Есть выделение / курсор в тексте — только выбранные блоки, иначе весь документ. Отменяется Ctrl+Z.
   */
  formatText() {
    const ed = this.editable;
    const r = this.isFocused() ? getRange(ed) : null;
    const all = Array.from(ed.children);
    // выделен текст — только эти блоки; просто курсор (ничего не выделено) — вся статья: раньше курсор в одном блоке ограничивал
    // проверку им, и ✨ отвечал «Текст уже в порядке», хотя править было что (сайт texted 27.11, 1.0.4)
    const idx = (r && !r.collapsed ? selectedBlocks(ed) : all).map((b) => all.indexOf(b)).filter((i) => i >= 0);
    const cfg = this.options.typograf || {};
    registerYo(cfg.yo);
    const protect = protectRegExp(cfg.protect);
    const known = new Set(TYPO_CATEGORIES.map((c) => c.id));
    let stored = [];
    try { stored = JSON.parse(localStorage.getItem('ted-typograf-off') || '[]'); } catch (e) { stored = []; }
    const off = new Set([...(cfg.off || []), ...stored].filter((id) => known.has(id)));

    let edits = [];
    const revert = () => { for (const e of edits) e.node.data = e.before; edits = []; };
    const run = () => {
      revert();
      const blocks = idx.map((i) => ed.children[i]).filter(Boolean);
      const res = typografBlocks(blocks, { off, protect, terms: cfg.terms });
      edits = res.edits;
      return res;
    };
    const mark = () => {
      if (typeof Highlight === 'undefined' || !window.CSS || !CSS.highlights) return;
      const ranges = [];
      for (const e of edits) {
        const len = e.node.data.length;
        for (const d of diffRanges(e.before, e.node.data)) {
          const rg = document.createRange();
          let { start, end } = d;
          if (end <= start) { end = Math.min(len, start + 1); start = Math.max(0, end - 1); }
          if (end > start) { rg.setStart(e.node, start); rg.setEnd(e.node, end); ranges.push(rg); }
        }
      }
      CSS.highlights.set('ted-fix', new Highlight(...ranges));
    };
    const unmark = () => { if (window.CSS && CSS.highlights) CSS.highlights.delete('ted-fix'); };

    this.history.commit();
    // первый прогон со всеми правилами — по нему считаем, что вообще нашлось
    const full = (() => { off.clear(); const keepOff = [...(cfg.off || []), ...stored].filter((id) => known.has(id)); const res = run(); keepOff.forEach((id) => off.add(id)); return res; })();
    if (!full.changed) { revert(); return this.toast('Текст уже в порядке'); }
    const counts = full.stats;
    let res = off.size ? run() : full;
    const finishToast = () => this.toast(r ? 'Текст отформатирован' : 'Весь текст отформатирован', { undo: true });

    // без панели (typograf.review: false) — как раньше: сразу и с «Отменить» в тосте
    if (cfg.review === false) {
      this.afterChange({ immediate: true });
      return finishToast();
    }

    let saved = false;   // применяем правки только кнопкой «Сохранить»; крестик, Esc и клик мимо окна — откат
    const total = h('span', { class: 'ted-ui-field__hint' });
    const rows = TYPO_CATEGORIES.filter((c) => counts[c.id]).map((c) => {
      const input = h('input', { type: 'checkbox', role: 'switch', class: 'ted-ui-toggle__input' });
      input.checked = !off.has(c.id);
      const count = h('span', { class: 'ted-ui-fix__count', text: String(counts[c.id]) });
      input.addEventListener('change', () => {
        if (input.checked) off.delete(c.id); else off.add(c.id);
        try { localStorage.setItem('ted-typograf-off', JSON.stringify([...off])); } catch (e) { /* без запоминания */ }
        res = run();
        mark();
        refresh();
      });
      return h('label', { class: 'ted-ui-toggle ted-ui-fix__row' }, [
        input,
        h('span', { class: 'ted-ui-toggle__track', 'aria-hidden': 'true' }, [h('span', { class: 'ted-ui-toggle__knob' }, [icon('check')])]),
        h('span', { class: 'ted-ui-toggle__text', text: c.label }),
        count,
      ]);
    });
    const refresh = () => {
      const n = res.changed ? Object.values(res.stats).reduce((a, b) => a + b, 0) : 0;
      total.textContent = n ? tf('Изменено мест: {n}. Выключите то, что не нужно.', { n }) : t('Все правила выключены — текст не изменён.');
    };
    refresh();
    mark();

    const done = () => { saved = true; this.popover.close(); };
    const cancel = () => this.popover.close();
    const nodes = [
      h('div', { class: 'ted-ui-form__head' }, [
        h('p', { class: 'ted-ui-form__title', text: 'Форматирование' }),
        smallButtonEl('close', 'Закрыть', 'close-small', cancel),
      ]),
      total,
      ...rows,
      h('div', { class: 'ted-ui-pop__line' }),
      h('div', { class: 'ted-ui-form__footer' }, [
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary', text: 'Сохранить', onclick: done }),
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--gray', text: 'Отменить', onclick: cancel }),
      ]),
    ];
    const anchor = this.toolbar.magicBtn.isConnected ? this.toolbar.magicBtn : this.toolbar.el;
    this.popover.open(nodes, anchor, {
      cls: 'ted-ui-pop--format',
      onClose: () => {
        unmark();
        if (!saved) { revert(); this.afterChange({ record: false }); return; }
        this.afterChange({ immediate: true });
        finishToast();
      },
    });
  }

  toggleInlineCode() {
    const r = getRange(this.editable);
    if (!r) return;
    const ed = this.editable;
    // выделен блок целиком (или курсор в блоке кода): «Код» превращает его в блок кода и обратно
    const blk = topBlockOf(ed, r.startContainer);
    const btype = blockType(blk);
    const whole = !r.collapsed && blk === topBlockOf(ed, r.endContainer) && !!r.toString().trim() && r.toString().trim() === blk.textContent.trim();
    if (btype === 'pre' || (whole && /^(p|h[2-6])$/.test(btype))) {
      this.history.commit();
      convertBlocks(ed, [blk], btype === 'pre' ? 'p' : 'pre');
      normalizeRoot(ed);
      this.afterChange({ immediate: true });
      return;
    }
    const startEl = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const code = startEl.closest('code');
    if (code && ed.contains(code) && !code.closest('pre')) {
      this.history.commit();
      withMarkers(ed, () => code.replaceWith(...code.childNodes));
      this.afterChange({ immediate: true });
      return;
    }
    if (r.collapsed) return;
    if (topBlockOf(ed, r.startContainer) !== topBlockOf(ed, r.endContainer)) return;
    // в таблице код ставится только внутри одной ячейки: выделение, захватившее соседнюю ячейку
    // (тройной клик, протяжка), обрезается по своей ячейке — иначе удаление текста режет таблицу
    const cellOf = (n) => (n.nodeType === 1 ? n : n.parentNode).closest('td, th, figcaption');
    const cell = cellOf(r.startContainer);
    if (cell && ed.contains(cell) && !cell.contains(r.endContainer)) {
      r.setEnd(cell, cell.childNodes.length);
      if (cell.lastChild && cell.lastChild.nodeName === 'BR') r.setEndBefore(cell.lastChild);
      if (!r.toString().trim()) return;
    } else if (!cell && cellOf(r.endContainer)) return;
    this.history.commit();
    const el = document.createElement('code');
    el.textContent = r.toString();
    r.deleteContents();
    r.insertNode(el);
    const sel = document.getSelection();
    const nr = document.createRange();
    nr.selectNodeContents(el);
    sel.removeAllRanges();
    sel.addRange(nr);
    this.afterChange({ immediate: true });
  }

  /**
   * Вставить блок из реестра (горячая клавиша, Markdown): пустой абзац под курсором заменяется блоком, иначе блок встаёт
   * после текущего; за блоком без текста всегда есть абзац для курсора. Блок, отключённый набором, не вставляется.
   */
  insertBlock(type) {
    const def = blockDef(type);
    const block = this.currentBlock();
    if (!def || !block || !blockAllowed(this.allowedBlocks, def.type)) return;   // и текстовые блоки (шаги, чек-лист) — как из меню
    // та же вставка, что из меню «/» и «Все блоки» (22.11): курсор — в сам блок (или окно его настроек), не в строку под ним
    const menu = this.blockMenu;
    menu.mode = 'insert';
    menu.slash = null;
    menu.target = block;
    menu.choose({ type: def.type });
  }

  /** Поповер ссылки (макет editor-popover kind=link). */
  /** Вставленным ссылкам без явного target ставим «в новой вкладке» (опция linkBlank). */
  blankLinks(html) {
    if (!this.options.linkBlank || !html) return html;
    const box = document.createElement('template');   // инертный разбор: картинки вставки здесь не грузятся (30.11)
    box.innerHTML = html;
    for (const a of box.content.querySelectorAll('a[href]')) {
      if (a.hasAttribute('target')) continue;
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    }
    return box.innerHTML;
  }

  /** Подсветка выделения, пока фокус в окне «Ссылка» (иначе выделение пропадает). */
  holdSelection(range) {
    this.releaseSelection();
    if (!range || range.collapsed || typeof Highlight === 'undefined' || !window.CSS || !CSS.highlights) return;
    CSS.highlights.set('ted-held', new Highlight(range.cloneRange()));
  }

  releaseSelection() {
    if (window.CSS && CSS.highlights) CSS.highlights.delete('ted-held');
  }

  /** Якорь блока (макет editor-popover kind=anchor): id блока для навигации #имя. */
  openAnchor(target) {
    const r = target ? null : this.ensureRange();
    if (!target && !r) return;
    const block = target || topBlockOf(this.editable, r.startContainer);
    if (!block) return;
    this.rememberSelection();
    const rect = block.getBoundingClientRect();
    const own = block.id || '';
    const free = (id) => { const f = this.editable.querySelector(`#${CSS.escape(id)}`); return !f || f === block; };
    const clean = (v) => String(v || '').trim().replace(/^#/, '').replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
    let suggestion = own;
    if (!suggestion) {
      const base = slugify(block.textContent) || 'block';
      suggestion = uniqueId(this.editable, /^[a-z]/.test(base) ? base : `s-${base}`);
    }

    const input = h('input', { class: 'ted-ui-input', type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Название якоря', placeholder: 'glava-1', value: suggestion });
    const copy = h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--gray ted-ui-action--icon', 'aria-label': 'Копировать ссылку', 'data-tip': 'Копировать ссылку' }, [icon('copy')]);
    const field = h('div', { class: 'ted-ui-field' }, [
      h('span', { class: 'ted-ui-field__label', text: 'Название якоря' }),
      h('div', { class: 'ted-ui-field__row' }, [input, copy]),
      h('span', { class: 'ted-ui-field__hint', text: 'Латиницей, без #.' }),
    ]);

    const save = () => {
      const id = clean(input.value);
      if (id && !/^[A-Za-z]/.test(id)) { input.value = `a-${id}`; return this.toast('Имя якоря начинается с буквы'); }
      if (id && !free(id)) return this.toast('Такой якорь уже есть на странице');
      this.popover.close();
      this.history.commit();
      if (id) block.id = id; else block.removeAttribute('id');
      this.toast(id ? 'Якорь сохранён' : 'Якорь удалён');
      this.afterChange({ immediate: true });
      this.handle.placeControls();
    };
    const cancel = () => this.popover.close();
    copy.addEventListener('click', () => {
      const id = clean(input.value);
      if (!id) return this.toast('Сначала введите название якоря');
      this.handle.copyText(this.handle.urlFor(block, id));
    });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } });

    const nodes = [
      h('div', { class: 'ted-ui-form__head' }, [
        h('p', { class: 'ted-ui-form__title', text: 'Якорь' }),
        smallButtonEl('close', 'Закрыть', 'close-small', cancel),
      ]),
      field,
      h('div', { class: 'ted-ui-form__footer' }, [
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary', text: 'Сохранить', onclick: save }),
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--gray', text: 'Отмена', onclick: cancel }),
      ]),
    ];
    // подсвечиваем блок, к которому привязывается якорь
    this.handle.select(block);
    this.popover.open(nodes, rect, {
      cls: 'ted-ui-pop--link',
      focus: '.ted-ui-input',
      anchorX: rect.left + Math.min(28, rect.width / 2 || 28),
      onClose: () => { if (this.handle.selected === block) this.handle.select(null); this.restoreRemembered(); },
    });
  }

  openLink() {
    const r = this.ensureRange();
    if (!r) return;
    const startEl = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const link = startEl.closest('a');
    const existing = link && this.editable.contains(link) ? link : null;
    this.rememberSelection();
    const selectedText = existing ? existing.textContent : r.toString();

    let rect = r.getBoundingClientRect();
    if (!rect.width && !rect.height) {
      const b = topBlockOf(this.editable, r.startContainer);
      if (b) rect = b.getBoundingClientRect();
    }

    const field = (label, hint, attrs) => {
      const input = h('input', { class: 'ted-ui-input', type: 'text', autocomplete: 'off', ...attrs });
      return { input, el: h('label', { class: 'ted-ui-field' }, [
        label ? h('span', { class: 'ted-ui-field__label', text: label }) : null,
        input,
        h('span', { class: 'ted-ui-field__hint', text: hint }),
      ]) };
    };
    const url = field(null, 'Полный адрес или путь на сайте.', {
      inputmode: 'url', 'aria-label': 'Ссылка', placeholder: 'https://example.com', value: existing ? existing.getAttribute('href') : '',
    });
    const text = field('Текст ссылки', 'Подставится выделенный текст.', { placeholder: 'Каталог', value: selectedText });

    // Switches/toggle size s: «Открывать в новой вкладке» (подпись text/t3)
    const blankInput = h('input', { type: 'checkbox', role: 'switch', class: 'ted-ui-toggle__input' });
    blankInput.checked = existing ? existing.getAttribute('target') === '_blank' : this.options.linkBlank !== false;
    const blankRow = h('label', { class: 'ted-ui-toggle' }, [
      blankInput,
      h('span', { class: 'ted-ui-toggle__track', 'aria-hidden': 'true' }, [h('span', { class: 'ted-ui-toggle__knob' }, [icon('check')])]),
      h('span', { class: 'ted-ui-toggle__text', text: 'Открывать в новой вкладке' }),
    ]);
    const applyTarget = (a) => {
      if (blankInput.checked) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
      else { a.setAttribute('target', '_self'); a.removeAttribute('rel'); }
    };

    const save = () => {
      const href = normalizeUrl(url.input.value);
      const label = text.input.value.trim();
      this.popover.close();
      this.history.commit();
      if (!href) {
        if (existing) withMarkers(this.editable, () => existing.replaceWith(...existing.childNodes));
        if (existing) this.toast('Ссылка удалена');
      } else if (existing) {
        existing.setAttribute('href', href);
        applyTarget(existing);
        if (label && label !== existing.textContent) existing.textContent = label;
        this.toast('Ссылка обновлена');
      } else {
        const cur = getRange(this.editable);
        // текст не менялся (сравниваем без краевых пробелов, чтобы не потерять пробел выделения)
        if (cur && !cur.collapsed && (!label || label === selectedText.trim())) {
          const before = new Set(this.editable.querySelectorAll('a'));
          document.execCommand('createLink', false, href);
          for (const a of this.editable.querySelectorAll('a')) if (!before.has(a)) applyTarget(a);
        } else if (cur) {
          const a = document.createElement('a');
          a.setAttribute('href', href);
          applyTarget(a);
          a.textContent = label || url.input.value.trim();
          cur.deleteContents();
          cur.insertNode(a);
          placeCaret(a, true);
        }
      }
      if (href && !existing) this.toast('Ссылка добавлена');
      this.afterChange({ immediate: true });
    };
    const cancel = () => this.popover.close();
    for (const inp of [url.input, text.input]) {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); save(); }
      });
    }
    const nodes = [
      h('div', { class: 'ted-ui-form__head' }, [
        h('p', { class: 'ted-ui-form__title', text: 'Ссылка' }),
        smallButtonEl('close', 'Закрыть', 'close-small', cancel),
      ]),
      url.el,
      text.el,
      blankRow,
      h('div', { class: 'ted-ui-pop__line' }),
      h('div', { class: 'ted-ui-form__footer' }, [
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--primary', text: 'Сохранить', onclick: save }),
        h('button', { type: 'button', class: 'ted-ui-action ted-ui-action--gray', text: 'Отмена', onclick: cancel }),
      ]),
    ];
    const held = existing ? (() => { const x = document.createRange(); x.selectNodeContents(existing); return x; })() : r;
    this.holdSelection(held);
    // курсор без выделения и ссылки нет — подсвечиваем строку, как в «Превратить в…»: видно, где появится ссылка
    const lineBlock = !existing && r.collapsed ? topBlockOf(this.editable, r.startContainer) : null;
    if (lineBlock) this.handle.select(lineBlock);
    this.popover.open(nodes, rect, {
      cls: 'ted-ui-pop--link',
      focus: '.ted-ui-input',
      anchorX: rect.left + Math.min(28, rect.width / 2 || 28),
      onClose: () => { this.releaseSelection(); if (lineBlock && this.handle.selected === lineBlock) this.handle.select(null); this.restoreRemembered(); },
    });
  }

  // -------------------------------------------------------------------------
  // Клавиатура и ввод
  // -------------------------------------------------------------------------

  /** Событие пришло из поля формы внутри поля правки (input, textarea): редактор его не обрабатывает. */
  fromField(e) {
    const t = e && e.target;
    return !!(t && t !== this.editable && t.nodeType === 1 && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA'));
  }

  onBeforeInput(e) {
    if (this.fromField(e)) return;
    // отмена/повтор из контекстного меню браузера
    if (e.inputType === 'historyUndo') { e.preventDefault(); this.history.undo(); }
    else if (e.inputType === 'historyRedo') { e.preventDefault(); this.history.redo(); }
  }

  onInput(e) {
    if (this.fromField(e)) return;   // поле правки внутри блока (подпись, поля карточки товара) — не текст документа
    if (this.composing) return;
    // буква в обычном абзаце или заголовке — порядок только в нём; остальное — во всей статье
    const typed = e && e.inputType === 'insertText' && e.data && !/\n/.test(e.data) && getRange(this.editable);
    if (!(typed && typed.collapsed && normalizeTyped(this.editable, topBlockOf(this.editable, typed.startContainer)))) normalizeRoot(this.editable);
    if (e && e.inputType === 'insertText' && e.data === ' ' && this.blockMenu.mode !== 'slash' && this.maybeMarkdown('space')) return;
    if (this.blockMenu.mode === 'slash') this.blockMenu.syncWithEditor();
    else if (e && e.inputType === 'insertText' && e.data === '/') this.maybeOpenSlash();
    // буквы и удаление символов — «ввод»: шапка и кнопки обновятся после паузы; остальное (вставка, перенос строки) — сразу
    const typing = !!(e && /^(insertText|insertCompositionText|deleteContentBackward|deleteContentForward)$/.test(e.inputType) && this.blockMenu.mode !== 'slash');
    this.afterChange({ typing });
  }

  /**
   * Markdown-сокращения (как в Notion), только в начале обычного абзаца:
   *   «# » → заголовок 2, «## » → 3, «### » → 4, «#### » → 5, «##### » → 6;
   *   «- », «* », «+ » → список; «1. », «1) » → нумерованный; «> » → цитата.
   * По Enter: «---» → разделитель, «```» → блок кода. Ctrl+Z возвращает набранные знаки.
   * Возвращает true, если сокращение сработало.
   */
  maybeMarkdown(trigger) {
    if (this.options.markdown === false) return false;
    const ed = this.editable;
    const r = getRange(ed);
    if (!r || !r.collapsed) return false;
    const block = topBlockOf(ed, r.startContainer);
    if (!block || block.tagName !== 'P') return false;
    const text = block.textContent.replace(/[ ​]/g, ' ');
    let type = null;
    if (trigger === 'space') {
      const m = /^(#{1,5}|[-*+]|1[.)]|>|\[[ xX]?\]) $/.exec(text);
      if (!m) return false;
      const k = m[1];
      if (k[0] === '[') type = 'checklist';   // «[] », «[ ] », «[x] » → чек-лист (пустой пункт не бывает отмеченным)
      else type = k[0] === '#' ? `h${k.length + 1}` : (/^[-*+]$/.test(k) ? 'ul' : (k === '>' ? 'blockquote' : 'ol'));
    } else if (trigger === 'enter') {
      const md = markdownBlock(text);   // блок из реестра: block.json → markdown («---» — линия)
      if (md) type = md.type;
      else return false;
    }
    if (!type) return false;
    if (!blockAllowed(this.allowedBlocks, type)) return false;   // блок отключён опцией blocks: «- », «# » остаются обычным текстом
    this.history.commit();
    const idx = Array.from(ed.children).indexOf(block);
    block.replaceChildren(document.createElement('br'));
    // блок без текста из реестра («---» — линия) вставляется; текстовый (заголовок, список, код) — превращает абзац
    if (blockDef(type) && !blockDef(type).text && blockDef(type).create) { this.insertBlock(type); return true; }
    convertBlocks(ed, [block], type);
    normalizeRoot(ed);
    const made = ed.children[idx];
    if (made) placeCaret(made.querySelector('li, p') || made);
    this.afterChange({ immediate: true });
    return true;
  }

  /** Пункт чек-листа под курсором (или null). */
  checklistItem(node) {
    const el = node && (node.nodeType === 1 ? node : node.parentNode);
    const li = el && el.closest ? el.closest('ul.ted-checklist > li') : null;
    return li && this.editable.contains(li) ? li : null;
  }

  toggleChecklistItem(li) {
    if (!li || !li.textContent.replace(/[​\s]/g, '')) return false;   // пустой пункт не отмечается
    this.history.commit();
    li.classList.toggle('ted-checked');
    this.afterChange({ immediate: true });
    return true;
  }

  /** Попадание в чек-бокс пункта: рамка 24 (значок 20) у левого края пункта. */
  inCheckZone(li, e) {
    const x = e.clientX - li.getBoundingClientRect().left;
    return x >= 0 && x <= 28;
  }

  /** Клик по чек-боксу переключает отметку, курсор остаётся где был; нажатие и наведение подсвечиваются как у check-box. */
  onChecklistDown(e) {
    if (this.mode !== 'edit' || e.button !== 0) return;
    const li = this.checklistItem(e.target);
    if (!li || !this.inCheckZone(li, e)) return;
    e.preventDefault();
    li.setAttribute('data-tedui-cb', 'press');
    const up = () => {
      document.removeEventListener('mouseup', up, true);
      if (li.isConnected) li.setAttribute('data-tedui-cb', 'hover');
    };
    document.addEventListener('mouseup', up, true);
    this.toggleChecklistItem(li);
  }

  /** Наведение на чек-бокс: рука вместо текстового курсора и состояние hover. */
  onChecklistMove(e) {
    if (this.mode !== 'edit') return;
    const li = this.checklistItem(e.target);
    const on = li && this.inCheckZone(li, e) ? li : null;
    for (const x of this.editable.querySelectorAll('[data-tedui-cb]')) if (x !== on && x.getAttribute('data-tedui-cb') !== 'press') x.removeAttribute('data-tedui-cb');
    if (on && !on.hasAttribute('data-tedui-cb')) on.setAttribute('data-tedui-cb', 'hover');
    this.editable.style.cursor = on ? 'pointer' : '';
  }

  /** Enter в конце пункта чек-листа: есть пункт ниже — переходим в него, новый не создаём. */
  onChecklistEnter(e) {
    const r = getRange(this.editable);
    if (!r || !r.collapsed) return false;
    const li = this.checklistItem(r.startContainer);
    const next = li && li.nextElementSibling;
    if (!next) return false;
    const rest = document.createRange();
    rest.setStart(r.startContainer, r.startOffset);
    rest.setEnd(li, li.childNodes.length);
    if (rest.cloneContents().textContent.replace(/​/g, '').trim()) return false;
    e.preventDefault();
    placeCaret(next, true);
    this.updateState();
    return true;
  }

  /** «/» в начале блока или после пробела — меню блоков (как в Notion). */
  maybeOpenSlash() {
    const r = getRange(this.editable);
    if (!r || !r.collapsed) return;
    const n = r.startContainer;
    const i = r.startOffset;
    if (n.nodeType !== 3 || i < 1 || n.data[i - 1] !== '/') return;
    const before = n.data[i - 2];
    if (before !== undefined && !/[\s ]/.test(before)) return;
    const block = topBlockOf(this.editable, n);
    if (!block || blockType(block) === 'pre') return;
    this.blockMenu.openAtSlash(n, i - 1);
  }

  onKeyDown(e) {
    // ввод через IME (китайский, японский, корейский): клавиши во время набора иероглифа — его, не редактора. Safari шлёт
    // Enter подтверждения уже после compositionend, но с keyCode 229 (29.11)
    if (e.isComposing || this.composing || e.keyCode === 229) return;
    // таблица: Enter (перенос / двойной — выход), Tab, ↑ ↓ между строками, края ячеек
    if (!e.ctrlKey && !e.metaKey && !e.altKey && ['Enter', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'Backspace', 'Delete'].includes(e.key) && this.blockUis.some((u) => u.onKeyFirst && u.onKeyFirst(e))) return;   // ячейки таблицы
    if (['Enter', 'Backspace', 'Delete'].includes(e.key) && this.blockUis.some((u) => u.onKey && u.onKey(e))) return;
    // Ctrl+Enter в пункте чек-листа — поставить / снять галочку
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) {
      const rr = getRange(this.editable);
      const li = rr && this.checklistItem(rr.startContainer);
      if (li) { e.preventDefault(); this.toggleChecklistItem(li); return; }
    }
    // шаги: Enter из заголовка → в описание, из описания → новый шаг; Backspace у границ
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && this.onChecklistEnter(e)) return;
    // Ctrl+A — весь документ, включая медиа и таблицу в конце (браузер обрывает выделение перед ними, и Delete их не удалял)
    // в поле ввода внутри блока (адрес карточки ссылки и iFrame, подпись) — выделяется текст поля, как в браузере (заказчик 02.12)
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.code === 'KeyA' && !this.fromField(e)) {
      const rr = getRange(this.editable);
      const inField = rr && (rr.startContainer.nodeType === 1 ? rr.startContainer : rr.startContainer.parentNode).closest('pre');
      if (!inField) {
        e.preventDefault();
        const all = document.createRange();
        all.selectNodeContents(this.editable);
        const sel = document.getSelection();
        sel.removeAllRanges();
        sel.addRange(all);
        return;
      }
    }
    // выделено всё и Delete / Backspace — страница очищается до одного пустого абзаца, вместе с медиа и таблицами (их браузер сам не удаляет)
    if ((e.key === 'Delete' || e.key === 'Backspace') && !e.ctrlKey && !e.metaKey && !e.altKey && this.clearIfAllSelected(e)) return;
    if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'Enter' || e.key === 'Backspace')) {
      if (this.onStepsKey(e) || this.onProsconsKey(e) || this.onAuthorKey(e)) return;
      // клавиши внутри блока из реестра (block.js → onKey(editor, e) → true, если обработано)
      if (registeredBlocks().some((d) => d.onKey && d.onKey(this, e))) return;
    }
    if (e.key === 'Delete' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && this.onDeleteGuard(e)) return;
    // блок кода: Ctrl+Alt+L — язык, Ctrl+Alt+C — копировать код
    if ((e.ctrlKey || e.metaKey) && e.altKey && !e.shiftKey && (e.code === 'KeyL' || e.code === 'KeyC') && this.handle.codePre) {
      e.preventDefault();
      const pre = this.handle.codePre;
      if (e.code === 'KeyL') this.handle.openLangMenu(pre);
      else this.handle.copyText(pre.textContent, 'Код скопирован', 'Не удалось скопировать код');
      return;
    }
    const hk = findHotkey(e);
    // стиль блока и выравнивание сейчас не действуют (ячейка и подпись таблицы; форматирование текста — да)
    if (hk && /^(block:|align:)/.test(hk.cmd) && this.blockUis.some((u) => u.lockStyle && u.lockStyle())) { e.preventDefault(); return; }
    if (hk) {
      e.preventDefault();
      this.exec(hk.cmd);
      return;
    }
    // Esc — завершить правку блока (макет: «Esc или клик мимо завершает»)
    if (e.key === 'Escape' && !this.popover.isOpen && !adminModalOpen()) {
      e.preventDefault();
      this.editable.blur();
      document.getSelection().removeAllRanges();
      // фокус — на редактор целиком: следующий Tab ведёт к панели, а не в начало страницы (клавиатура, 22.11)
      if (!this.ui.hasAttribute('tabindex')) this.ui.setAttribute('tabindex', '-1');
      this.ui.focus({ preventScroll: true });
      this.scheduleState();
      return;
    }
    const range = getRange(this.editable);
    const wholeBlock = range?.startContainer === this.editable && range.endContainer === this.editable &&
      range.endOffset === range.startOffset + 1 ? this.editable.childNodes[range.startOffset] : null;
    const objectType = blockType(wholeBlock);
    const isObject = objectType === 'raw' || isObjectBlock(wholeBlock);
    if (wholeBlock && (e.key === 'Delete' || (isObject && e.key === 'Backspace'))) {
      e.preventDefault();
      this.handle.remove(wholeBlock);
      return;
    }
    if (isObject && (e.key === 'Enter' || (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey))) {
      if (e.key === 'Enter') e.preventDefault();
      let next = wholeBlock.nextElementSibling;
      if (next?.tagName !== 'P' || !isEmptyBlock(next)) {
        this.history.commit();
        next = emptyBlock(document);
        wholeBlock.after(next);
      }
      placeCaret(next);
      if (e.key === 'Enter') this.afterChange({ immediate: true });
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) this.onEnter(e);
    else if (e.key === 'Backspace' && !e.ctrlKey && !e.metaKey && !e.altKey) this.onBackspace(e);
    else if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) this.onTab(e);
  }

  // -------------------------------------------------------------------------
  // Шаги: <ol class="ted-steps"><li><strong>заголовок</strong><br>описание</li></ol>
  // -------------------------------------------------------------------------

  /** Пункт шагов или чек-листа, в котором стоит курсор (или null): у него рамка при перетаскивании и кнопки справа. */
  listItem(node) {
    const n = node && (node.nodeType === 1 ? node : node.parentNode);
    const li = n && n.closest && n.closest('ol.ted-steps > li, ul.ted-checklist > li, ul.ted-facts > li, ul.ted-proscons > li > ul > li, ul.ted-proscons > li')
      || this.blockUis.map((u) => (u.itemAt ? u.itemAt(n) : null)).find(Boolean);   // пункт блока из реестра (вкладка)
    return li && this.editable.contains(li) ? li : null;
  }

  /** Место, где «Жирный» не действует: заголовок шага, карточки плюсов-минусов и части блоков из block.json → noBold. */
  boldLocked(node) {
    const el = node && (node.nodeType === 1 ? node : node.parentElement);
    if (!el || !this.editable.contains(el)) return false;
    const step = this.stepItem(node);
    if (step && step.firstElementChild && step.firstElementChild.contains(node)) return true;
    // block.json → noBold: части блока, где выбора «жирный / нет» нет (название вкладки, заголовок выноски — решение 22.11)
    const sel = ['ul.ted-proscons > li > strong', ...registeredBlocks().filter((d) => d.noBold).map((d) => d.noBold)].join(', ');
    return !!el.closest(sel);
  }

  /** Пункт-шаг, в котором стоит курсор (или null). */
  stepItem(node) {
    const n = node && (node.nodeType === 1 ? node : node.parentNode);
    const li = n && n.closest && n.closest('ol.ted-steps > li, ul.ted-facts > li');
    return li && this.editable.contains(li) ? li : null;
  }

  /** Описание шага: текст после заголовка без служебного нулевого пробела. */
  stepDescription(li) {
    const sep = li.firstElementChild && li.firstElementChild.nextSibling;
    let t = '';
    for (let n = sep && sep.nextSibling; n; n = n.nextSibling) if (!(n.nodeType === 1 && /^(UL|OL)$/.test(n.tagName))) t += n.textContent;
    return t.replace(/​/g, '');
  }

  /** Курсор в начало описания шага (после нулевого пробела, если он там есть). */
  caretToStepDescription(li) {
    const sep = li.firstElementChild.nextSibling;
    const d = sep && sep.nextSibling;
    const r = document.createRange();
    if (d && d.nodeType === 3) r.setStart(d, d.data.startsWith(ZWSP) ? 1 : 0);
    else r.setStartAfter(sep);
    r.collapse(true);
    const sel = document.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  }

  caretToStepTitleEnd(li) {
    const title = li.firstElementChild;
    const r = document.createRange();
    const text = title.lastChild && title.lastChild.nodeType === 3 ? title.lastChild : null;
    if (text) r.setStart(text, text.data.length);
    else r.setStart(title, 0);
    r.collapse(true);
    const sel = document.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  }

  /** Плюсы и минусы: Enter в заголовке → в первый пункт; в конце пункта → следующий (в последнем — новый); Backspace в пустом пункте удаляет его. */
  onProsconsKey(e) {
    const r = getRange(this.editable);
    if (!r || !r.collapsed) return false;
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const card = n.closest && n.closest('ul.ted-proscons > li');
    if (!card || !this.editable.contains(card)) return false;
    const doc = document;
    const title = card.firstElementChild && card.firstElementChild.tagName === 'STRONG' ? card.firstElementChild : null;
    const list = card.querySelector(':scope > ul');
    if (!title || !list) return false;
    const empty = (el) => !el.textContent.replace(/​/g, '').trim();
    const caretEnd = (li) => placeCaret(li, true);
    if (title.contains(r.startContainer)) {
      if (e.key === 'Enter') {
        e.preventDefault();
        caretEnd(list.firstElementChild);
        this.updateState();
        return true;
      }
      if (e.key === 'Backspace') {
        const t = doc.createRange();
        t.setStart(title, 0);
        t.setEnd(r.startContainer, r.startOffset);
        if (!t.cloneContents().textContent.replace(/​/g, '')) { e.preventDefault(); return true; }   // у начала заголовка Backspace ничего не склеивает
      }
      return false;
    }
    const li = n.closest('li');
    if (!li || li.parentNode !== list) return false;
    if (e.key === 'Enter') {
      const rest = doc.createRange();
      rest.setStart(r.startContainer, r.startOffset);
      rest.setEnd(li, li.childNodes.length);
      if (!empty({ textContent: rest.cloneContents().textContent })) return false;   // в середине текста — обычное разбиение
      e.preventDefault();
      const next = li.nextElementSibling;
      if (next) { caretEnd(next); this.updateState(); return true; }
      this.history.commit();
      if (empty(li)) {
        // пустой последний пункт: уходим из карточки — в следующую или из блока. Пункт не удаляем: пустые при сохранении отбрасываются
        const prevItem = li.previousElementSibling;
        if (prevItem && !empty(prevItem)) li.remove();   // лишний пустой хвост после заполненных пунктов убираем; пустые заглушки нетронуты
        const nextCard = card.nextElementSibling;
        if (nextCard) this.caretToTitleEnd(nextCard.firstElementChild);   // как везде: из последнего пункта — в заголовок следующей карточки
        else {
          const block = card.parentNode;
          let p = block.nextElementSibling;
          if (!p || p.tagName !== 'P' || !isEmptyBlock(p)) {
            p = emptyBlock(doc);
            block.after(p);
          }
          normalizeRoot(this.editable);
          placeCaret(p);
        }
      } else {
        const item = doc.createElement('li');
        item.appendChild(doc.createElement('br'));
        li.after(item);
        caretEnd(item);
      }
      this.afterChange({ immediate: true });
      return true;
    }
    // Backspace у самого начала первого пункта не втягивает его текст в заголовок карточки
    if (e.key === 'Backspace' && li === list.firstElementChild && !empty(li)) {
      const t = doc.createRange();
      t.setStart(li, 0);
      t.setEnd(r.startContainer, r.startOffset);
      if (!t.cloneContents().textContent.replace(/​/g, '')) { e.preventDefault(); return true; }
    }
    // Backspace в пустом пункте
    if (e.key === 'Backspace' && empty(li)) {
      e.preventDefault();
      if (list.children.length > 1) {
        this.history.commit();
        const prev = li.previousElementSibling;
        li.remove();
        if (prev) caretEnd(prev);
        else this.caretToTitleEnd(title);
        this.afterChange({ immediate: true });
      }
      return true;
    }
    return false;
  }

  /**
   * Delete у конца текста шага, плитки цифр, заголовка или последнего пункта плюсов-минусов:
   * браузер склеил бы соседний элемент (заголовок следующей карточки оказывался внутри пункта).
   */
  /** Выделение охватывает весь документ: до и после него нет ни текста, ни блоков-объектов. */
  clearIfAllSelected(e) {
    const r = getRange(this.editable);
    if (!r || r.collapsed || !this.editable.firstChild) return false;
    const OBJ = ['img, figure, table, pre, .ted-ui-raw, iframe, video, audio', wrapSelector(), objectSelector()].filter(Boolean).join(', ');
    const emptyPart = (from, to) => {
      const t = document.createRange();
      if (from) t.setStart(from[0], from[1]); else t.setStart(this.editable, 0);
      if (to) t.setEnd(to[0], to[1]); else t.setEnd(this.editable, this.editable.childNodes.length);
      const frag = t.cloneContents();
      return !frag.textContent.replace(/​/g, '').trim() && !frag.querySelector(OBJ);
    };
    if (!emptyPart(null, [r.startContainer, r.startOffset]) || !emptyPart([r.endContainer, r.endOffset], null)) return false;
    // объекты вне выделения (медиа в конце, которое браузер не включил) тоже уходят: выделено всё, что редактируется
    e.preventDefault();
    this.history.commit();
    const p = emptyBlock(document);
    this.editable.replaceChildren(p);
    normalizeRoot(this.editable);
    this.afterChange({ immediate: true, focus: this.editable.firstElementChild });
    return true;
  }

  onDeleteGuard(e) {
    const r = getRange(this.editable);
    if (!r || !r.collapsed) return false;
    const after = (el) => {
      const t = document.createRange();
      t.setStart(r.startContainer, r.startOffset);
      t.setEnd(el, el.childNodes.length);
      return !t.cloneContents().textContent.replace(/​/g, '');
    };
    // Delete в конце абзаца перед составным блоком (плюсы и минусы, шаги, цифры, выноска, таблица) не втягивает его текст в абзац
    const top = topBlockOf(this.editable, r.startContainer);
    const nextBlock = top && top.nextElementSibling;
    if (top && nextBlock && !top.matches('ul, ol, blockquote, figure, pre') && nextBlock.matches(['ul.ted-proscons, ol.ted-steps, ul.ted-facts, ul.ted-checklist', ...registeredBlocks().filter((d) => d.compound).map((d) => d.selector)].join(', ')) && after(top)) {
      e.preventDefault();
      return true;
    }
    const li = this.stepItem(r.startContainer);
    if (li) {
      const title = li.firstElementChild;
      const hasNested = li.querySelector(':scope > ul, :scope > ol');
      if (title && title.contains(r.startContainer) ? after(title) : (!hasNested && after(li))) { e.preventDefault(); return true; }
      return false;
    }
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const card = n.closest && n.closest('ul.ted-proscons > li');
    if (!card || !this.editable.contains(card)) return false;
    const title = card.firstElementChild;
    const list = card.querySelector(':scope > ul');
    if (title && title.contains(r.startContainer)) { if (after(title)) { e.preventDefault(); return true; } return false; }
    const item = n.closest('li');
    if (list && item && item.parentNode === list && item === list.lastElementChild && after(item)) { e.preventDefault(); return true; }
    return false;
  }

  caretToTitleEnd(title) {
    const r = document.createRange();
    const t = title.lastChild && title.lastChild.nodeType === 3 ? title.lastChild : null;
    if (t) r.setStart(t, t.data.length);
    else r.setStart(title, 0);
    r.collapse(true);
    const sel = document.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  }

  // -------------------------------------------------------------------------
  // Автор цитаты: <p class="ted-author"><strong>Имя</strong><br>Должность</p>
  // -------------------------------------------------------------------------

  /** Цитата (не выноска), у которой можно добавить автора. */
  quoteBlock(node) {
    const n = node && (node.nodeType === 1 ? node : node.parentNode);
    let q = n && n.closest && n.closest('blockquote');
    if (q && defOf(q) && defOf(q).type !== 'blockquote') q = null;   // автор — только у цитаты (не у выноски и других блоков на blockquote)
    return q && this.editable.contains(q) && q.parentNode === this.editable ? q : null;
  }

  /**
   * Добавить автора в цитату. data — { name, role, id } (например, из CMS), без data — пустые поля с курсором в имени.
   * Список авторов сайта: опция authors — массив [{ id, name, role }] или функция (запрос) => массив / Promise.
   */
  addAuthor(quote, data = {}) {
    if (!quote || quote.querySelector(':scope > p.ted-author')) return null;
    this.history.commit();
    const p = document.createElement('p');
    p.className = 'ted-author';
    const strong = document.createElement('strong');
    if (data.name) strong.textContent = data.name; else strong.appendChild(document.createElement('br'));
    p.appendChild(strong);
    p.appendChild(document.createElement('br'));
    if (data.role) p.appendChild(document.createTextNode(data.role));
    if (data.id) p.setAttribute('data-author-id', String(data.id));
    quote.appendChild(p);
    normalizeRoot(this.editable);
    if (data.name && data.role) placeCaret(quote.lastElementChild, true);
    else if (data.name) this.caretToStepDescription(p);
    else this.caretToTitleEnd(strong);
    this.afterChange({ immediate: true });
    return p;
  }

  removeAuthor(quote) {
    const a = quote && quote.querySelector(':scope > p.ted-author');
    if (!a) return;
    this.history.commit();
    a.remove();
    this.afterChange({ immediate: true, focus: quote.lastElementChild });
  }

  /** Авторы сайта: массив или функция → Promise<массив>. */
  loadAuthors(query = '') {
    const src = this.options.authors;
    if (!src) return Promise.resolve(null);
    try { return Promise.resolve(typeof src === 'function' ? src(query) : src).then((l) => (Array.isArray(l) ? l : [])); } catch (e) { return Promise.resolve([]); }
  }

  /** Enter в имени → в должность; Enter в должности → ниже цитаты; Backspace в пустых полях убирает автора. */
  onAuthorKey(e) {
    const r = getRange(this.editable);
    if (!r || !r.collapsed) return false;
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const p = n.closest && n.closest('blockquote > p.ted-author');
    if (!p || !this.editable.contains(p)) return false;
    const title = p.firstElementChild && p.firstElementChild.tagName === 'STRONG' ? p.firstElementChild : null;
    if (!title) return false;
    const inName = title.contains(r.startContainer);
    const nameEmpty = !title.textContent.trim();
    const roleEmpty = !this.stepDescription(p).trim();
    if (e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey) return true;
      if (inName) { this.caretToStepDescription(p); this.updateState(); return true; }
      this.history.commit();
      const q = p.parentNode;
      let next = q.nextElementSibling;
      if (!next || next.tagName !== 'P' || !isEmptyBlock(next)) {
        next = emptyBlock(document);
        q.after(next);
      }
      normalizeRoot(this.editable);
      placeCaret(next);
      this.afterChange({ immediate: true });
      return true;
    }
    // Backspace
    if (inName && nameEmpty && r.startOffset === 0) {
      e.preventDefault();
      if (roleEmpty) this.removeAuthor(p.parentNode);
      return true;
    }
    if (!inName && roleEmpty) {
      const sep = title.nextSibling;
      const d = sep && sep.nextSibling;
      if (d && d.nodeType === 3 && r.startContainer === d && r.startOffset <= (d.data.startsWith(ZWSP) ? 1 : 0)) {
        e.preventDefault();
        this.caretToTitleEnd(title);
        return true;
      }
    }
    return false;
  }

  // -------------------------------------------------------------------------
  // Блок кода: язык по тексту, подсветка в правке, шапка (язык, «Копировать»)
  // -------------------------------------------------------------------------

  /** Язык в шапке для «авто»-блоков определяется по тексту, подсветка в правке рисуется поверх текста. */
  refreshCode() {
    for (const pre of this.editable.querySelectorAll(':scope > pre')) {
      if (!pre.hasAttribute('data-tedui-auto')) continue;
      const text = pre.textContent;
      const d = detectCodeLang(text);
      if (d !== (pre.getAttribute('data-lang') || '')) {
        if (d) pre.setAttribute('data-lang', d); else pre.removeAttribute('data-lang');
      }
    }
    applyEditorHighlight(this.editable, (pre, text) => pre.getAttribute('data-lang') || detectCodeLang(text));
  }

  /** Клик по шапке блока кода: справа — копировать, слева — выбрать язык. */
  onCodeHeadDown(e) {
    if (this.mode !== 'edit' || e.button !== 0 || !e.target || e.target.tagName !== 'PRE' || e.target.parentNode !== this.editable) return;
    const pre = e.target;
    const rect = pre.getBoundingClientRect();
    const head = parseFloat(getComputedStyle(pre, '::before').height) || 36;
    if (e.clientY - rect.top > head) return;
    e.preventDefault();
    if (rect.right - e.clientX <= 52) this.handle.copyText(pre.textContent, 'Код скопирован', 'Не удалось скопировать код');
    else this.handle.openLangMenu(pre);
  }

  onStepsKey(e) {
    const r = getRange(this.editable);
    if (!r || !r.collapsed) return false;
    const li = this.stepItem(r.startContainer);
    if (!li) return false;
    const doc = document;
    const title = li.firstElementChild && li.firstElementChild.tagName === 'STRONG' ? li.firstElementChild : null;
    if (!title) return false;
    const inTitle = title.contains(r.startContainer);
    const titleEmpty = !title.textContent.replace(/​/g, '').trim();
    const descEmpty = !this.stepDescription(li).trim();

    if (e.key === 'Enter') {
      e.preventDefault();
      this.history.commit();
      if (inTitle) {
        if (e.shiftKey) return true;   // заголовок — одна строка
        // ключевые цифры: число не разрезается — Enter просто переводит курсор в подпись
        if (li.parentNode.classList.contains('ted-facts')) {
          this.caretToStepDescription(li);
          this.updateState();
          return true;
        }
        // как в текстовом редакторе — всё после курсора уходит в новый шаг (сайт texted 27.11, 1.0.4; раньше хвост заголовка
        // приклеивался к описанию: «блокТекст…»):
        // курсор в конце заголовка — в описание; в начале непустого — пустой шаг перед этим; в середине — новый шаг после:
        // заголовок — хвост, описание переезжает с ним, у этого шага остаётся начало заголовка и пустое описание
        const tail = doc.createRange();
        tail.setStart(r.startContainer, r.startOffset);
        tail.setEnd(title, title.childNodes.length);
        const tailText = tail.cloneContents().textContent.replace(/​/g, '');
        if (!tailText.trim()) {
          this.caretToStepDescription(li);
          this.updateState();
          return true;
        }
        const head = doc.createRange();
        head.setStart(title, 0);
        head.setEnd(r.startContainer, r.startOffset);
        if (!head.cloneContents().textContent.replace(/​/g, '').trim()) {
          li.before(emptyStepItem(doc));
          normalizeRoot(this.editable);
          const rr = doc.createRange(); rr.setStart(title, 0); rr.collapse(true);
          const s0 = doc.getSelection(); s0.removeAllRanges(); s0.addRange(rr);
          this.afterChange({ immediate: true });
          return true;
        }
        const next = emptyStepItem(doc);
        const frag = tail.extractContents();
        next.firstElementChild.replaceChildren(frag);
        // описание (всё после <br>, кроме вложенного списка) — в новый шаг
        const sep = title.nextSibling;
        const nested = li.querySelector(':scope > ul, :scope > ol');
        if (sep && sep.nodeType === 1 && sep.tagName === 'BR') {
          const moveDesc = doc.createRange();
          moveDesc.setStartAfter(sep);
          if (nested) moveDesc.setEndBefore(nested); else moveDesc.setEnd(li, li.childNodes.length);
          const desc = moveDesc.extractContents();
          if (desc.textContent.replace(/​/g, '').trim()) {
            const zw = next.firstElementChild.nextSibling.nextSibling;
            next.insertBefore(desc, zw);
            if (zw && zw.nodeType === 3 && zw.data === ZWSP) zw.remove();
          }
        }
        li.after(next);
        normalizeRoot(this.editable);
        const rr = doc.createRange(); rr.setStart(next.firstElementChild, 0); rr.collapse(true);
        const s1 = doc.getSelection(); s1.removeAllRanges(); s1.addRange(rr);
        this.afterChange({ immediate: true });
        return true;
      }
      if (e.shiftKey) {
        // перенос строки внутри описания
        doc.execCommand('insertLineBreak');
        return true;
      }
      if (li.parentNode.classList.contains('ted-facts')) {
        // плитки цифр: текст подписи никогда не переезжает в заголовок другой плитки
        const list = li.parentNode;
        if (titleEmpty && descEmpty) {
          // пустая последняя плитка + Enter — выход из блока, как у списков; меньше двух плиток не бывает — тогда плитка остаётся
          if (li === list.lastElementChild) {
            if (list.children.length > 2) li.remove();
            let p = list.nextElementSibling;
            if (!p || p.tagName !== 'P' || !isEmptyBlock(p)) { p = emptyBlock(doc); list.after(p); }
            normalizeRoot(this.editable);
            placeCaret(p);
            this.afterChange({ immediate: true });
          }
          return true;
        }
        const nextCard = li.nextElementSibling;
        if (nextCard && !descEmpty) {
          this.caretToStepTitleEnd(nextCard);
          this.updateState();
          return true;
        }
        // подпись пуста (двойной Enter) или это последняя плитка: новая плитка после текущей
        const fresh = emptyStepItem(doc);
        li.after(fresh);
        normalizeRoot(this.editable);
        this.caretToStepTitleEnd(fresh);
        this.afterChange({ immediate: true });
        return true;
      }
      // курсор в конце описания и ниже есть шаг: просто переходим в его заголовок, новый шаг не создаём
      const nextLi = li.nextElementSibling;
      if (nextLi) {
        const rest = doc.createRange();
        rest.setStart(r.startContainer, r.startOffset);
        rest.setEnd(li, li.childNodes.length);
        if (!rest.cloneContents().textContent.replace(/​/g, '').trim()) {
          this.caretToStepTitleEnd(nextLi);
          this.updateState();
          return true;
        }
      }
      const ol = li.parentNode;
      const isFacts = ol.classList.contains('ted-facts');
      // пустой последний шаг: Enter выходит из блока в новый абзац
      if (titleEmpty && descEmpty && li === ol.lastElementChild && ol.children.length > (isFacts ? 2 : 1)) {
        li.remove();
        const p = emptyBlock(doc);
        ol.after(p);
        normalizeRoot(this.editable);
        placeCaret(p);
        this.afterChange({ immediate: true });
        return true;
      }
      const next = emptyStepItem(doc);
      const tail = doc.createRange();
      tail.setStart(r.startContainer, r.startOffset);
      tail.setEnd(li, li.childNodes.length);
      const hasNested = li.querySelector(':scope > ul, :scope > ol');
      if (hasNested) tail.setEndBefore(hasNested);
      // текст описания после курсора переходит в ОПИСАНИЕ нового шага (с оформлением), курсор — в его пустой заголовок.
      // Раньше хвост становился жирным заголовком, а у пустого описания не оставалось строки — шаги наезжали (сайт 27.11, 1.0.4)
      const frag = tail.extractContents();
      if (frag.textContent.replace(/​/g, '').trim()) {
        const descStart = next.firstElementChild.nextSibling.nextSibling;   // нулевой пробел пустого описания
        next.insertBefore(frag, descStart);
        if (descStart && descStart.nodeType === 3 && descStart.data === ZWSP) descStart.remove();
      }
      li.after(next);
      normalizeRoot(this.editable);
      this.caretToStepTitleEnd(next);
      this.afterChange({ immediate: true });
      return true;
    }

    // Backspace
    if (inTitle) {
      const atStart = r.startOffset === 0 && (r.startContainer === title || r.startContainer === title.firstChild);
      if (!atStart) return false;
      e.preventDefault();
      if (!(titleEmpty && descEmpty)) return true;   // непустой шаг не склеиваем с предыдущим
      if (li.parentNode.classList.contains('ted-facts') && li.parentNode.children.length <= 2) return true;   // меньше двух плиток не бывает
      this.history.commit();
      const ol = li.parentNode;
      const prev = li.previousElementSibling;
      if (!prev) {
        if (ol.children.length > 1) {
          const nextLi = li.nextElementSibling;
          li.remove();
          this.caretToStepTitleEnd(nextLi);
        } else {
          const p = emptyBlock(doc);
          ol.replaceWith(p);
          normalizeRoot(this.editable);
          placeCaret(p);
        }
      } else {
        li.remove();
        this.caretToStepTitleEnd(prev);
        const sep = prev.firstElementChild.nextSibling;
        if (sep && sep.nextSibling && sep.nextSibling.nodeType === 3 && this.stepDescription(prev)) {
          const d = sep.nextSibling;
          const rr = doc.createRange();
          rr.setStart(d, d.data.length);
          rr.collapse(true);
          const sel = document.getSelection();
          sel.removeAllRanges();
          sel.addRange(rr);
        }
      }
      this.afterChange({ immediate: true });
      return true;
    }
    // в описании: у самого начала возвращаемся в заголовок
    const sep = title.nextSibling;
    const d = sep && sep.nextSibling;
    const atDescStart = d && d.nodeType === 3 && r.startContainer === d && r.startOffset <= (d.data.startsWith(ZWSP) ? 1 : 0);
    if (!atDescStart) return false;
    e.preventDefault();
    this.caretToStepTitleEnd(li);
    return true;
  }

  onEnter(e) {
    if (this.maybeMarkdown('enter')) { e.preventDefault(); return; }
    const r = getRange(this.editable);
    if (!r) return;
    const ed = this.editable;
    const block = topBlockOf(ed, r.startContainer);
    const type = blockType(block);

    if (block === ed.firstElementChild && /^(p|h[2-6])$/.test(type) && isAtStart(block, r)) {
      e.preventDefault();
      this.history.commit();
      const blank = emptyBlock(document);
      if (isEmptyBlock(block)) {
        block.replaceWith(blank);
        if (!blank.nextElementSibling) blank.after(emptyBlock(document));
        this.afterChange({ immediate: true, focus: blank.nextElementSibling });
      } else {
        block.before(blank);
        this.afterChange({ immediate: true, focus: block });
      }
      return;
    }

    // блок с цветным фоном: Enter — новая строка внутри плашки (браузер при разбиении абзаца клонировал бы класс фона и размножал плашки);
    // Enter на пустой последней строке — строка убирается и ниже встаёт новый пустой чистый абзац
    if (/^(p|h[2-6])$/.test(type) && /(^|\s)ted-bg-/.test(block.className) && r.collapsed) {
      e.preventDefault();
      this.history.commit();
      if (isEmptyBlock(block)) {
        // пустая плашка + Enter — плашка снимается, остаётся обычный абзац
        for (const c of Array.from(block.classList)) if (/^ted-bg-/.test(c)) block.classList.remove(c);
        if (!block.className) block.removeAttribute('class');
        this.afterChange({ immediate: true, focus: block });
        return;
      }
      const before = document.createRange();
      before.selectNodeContents(block);
      before.setEnd(r.startContainer, r.startOffset);
      const tail = document.createRange();
      tail.selectNodeContents(block);
      tail.setStart(r.startContainer, r.startOffset);
      let lastBefore = before.cloneContents().lastChild;
      while (lastBefore && lastBefore.nodeType === 3 && !lastBefore.data) lastBefore = lastBefore.previousSibling;
      const tailFrag = tail.cloneContents();
      const tailEmpty = !tailFrag.textContent.replace(/\u200b/g, '') && !tailFrag.querySelector('img') && Array.from(tailFrag.querySelectorAll('*')).every((n) => n.nodeName === 'BR');
      if (lastBefore && lastBefore.nodeName === 'BR' && tailEmpty) {
        // курсор на пустой последней строке плашки: убираем её перенос и заглушку и выходим в новый чистый абзац
        const lineBreaks = Array.from(block.querySelectorAll(':scope > br'));
        const beforeBreaks = lineBreaks.filter((b) => r.comparePoint(b, 0) < 0);
        const afterBreaks = lineBreaks.filter((b) => !beforeBreaks.includes(b));
        beforeBreaks[beforeBreaks.length - 1]?.remove();
        afterBreaks.forEach((b) => b.remove());
        if (!block.textContent && !block.querySelector('br, img')) block.appendChild(document.createElement('br'));
        const next = emptyBlock(document);
        block.after(next);
        this.afterChange({ immediate: true, focus: next });
        return;
      }
      document.execCommand('insertLineBreak');
      this.afterChange({ immediate: true });
      return;
    }

    if (type === 'pre') {
      e.preventDefault();
      this.history.commit();
      const before = document.createRange();
      before.selectNodeContents(block);
      before.setEnd(r.startContainer, r.startOffset);
      const after = document.createRange();
      after.selectNodeContents(block);
      after.setStart(r.endContainer, r.endOffset);
      const textBefore = before.toString();
      const textAfter = after.toString();
      if (r.collapsed && /^\n?$/.test(textAfter) && (textBefore.endsWith('\n') || !textBefore)) {
        // Enter на пустой последней строке — выходим из блока кода
        const codeEl = ensureCode(block, document);
        codeEl.textContent = textBefore.replace(/\n$/, '');
        if (!codeEl.textContent) codeEl.appendChild(document.createElement("br"));
        let next = block.nextElementSibling;
        if (!next || !isEmptyBlock(next) || blockType(next) !== 'p') {
          next = emptyBlock(document);
          block.after(next);
        }
        this.afterChange({ immediate: true, focus: next });
        return;
      }
      r.deleteContents();
      const nl = document.createTextNode('\n');
      r.insertNode(nl);
      // в конце блока браузеру нужен ещё один перенос, чтобы показать новую строку
      if (!textAfter) nl.after(document.createTextNode('\n'));
      block.querySelectorAll('br').forEach((br) => br.remove());
      // номера строк — сразу (раньше обновлялись только после ввода символа, проверка 22.11); перенос для показа в конце блока не считается
      if (block.hasAttribute('data-nums')) setNumsAttrs(block, (block.textContent.match(/\n/g) || []).length + (textAfter ? 1 : 0));
      const nr = document.createRange();
      nr.setStartAfter(nl);
      nr.collapse(true);
      const sel = document.getSelection();
      sel.removeAllRanges();
      sel.addRange(nr);
      this.afterChange({ immediate: true });
      return;
    }

    if (/^h[2-6]$/.test(type) && r.collapsed) {
      if (isAtEnd(block, r)) {
        e.preventDefault();
        this.history.commit();
        const p = emptyBlock(document);
        block.after(p);
        this.afterChange({ immediate: true, focus: p });
        return;
      }
      if (isAtStart(block, r) && !isEmptyBlock(block)) {
        e.preventDefault();
        this.history.commit();
        block.before(emptyBlock(document));
        this.afterChange({ immediate: true });
        return;
      }
    }

    if (type === 'blockquote' && r.collapsed) {
      const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
      const p = n.closest('blockquote > p');
      if (p && isEmptyBlock(p)) {
        e.preventDefault();
        this.history.commit();
        p.remove();
        const np = emptyBlock(document);
        block.after(np);
        if (!block.textContent.trim()) block.remove();
        this.afterChange({ immediate: true, focus: np });
        return;
      }
    }

    // Абзац: новая строка — всегда чистый абзац слева (заказчик 23.11): браузер копировал выравнивание, якорь и класс абзаца
    // и продолжал «Код», цвет, жирный из конца строки. Хвост за курсором переносится со своим оформлением — это его текст.
    if (type === 'p' && r.collapsed && block.parentNode) {
      e.preventDefault();
      this.history.commit();
      const p = emptyBlock(document);
      if (isAtStart(block, r) && !isEmptyBlock(block)) {
        block.before(p);
        this.afterChange({ immediate: true });
        return;
      }
      if (!isAtEnd(block, r)) {
        const tail = document.createRange();
        tail.selectNodeContents(block);
        tail.setStart(r.startContainer, r.startOffset);
        const frag = tail.extractContents();
        // пустые обёртки на стыке (<code></code>, <b></b>) не переносим и не оставляем
        const dropEmpty = (root) => root.querySelectorAll('*').forEach((n) => { if (!n.textContent && !n.querySelector('br, img') && !/^(BR|IMG)$/.test(n.nodeName)) n.remove(); });
        dropEmpty(frag);
        dropEmpty(block);
        if (frag.textContent || frag.querySelector('img')) p.replaceChildren(frag);
        if (!block.textContent && !block.querySelector('br, img')) block.appendChild(document.createElement('br'));
        // хвост — тот же текст: цвет текста абзаца уходит с ним (1.0.4); новая пустая строка в конце — чистая (решение 23.11)
        const tc = tcOfBlock(block);
        if (tc && p.textContent) p.classList.add(`ted-tc-${tc}`);
        // курсор в начале абзаца: цвет остаётся у текста, пустая строка выше — чистая (ветка выше)
      }
      block.after(p);
      this.afterChange({ immediate: true, focus: p });
      return;
    }

    // остальное — штатный Enter браузера; фиксируем точку отмены
    this.history.commit();
  }

  onBackspace(e) {
    const r = getRange(this.editable);
    if (!r || !r.collapsed) return;
    const ed = this.editable;
    const block = topBlockOf(ed, r.startContainer);
    if (!block) return;
    const type = blockType(block);

    if (!isAtStart(block, r)) return;

    // заголовок / код / цитата в начале → обычный текст (как в Notion)
    if (/^h[2-6]$/.test(type) || type === 'pre' || type === 'blockquote') {
      e.preventDefault();
      this.history.commit();
      convertBlocks(ed, [block], 'p');
      normalizeRoot(ed);
      this.afterChange({ immediate: true });
      return;
    }

    // перед блоком блок без текста (картинка, линия, HTML-блок): Backspace выделяет его, а не удаляет (проверка 22.11, как в Notion);
    // пустая строка при этом убирается. Второй Backspace удаляет выделенный блок с «Блок удалён · Отменить»
    const prev = block.previousElementSibling;
    const pt = blockType(prev);
    if (pt === 'raw' || isObjectBlock(prev)) {
      e.preventDefault();
      if (isEmptyBlock(block) && block.parentNode === ed) {
        this.history.commit();
        block.remove();
        this.afterChange({ immediate: true });
      }
      this.selectObject(prev);
      return;
    }

    // первый пункт списка в начале → выносим из списка
    if ((type === 'ul' || type === 'ol')) {
      const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
      const li = n.closest('li');
      if (li && li.parentNode === block && li === block.firstElementChild && isAtStart(li, r)) {
        e.preventDefault();
        this.history.commit();
        this.outdent(li);
        this.afterChange({ immediate: true });
      }
    }
  }

  onTab(e) {
    // фокус на кнопке или поле внутри статьи (кнопки плитки галереи, поля товара): Tab переходит к следующему, как обычно
    if (e.target !== this.editable && e.target.closest && e.target.closest('button, input, select, textarea, [contenteditable="false"] [tabindex]')) return;
    const r = getRange(this.editable);
    if (!r) return;
    const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode;
    const block = topBlockOf(this.editable, r.startContainer);
    if (blockType(block) === 'pre') {
      e.preventDefault();
      this.history.commit();
      // табуляция — текстом в месте курсора, курсор после неё (insertText ставил её после курсора: «a», Tab, «b» → «ab⇥», проверка 22.11)
      r.deleteContents();
      const tab = document.createTextNode('\t');
      r.insertNode(tab);
      const after = document.createRange();
      after.setStartAfter(tab);
      after.collapse(true);
      const sel = document.getSelection();
      sel.removeAllRanges();
      sel.addRange(after);
      this.editable.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: '\t' }));
      return;
    }
    const li = n.closest('li');
    // в обычном тексте (абзац, заголовок, цитата, выноска, автор) Tab ничего не делает: курсор не уходит из текста на строку «+»
    if (!li || !this.editable.contains(li)) { e.preventDefault(); return; }
    // плюсы и минусы, шаги, ключевые цифры: вложенности нет — Tab не делает вложенный список и не выносит пункт из карточки
    if (li.closest('ul.ted-proscons, ol.ted-steps, ul.ted-facts')) { e.preventDefault(); return; }
    e.preventDefault();
    this.history.commit();
    if (e.shiftKey) this.outdent(li);
    else this.indent(li);
    this.afterChange({ immediate: true });
  }

  indent(li) {
    const prev = li.previousElementSibling;
    if (!prev) return;
    const list = li.parentNode;
    withMarkers(this.editable, () => {
      let nested = prev.lastElementChild;
      if (!nested || nested.tagName !== list.tagName) {
        nested = document.createElement(list.tagName.toLowerCase());
        prev.appendChild(nested);
      }
      nested.appendChild(li);
    });
  }

  outdent(li) {
    const list = li.parentNode;
    const parentLi = list.parentNode;
    withMarkers(this.editable, () => {
      // пункты после текущего становятся его вложенными
      const rest = [];
      for (let s = li.nextElementSibling; s; s = s.nextElementSibling) rest.push(s);

      if (parentLi && parentLi.tagName === 'LI') {
        if (rest.length) {
          const sub = document.createElement(list.tagName.toLowerCase());
          rest.forEach((x) => sub.appendChild(x));
          li.appendChild(sub);
        }
        parentLi.after(li);
        if (!list.children.length) list.remove();
        return;
      }

      // верхний уровень: пункт превращается в абзац, список делится на два
      const p = document.createElement('p');
      for (const c of Array.from(li.childNodes)) {
        if (c.nodeType === 1 && (c.tagName === 'UL' || c.tagName === 'OL')) continue;
        p.appendChild(c);
      }
      if (!p.firstChild) p.appendChild(document.createElement('br'));
      const nestedLists = Array.from(li.children).filter((c) => c.tagName === 'UL' || c.tagName === 'OL');
      const tail = document.createElement(list.tagName.toLowerCase());
      for (const nl of nestedLists) for (const x of Array.from(nl.children)) tail.appendChild(x);
      rest.forEach((x) => tail.appendChild(x));
      list.after(p);
      if (tail.children.length) p.after(tail);
      li.remove();
      if (!list.children.length) list.remove();
    });
  }

  onPaste(e) {
    // вставка в поле внутри блока (ссылка на видео или картинку, подпись, поля товара) — обычной вставкой браузера в это поле;
    // раньше редактор забирал её себе и клал текст рядом с полем, а поле оставалось пустым (Team, 30.11)
    if (this.fromField(e)) return;
    const cd = e.clipboardData;
    if (!cd) return;
    e.preventDefault();
    const r = getRange(this.editable);
    if (!r) return;
    const html = cd.getData('text/html');
    // вставка из Word / Google Docs — сообщаем, что лишнее форматирование очищено
    if (/mso-|class="?Mso|<o:p/i.test(html)) this.toast('Форматирование Word очищено');
    else if (/docs-internal-guid/i.test(html)) this.toast('Форматирование Google Docs очищено');
    const text = cd.getData('text/plain');
    const block = topBlockOf(this.editable, r.startContainer);
    if (blockType(block) !== 'pre' && !text.trim() && this.blockUis.some((u) => u.pasteFiles && u.pasteFiles(e, block))) return;   // файлы — блоку, который их берёт (медиа)
    // таблица из Excel / Google Таблиц: в пустой абзац — новая таблица, в ячейку — заполнение
    if (blockType(block) !== 'pre' && this.blockUis.some((u) => u.onPaste && u.onPaste(cd, block, r))) return;
    // вставили одну ссылку (заказчик 17.11): она сразу становится ссылкой, а под абзацем — выбор «как показать»
    // (видео, изображение, карточка встраивания). Закрыли выбор — остаётся простая ссылка.
    const url = text.trim();
    const htmlText = html ? (() => { const t = document.createElement('template'); t.innerHTML = html; return t.content.textContent.trim(); })() : '';
    if (blockType(block) !== 'pre' && r.collapsed && /^https?:\/\/\S+$/i.test(url) && (!html || htmlText === url)) {
      this.history.commit();
      const link = h('a', { href: url, text: url, target: this.options.linkBlank ? '_blank' : null, rel: this.options.linkBlank ? 'noopener' : null });
      const range = r.cloneRange();
      range.insertNode(link);
      range.setStartAfter(link);
      range.collapse(true);
      this.editable.focus({ preventScroll: true });
      const selection = document.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      normalizeRoot(this.editable);
      this.afterChange({ immediate: true });
      if (link.isConnected) this.blockUis.some((u) => u.pasteLink && u.pasteLink(url, link, topBlockOf(this.editable, link)));   // «как показать ссылку» (медиа)
      return;
    }
    this.history.commit();

    if (blockType(block) === 'pre') {
      // код вставляем одним текстовым узлом: insertText с переводами строк разбил бы его на отдельные блоки
      const plain = text.replace(/\r\n?/g, '\n');
      const code = ensureCode(block, document);
      if (!code.contains(r.startContainer) || !code.contains(r.endContainer)) { r.selectNodeContents(code); r.collapse(false); }
      r.deleteContents();
      if (!code.textContent) { code.replaceChildren(); r.selectNodeContents(code); r.collapse(true); }
      const node = document.createTextNode(plain);
      r.insertNode(node);
      const nr = document.createRange();
      nr.setStartAfter(node);
      nr.collapse(true);
      const sel = document.getSelection();
      sel.removeAllRanges();
      sel.addRange(nr);
      code.normalize();
      normalizeRoot(this.editable);
      this.afterChange({ immediate: true });
      return;
    }

    // вставили ссылку поверх выделенного текста — делаем ссылку
    if (!html && /^(https?:\/\/|mailto:)\S+$/i.test(text.trim()) && !r.collapsed) {
      document.execCommand('createLink', false, text.trim());
      this.afterChange({ immediate: true });
      return;
    }

    let clean;
    try {
    if (html) {
      clean = this.blankLinks(serializeBlocks(this.restrict(imagesFromRaw(withoutTokens(() => sanitizeHTML(html))))));
    } else if (this.options.markdown !== false && looksLikeMarkdown(text)) {
      // вставили Markdown обычным текстом (из нейросети, заметок, .md): заголовки, списки, таблицы, код — блоками (22.11)
      clean = this.blankLinks(serializeBlocks(this.restrict(imagesFromRaw(withoutTokens(() => sanitizeHTML(markdownToHtml(text)))))));
    } else {
      clean = text
        .replace(/\r\n?/g, '\n')
        .split(/\n{2,}/)
        .map((para) => `<p>${escapeHTML(para).replace(/\n/g, '<br>')}</p>`)
        .join('');
    }
    if (!clean) return;

    // один абзац — вставляем как строку, без разрыва блока
    const tpl = document.createElement('template');
    tpl.innerHTML = clean;
    const kids = tpl.content.children;
    if (kids.length === 1 && kids[0].tagName === 'P') clean = kids[0].innerHTML;

    const mediaBefore = new Set(this.editable.querySelectorAll(`${wrapSelector()}, .ted-ui-raw`));
    if (!document.execCommand('insertHTML', false, clean)) throw new Error('insertHTML');
    // вставленные изображения, галереи и прочие медиа — обычные блоки медиа (раньше становились нередактируемым HTML)
    for (const raw of this.editable.querySelectorAll(':scope > .ted-ui-raw, .ted-ui-host > .ted-ui-raw')) {
      const rd = raw.firstElementChild ? defOf(raw.firstElementChild) : null;   // блок с обёрткой правки (медиа) — обычным блоком
      if (mediaBefore.has(raw) || !rd || !rd.wrap) continue;
      raw.replaceWith(sanitizeNodes([raw.firstElementChild]));
    }
    normalizeRoot(this.editable);
    this.afterChange({ immediate: true });
    this.refreshBlockUis();
    for (const u of this.blockUis) if (u.afterPaste) u.afterPaste(mediaBefore);   // картинки с чужих сайтов — на свой сервер, сжатыми (заказчик 17.11)
    } catch (err) {
      // вставка не удалась (битый буфер, запрет браузера) — не молчим
      this.toast('Не удалось вставить');
    }
  }
}

/**
 * Вставка: одиночная картинка со страницы (<img>, <picture>, чужой <figure> с подписью) — блок «Изображение», а не «сырой» HTML
 * (раньше вставала как есть: без стилей, шире колонки — заказчик 17.11). Дальше её скачивает и сжимает сервер (fetchExternal).
 */
function imagesFromRaw(frag) {
  for (const raw of frag.querySelectorAll('.ted-ui-raw')) {
    const el = raw.firstElementChild;
    if (!el || raw.children.length !== 1) continue;
    for (const d of registeredBlocks()) {
      const made = d.fromRaw ? d.fromRaw(el, document) : null;   // блок забирает элемент себе (blocks/<тип>/<тип>.js → fromRaw)
      if (made) { raw.replaceWith(made); break; }
    }
  }
  return frag;
}

/** Адреса своих файлов в HTML — от блоков, у которых они есть (медиа: blocks/media → filesOf). */
function filesOf(html, base) {
  const out = new Set();
  for (const fn of new Set(registeredBlocks().map((d) => d.filesOf).filter(Boolean))) for (const url of fn(html, base)) out.add(url);
  return out;
}

function normalizeUrl(v) {
  const s = String(v || '').trim();
  if (!s) return '';
  if (/^(https?:|mailto:|tel:|\/|#|\.)/i.test(s)) return s;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return `mailto:${s}`;
  if (/^\+?[\d\s()-]{7,}$/.test(s)) return `tel:${s.replace(/[\s()-]/g, '')}`;
  if (/^[^\s/]+\.[^\s]+/.test(s)) return `https://${s}`;
  return s;
}

function escapeHTML(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ---- resources/js/index.js ----
// Ted — точка входа. Подключение как у TinyMCE:
//
//   Ted.init({ selector: 'textarea.editor', unit: 'vw' });
//
// Возвращает массив редакторов. Один элемент: Ted.create(element, options).


































const VERSION = '1.5.11';

const Ted = {
  version: VERSION,
  Editor,
  createUpload,
  createOpenGraph,
  /** Сайт: подключить плеер из макета к аудио в контенте (родной <audio controls> остаётся для тех, у кого скрипт не загрузился). */
  enhance(root = document) { enhanceAudio(root); },
  hotkeys: HOTKEYS,
  editors: [],

  init(options = {}) {
    const { selector, target, ...rest } = options;
    let els = [];
    if (target) els = [].concat(target);
    else if (selector) els = Array.from(document.querySelectorAll(selector));
    return els.map((el) => this.create(el, rest));
  },

  create(el, options = {}) {
    if (typeof el === 'string') el = document.querySelector(el);
    if (!el) throw new Error('Ted: элемент не найден');
    const existing = this.get(el);
    if (existing) return existing;
    const ed = new Editor(el, options);
    ed.registry = this.editors;
    el.__ted = ed;
    this.editors.push(ed);
    return ed;
  },

  get(el) {
    if (typeof el === 'string') el = document.querySelector(el);
    return (el && el.__ted) || null;
  },

  /** Сменить тему интерфейса у всех редакторов (вызывать при смене темы админки). */
  setTheme(theme) {
    for (const ed of this.editors) ed.setTheme(theme);
  },

  /** Очистить произвольный HTML так же, как это делает редактор. */
  /** Документ списком блоков (JSON) → чистый HTML редактора; { blocks } ограничивает набор, skipped получит неизвестные типы. Типы: Ted.blockJsonTypes. */
  fromBlocks(list, { blocks, skipped } = {}) {
    const html = blocksToHtml(list, skipped || []);
    return Ted.clean(html, { blocks });
  },
  get blockJsonTypes() { return blockJsonTypes(); },
  /** HTML → список блоков JSON (без потерь: что не описать простым текстом — { type: "html", html }). Обратно — Ted.fromBlocks. */
  toBlocks(html) { return htmlToBlocks(Ted.clean(html)); },
  /** Markdown → чистый HTML редактора (# → h2, ## → h3 …, списки, чек-листы, таблицы, код, выноски «> [!NOTE]»). */
  fromMarkdown(md, { blocks } = {}) { return Ted.clean(markdownToHtml(md), { blocks }); },
  /** Сохранённый HTML → Markdown (блоки без прямого аналога — понятным текстом). */
  toMarkdown(html) { return htmlToMarkdown(Ted.clean(html)); },
  /** Свой блок (этап 5): Ted.registerBlock({ type, match, create, clean, … }) — см. resources/js/core/registry.js и blocks/hr. */
  registerBlock(def) { return registerBlock(def); },
  /** Язык интерфейса (22.11): Ted.addLang('de', { 'Русская строка': 'Перевод' }), Ted.setLang('en') — для новых редакторов; у открытого — editor.setLang. */
  addLang(lang, map) { addLang(lang, map); },
  setLang(lang) { return setLang(lang); },
  get lang() { return getLang(); },

  /**
   * Набор (этап 2): Ted.definePreset('news', { blocks: ['p', 'h2', 'image'], mode: 'edit' }) — свой набор в браузере.
   * В CMS свои наборы задаются в ted.config.php → presets: сервер передаёт их в браузер сам и чистит по ним HTML.
   */
  definePreset(name, def) { return definePreset(name, def); },
  /** Базовые наборы: full, mini, text, readonly, docs — { blocks, mode }. */
  presets: PRESETS,
  presetNames() { return presetNames(); },

  /** Очистить произвольный HTML так же, как редактор; { blocks } или { preset } — ещё и привести блоки к разрешённым (запрещённые → текст). */
  clean(html, { blocks, preset } = {}) {
    const doc = document.implementation.createHTMLDocument('');   // очистка вне страницы: картинки не грузятся (30.11)
    const frag = sanitizeHTML(html, doc);
    const set = resolveBlocks(preset || blocks);
    return serializeBlocks(set ? restrictBlocks(frag, set, doc) : frag);
  },

  /** Уничтожить редактор по элементу, селектору или экземпляру (все три способа равнозначны). */
  destroy(el) {
    if (el && typeof el.destroy === 'function' && el.editable) { el.destroy(); return; }
    const ed = this.get(el);
    if (ed) ed.destroy();
  },
};

// выгрузка в JSON полями: описание блока берётся, только если Ted.fromBlocks собирает тот же чистый HTML (29.11)
setJsonCanon((html) => Ted.clean(html));

if (typeof window !== 'undefined') window.Ted = Ted;

})();
