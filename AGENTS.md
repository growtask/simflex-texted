# texted — для нейросетей и разработчиков

Правила для тех, кто ставит texted на сайт или дорабатывает его. Документация для людей — [README.md](README.md)
и [docs/](docs/README.md). Название продукта в документации — **texted**; в коде имена `Ted`, `ted-*`, `ted.js` не меняем.

## 1. Что это и чем не является

texted — блочный редактор статей: `textarea` → блоки → чистый HTML со стандартными тегами (`p`, `h2`, `ul`, `figure`…)
и классами `ted-*`. Не конструктор страниц и не WYSIWYG «по пикселям»: вид на сайте задают стили блоков и переменные
сайта, а не автор.

## 2. Перед работой

- Прочитать документацию по теме ([docs/](docs/README.md)) и все файлы пакета по ней — не только `resources/js/`.
- Открытые вопросы по поведению, разметке и интеграции — согласовать с владельцем проекта до реализации.

## 3. Карта папок

| Папка | Что внутри |
|---|---|
| `resources/js/core/` | ядро: редактор, очистка, история, реестр блоков, Markdown, наборы, язык интерфейса |
| `resources/js/ui/` | общие элементы интерфейса: панель, меню, окна, кнопки, слой взаимодействия (ручки, перетаскивание) |
| `resources/js/site/` | запуск поведения блоков на сайте (`content.js`) |
| `blocks/<тип>/` | блок целиком: `block.json` (описание, общее для браузера и сервера), код, стили сайта и правки, серверная часть (`<Тип>.php`), README, тесты |
| `resources/css/` | токены интерфейса (`ui/tokens.css`), тема блоков (`theme.default.css`), общие стили |
| `resources/lang/` | словари интерфейса (`en.js`) |
| `resources/fonts/`, `tiles/`, `icons/` | шрифты, картинки меню блоков, значки медиа (сборка копирует их в `dist/`) |
| `resources/uf.htaccess` | правила папки файлов (Apache) |
| `src/` | сервер, namespace `Simflex\Texted\` (PSR-4, composer): `Config`, `Sanitizer`, `Presets`, `Blocks`, `MediaStorage`, `OpenGraph`, `RateLimit`, `ServerBlock`, `Exception\AccessDenied` |
| `bin/` | инструменты на PHP: сборка, тесты, демо (`demo/`), снимки, проверка установки (`check.php`) |
| `tests/` | автотесты по наборам: `tests/run.html`; PHP — `tests/php/` (классы — `tests/php/bootstrap.php`: composer или та же раскладка без него) |
| `docs/` | документация |
| `examples/` | демо: `admin.html` (админка), `site.html` (сайт), `docs.html` и др. |
| `dist/` | сборка, самодостаточная: `ted.js`, `ted.css`, `ted.vw.css`, `content.js`, `fonts/`, `tiles/`, `icons/` — сайт и CMS публикуют только её; хранится в git |

## 4. Команды

Инструменты — PHP-скрипты в `bin/`, одинаково на Windows, Linux и macOS; для тестов нужен Chrome, Chromium или Edge
(`TED_BROWSER` — свой путь).

```bash
php bin/build.php                 # сборка dist/
php bin/test.php                  # сборка + все наборы автотестов (браузер без окна) + PHP-проверки
php bin/test.php --full           # + dist/ в git = сборка из исходников, загрузка файлов на демо-сервере
php bin/test.php --suite=blocks   # один набор; --only="слово" — только тесты с этим словом
php bin/demo.php                  # демо с PHP-сервером: examples/admin.html
php bin/snapshot.php css a.txt    # снимок стилей до/после правки CSS (layout — расположение содержимого)
php bin/make-preset-vectors.php   # общие примеры наборов для JS и PHP (после правки блоков или правил наборов)
php bin/check.php                 # проверка установки: PHP, расширения, папка файлов, ffmpeg, настройки
```

Стиль PHP — php-cs-fixer, статический анализ — phpstan (уровень 0) по `src`, `blocks`, `bin`, `tests/php`.

## 5. Как добавить блок

1. Папка `blocks/<тип>/`, `block.json`: `type`, `title`, `menu`, `selector`, `html` (теги и атрибуты для белого списка),
   `degrade` (во что превращается в наборе без него), `jsonExample`.
2. `<тип>.js`: `registerBlock({ match, create, clean, serialize, fromJson, toMarkdown, … })` — поля описаны
   в `resources/js/core/registry.js`. Импорт в исходниках — однострочный; если сборка не смогла его вырезать, она
   останавливается с ошибкой.
3. Стили: `<тип>.site.css` (вид на сайте — только внутри `.ted-content`, только переменные), `<тип>.editor.css` (правка).
4. Поведение на сайте — `<тип>.site.js` через `siteBlock(fn)`; на сервере, если нужно, — класс
   `Simflex\Texted\Blocks\<Тип>` (`ServerBlock`) в `blocks/<тип>/<Тип>.php`.
5. Тест `<тип>.test.js`; блок — в `bin/build.json → blocks`; README блока собирается сборкой.
6. Каждый новый тег, атрибут, схема адреса — вектор в `tests/security-vectors.json`.
7. Ядро не упоминает блок: всё, что ему нужно, — в `block.json` и `<тип>.js` (тест набора `blocks`). Исключения
   перечислены явно: `text: true` — ввод ведёт текстовый движок ядра; `core: [файлы]` — модули ядра, которые ещё ведут
   блок (тест сверяет список). Новое место в ядре для такого блока — только вместе с записью в `core`.
8. Правила превращения блоков в текст (наборы) есть в JS (`resources/js/core/blocks.js`) и PHP (`src/Presets.php`) —
   меняются вместе; после правки — `php bin/make-preset-vectors.php`.

## 6. Вид и стили

- Блоки и интерфейс сделаны по дизайн-системе «Симфлекс АИ»: цвета, шрифты и кнопки — только её токены и компоненты.
  Своих цветов, шрифтов и кнопок не заводим; тест «Цвета только из дизайн-системы» ловит лишние цвета в `dist/ted.css`.
- Прямые цвета — только в `resources/css/ui/tokens.css` (интерфейс, `--ui-*` = переменные админки)
  и `resources/css/theme.default.css` (блоки, переменные сайта); в остальных файлах — только переменные (тест набора
  `styles`). Имена переменных — как в Simflex (`--color-main-…`, `--color-text-icon-…`). `@layer` не используем.
  При перестановке CSS снимки `php bin/snapshot.php css` до и после должны совпасть.
- Каждый блок — во всех состояниях, на ширинах 1000, 860, 768 и 414 px, в светлой и тёмной темах.

## 7. Безопасность

- Код из содержимого статьи никогда не выполняется. Клиентской очистке не доверяем: HTML перед сохранением и выводом
  всегда очищает сервер (`Sanitizer::clean`, через `Config::clean` / `Config::save`). Правила клиента и сервера
  одинаковы; общий набор XSS-векторов — `tests/security-vectors.json`.
- Белые списки — только из `block.json`; JS (`resources/js/core/allowlist.js`) и PHP (`Sanitizer`) одинаковы, тест
  сверяет. Новый тег, атрибут или схема ссылки — в оба белых списка одновременно и вектор в `security-vectors.json`.
- Адреса — только через `urlOk` (`resources/js/core/urls.js` = `Sanitizer::urlOk`, общие примеры
  `tests/security/url-vectors.json`); своих проверок адресов в блоках не заводим.
- Загрузка файлов — только за авторизацией и CSRF CMS; папка файлов (`ted.config.php` → `files.dir`) — вне пакета и
  только данные (`resources/uf.htaccess`). Удаление — только внутри этой папки (тест `tests/php/test-config.php`).

## 8. Консистентность и самопроверка

- Прежде чем делать окно, кнопку, поле, выпадающий список или значок, найди готовый элемент в коде и повтори его: окна — как «Якорь» и «Ссылка» (`ted-ui-pop--link`, шапка с крестиком,
  `ted-ui-input`, `ted-ui-field__hint`, `ted-ui-action--primary/--gray`), маленькие кнопки — `smallButton`
  (Buttons/icon-small, значок 16), отмена загрузки — крестик. Рамки, ручки, кнопки блоков — только слой взаимодействия
  (`resources/js/ui/handle.js`), общие элементы — `resources/js/ui/widgets.js`. Новый вид согласуем отдельно.
- Окна открываются у кнопки, которая их вызвала, и не вылезают за редактор (`align: 'end'` раскрывает окно влево).
- Строки интерфейса — по-русски в коде, переводы — в `resources/lang/*.js`.
- Перед тем как делать «новое», прочитай все файлы пакета по теме, не только `resources/js/`: сайт (`content.js`),
  `examples/`, `src/`, `bin/`. Фича готова, когда работает в редакторе, на сайте (`examples/site.html`) и в режиме
  просмотра.
- Не пропускай пункты задачи. Если проверить что-то нельзя без скачивания или установки — спроси разрешение.
- Для каждой правки интерфейса — тест на поведение, которое нашли вручную.
- Не добавляй от себя то, о чём не просили (форматы файлов, конвертацию, лишние кнопки); расширение задачи согласуй.

## 9. Подключение к CMS

CMS даёт редактору: поле `textarea`, адрес загрузки за своей авторизацией и CSRF (`Config::respondToUpload`), при
желании — файловый менеджер (`pickFile`), каталог товаров (`products`), статьи для встраивания (`articles`), карточки
по ссылке (`opengraph`). Требования — [docs/install.md](docs/install.md). Редактор отдаёт: HTML в поле формы, события
`ted:change`, `ted:mode` на `.ted-ui`. Сервер сохраняет `$ted->save($html, $preset, $canEdit)` и выводит
`$ted->clean($html)`. В Simflex CMS это делает ядро (`Simflex\Core\Admin\Plugins\Editor`).

## 10. API кратко

`Ted.init`, `Ted.get`, `Ted.clean`, `Ted.fromBlocks` / `Ted.toBlocks`, `Ted.fromMarkdown` / `Ted.toMarkdown`,
`Ted.createUpload`, `Ted.registerBlock`, `Ted.definePreset`, `Ted.addLang`; у редактора — `getHTML`, `setHTML`, `save`,
`setMode`, `setTheme`, `setLang`, `setReadOnly`. Сервер — `Simflex\Texted\Config` (`load`, `fromArray`, `clean`,
`save`, `fromJson`, `getClient`, `getClientJson`, `respondToUpload`, `respondToOpenGraph`). Подробно — [docs/api.md](docs/api.md).
Сборка блока из JSON — в браузере `fromJson` в `blocks/<тип>/<тип>.js`, на сервере `blocks/<тип>/<Тип>Json.php`: меняются вместе,
потом `php bin/make-json-vectors.php` (общие примеры `tests/json/vectors.json`). Инструкция для агентов — [docs/agents.md](docs/agents.md).
Несовместимые изменения API (JS `Ted.*`, PHP-классы, разметка `ted-*`) — в `CHANGELOG.md` с разделом «Переход».

## 11. Готово, когда

Сборка; `php bin/test.php` после каждой правки и `php bin/test.php --full` по завершении этапа — без замечаний;
php-cs-fixer и phpstan — без ошибок; проверка в браузере на 1000 / 860 / 768 / 414 px (публичный вывод —
ещё 320 и 3840) в светлой и тёмной теме — в редакторе, на сайте (`examples/site.html`) и в режиме просмотра;
сценарии: загрузка, дублирование, Enter, Undo, перетаскивание.

## 12. Git

- В `master` — через pull request.
- `dist/` хранится в git: после правки исходников — `php bin/build.php` и коммит вместе с ними (`--full` сверяет).

## 13. Чего не делать

- Не добавлять зависимости, Node.js-сборку и внешние сервисы.
- Не править файлы пакета под конкретный сайт — для этого настройки (`ted.config.php`) и переопределения стилей сайта.
- Не заводить свои варианты кнопок, окон, полей и цветов.
- Не ослаблять очистку и белые списки ради удобства.
