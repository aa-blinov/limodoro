# Limodoro — архитектура

Android-приложение-помодоро без Gradle: один `WebView` + нативный сервис. Логика
разделена на три слоя, ядро чистое и покрыто узкими тестами (TDD).

```
┌──────────────────────────────────────────────────────────┐
│ UI (DOM)          assets/index.html + styles.css          │
├──────────────────────────────────────────────────────────┤
│ Controller        assets/app.js      таймер, настройки,   │
│                                      темы, аудио, статы   │
│                   assets/games.js    114 игр и их реестр  │
│                   assets/boot.js     инициализация        │
├──────────────────────────────────────────────────────────┤
│ Core (pure)       assets/core.js  → window.MonoCore       │
│                   без DOM, без setTimeout, без сети       │
├──────────────────────────────────────────────────────────┤
│ Native            MainActivity.java (WebView + bridge)    │
│                   TimerService.java (foreground-таймер)   │
└──────────────────────────────────────────────────────────┘
```

Скрипты — классические (не ES-модули) и грузятся строго по порядку:
`core.js → app.js → games.js → boot.js`. Это позволяет WebView на старых
устройствах работать без сборщика, а `boot.js` последним включает UI, когда
все части уже определены.

## Принципы

- **Направление зависимостей:** UI → Controller → Core. Core не знает ни о DOM,
  ни о контроллере и грузится первым.
- **Игры изолированы.** Весь код игр (реестр `GAME_DEFS`, вёрстка сетки,
  реализации) вынесен в `games.js` (~7 тыс. строк). Контроллер таймера о играх
  не знает; связь только через `openGame/closeGame`.
- **Чистое ядро.** Всё, что можно выразить функцией без побочных эффектов
  (форматирование, фазы, склонения, даты, паттерны вибрации, обёртка хранилища),
  живёт в `core.js`. Это единственный модуль, который тестируется без jsdom.
- **Единственная точка хранилища.** Контроллер обращается к `localStorage`
  только через `MonoStore` (`MonoCore.makeStorage`). Ошибки `getItem/setItem`
  и битый JSON не пробрасываются наружу — возвращается `null` / no-op.
- **Один источник правды для таймера** — объект `S` (`phase`, `total`,
  `remain`, `endAt`, `running`, `finished`) в `app.js`; ядро лишь помогает
  вычислять переходы.

## Модули

### `assets/core.js` — `MonoCore`

| функция | назначение |
|---|---|
| `fmt(ms)` | `мм:сс`, ceil до секунды, отрицательные → `00:00` |
| `plural(n, one, few, many)` | русские склонения (1 сессия / 2 сессии / 5 сессий) |
| `clamp(v, a, b)` | ограничение диапазона |
| `nextPhaseLogic(phase, cycle, interval, completed)` | следующая фаза помодоро |
| `dateKeyMinus(daysAgo, nowMs)` | ключ `YYYY-MM-DD` со сдвигом; `nowMs` для тестов |
| `HAPTIC` | именованные паттерны вибрации (мс) |
| `scalePattern(pattern, power)` | ослабление силы отклика (0.5 → ×0.8, минимум 4 мс) |
| `makeStorage(backing)` | безопасная обёртка `get/getJSON/set/setJSON/remove` |

Экспорт двойной: `module.exports` для Node-тестов и `window.MonoCore` для WebView.

### `assets/app.js` — контроллер

- **Таймер.** `advance()` / `nextPhase()` вызывают `MonoCore`. Нативный
  `TimerService` держит обратный отсчёт при выключенном экране; JS-тик
  приостанавливается при `document.hidden`, будильник поднимает флаг
  `native_alarm`, чтобы не сработал дважды.
- **Настройки.** `settings` — объект в `localStorage` (`pomo.v2.settings`),
  нормализуется при старте. Кольцо меняет длительность **только текущей**
  сессии, сохранённые значения не трогает.
- **Игры** — отдельная вкладка (`GAME_DEFS`, `GAME_TAGS`, `GAME_INFO`);
  открытие игры ставит таймер на паузу.
- **Хранилище** — только `MonoStore`; сырых `localStorage.*` в контроллере нет.

### `assets/index.html` + `styles.css`

Прослойка представления: разметка и дизайн-токены (`:root`). Стили не содержат
логики; интерактивность только через классы/атрибуты, которыми управляет
контроллер.

### Нативный слой (Java)

- `MainActivity` — контейнер `WebView`, `NativeBridge` (тема, шеринг, импорт
  звука, `buzz`, старт/стоп таймера, `consumeAlarm`).
- `TimerService` — foreground-сервис `specialUse` с wake lock, уведомлением и
  будильником; источник времени при заблокированном экране.

## Тесты

```
tests/core.test.js     node tests/core.test.js      — чистое ядро, без зависимостей
tests/smoke-games.js   NODE_PATH=/tmp/node_modules node tests/smoke-games.js
                       — открывает все 114 игр в jsdom, ловит исключения
```

`tests/smoke-games.js` требует `jsdom` (он установлен в `/tmp/node_modules`).
Он повторяет порядок скриптов приложения: инлайнит `core → app → games → boot`.

## Известные исправленные дефекты

- В `complete()` был случайно продублирован блок `HISTK/history/seedHistory`
  (повторное чтение истории из хранилища прямо в середине завершения фокуса).
  Удалён при разбиении файла.

Правило TDD: новая чистая функция сначала получает падающий тест в
`tests/core.test.js`, затем реализацию в `core.js`, затем подключение в `app.js`.

## Сборка (без Gradle)

```sh
aapt package -f -M AndroidManifest.xml -S res -A assets \
     -I /opt/android-platform34/android-34/android.jar -F build/base.apk
javac -source 8 -target 8 -bootclasspath /opt/android-platform34/android-34/android.jar \
     -d build/classes src/cloud/timer/neo/*.java
/opt/android-bt/android-14/d8 --lib /opt/android-platform34/android-34/android.jar \
     --output build/dex $(find build/classes -name '*.class')
# add classes.dex to the apk, zipalign, sign
apksigner sign --ks keys/keystore.jks build/Pomodoro.apk
```

Пакет — `cloud.timer.neo`, поэтому новые сборки ставятся поверх старых.
