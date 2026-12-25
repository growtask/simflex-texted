# Установка и подключение

[← К оглавлению](README.md)

## Быстрый старт

**1. Установите пакет** и опубликуйте папку `dist/` пакета в корень веб-сервера (`vendor/` из браузера недоступен):
в ней всё нужное, стили ссылаются на шрифты, плитки и значки относительно. В Simflex CMS это делает ядро.

```bash
composer require simflex/texted
```

```
/texted/ted.min.js   ← скрипт редактора, сжатый    (vendor/simflex/texted/dist/ted.min.js; ted.js — он же для отладки)
/texted/ted.min.css  ← стили редактора и оформления блоков (ted.css — для отладки)
/texted/ted.vw.css   ← vw-размеры блоков (только для сайтов на vw)
/texted/content.min.js ← поведение блоков на сайте (content.js — для отладки)
/texted/ted.docx.min.js ← выгрузка и загрузка Word, редактор берёт сам по требованию (ted.docx.js — к ted.js)
/texted/fonts/       ← шрифты: InterVariable-core.woff2 (153 КБ, латиница и кириллица), полный Inter — для редких символов
/texted/tiles/       ← картинки для меню блоков (нужны только админке)
/texted/icons/       ← значки медиа (файл, скачать)
```

**2. Подключите в админке** и превратите поле в редактор:

```html
<link rel="stylesheet" href="/texted/ted.min.css">
<script src="/texted/ted.min.js"></script>

<textarea name="content"><?= htmlspecialchars($page['content']) ?></textarea>

<script>
  Ted.init({ selector: 'textarea[name=content]' });
</script>
```

Редактор сам записывает HTML обратно в `textarea`. Форма отправляется как обычно.

**3. Очистите HTML на сервере перед сохранением** (это обязательно, см. [Безопасность](security.md#безопасность-прочитайте-обязательно)):

```php
$clean = Sanitizer::clean($_POST['content']);   // класс загружает автозагрузка composer; сохраняйте и выводите только $clean
```

**Настройки сервера — один файл `ted.config.php`** (необязательно: без него папка файлов — `<корень сайта>/uf`, адрес `/uf`, лимиты по умолчанию). Скопируйте `ted.config.example.php` в свой проект (не в `vendor/`) и передайте путь в `Config::load()` или переменной `TED_CONFIG`; настройки можно задать и массивом — `Config::fromArray()`. В файле: папка файлов на диске и её адрес для браузера (два значения — папка может лежать вне сайта или на CDN), лимиты размеров, ffmpeg, карточки по ссылке вкл./выкл., сайты для блока «iFrame». Ошибка в ключе или значении — понятное сообщение, а не тихое значение по умолчанию.

```php
$ted = Config::load('/var/www/site/ted.config.php');   // путь к настройкам (или переменная TED_CONFIG)
$clean = $ted->clean($_POST['content']);           // то же, что Sanitizer::clean, плюс сайты iFrame из настроек и размеры картинок
$ted->createStorage()->respondToUpload($pagePath);    // маршрут загрузки — после проверки входа и CSRF
```

`$ted->clean()` проставляет `width` и `height` картинкам из папки файлов, у которых их нет (старые статьи): место под фото
занято до загрузки, страница не «прыгает», а ленивая загрузка берёт только картинки у экрана. Читается только заголовок файла
и только внутри `files.dir`.

Браузеру нужна только часть настроек — передайте её в `Ted.init`; путь на диске, ffmpeg и ключи в неё не входят:

```html
<script>Ted.init({ selector: 'textarea[name=content]', server: <?= $ted->getClientJson() ?> });</script>
```

`server` — `{ filesUrl, limits, opengraph, iframeHosts, preset, presets, canEdit }` (набор поля и право — `getClientJson($preset, $canEdit)`, см. «Наборы блоков и право на правку»): по адресу папки редактор узнаёт свои файлы (удаление после сохранения), файл больше лимита не отправляет, при выключенных карточках не предлагает «Встроить карточкой», в «iFrame» принимает только сайты из списка (сервер проверяет то же самое). Проверка настроек и сервера: `php vendor/simflex/texted/bin/check.php ted.config.php`.

**4. Выведите на сайте.** На странице подключите `ted.min.css` (и `ted.vw.css`, если сайт на vw-размерах) и выведите сохранённый HTML внутри контейнера:

```html
<link rel="stylesheet" href="/texted/ted.min.css">
<?= $page['content'] ?>   <!-- уже обёрнут в <div class="ted-content"> -->
```

Поведение блоков на сайте — `<script src="/texted/content.min.js" defer></script>`: аудиоплеер по макету Media/audio, плеер видеоплощадки, вкладки, свёртывание и прогресс «Содержания», копирование кода, «В корзину» у товара, высота iFrame, прокрутка широкой таблицы (подробнее — [Блоки](blocks.md)). Этот файл **собирается** (`php bin/build.php`) по списку `bin/build.json` → `content`: `blocks/media/file-names.js`, `video-link.js`, `audio-player.js`, `resources/js/site/blocks.js`, файлы блоков `blocks/<тип>/<тип>.site.js` и `resources/js/site/content.js`; вручную его не правьте. Без него блоки остаются обычным HTML: родной `<audio controls>`, видео — ссылкой, вкладки — разделами подряд.

`content.js` запускается сам по всем `.ted-content` страницы (кроме редактора). Для содержимого, добавленного позже (подгрузка без перезагрузки страницы), вызовите `window.TedContent.mount(элемент)`; `mount()` без аргумента — снова все `.ted-content`, `mount(элемент, { embed: false })` — видео площадок остаются ссылками.

Посмотреть всё в работе: откройте двойным кликом `examples/index.html` (демо работают прямо с диска, сервер не нужен).

## Скорость загрузки

Админка с редактором скачивает три файла: скрипт, стили и шрифт. Выгрузка и загрузка Word — отдельный файл
`ted.docx.min.js` (`ted.docx.js` у обычной сборки): редактор берёт его из той же папки, что и `ted.min.js`, только когда
выбран пункт «Ещё → Word». Держите его рядом со скриптом, отдельно подключать не нужно.

| Файл | Без сжатия на сервере | gzip | brotli |
|---|---|---|---|
| `ted.min.js` | 560 КБ | 169 КБ | 134 КБ |
| `ted.min.css` | 164 КБ | 27 КБ | 22 КБ |
| `fonts/InterVariable-core.woff2` | 153 КБ | уже сжат | уже сжат |
| **Админка всего** | **877 КБ** | **349 КБ** | **309 КБ** |
| `ted.docx.min.js` — по требованию | 23 КБ | 8 КБ | 7 КБ |
| Сайт: `ted.min.css` + `content.min.js` + шрифт | 332 КБ | 186 КБ | 181 КБ |

До 1.1.3 админка с gzip скачивала около 700 КБ, теперь — около 350. По расчёту для мобильного интернета
(профиль Chrome «Slow 4G», ~200 КБ/с) это ~3,5 с → ~1,8 с при первом открытии; дальше файлы берутся из кэша.

**Включите сжатие на сервере** — без него скрипт весит в 3–4 раза больше. Обычно оно уже включено; проверьте ответ
сервера на `ted.min.js`: в заголовках должно быть `Content-Encoding: gzip` или `br`.

```nginx
# nginx
gzip on;
gzip_types text/css application/javascript;
```

```apache
# Apache (.htaccess)
AddOutputFilterByType DEFLATE text/css application/javascript text/javascript
```

**Кэш.** Файлы меняются только с новой версией пакета, поэтому их можно кэшировать надолго, а при обновлении менять
адрес — добавлять версию: `ted.min.js?v=<?= $version ?>` (в браузере та же версия — `Ted.version`). Редактор передаёт
этот `?v=` и файлу Word.

```nginx
location /texted/ { expires 1y; add_header Cache-Control "public, immutable"; }
```


## Режимы встраивания

| Где используется | Настройки |
|------------------|-----------|
| Админка (редактор в форме) | `previewMode: false`, `onSave`, `autosave: 'ключ'` |
| Редактор во всплывающем окне | `fullscreen: true` — кнопка «Во весь экран» |
| Документация (правка прямо на странице) | набор `docs` (или `mode: 'view'`, `preview: 'inline'`), `onSave` |
| Доступ без права редактирования | сервер: `getClientJson($preset, false)`; без сервера — `readOnly: true` или набор `readonly` |
| Полноэкранный редактор | без настроек |

## Подключение к CMS

**Обычная форма.** `Ted.init({ selector: 'textarea' })` — редактор пишет HTML в `textarea` при каждом изменении, форма отправляется как обычно.
Кнопка «Сохранить» вызывает `form.requestSubmit()`: проверку полей и отправку делает браузер, сообщение об успехе редактор не показывает —
его не за что подтверждать, пока сервер не ответил. Если страница не перезагружается (форма уходит через `fetch`), после ответа сервера вызовите `ed.markSaved()`.

```js
const [ed] = Ted.init({ selector: '#content', autosave: 'page-' + pageId + '-content' });
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch(form.action, { method: 'POST', body: new FormData(form) });
  if (res.ok) ed.markSaved(); else showError();
});
```

**Сохранение через `onSave`.** Функция получает HTML и возвращает `Promise`. Версия считается сохранённой только после его успеха; при отказе
повторный выход в просмотр или «Сохранить» отправит снова. Запросы идут по очереди; один и тот же текст не отправляется дважды, пока запрос идёт.

```js
Ted.init({
  selector: '#content',
  onSave: (html) => fetch('/api/page/12', { method: 'PUT', body: html }).then((r) => { if (!r.ok) throw new Error(r.status); }),
});
```

**Черновик.** `autosave: true` строит ключ из пути страницы и `id` / `name` поля. Если у поля нет ни того ни другого или в одном маршруте открывают разные документы,
ключи совпадут (в консоль выводится предупреждение). Для CMS всегда задавайте явный ключ: `autosave: 'doc-<id документа>-<поле>'`.

**Удаление и повторное создание.** `ed.destroy()`, `Ted.destroy(editor)`, `Ted.destroy(element)` и `Ted.destroy('#селектор')` равнозначны:
снимаются все слушатели и окна, редактор убирается из `Ted.editors`. Повторный вызов безопасен.

**Карточка по ссылке (блок «Встраивание»).** Страницу читает сервер, не браузер. Маршрут CMS — после проверки входа и CSRF:

```php
$ted->respondToOpenGraph();   // тело запроса — JSON { "url": "…" }; ответ — { url, title, text, image, site } или { error }; учитывает opengraph вкл./выкл. и лимит частоты
```

```js
Ted.init({ selector: '#content', server: …, opengraph: Ted.createOpenGraph('/admin/ted/og', { headers: { 'X-CSRF-Token': csrfToken } }) });
```

Без `ted.config.php` — `OpenGraph::respondToRequest($isEnabled = true)` (без лимита частоты).

**Вместо TinyMCE.** Уберите подключение TinyMCE и вызовите `Ted.init` для того же `textarea` — форма и сохранение не меняются.
Старые статьи открываются как есть и при первом сохранении становятся блоками (абзацы, заголовки, списки, таблицы, картинки —
см. [Старые статьи из других редакторов](import-export.md#старые-статьи-из-других-редакторов)). Вывод на сайте — через
`$ted->clean()`: старый HTML очищается по тем же правилам, `ted.css` и `content.js` подключаются к странице.

## PHP-классы

Пространство имён `Simflex\Texted`, классы загружает автозагрузка composer.

| Класс | Методы |
|-------|--------|
| `Config` | `load($file = null)`, `fromArray($values)`; `clean($html, $preset = null)`, `fromJson($blocks, $preset = null, &$skipped)` (статья из JSON, [агенты](agents.md)), `save($html, $preset, $canEdit)`, `isEditable($preset, $canEdit)`; `respondToUpload($pagePath, $preset, $canEdit, $isReferenced = null)`, `respondToOpenGraph()`; `getClient($preset = null, $canEdit = true)`, `getClientJson(…)`; `getPreset($name)`, `getPresets()`; `getLimit($kind)`, `getLimits()`, `getFilesDir()`, `getFilesUrl()`, `imageSize($src)` (размеры своей картинки), `getFfmpeg()`, `isOpenGraphEnabled()`, `getIframeHosts()`, `getRates()`; `createStorage()` → `MediaStorage`, `createRateLimit($kind)` (`upload` / `fetch`) |
| `Sanitizer` | `clean($html, $allowHosts = [], $frameHosts = null, $imageSize = null)` — `$imageSize`: `fn($src) => [ширина, высота] | null` для картинок без размеров (так делает `Config::clean`); `$allowHosts`: свои https-хосты для `iframe` сверх видеоплощадок; `$frameHosts`: сайты блока «iFrame», `null` — любой https (так делает `Config::clean`); `urlOk($value, $kind = 'link')` |
| `MediaStorage` | `new MediaStorage($filesDir, $filesUrl = '/uf', $limits = [], $ffmpeg = 'auto')`; `respondToUpload($pagePath, $isReferenced = null)`; `store($_FILES['file'], $kind, $pagePath, $maxSide = null)`, `storeFromUrl($url, $pagePath)` → `{ url, name, type, size, originalSize, converted, … }`; `deleteFiles($pagePath, $urls, $isReferenced = null)`, `removeUnused($pagePath, $before, $after, $isReferenced = null)` → сколько удалено; `slugify($name)`, `findFfmpeg($path = null)` (статические), `hasFfmpeg()` |
| `OpenGraph` | `respondToRequest($isEnabled = true)`, `fetch($url)` → карточка |
| `Exception\AccessDenied` | Полное имя `Simflex\Texted\Exception\AccessDenied`: нет права на правку (`Config::save`) — ответьте 403 |
