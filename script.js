/* ═══════════════════════════════════════════════════════════════════════
   ДЖАНГО ОСВОБОЖДЁННЫЙ — киновечер в стиле вестерн.
   Угадываем ПЕРСОНАЖЕЙ по кадрам из фильмов.
   Vanilla JS, без зависимостей и сети. Все настройки — ниже, в CONFIG.
   ═══════════════════════════════════════════════════════════════════════ */
'use strict';

/* ═══════════════════════ 1. КОНФИГУРАЦИЯ ═══════════════════════
   Меняйте значения здесь — остальной код трогать не нужно.      */

const CONFIG = {

    /* — Игровой процесс — */
    game: {
        title: 'Джанго освобождённый',        // название игры (шапка, заголовок, вкладка)
        brandLatin: 'Django Unchained',       // декоративная латинская строка под названием
        subtitle: 'Угадай персонажа по кадру — стань легендой салуна!', // подзаголовок на старте
        ornament: '✦ салун «Кинокольт» представляет ✦',            // строка над названием
        rounds: 8,                            // раундов в партии по умолчанию
        roundsMin: 1, roundsMax: 20,          // границы степпера раундов на старте
        countdown: 3,                         // секунд отсчёта перед показом кадров
        countdownMin: 1, countdownMax: 10,    // границы степпера отсчёта
        playerOptions: [2, 3, 4, 5, 6],       // варианты числа игроков (кнопки строятся отсюда)
        defaultPlayers: 4,                    // предвыбранный вариант
        pointsPerWin: 1,                      // очков за победу в раунде
        allowNoWinner: true,                  // кнопка/клавиша «Никто не угадал»
        defaultMode: 'shared',                // режим по умолчанию: 'shared' — общий кадр, 'solo' — личный
        modes: {                              // подписи режимов в меню
            shared: { label: 'Общий кадр', desc: 'все угадывают одного героя' },
            solo:   { label: 'Личный кадр', desc: 'каждый угадывает своего героя' },
        },
        /* Пулевые пробоины: появляются ТОЛЬКО после афиши WANTED */
        holes: {
            min: 4, max: 7,          // отверстий на один кадр
            startDelayMs: 240,       // пауза после начала показа афиши
            staggerMs: 110,          // интервал между отверстиями (быстрая очередь)
            jitterMs: 30,            // случайный разброс интервала
            impactMs: 160,           // длительность удара одного отверстия
            sound: true,             // короткие выстрелы синхронно с очередью
            soundMax: 7,             // максимум выстрелов за залп (один залп на все кадры)
        },
        nameMaxLength: 40,                    // ограничение длины имени игрока
        countdownWord: 'КАДРЫ!',              // слово в конце отсчёта
        readyWord: 'Приготовиться…',          // подпись под цифрами отсчёта
        goWord: 'Называйте героя!',           // подпись в момент показа кадров
        words: {                              // русские склонения: [1, 2–4, 5+]
            player: ['стрелок', 'стрелка', 'стрелков'],
            round:  ['раунд', 'раунда', 'раундов'],
            point:  ['очко', 'очка', 'очков'],
            frame:  ['кадр', 'кадра', 'кадров'],
        },
        rules: [                              // список «Правила салуна» на старте
            'Выберите папку с кадрами из фильмов — имя файла и есть имя персонажа.',
            'После отсчёта появляется кадр. Имена героев скрыты до команды ведущего.',
            'Кто первым назовёт персонажа на экране — тот и молодец: ведущий показывает ответ пробелом.',
            'Ведущий кликает карточку победителя — тому достаётся очко.',
            'Больше всех очков к финалу — тот легенда Дикого Запада.',
        ],
        securityNote: 'Браузер не может сам читать папки на диске — это защита ваших файлов. Нажмите кнопку и укажите папку assets: игра подхватит все подходящие картинки автоматически.',
        filenameNote: 'Имя файла = имя персонажа: django.jpg → «django», king-schultz.webp → «king schultz». Дефисы и подчёркивания заменяются пробелами (отключается в настройках).',
        noWinnerLine: 'Раунд ушёл в закат без победителя…',
        victoryLines: [                       // случайная победная реплика в финале
            'Быстрее своей тени! Салун аплодирует стоя.',
            'За такого знатока героев сам Джанго снял бы шляпу.',
            'Узнаёт персонажей в лицо — гроза всех салунов!',
            'Гробовщик остался без работы: победа чистая!',
        ],
        tieLine: 'Ничья! Несколько стволов делят одну славу — салун гуляет за всех.',
        zeroLine: 'Никто не разжился очками… Перекати-поле прокатилось по салуну. Реванш?',
        errors: {
            noImages: 'В выбранной папке нет поддерживаемых картинок (JPG, PNG, WebP, GIF).',
            allFailed: 'Не удалось прочитать ни одного кадра. Проверьте файлы.',
            someFailed: 'Часть кадров не читается и будет пропущена: {n}',
            allDead: 'Все кадры перестали читаться. Игра возвращает вас в меню.',
            fewImages: 'Кадров меньше, чем стрелков, — в раунде возможны повторы.',
            keepPrevious: 'Новые кадры не читаются — прежняя коллекция сохранена.',
            emptyKeepPrevious: 'В выбранной папке нет поддерживаемых картинок — прежняя коллекция сохранена.',
            loadingBusy: 'Кадры ещё читаются — дождитесь окончания загрузки.',
            dupeName: 'Имена совпадают — добавлен номер, чтобы различать игроков.',
        },
        hints: {
            earlyClick: 'Сначала покажите ответ — клавиша Пробел.',
            alreadyRevealed: 'Ответ уже показан — выберите победителя кликом или клавишами 1–6.',
            loading: 'Читаем кадры… Старт станет доступен после проверки.',
            // Режим «несколько победителей» (только текущий раунд)
            multiSelect: 'Отметьте всех, кто угадал, затем нажмите «Засчитать победителей».',
            multiCount: 'Отмечено: {n}. Нажмите «Засчитать победителей».',
            clearSelectionFirst: 'Сначала снимите отметки с игроков или засчитайте победителей.',
        },
    },

    /* — Файлы и имена персонажей — */
    files: {
        extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'avif'], // поддерживаемые расширения
        prettify: true,          // заменять «-» и «_» пробелами в именах персонажей
        capitalize: false,       // делать первую букву имени заглавной
        thumbLimit: 8,           // сколько миниатюр показывать на старте
        loadTimeoutMs: 15000,    // таймаут чтения одного файла
    },

    /* — Горячие клавиши (e.code — работает в любой раскладке) — */
    shortcuts: {
        reveal:   { codes: ['Space'],                 label: 'Пробел' },
        next:     { codes: ['Enter', 'NumpadEnter'],  label: 'Enter' },
        noWinner: { codes: ['Digit0', 'Numpad0'],     label: '0' },
        winners:  { prefixes: ['Digit', 'Numpad'],    label: '1–6' }, // номера игроков
        mute:     { codes: ['KeyM'],                  label: 'M' },
        exit:     { codes: ['Escape'],                label: 'Esc' },
    },

    /* — Генератор погонял: шаблоны + банки слов (все слова согласованы) — */
    names: {
        templates: [
            '{adjM} {nounM}',                       // Бешеный Кактус
            '{title} {adjM} {nounM}',               // Доктор Кровавый Самовар
            '{title} {adjFGen} {nounFGen}',         // Барон Дырявой Кобуры
            '{epithet} {adjPlGen} {nounPlGen}',     // Гроза Пыльных Дорог
            '{title} {nounM}',                      // Профессор Тушканчик
            '{nounM} по прозвищу {adjM}',           // Гриф по прозвищу Бешеный
        ],
        words: {
            adjM: ['Бешеный','Кривой','Сонный','Пыльный','Ржавый','Грозный','Беспощадный','Хмурый','Шальной','Дерзкий','Лихой','Тихий','Косой','Хромой','Везучий','Голодный','Весёлый','Мрачный','Усатый','Беззубый','Одноглазый','Кровавый','Лютый','Медный'],
            nounM: ['Кактус','Ковбой','Бизон','Гробовщик','Бандит','Койот','Мустанг','Стервятник','Самовар','Тушканчик','Сапог','Суслик','Хорёк','Гриф','Мясник','Золотоискатель','Дилижанс','Револьвер','Шериф','Пророк'],
            title: ['Шериф','Доктор','Барон','Капитан','Профессор','Судья','Проповедник','Генерал','Мистер','Отец','Граф','Казначей'],
            adjFGen: ['Дырявой','Пыльной','Ржавой','Кровавой','Сонной','Кривой','Шальной','Гремучей','Забытой','Последней','Хромой','Везучей','Медной','Голодной'],
            nounFGen: ['Кобуры','Подковы','Сковородки','Подтяжки','Шпоры','Телеги','Бочки','Лопаты','Гармошки','Катушки','Лампы','Тропы','Змеи','Пули'],
            epithet: ['Гроза','Ужас','Кошмар','Легенда','Погибель','Кумир','Пожар','Наказание'],
            adjPlGen: ['Пыльных','Диких','Ржавых','Кровавых','Сонных','Забытых','Гремучих','Шальных','Медных','Голодных','Кривых','Последних'],
            nounPlGen: ['Дорог','Прерий','Салунов','Кактусов','Каньонов','Дилижансов','Бизонов','Ковбоев','Самоваров','Гробов','Подков','Закатов','Перестрелок','Миражей'],
        },
        suffixes: ['Младший', 'Старший', 'Третий', 'Четвёртый', 'Пятый', 'Шестой', 'Седьмой', 'Восьмой', 'Девятый'], // если все комбинации заняты
        maxAttempts: 60,          // попыток подобрать уникальное погоняло
    },

    /* — Тема: цвета и шрифты (становятся CSS-переменными) — */
    theme: {
        colors: {
            wood900: '#140b06', wood800: '#1f1209', wood700: '#2b1a0e',
            wood600: '#3a2414', wood500: '#4a2f1a',
            parchment: '#ead9b0', parchmentDeep: '#d8c28e', ink: '#2a1c10',
            cream: '#f6ecd4',
            brass: '#c9973b', brassBright: '#f0c05a', brassDim: '#8a6a2f',
            blood: '#a3212b', bloodBright: '#e04338',
            cactus: '#6f9b3f', steel: '#5b87a6', amber: '#e0a32e',
            danger: '#d64541', smoke: '#9b8a72', night: '#0c0703',
        },
        fonts: {
            // Вестерн-набор с офлайн-запасом: Georgia гарантированно есть везде и знает кириллицу
            display: '"Playbill","Rockwell","Clarendon","Bookman Old Style","Copperplate",Georgia,"Times New Roman",serif',
            body: 'Georgia,"Palatino Linotype","Book Antiqua","Times New Roman",serif',
            mono: '"Courier New",Courier,monospace',
        },
    },

    /* — Анимации и эффекты — */
    animation: {
        screenMs: 450,        // вход экрана
        dealMs: 420,          // «раздача» карточек игроков
        revealMs: 650,        // разворот афиши WANTED
        winnerMs: 900,        // пульс победителя
        flashMs: 450,         // вспышка при показе кадров
        cdPulseMs: 900,       // пульс цифры отсчёта
        cdWordMs: 550,        // пауза на слове «КАДРЫ!» перед показом
        revealStaggerMs: 80,  // каскад афиш по кадрам
        dustCount: 60,        // пылинок в воздухе
        confettiWin: 70,      // конфетти за победу в раунде
        confettiFinal: 170,   // конфетти в финале
    },

    /* — Раскладка — */
    layout: {
        hudHeight: 60,          // высота верхней панели, px
        actionHeight: 88,       // мин. высота панели ведущего, px
        gap: 14,                // зазор между карточками, px
        pagePad: 18,            // поля страницы, px
        radius: 12,             // скругление карточек, px
        maxColumns: 4,          // максимум карточек в ряду
        minPanelWidth: 230,     // желаемая мин. ширина карточки, px
        minPanelHeight: 210,    // желаемая мин. высота карточки, px
        targetPanelAspect: 1.0, // идеальное отношение ширины карточки к высоте
    },

    /* — Звук (синтезируется WebAudio, файлов нет) — */
    sound: {
        enabled: true,   // звук включён по умолчанию; кнопка «Звук» сверху глушит всё
        volume: 0.45,    // общая громкость 0…1
    },
};

/* ═══════════════════════ 2. УТИЛИТЫ ═══════════════════════ */

const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[randInt(arr.length)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
}
function plural(n, forms) {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
}
const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ═══════════════════════ 3. ТЕМА → CSS-ПЕРЕМЕННЫЕ ═══════════════════════ */

function applyTheme() {
    const c = CONFIG.theme.colors, f = CONFIG.theme.fonts,
        a = CONFIG.animation, l = CONFIG.layout, h = CONFIG.game.holes,
        s = document.documentElement.style;
    const map = {
        '--wood-900': c.wood900, '--wood-800': c.wood800, '--wood-700': c.wood700,
        '--wood-600': c.wood600, '--wood-500': c.wood500,
        '--parchment': c.parchment, '--parchment-deep': c.parchmentDeep, '--ink': c.ink,
        '--cream': c.cream, '--brass': c.brass, '--brass-bright': c.brassBright, '--brass-dim': c.brassDim,
        '--blood': c.blood, '--blood-bright': c.bloodBright, '--cactus': c.cactus,
        '--steel': c.steel, '--amber': c.amber, '--danger': c.danger, '--smoke': c.smoke, '--night': c.night,
        '--font-display': f.display, '--font-body': f.body, '--font-mono': f.mono,
        '--dur-screen': a.screenMs + 'ms', '--dur-deal': a.dealMs + 'ms',
        '--dur-reveal': a.revealMs + 'ms', '--dur-winner': a.winnerMs + 'ms',
        '--dur-flash': a.flashMs + 'ms', '--dur-cdpulse': a.cdPulseMs + 'ms',
        '--dur-hole': h.impactMs + 'ms',
        '--hud-h': l.hudHeight + 'px', '--action-h': l.actionHeight + 'px',
        '--gap': l.gap + 'px', '--pad': l.pagePad + 'px', '--radius': l.radius + 'px',
    };
    for (const [k, v] of Object.entries(map)) s.setProperty(k, v);
}

/* ═══════════════════════ 4. СОСТОЯНИЕ ═══════════════════════ */

const state = {
    phase: 'menu',            // menu | players | countdown | guessing | revealed | resolved | finished
    settings: {
        rounds: CONFIG.game.rounds,
        countdown: CONFIG.game.countdown,
        prettify: CONFIG.files.prettify,
        mode: CONFIG.game.defaultMode,        // 'shared' | 'solo'
    },
    images: [],               // {file, base, url, dead} — base = имя персонажа из имени файла
    imagesLoading: false,     // идёт чтение новой коллекции — старт заблокирован
    bag: [],                  // «мешок» перемешанных кадров без повторов
    lastDrawn: null,
    playerCount: CONFIG.game.defaultPlayers,
    rosterNames: [],          // имена игроков: переживают смену настроек и экрана
    players: [],              // {index, name, score, el, [img, frame, wanted, answer, scoreEl, scoreVal, cta], item}
    round: 0, totalRounds: CONFIG.game.rounds,
    roundWinner: null,
    roundWinners: [],         // индексы победителей раунда (1 или несколько)
    multiWinner: false,       // чекбокс «несколько победителей» — только текущий раунд
    multiSelected: [],        // временные отметки игроков до подтверждения
    sharedItem: null,         // общий кадр раунда (режим 'shared')
    sharedEls: null,          // DOM-элементы общей сцены (режим 'shared')
    timers: [],
    layoutSig: '',
    selectionToken: 0,
};

function schedule(fn, ms) { const id = setTimeout(fn, ms); state.timers.push(id); return id; }
function clearTimers() { state.timers.forEach(clearTimeout); state.timers = []; }

/* ═══════════════════════ 5. ЗВУК (WebAudio-синтез) ═══════════════════════ */

const Sound = {
    ctx: null, master: null, noiseBuf: null,
    muted: !CONFIG.sound.enabled,
    supported: ('AudioContext' in window) || ('webkitAudioContext' in window),

    ensure() {
        if (!this.supported) return false;
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AC();
            this.master = this.ctx.createGain();
            this.master.gain.value = this.muted ? 0 : CONFIG.sound.volume;
            this.master.connect(this.ctx.destination);
            const len = this.ctx.sampleRate;
            this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
            const d = this.noiseBuf.getChannelData(0);
            for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        }
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return true;
    },
    setMuted(m) {
        this.muted = m;
        if (this.master) this.master.gain.setTargetAtTime(m ? 0 : CONFIG.sound.volume, this.ctx.currentTime, 0.02);
        updateSoundButton();
    },
    tone(o) {
        const c = this.ctx, t0 = c.currentTime + (o.at || 0), d = o.d || 0.2;
        const osc = c.createOscillator(), g = c.createGain();
        osc.type = o.type || 'sine';
        osc.frequency.setValueAtTime(o.f, t0);
        if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, o.f + o.slide), t0 + d);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(o.v || 0.3, t0 + (o.a || 0.008));
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        osc.connect(g); g.connect(this.master);
        osc.start(t0); osc.stop(t0 + d + 0.05);
    },
    noise(o) {
        const c = this.ctx, t0 = c.currentTime + (o.at || 0), d = o.d || 0.2;
        const src = c.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
        const fl = c.createBiquadFilter(); fl.type = o.type || 'lowpass'; fl.frequency.value = o.f || 1000; fl.Q.value = o.q || 0.8;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(o.v || 0.3, t0 + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        src.connect(fl); fl.connect(g); g.connect(this.master);
        src.start(t0); src.stop(t0 + d + 0.05);
    },
    play(name) {
        if (this.muted || !this.ensure()) return;
        switch (name) {
            case 'tick':   this.tone({ f: 880, type: 'square', d: 0.06, v: 0.14 }); this.noise({ type: 'highpass', f: 2200, d: 0.04, v: 0.1 }); break;
            case 'go':     this.noise({ f: 900, d: 0.35, v: 0.8 }); this.noise({ type: 'highpass', f: 3000, d: 0.08, v: 0.45 }); this.tone({ f: 130, d: 0.28, v: 0.5, slide: -70 }); break;
            case 'reveal': this.noise({ type: 'highpass', f: 2600, d: 0.12, v: 0.5 }); this.tone({ f: 220, type: 'triangle', d: 0.3, v: 0.3, slide: -90 }); break;
            case 'shot':   this.noise({ type: 'highpass', f: 1900, d: 0.05, v: 0.2 }); this.noise({ f: 1100, d: 0.11, v: 0.16 }); this.tone({ f: 190, type: 'triangle', d: 0.09, v: 0.12, slide: -120 }); break;
            case 'win':    [660, 880, 1320].forEach((f, i) => this.tone({ f, at: i * 0.09, d: 0.3, v: 0.28 })); this.noise({ type: 'highpass', f: 6000, d: 0.22, v: 0.12, at: 0.1 }); break;
            case 'nope':   this.tone({ f: 190, type: 'triangle', d: 0.25, v: 0.3 }); this.tone({ f: 130, type: 'triangle', at: 0.22, d: 0.4, v: 0.3, slide: -35 }); break;
            case 'next':   this.noise({ f: 600, d: 0.06, v: 0.3 }); this.noise({ f: 500, d: 0.06, v: 0.26, at: 0.12 }); break;
            case 'click':  this.tone({ f: 520, type: 'square', d: 0.05, v: 0.1 }); break;
            case 'victory': {
                const mel = [[392, 0], [523, 0.13], [659, 0.26], [784, 0.39], [659, 0.62], [784, 0.75], [1046, 0.95]];
                mel.forEach(([f, at]) => { this.tone({ f, type: 'triangle', at, d: 0.24, v: 0.3 }); this.tone({ f: f / 2, type: 'square', at, d: 0.22, v: 0.07 }); });
                this.noise({ type: 'highpass', f: 4000, d: 0.12, v: 0.18, at: 0.39 });
                this.noise({ type: 'highpass', f: 4000, d: 0.2, v: 0.2, at: 0.95 });
                break;
            }
        }
    },
};

function updateSoundButton() {
    const btn = $('btn-sound');
    btn.classList.toggle('muted', Sound.muted);
    btn.setAttribute('aria-pressed', String(!Sound.muted));
    $('sound-label').textContent = Sound.muted ? 'Звук: выкл' : 'Звук: вкл';
    btn.title = Sound.muted ? 'Включить звук (M)' : 'Выключить звук (M)';
}
function toggleSound() {
    Sound.setMuted(!Sound.muted);
    if (!Sound.muted) Sound.play('click');
    toast(Sound.muted ? 'Звук выключен' : 'Звук включён', 'info');
}

/* ═══════════════════════ 6. ПЫЛЬ И КОНФЕТТИ (canvas) ═══════════════════════ */

const FX = {
    dust: null, conf: null, dctx: null, cctx: null,
    w: 0, h: 0, motes: [], sparks: [], raf: 0, last: 0, running: false,

    init() {
        this.dust = $('fx-dust'); this.conf = $('fx-confetti');
        this.dctx = this.dust.getContext('2d'); this.cctx = this.conf.getContext('2d');
        this.resize();
        for (let i = 0; i < CONFIG.animation.dustCount; i++) {
            this.motes.push({ x: rand(0, this.w), y: rand(0, this.h), r: rand(0.6, 2.2), vx: rand(3, 11), vy: rand(-4, 2), ph: rand(0, 6.28), a: rand(0.12, 0.4) });
        }
        this.start();
        document.addEventListener('visibilitychange', () => { document.hidden ? this.stop() : this.start(); });
    },
    resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        this.w = window.innerWidth; this.h = window.innerHeight;
        [this.dust, this.conf].forEach((cv) => { cv.width = this.w * dpr; cv.height = this.h * dpr; });
        this.dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },
    start() { if (this.running) return; this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.loop(t)); },
    stop() { this.running = false; cancelAnimationFrame(this.raf); },
    loop(ts) {
        if (!this.running) return;
        const dt = Math.min(0.05, (ts - this.last) / 1000); this.last = ts;
        const d = this.dctx;
        d.clearRect(0, 0, this.w, this.h);
        for (const m of this.motes) {
            if (!REDUCED) {
                m.x += m.vx * dt; m.y += (m.vy + Math.sin(ts / 1400 + m.ph) * 3) * dt;
                if (m.x > this.w + 4) m.x = -4; if (m.y < -4) m.y = this.h + 4; if (m.y > this.h + 4) m.y = -4;
            }
            const tw = 0.6 + 0.4 * Math.sin(ts / 900 + m.ph);
            d.globalAlpha = m.a * tw;
            d.fillStyle = '#f0c05a';
            d.beginPath(); d.arc(m.x, m.y, m.r, 0, 6.283); d.fill();
        }
        d.globalAlpha = 1;
        const c = this.cctx;
        c.clearRect(0, 0, this.w, this.h);
        if (this.sparks.length) {
            const keep = [];
            for (const p of this.sparks) {
                p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.life -= p.decay * dt;
                if (p.life <= 0 || p.y > this.h + 30) continue;
                keep.push(p);
                c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = clamp(p.life, 0, 1); c.fillStyle = p.color;
                if (p.shape === 'star') {
                    c.beginPath();
                    for (let i = 0; i < 10; i++) { const r = i % 2 ? p.size * 0.45 : p.size, an = (Math.PI / 5) * i - Math.PI / 2; c[i ? 'lineTo' : 'moveTo'](Math.cos(an) * r, Math.sin(an) * r); }
                    c.closePath(); c.fill();
                } else c.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
                c.restore();
            }
            this.sparks = keep;
        }
        this.raf = requestAnimationFrame((t) => this.loop(t));
    },
    burst(x, y, count, power) {
        if (REDUCED) return;
        const c = CONFIG.theme.colors;
        const colors = [c.brassBright, c.bloodBright, c.cream, c.cactus, c.steel];
        for (let i = 0; i < count; i++) {
            this.sparks.push({
                x, y, vx: rand(-1, 1) * power, vy: rand(-1.6, -0.2) * power,
                rot: rand(0, 6.28), vr: rand(-7, 7), life: 1, decay: rand(0.7, 1.3),
                size: rand(4, 9), color: pick(colors), shape: Math.random() < 0.4 ? 'star' : 'rect',
            });
        }
        if (this.sparks.length > 700) this.sparks.splice(0, this.sparks.length - 700);
    },
};

/* ═══════════════════════ 7. ТОСТЫ ═══════════════════════ */

const toastThrottle = {};
function toast(text, type = 'info') {
    const zone = $('toast-zone');
    while (zone.children.length >= 3) zone.firstChild.remove();
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = text;
    zone.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 3600);
}
function toastOnce(key, text, type) {
    const now = Date.now();
    if (toastThrottle[key] && now - toastThrottle[key] < 2500) return;
    toastThrottle[key] = now; toast(text, type);
}
function clearToasts() { $('toast-zone').innerHTML = ''; }

/* ═══════════════════════ 8. ГЕНЕРАТОР ПОГОНЯЛ ═══════════════════════ */

function buildName() {
    const N = CONFIG.names;
    return pick(N.templates).replace(/\{(\w+)\}/g, (_, tok) => {
        const bank = N.words[tok.replace(/\d+$/, '')];
        return pick(bank);
    });
}
function uniqueName(used) {
    const N = CONFIG.names;
    let name = '', tries = 0;
    do { name = buildName(); tries++; } while (used.has(name) && tries < N.maxAttempts);
    if (used.has(name)) {
        const base = name;
        // Суффиксы перебираются один раз, без зацикливания по модулю.
        let s = 0;
        while (s < N.suffixes.length && used.has(name)) { name = base + ' ' + N.suffixes[s]; s++; }
        // Все суффиксы заняты (или список пуст) — числовой суффикс гарантированно свободен.
        if (used.has(name)) { let n = 2; do { name = base + ' №' + n; n++; } while (used.has(name)); }
    }
    used.add(name);
    return name;
}
function generateNames(count) {
    const used = new Set(), out = [];
    for (let i = 0; i < count; i++) out.push(uniqueName(used));
    return out;
}

/* ═══════════════════════ 9. КОЛЛЕКЦИЯ КАДРОВ ═══════════════════════ */

const supportsDir = 'webkitdirectory' in document.createElement('input');

function extOf(name) { const i = name.lastIndexOf('.'); return i < 0 ? '' : name.slice(i + 1).toLowerCase(); }
/* Имя персонажа берётся из имени файла. */
function formatTitle(item) {
    let t = item.base;
    if (state.settings.prettify) t = t.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (CONFIG.files.capitalize && t) t = t[0].toUpperCase() + t.slice(1);
    return t;
}
function aliveImages() { return state.images.filter((it) => !it.dead); }

function setAssetsStatus(text, cls) {
    const el = $('assets-status');
    el.textContent = text;
    el.className = 'assets-status' + (cls ? ' ' + cls : '');
}

function loadItem(item) {
    return new Promise((resolve) => {
        const img = new Image();
        const timer = setTimeout(() => { img.src = ''; resolve(false); }, CONFIG.files.loadTimeoutMs);
        img.onload = () => { clearTimeout(timer); resolve(true); };
        img.onerror = () => { clearTimeout(timer); resolve(false); };
        img.src = item.url;
    });
}

/* Транзакционная замена коллекции.
   Новая коллекция читается отдельно; старая отзывается только после
   успешного коммита. Если все новые кадры битые — откат и прежняя
   коллекция остаётся в игре.
   На время чтения state.imagesLoading = true — старт заблокирован. */
async function handleFiles(fileList) {
    const token = ++state.selectionToken;
    const files = Array.from(fileList).filter((f) => f.name && !f.name.startsWith('.') && CONFIG.files.extensions.includes(extOf(f.name)));

    if (!files.length) {
        state.imagesLoading = false;
        if (aliveImages().length) {
            setAssetsStatus(CONFIG.game.errors.emptyKeepPrevious, 'warn');
            toast(CONFIG.game.errors.emptyKeepPrevious, 'warn');
        } else {
            setAssetsStatus(CONFIG.game.errors.noImages, 'error');
            toast(CONFIG.game.errors.noImages, 'error');
        }
        refreshStartUI();
        return;
    }

    files.sort((a, b) => a.name.localeCompare(b.name, 'ru', { numeric: true, sensitivity: 'base' }));
    state.imagesLoading = true;
    setAssetsStatus('Читаем кадры… (' + files.length + ')', 'loading');
    refreshStartUI();
    Sound.play('click');

    const items = files.map((f) => ({
        file: f,
        base: f.name.slice(0, f.name.lastIndexOf('.')),
        url: URL.createObjectURL(f),
        dead: false,
    }));
    // Любой сбой чтения трактуется как «кадр не прочитан» (false), а не как rejection:
    // Promise.all не может упасть, и штатный откат ниже освободит URL и снимет флаг.
    const results = await Promise.all(items.map((it) => loadItem(it).catch(() => false)));

    // Устаревшая операция: её результаты не коммитим, URL освобождаем.
    // Флаг загрузки не трогаем — им владеет более новая операция.
    if (token !== state.selectionToken) {
        items.forEach((it) => URL.revokeObjectURL(it.url));
        return;
    }

    items.forEach((it, i) => { it.dead = !results[i]; });
    const alive = items.filter((it) => !it.dead);
    const failed = items.length - alive.length;

    if (!alive.length) {
        // Откат: рабочая коллекция не тронута, временные URL новой — освобождены.
        items.forEach((it) => URL.revokeObjectURL(it.url));
        state.imagesLoading = false;
        if (aliveImages().length) {
            setAssetsStatus(CONFIG.game.errors.keepPrevious, 'warn');
            toast(CONFIG.game.errors.keepPrevious, 'warn');
        } else {
            setAssetsStatus(CONFIG.game.errors.allFailed, 'error');
            toast(CONFIG.game.errors.allFailed, 'error');
        }
        refreshStartUI();
        return;
    }

    // Коммит: хотя бы один новый кадр прочитан. Старые URL отзываем
    // только теперь, когда на них больше никто не ссылается.
    const old = state.images;
    state.images = items;
    state.bag = []; state.lastDrawn = null;
    old.forEach((it) => URL.revokeObjectURL(it.url));
    state.imagesLoading = false;

    const w = CONFIG.game.words.frame;
    let msg = 'Загружено: ' + alive.length + ' ' + plural(alive.length, w);
    if (failed) msg += ' · пропущено: ' + failed;
    if (alive.length < Math.min(...CONFIG.game.playerOptions)) msg += ' · кадров мало, возможны повторы';
    setAssetsStatus(msg, failed ? 'warn' : 'ok');
    toast('Кадры на столе: ' + alive.length + ' ' + plural(alive.length, w), 'success');
    if (failed) toast(CONFIG.game.errors.someFailed.replace('{n}', failed), 'warn');
    renderThumbs();
    refreshStartUI();
}

function renderThumbs() {
    const strip = $('thumb-strip');
    strip.innerHTML = '';
    const alive = aliveImages();
    if (!alive.length) { strip.hidden = true; return; }
    strip.hidden = false;
    alive.slice(0, CONFIG.files.thumbLimit).forEach((it, i) => {
        const img = document.createElement('img');
        img.src = it.url; img.alt = ''; img.style.animationDelay = (i * 50) + 'ms';
        strip.appendChild(img);
    });
    if (alive.length > CONFIG.files.thumbLimit) {
        const more = document.createElement('span');
        more.className = 'thumb-more';
        more.textContent = '+' + (alive.length - CONFIG.files.thumbLimit);
        strip.appendChild(more);
    }
}

/* «Мешок» без повторов: уникальные кадры в раунде, без повторов между
   раундами, пока коллекция не исчерпана; затем — новая перетасовка. */
function drawImages(n) {
    const pool = aliveImages(), picks = [];
    const refill = () => {
        let candidates = pool.filter((it) => !picks.includes(it));
        if (!candidates.length) candidates = pool.slice();
        state.bag = shuffle(candidates);
        if (pool.length > 1 && state.bag[state.bag.length - 1] === state.lastDrawn) {
            const j = randInt(state.bag.length - 1);
            const end = state.bag.length - 1;
            [state.bag[end], state.bag[j]] = [state.bag[j], state.bag[end]];
        }
    };
    while (picks.length < n) {
        while (state.bag.length && state.bag[state.bag.length - 1].dead) state.bag.pop();
        if (!state.bag.length) refill();
        const it = state.bag.pop();
        picks.push(it); state.lastDrawn = it;
    }
    return picks;
}

/* ═══════════════════════ 10. УМНАЯ РАСКЛАДКА ═══════════════════════ */

function computeRows(n, w, h) {
    const L = CONFIG.layout;
    let best = null;
    for (let r = 1; r <= n; r++) {
        const base = Math.floor(n / r), extra = n % r;
        const rows = [];
        for (let i = 0; i < r; i++) rows.push(base + (i < extra ? 1 : 0));
        const cols = Math.max(...rows);
        if (cols > L.maxColumns) continue;
        const pw = (w - L.gap * (cols - 1)) / cols;
        const ph = (h - L.gap * (r - 1)) / r;
        let score = Math.abs(Math.log((pw / ph) / L.targetPanelAspect)) + r * 0.01;
        if (pw < L.minPanelWidth) score += 2;
        if (ph < L.minPanelHeight) score += 2;
        if (!best || score < best.score) best = { rows, score, pw, ph };
    }
    if (!best) best = { rows: Array(n).fill(1), pw: w, ph: (h - L.gap * (n - 1)) / n };
    return best;
}

function applyLayout() {
    const grid = $('players-grid');
    if (document.body.dataset.screen !== 'game' || !state.players.length) return;
    if (state.settings.mode === 'shared') return; // у общего кадра собственная раскладка
    const w = grid.clientWidth, h = grid.clientHeight;
    if (w < 10 || h < 10) return;
    const res = computeRows(state.players.length, w, h);
    grid.dataset.density = res.pw < 270 ? 'tiny' : res.pw < 340 ? 'compact' : 'roomy';
    const sig = res.rows.join('-');
    if (sig === state.layoutSig) return;
    state.layoutSig = sig;
    grid.innerHTML = '';
    let i = 0;
    res.rows.forEach((cnt) => {
        const row = document.createElement('div');
        row.className = 'player-row';
        for (let k = 0; k < cnt; k++) row.appendChild(state.players[i++].el);
        grid.appendChild(row);
    });
}

/* ═══════════════════════ 11. ПУЛЕВЫЕ ПРОБОИНЫ (inline SVG) ═══════════════════════
   Геометрия генерируется один раз за раунд и хранится в DOM.
   До выстрела слой невидим (opacity: 0), залп запускает revealAnswers(). */

let holeUid = 0;

/* Рваный замкнутый контур: прямые сегменты дают «сколотый» край. */
function holePath(r, n, jitter) {
    let d = '';
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rand(-0.13, 0.13);
        const rr = r * (1 - jitter / 2 + Math.random() * jitter);
        d += (i ? 'L' : 'M') + (Math.cos(a) * rr).toFixed(1) + ' ' + (Math.sin(a) * rr).toFixed(1);
    }
    return d + 'Z';
}

/* Одна пробоина: тень-углубление, вырванная бумага, продавленный край,
   радиальные трещины, светлые щепки-волокна, тёмная полость и блик. */
function bulletHoleSVG() {
    const uid = 'bh' + (++holeUid);
    const n = 9 + randInt(5);                 // 9…13 вершин — контуры не повторяются
    const shadowD = holePath(35, n, 0.26);
    const tearD = holePath(31, n, 0.36);
    const rimD = holePath(23, n, 0.30);
    const cavD = holePath(15.5, n, 0.42);

    let cracks = '';
    const cn = 2 + randInt(5);                // 2…6 трещин
    for (let i = 0; i < cn; i++) {
        const a = rand(0, Math.PI * 2);
        const r0 = rand(19, 26), len = rand(7, 20), bend = rand(-6, 6);
        const x0 = Math.cos(a) * r0, y0 = Math.sin(a) * r0;
        const x1 = Math.cos(a) * (r0 + len), y1 = Math.sin(a) * (r0 + len);
        const mx = (x0 + x1) / 2 - Math.sin(a) * bend;
        const my = (y0 + y1) / 2 + Math.cos(a) * bend;
        const light = Math.random() < 0.35;
        cracks += '<path d="M' + x0.toFixed(1) + ' ' + y0.toFixed(1) +
            'Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
            '" fill="none" stroke="' + (light ? '#efe0b8' : '#241207') +
            '" stroke-opacity="' + (light ? 0.4 : 0.72) +
            '" stroke-width="' + rand(0.8, 2.2).toFixed(1) + '" stroke-linecap="round"/>';
    }

    let shards = '';
    const sn = 2 + randInt(3);                // 2…4 щепок-волокон по краю разрыва
    for (let i = 0; i < sn; i++) {
        const a = rand(0, Math.PI * 2), r0 = rand(26, 31), w = rand(2.5, 5), hh = rand(4, 9);
        const cx = Math.cos(a) * r0, cy = Math.sin(a) * r0;
        const px = -Math.sin(a), py = Math.cos(a), dx = Math.cos(a), dy = Math.sin(a);
        shards += '<path d="M' + (cx - px * w / 2).toFixed(1) + ' ' + (cy - py * w / 2).toFixed(1) +
            'L' + (cx + dx * hh).toFixed(1) + ' ' + (cy + dy * hh).toFixed(1) +
            'L' + (cx + px * w / 2).toFixed(1) + ' ' + (cy + py * w / 2).toFixed(1) +
            'Z" fill="#efe0b8" fill-opacity="' + rand(0.3, 0.55).toFixed(2) + '"/>';
    }

    const hlRot = Math.round(rand(-25, 25));
    return '<svg viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">' +
        '<defs>' +
        '<radialGradient id="' + uid + 's">' +
        '<stop offset="30%" stop-color="#000" stop-opacity=".5"/>' +
        '<stop offset="100%" stop-color="#000" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<linearGradient id="' + uid + 't" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#f4e7c6"/>' +
        '<stop offset="55%" stop-color="#d8c28e"/>' +
        '<stop offset="100%" stop-color="#a8874f"/>' +
        '</linearGradient>' +
        '<radialGradient id="' + uid + 'c" cx="42%" cy="38%" r="62%">' +
        '<stop offset="0%" stop-color="#000"/>' +
        '<stop offset="55%" stop-color="#140c05"/>' +
        '<stop offset="100%" stop-color="#3b2612"/>' +
        '</radialGradient>' +
        '</defs>' +
        '<path d="' + shadowD + '" fill="url(#' + uid + 's)" transform="translate(2.5 3.5)"/>' +
        '<path d="' + tearD + '" fill="url(#' + uid + 't)"/>' +
        shards +
        '<path d="' + rimD + '" fill="#4a3018" fill-opacity=".92"/>' +
        cracks +
        '<path d="' + cavD + '" fill="url(#' + uid + 'c)"/>' +
        '<g transform="rotate(' + hlRot + ')">' +
        '<path d="M-11 -9A14 14 0 0 1 3 -14" fill="none" stroke="#f6ecd4" stroke-opacity=".34" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M11 9A14 14 0 0 1 -3 14" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="2.2" stroke-linecap="round"/>' +
        '</g>' +
        '</svg>';
}

/* Раскладка отверстий: сетка 3×3 без центральной ячейки, по одному
   отверстию на ячейку — без слипания, линий и явного узора. */
function renderHoles(frameEl) {
    const layer = frameEl.querySelector('.holes');
    if (!layer) return;
    layer.innerHTML = '';
    layer.classList.remove('firing', 'settled');
    layer.style.removeProperty('--hole-lead');
    delete frameEl.dataset.holesFired;

    const H = CONFIG.game.holes;
    const count = H.min + randInt(H.max - H.min + 1);
    const cells = shuffle([0, 1, 2, 3, 5, 6, 7, 8]).slice(0, Math.min(count, 8));
    let maxDelay = 0;
    cells.forEach((c, i) => {
        const col = c % 3, row = Math.floor(c / 3);
        const x = ((col + 0.22 + Math.random() * 0.56) / 3) * 100;
        const y = ((row + 0.22 + Math.random() * 0.56) / 3) * 100;
        const delay = H.startDelayMs + i * H.staggerMs + Math.round(rand(0, H.jitterMs));
        maxDelay = Math.max(maxDelay, delay);
        const hole = document.createElement('span');
        hole.className = 'hole';
        hole.style.left = x.toFixed(2) + '%';
        hole.style.top = y.toFixed(2) + '%';
        hole.style.setProperty('--hole-size', rand(4.2, 7).toFixed(2) + '%');
        hole.style.setProperty('--hole-rot', Math.round(rand(0, 360)) + 'deg');
        hole.style.setProperty('--hole-delay', delay + 'ms');
        hole.innerHTML = bulletHoleSVG();
        layer.appendChild(hole);
    });
    frameEl.dataset.holesTotal = String(maxDelay + H.impactMs + 260);
}

/* Залп по одному кадру. Повторный вызов в том же раунде игнорируется. */
function fireHoles(frameEl, leadMs) {
    if (!frameEl || frameEl.dataset.holesFired === '1') return;
    const layer = frameEl.querySelector('.holes');
    if (!layer || !layer.children.length) return;
    const lead = leadMs || 0;
    frameEl.dataset.holesFired = '1';
    layer.style.setProperty('--hole-lead', lead + 'ms');
    layer.classList.add('firing');
    // После залпа фиксируем отверстия: перенос узла при ресайзе не перезапустит анимацию.
    schedule(() => layer.classList.add('settled'), +(frameEl.dataset.holesTotal || 1200) + lead);
}

/* Один негромкий залп на все кадры — по числу отверстий первого кадра. */
function scheduleVolley(count) {
    const H = CONFIG.game.holes;
    if (!H.sound) return;
    const n = Math.min(count, H.soundMax);
    for (let i = 0; i < n; i++) schedule(() => Sound.play('shot'), H.startDelayMs + i * H.staggerMs);
}

/* ═══════════════════════ 12. КАРТОЧКИ ИГРОКОВ И СЦЕНА ═══════════════════════ */

function svgUse(id) {
    return '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
}

/* Афиша WANTED: имя персонажа печатается только здесь и только по команде ведущего. */
function wantedTemplate() {
    return '<div class="wanted" hidden>' +
        '<span class="wanted-top">РАЗЫСКИВАЕТСЯ</span>' +
        '<div class="wanted-title"></div>' +
        '<span class="wanted-bottom">НАГРАДА — ОЧКО</span>' +
        '</div>';
}

function attachPlayerHandlers(el, p) {
    el.addEventListener('click', () => {
        if (state.phase === 'revealed') selectWinner(p.index);
        else if (state.phase === 'guessing') toastOnce('early', CONFIG.game.hints.earlyClick, 'info');
    });
    el.addEventListener('keydown', (e) => {
        if ((e.code === 'Enter' || e.code === 'Space') && state.phase === 'revealed') {
            e.preventDefault(); e.stopPropagation(); selectWinner(p.index);
        }
    });
}

/* Длинное погоняло показываем целиком: перенос + подсказка при наведении. */
function setPanelName(el, name) {
    const nameEl = el.querySelector('.panel-name');
    nameEl.textContent = name;
    nameEl.title = name;
}

function buildPanels() {
    const grid = $('players-grid');
    grid.innerHTML = ''; grid.classList.remove('live');
    state.layoutSig = '';
    if (state.settings.mode === 'shared') buildSharedStage(grid);
    else buildSoloPanels(grid);
}

/* Классический режим: у каждого стрелка свой кадр и своя афиша WANTED. */
function buildSoloPanels(grid) {
    state.players.forEach((p) => {
        const el = document.createElement('article');
        el.className = 'panel';
        el.innerHTML =
            '<header class="panel-head">' +
            '<span class="panel-key">' + (p.index + 1) + '</span>' +
            '<div class="panel-name-wrap"><span class="panel-wanted">разыскивается</span>' +
            '<h3 class="panel-name"></h3></div>' +
            '<span class="panel-score">' + svgUse('i-star') + '<b>0</b></span>' +
            '</header>' +
            '<figure class="frame">' +
            '<img alt="Кадр из фильма" decoding="async">' +
            '<div class="holes" aria-hidden="true"></div>' +
            wantedTemplate() +
            '<div class="shutter"><span class="shutter-q">?</span><span class="shutter-sub">' + CONFIG.game.readyWord + '</span></div>' +
            '<figcaption class="img-error">' + svgUse('i-film') + '<span>Кадр не загрузился</span></figcaption>' +
            '</figure>' +
            '<div class="panel-cta">★ Отдать очко</div>';
        setPanelName(el, p.name);
        p.el = el;
        p.img = el.querySelector('img');
        p.frame = el.querySelector('.frame');
        p.wanted = el.querySelector('.wanted');
        p.answer = p.wanted.querySelector('.wanted-title'); // имя персонажа появляется только здесь
        p.scoreEl = el.querySelector('.panel-score');
        p.scoreVal = p.scoreEl.querySelector('b');
        p.cta = el.querySelector('.panel-cta');

        p.img.addEventListener('load', () => p.frame.classList.add('loaded'));
        p.img.addEventListener('error', () => {
            if (!p.item || p.img.getAttribute('src') !== p.item.url) return;
            p.item.dead = true;
            el.classList.add('broken');
        });
        attachPlayerHandlers(el, p);
    });
    applyLayout();
}

/* Режим «Общий кадр»: один герой в центре, стрелки — в колонке сбоку. */
function buildSharedStage(grid) {
    const wrap = document.createElement('div');
    wrap.className = 'shared-layout';
    wrap.innerHTML =
        '<figure class="frame shared-frame">' +
        '<img alt="Кадр из фильма" decoding="async">' +
        '<div class="holes" aria-hidden="true"></div>' +
        wantedTemplate() +
        '<div class="shutter"><span class="shutter-q">?</span><span class="shutter-sub">' + CONFIG.game.readyWord + '</span></div>' +
        '<figcaption class="img-error">' + svgUse('i-film') + '<span>Кадр не загрузился</span></figcaption>' +
        '</figure>' +
        '<div class="shared-players"></div>';
    grid.appendChild(wrap);

    const frame = wrap.querySelector('.shared-frame');
    const img = frame.querySelector('img');
    state.sharedEls = { frame, img, wanted: frame.querySelector('.wanted'), wantedTitle: frame.querySelector('.wanted-title') };
    img.addEventListener('load', () => frame.classList.add('loaded'));
    img.addEventListener('error', () => {
        if (!state.sharedItem || img.getAttribute('src') !== state.sharedItem.url) return;
        state.sharedItem.dead = true;
        frame.classList.add('broken');
    });

    const side = wrap.querySelector('.shared-players');
    state.players.forEach((p) => {
        const el = document.createElement('article');
        el.className = 'panel mini-panel';
        el.innerHTML =
            '<span class="panel-key">' + (p.index + 1) + '</span>' +
            '<div class="panel-name-wrap"><span class="panel-wanted">разыскивается</span>' +
            '<h3 class="panel-name"></h3></div>' +
            '<span class="panel-score">' + svgUse('i-star') + '<b>0</b></span>' +
            '<div class="panel-cta">★ Отдать очко</div>';
        setPanelName(el, p.name);
        p.el = el;
        p.scoreEl = el.querySelector('.panel-score');
        p.scoreVal = p.scoreEl.querySelector('b');
        p.cta = el.querySelector('.panel-cta');
        attachPlayerHandlers(el, p);
        side.appendChild(el);
    });
}

/* ═══════════════════════ 13. ИМЕНА ИГРОКОВ (редактируемые) ═══════════════════════ */

let rosterInputs = [];

/* Поле имени растёт по высоте: длинное погоняло видно целиком, без обрезки. */
function fitRosterInput(inp) {
    if (!inp) return;
    inp.style.height = 'auto';
    inp.style.height = Math.max(inp.scrollHeight + 2, 26) + 'px';
}

/* Пересчёт всех полей одним проходом: сначала сброс высот, потом один
   замер и одна запись. Вызывается, когда в DOM уже весь состав и сетка
   раздала карточкам финальную ширину. */
function refitRosterInputs() {
    if (document.body.dataset.screen !== 'players' || !rosterInputs.length) return;
    rosterInputs.forEach((inp) => { inp.style.height = 'auto'; });
    const heights = rosterInputs.map((inp) => Math.max(inp.scrollHeight + 2, 26));
    rosterInputs.forEach((inp, i) => { inp.style.height = heights[i] + 'px'; });
}

/* Заполняет состав без потерь: существующие правки не трогаем,
   недостающие имена догенерируем. */
function newRoster() {
    state.phase = 'players';
    while (state.rosterNames.length < state.playerCount) {
        state.rosterNames.push(uniqueName(new Set(state.rosterNames)));
    }
    document.querySelectorAll('.count-btn').forEach((b) => b.classList.toggle('active', +b.dataset.count === state.playerCount));
    renderRoster();
}

function renderRoster() {
    const roster = $('roster');
    roster.innerHTML = '';
    rosterInputs = [];
    state.rosterNames.slice(0, state.playerCount).forEach((name, i) => {
        const card = document.createElement('div');
        card.className = 'roster-card';
        card.style.animationDelay = (i * 70) + 'ms';
        card.innerHTML =
            '<span class="roster-key">' + (i + 1) + '</span>' +
            '<textarea class="roster-name-input" rows="1" maxlength="' + CONFIG.game.nameMaxLength +
            '" spellcheck="false" aria-label="Погоняло игрока ' + (i + 1) + '"></textarea>' +
            '<button type="button" class="roster-reroll" aria-label="Другое погоняло">' + svgUse('i-dice') + '</button>';
        const inp = card.querySelector('.roster-name-input');
        inp.value = name;
        inp.title = name;
        inp.addEventListener('input', () => fitRosterInput(inp));
        inp.addEventListener('change', () => commitRosterName(i));
        inp.addEventListener('keydown', (e) => {
            // Enter завершает правку, а не переносит строку.
            if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); inp.blur(); }
        });
        rosterInputs.push(inp);
        card.querySelector('.roster-reroll').addEventListener('click', () => {
            const used = new Set(state.rosterNames.slice(0, state.playerCount).filter((_, k) => k !== i));
            state.rosterNames[i] = uniqueName(used);
            inp.value = state.rosterNames[i];
            inp.title = inp.value;
            fitRosterInput(inp);
            inp.classList.remove('pop'); void inp.offsetWidth; inp.classList.add('pop');
            Sound.play('click');
        });
        roster.appendChild(card);
    });
    // Мерить высоту внутри цикла нельзя: пока карточек мало, auto-fit
    // растягивает их на всю ширину, и длинное имя кажется однострочным.
    refitRosterInputs();
    requestAnimationFrame(refitRosterInputs);
}

/* Обрезка пробелов, запрет пустых имён, разумная разборка с дублями. */
function commitRosterName(i) {
    const inp = rosterInputs[i];
    if (!inp) return;
    let v = inp.value.replace(/\s+/g, ' ').trim();
    if (!v) {
        const prev = (state.rosterNames[i] || '').trim();
        v = prev || uniqueName(new Set(state.rosterNames.slice(0, state.playerCount).filter((_, k) => k !== i)));
    }
    const base = v;
    let k = 2;
    while (state.rosterNames.slice(0, state.playerCount).some((n, j) => j !== i && n === v)) {
        v = base + ' №' + k; k++;
    }
    if (v !== base) toast(CONFIG.game.errors.dupeName, 'warn');
    state.rosterNames[i] = v;
    inp.value = v;
    inp.title = v;
    fitRosterInput(inp);
}

function syncRoster() {
    for (let i = 0; i < state.playerCount; i++) commitRosterName(i);
}

/* ═══════════════════════ 14. МАШИНА СОСТОЯНИЙ ИГРЫ ═══════════════════════ */

function startGame() {
    // Нельзя стартовать, пока коллекция заменяется.
    if (state.imagesLoading) { toast(CONFIG.game.errors.loadingBusy, 'warn'); return; }
    if (!aliveImages().length) { toast(CONFIG.game.errors.noImages, 'error'); return; }
    syncRoster(); // финальные (отредактированные) имена — в игру
    clearTimers();
    state.totalRounds = state.settings.rounds;
    state.players = state.rosterNames.slice(0, state.playerCount).map((name, index) => ({ index, name, score: 0, item: null }));
    state.bag = []; state.lastDrawn = null; state.round = 0; state.roundWinner = null;
    state.roundWinners = []; state.multiWinner = false; state.multiSelected = [];
    if (state.settings.mode === 'solo' && aliveImages().length < state.players.length) toast(CONFIG.game.errors.fewImages, 'warn');
    buildPanels();
    showScreen('game');
    Sound.play('next');
    startRound(1);
}

function startRound(r) {
    clearTimers();
    if (!aliveImages().length) { toast(CONFIG.game.errors.allDead, 'error'); exitToMenu(); return; }
    state.round = r; state.roundWinner = null;
    // Режим «несколько победителей» живёт ровно один раунд.
    state.roundWinners = []; state.multiWinner = false; state.multiSelected = [];
    state.phase = 'countdown';
    const shared = state.settings.mode === 'shared';
    const items = drawImages(shared ? 1 : state.players.length);
    const grid = $('players-grid');
    grid.classList.remove('live');
    if (shared) {
        state.sharedItem = items[0];
        const se = state.sharedEls;
        se.frame.classList.remove('loaded', 'broken');
        se.wanted.hidden = true;
        se.wantedTitle.textContent = '';
        se.img.setAttribute('src', state.sharedItem.url);
        renderHoles(se.frame); // новый расклад отверстий, залп ещё не запущен
    }
    state.players.forEach((p, i) => {
        if (!shared) p.item = items[i];
        p.el.classList.remove('winner', 'loser', 'draw', 'broken', 'selectable', 'selected');
        p.el.removeAttribute('tabindex'); p.el.removeAttribute('role');
        p.el.removeAttribute('aria-label'); p.el.removeAttribute('aria-pressed');
        const old = p.el.querySelector('.stamp'); if (old) old.remove();
        const fl = p.el.querySelector('.plus-float'); if (fl) fl.remove();
        if (!shared) {
            p.frame.classList.remove('loaded');
            p.wanted.hidden = true;
            p.answer.textContent = ''; p.answer.className = 'wanted-title';
            p.img.setAttribute('src', p.item.url);
            renderHoles(p.frame);
        }
        p.scoreVal.textContent = p.score;
    });
    updateUI();
    runCountdown();
}

function runCountdown() {
    const overlay = $('countdown-overlay'), num = $('cd-num'), sub = $('cd-sub');
    overlay.hidden = false;
    $('cd-round').textContent = 'Раунд ' + state.round + ' / ' + state.totalRounds;
    sub.textContent = CONFIG.game.readyWord;
    num.classList.remove('final');
    let n = state.settings.countdown;
    const step = () => {
        if (state.phase !== 'countdown') return;
        if (n > 0) {
            num.textContent = n;
            num.classList.remove('tick'); void num.offsetWidth; num.classList.add('tick');
            Sound.play('tick');
            n--;
            schedule(step, 1000);
        } else {
            num.textContent = CONFIG.game.countdownWord;
            num.classList.remove('tick'); void num.offsetWidth;
            num.classList.add('tick', 'final');
            sub.textContent = CONFIG.game.goWord;
            Sound.play('go');
            schedule(() => {
                if (state.phase !== 'countdown') return;
                overlay.hidden = true;
                showImages();
            }, CONFIG.animation.cdWordMs);
        }
    };
    step();
}

function showImages() {
    state.phase = 'guessing';
    $('players-grid').classList.add('live');
    const flash = $('flash');
    flash.hidden = false;
    flash.style.animation = 'none'; void flash.offsetWidth; flash.style.animation = '';
    schedule(() => { flash.hidden = true; }, CONFIG.animation.flashMs + 60);
    if (!REDUCED) {
        const stage = $('game-stage');
        stage.classList.add('shake');
        schedule(() => stage.classList.remove('shake'), 420);
    }
    updateUI();
}

function revealAnswers() {
    if (state.phase !== 'guessing') return;
    state.phase = 'revealed';
    Sound.play('reveal');
    const stagger = CONFIG.animation.revealStaggerMs; // живёт в CONFIG.animation, не в CONFIG.game
    const tiltFor = () => (rand(1.5, 4) * (Math.random() < 0.5 ? -1 : 1)).toFixed(1) + 'deg';
    const fillWanted = (wantedEl, titleEl, title, delay) => {
        titleEl.textContent = title;
        titleEl.className = 'wanted-title' + (title.length > 26 && title.length <= 44 ? ' long' : title.length > 44 ? ' xl' : '');
        wantedEl.style.setProperty('--wanted-tilt', tiltFor());
        wantedEl.style.animationDelay = delay;
        wantedEl.hidden = false;
    };

    let frames = [];
    if (state.settings.mode === 'shared') {
        const se = state.sharedEls;
        fillWanted(se.wanted, se.wantedTitle, formatTitle(state.sharedItem), '');
        frames = [se.frame];
    } else {
        state.players.forEach((p, i) => {
            fillWanted(p.wanted, p.answer, formatTitle(p.item), (i * stagger) + 'ms');
        });
        frames = state.players.map((p) => p.frame);
    }

    // Афиша пошла первой — следом залп. Все кадры стартуют одновременно,
    // внутри каждого отверстия идут по очереди; сдвиг lead повторяет каскад афиш.
    frames.forEach((f, i) => fireHoles(f, state.settings.mode === 'shared' ? 0 : i * stagger));
    scheduleVolley(frames.length && frames[0] ? frames[0].querySelectorAll('.hole').length : 0);

    updateUI();
}

/* Единственное место начисления очка — используется и одиночным
   режимом, и подтверждением нескольких победителей. */
function awardPoint(p) {
    p.score += CONFIG.game.pointsPerWin;
    p.scoreVal.textContent = p.score;
    p.scoreEl.classList.remove('pop'); void p.scoreEl.offsetWidth; p.scoreEl.classList.add('pop');
    p.el.classList.add('winner');
    const stamp = document.createElement('div');
    stamp.className = 'stamp';
    stamp.innerHTML = '<span class="stamp-big">Победа!</span><span class="stamp-sub">+' +
        CONFIG.game.pointsPerWin + ' ' + plural(CONFIG.game.pointsPerWin, CONFIG.game.words.point) + '</span>';
    p.el.appendChild(stamp);
    const fl = document.createElement('span');
    fl.className = 'plus-float'; fl.textContent = '+' + CONFIG.game.pointsPerWin;
    p.el.appendChild(fl);
    schedule(() => fl.remove(), 1300);
    const r = p.el.getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top + r.height / 2, CONFIG.animation.confettiWin, 380);
}

function selectWinner(index) {
    if (state.phase !== 'revealed') return;      // защита: нельзя до открытия ответов
    const p = state.players[index];
    if (!p) return;
    if (state.multiWinner) { toggleMultiSelect(index); return; } // режим отметок
    state.phase = 'resolved';                    // защита: повторное начисление невозможно
    state.roundWinner = index;
    state.roundWinners = [index];
    awardPoint(p);
    state.players.forEach((q) => { if (q !== p) q.el.classList.add('loser'); });
    Sound.play('win');
    updateUI();
}

/* — Режим «несколько победителей»: только текущий раунд — */

function clearMultiSelection() {
    state.multiSelected.forEach((i) => { const p = state.players[i]; if (p) p.el.classList.remove('selected'); });
    state.multiSelected = [];
}

function setMultiWinner(on) {
    state.multiWinner = state.phase === 'revealed' ? !!on : false;
    clearMultiSelection();                       // снятие галочки убирает все отметки
    Sound.play('click');
    updateUI();
}

function toggleMultiSelect(index) {
    if (state.phase !== 'revealed' || !state.multiWinner) return;
    const p = state.players[index];
    if (!p) return;
    const at = state.multiSelected.indexOf(index);
    if (at >= 0) state.multiSelected.splice(at, 1); else state.multiSelected.push(index);
    p.el.classList.toggle('selected', at < 0);
    Sound.play('click');
    updateUI();
}

function confirmMultiWinners() {
    if (state.phase !== 'revealed' || !state.multiWinner || !state.multiSelected.length) return;
    const indexes = state.multiSelected.slice().sort((a, b) => a - b);
    state.phase = 'resolved';                    // защита от повторного начисления
    state.roundWinner = indexes[0];
    state.roundWinners = indexes;
    clearMultiSelection();
    indexes.forEach((i) => awardPoint(state.players[i]));
    state.players.forEach((q) => { if (!indexes.includes(q.index)) q.el.classList.add('loser'); });
    Sound.play('win');
    updateUI();
}

function noWinner() {
    if (state.phase !== 'revealed' || !CONFIG.game.allowNoWinner) return;
    if (state.multiSelected.length) { toast(CONFIG.game.hints.clearSelectionFirst, 'info'); return; }
    state.phase = 'resolved';
    state.roundWinner = null;
    state.roundWinners = [];
    state.players.forEach((q) => q.el.classList.add('draw'));
    Sound.play('nope');
    toast(CONFIG.game.noWinnerLine, 'info');
    updateUI();
}

function nextRound() {
    if (state.phase !== 'resolved') return;      // защита: нельзя перескочить нерешённый раунд
    if (state.round >= state.totalRounds) { finishGame(); return; }
    Sound.play('next');
    startRound(state.round + 1);
}

function finishGame() {
    state.phase = 'finished';
    clearTimers();
    buildFinal();
    showScreen('final');
    Sound.play('victory');
    const w = window.innerWidth, h = window.innerHeight;
    schedule(() => FX.burst(w * 0.25, h * 0.3, Math.round(CONFIG.animation.confettiFinal / 3), 520), 150);
    schedule(() => FX.burst(w * 0.75, h * 0.3, Math.round(CONFIG.animation.confettiFinal / 3), 520), 450);
    schedule(() => FX.burst(w * 0.5, h * 0.24, Math.round(CONFIG.animation.confettiFinal / 3), 560), 750);
}

function exitToMenu() {
    clearTimers();
    state.phase = 'menu';
    state.players = []; state.round = 0; state.roundWinner = null;
    state.roundWinners = []; state.multiWinner = false; state.multiSelected = [];
    state.sharedItem = null;
    $('countdown-overlay').hidden = true;
    $('players-grid').innerHTML = '';
    closeModal();
    showScreen('start');
}

/* ═══════════════════════ 15. HUD И ПАНЕЛЬ ДЕЙСТВИЙ ═══════════════════════ */

function updateUI() {
    const ph = state.phase, G = CONFIG.game;
    const multiOn = ph === 'revealed' && state.multiWinner;
    const picked = state.multiSelected.length;

    $('btn-reveal').hidden = ph !== 'guessing';
    $('btn-no-winner').hidden = !(ph === 'revealed' && G.allowNoWinner);
    $('btn-no-winner').disabled = picked > 0;
    $('btn-no-winner').title = picked ? G.hints.clearSelectionFirst : '';
    $('btn-next').hidden = ph !== 'resolved';
    $('btn-next-label').textContent = state.round >= state.totalRounds ? 'К итогам' : 'Следующий раунд';

    $('multi-toggle').hidden = ph !== 'revealed';
    $('chk-multi').checked = state.multiWinner;
    $('btn-confirm-multi').hidden = !multiOn;
    $('btn-confirm-multi').disabled = !picked;
    $('confirm-count').textContent = picked ? '· ' + picked : '';

    const hints = {
        countdown: G.readyWord + ' Кадры появятся после отсчёта.',
        guessing: 'Кто первым назовёт героя на экране? Ведущий показывает ответ — «Пробел».',
        revealed: multiOn
            ? (picked ? G.hints.multiCount.replace('{n}', picked) : G.hints.multiSelect)
            : 'Имя героя на афише! Кликните карточку победителя или нажмите ' + CONFIG.shortcuts.winners.label + '.',
        resolved: state.roundWinners.length > 1
            ? 'Очки получают: ' + state.roundWinners.map((i) => state.players[i].name).join(', ') + '! Дальше — Enter.'
            : state.roundWinner != null
                ? 'Очко получает ' + state.players[state.roundWinner].name + '! Дальше — Enter.'
                : 'Раунд без победителя. Дальше — Enter.',
    };
    $('phase-hint').textContent = hints[ph] || '';
    $('hud-round-label').textContent = 'Раунд ' + state.round + ' / ' + state.totalRounds;

    const pips = $('round-pips');
    pips.innerHTML = '';
    if (state.totalRounds <= 16) {
        for (let i = 1; i <= state.totalRounds; i++) {
            const s = document.createElement('span');
            s.className = 'pip' + (i < state.round || (i === state.round && ph === 'resolved') ? ' done' : i === state.round ? ' current' : '');
            pips.appendChild(s);
        }
    }
    state.players.forEach((p) => {
        const sel = ph === 'revealed';
        p.el.classList.toggle('selectable', sel);
        if (sel) {
            const isPicked = state.multiSelected.includes(p.index);
            p.el.setAttribute('tabindex', '0');
            p.el.setAttribute('role', 'button');
            p.el.setAttribute('aria-label', (multiOn ? 'Отметить ' : 'Назначить ') + p.name + ' победителем раунда');
            if (multiOn) p.el.setAttribute('aria-pressed', String(isPicked)); else p.el.removeAttribute('aria-pressed');
            p.cta.textContent = multiOn
                ? (isPicked ? '✓ Выбран — клик снимает' : '☆ Отметить победителем')
                : '★ Отдать очко';
        } else {
            p.el.removeAttribute('tabindex'); p.el.removeAttribute('role');
            p.el.removeAttribute('aria-label'); p.el.removeAttribute('aria-pressed');
        }
    });
}

/* ═══════════════════════ 16. НАВИГАЦИЯ ПО ЭКРАНАМ ═══════════════════════ */

const SCREENS = { start: 'screen-start', players: 'screen-players', game: 'screen-game', final: 'screen-final' };

function showScreen(name) {
    clearToasts();
    Object.entries(SCREENS).forEach(([k, id]) => {
        const el = $(id), on = k === name;
        el.hidden = !on;
        el.classList.toggle('active', on);
    });
    document.body.dataset.screen = name;
    $('hud-round').hidden = name !== 'game';
    $('hud-tagline').hidden = name === 'game';
    $('btn-exit').hidden = name !== 'game';
    if (name === 'players') newRoster();
    if (name === 'game') requestAnimationFrame(applyLayout);
    window.scrollTo(0, 0);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
}

/* ═══════════════════════ 17. ЭКРАН ИГРОКОВ ═══════════════════════ */

function buildCountButtons() {
    const row = $('count-row');
    row.innerHTML = '';
    CONFIG.game.playerOptions.forEach((n) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'count-btn'; b.dataset.count = n;
        b.innerHTML = '<b>' + n + '</b><span>' + plural(n, CONFIG.game.words.player) + '</span>';
        b.addEventListener('click', () => {
            state.playerCount = n;
            Sound.play('click');
            newRoster(); // имена не пересоздаём — только дополняем при необходимости
        });
        row.appendChild(b);
    });
}

/* ═══════════════════════ 18. ФИНАЛ ═══════════════════════ */

function buildFinal() {
    const sorted = state.players.slice().sort((a, b) => b.score - a.score);
    const max = sorted.length ? sorted[0].score : 0;
    const winners = sorted.filter((p) => p.score === max && max > 0);
    const G = CONFIG.game;

    $('victory-line').textContent =
        max === 0 ? G.zeroLine : winners.length > 1 ? G.tieLine : pick(G.victoryLines);

    const podium = $('podium');
    podium.innerHTML = '';
    winners.slice(0, 3).forEach((p, i) => {
        const card = document.createElement('div');
        card.className = 'podium-card';
        card.style.animationDelay = (i * 120) + 'ms';
        card.innerHTML =
            svgUse('i-trophy') +
            '<div class="podium-label">Легенда салуна</div>' +
            '<div class="podium-name"></div>' +
            '<div class="podium-score">' + p.score + '</div>' +
            '<div class="podium-stars">' + '★'.repeat(Math.min(p.score, 10)) + '</div>';
        card.querySelector('.podium-name').textContent = p.name;
        podium.appendChild(card);
    });

    const standings = $('standings');
    standings.innerHTML = '';
    let rank = 0, prev = null;
    sorted.forEach((p, i) => {
        if (p.score !== prev) { rank = i + 1; prev = p.score; }
        const row = document.createElement('div');
        row.className = 'standing-row' + (rank === 1 && max > 0 ? ' first' : '');
        row.style.animationDelay = (i * 80 + 200) + 'ms';
        const stars = p.score === 0 ? '—' : '★'.repeat(Math.min(p.score, 8)) + (p.score > 8 ? ' ×' + p.score : '');
        row.innerHTML =
            '<span class="rank r' + rank + '">' + rank + '</span>' +
            '<span class="standing-name"></span>' +
            '<span class="standing-stars">' + stars + '</span>' +
            '<span class="standing-score">' + p.score + ' ' + plural(p.score, G.words.point) + '</span>';
        row.querySelector('.standing-name').textContent = p.name;
        standings.appendChild(row);
    });

    const awarded = state.players.reduce((s, p) => s + p.score, 0);
    $('final-stats').textContent =
        'Раундов сыграно: ' + state.totalRounds + ' · Очков роздано: ' + awarded +
        ' · Кадров в коллекции: ' + aliveImages().length;
}

/* ═══════════════════════ 19. МОДАЛЬНОЕ ОКНО ВЫХОДА ═══════════════════════ */

function openModal() {
    if (document.body.dataset.screen !== 'game') return;
    $('modal-exit').hidden = false;
    $('btn-stay').focus();
}
function closeModal() { $('modal-exit').hidden = true; }
function modalOpen() { return !$('modal-exit').hidden; }

/* ═══════════════════════ 20. КЛАВИАТУРА ═══════════════════════ */

const matches = (shortcut, code) => shortcut.codes.includes(code);
function winnerIndexFromCode(code) {
    for (const pref of CONFIG.shortcuts.winners.prefixes) {
        if (code.startsWith(pref)) {
            const n = parseInt(code.slice(pref.length), 10);
            if (n >= 1 && n <= 9) return n - 1;
        }
    }
    return null;
}

document.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]')) {
        // Чекбоксы не мешают горячим клавишам: Пробел/Enter остаются нативными.
        // Текстовые поля (в т.ч. редактор имён) горячие клавиши не получают.
        const isToggle = t.tagName === 'INPUT' && (t.type === 'checkbox' || t.type === 'radio');
        if (!isToggle || e.code === 'Space' || e.code === 'Enter') return;
    }

    if (modalOpen()) {
        if (e.code === 'Escape') { e.preventDefault(); closeModal(); }
        return;
    }
    const S = CONFIG.shortcuts, code = e.code;
    // Пробел в игре никогда не прокручивает страницу и не «дожимает» кнопку в фокусе
    if (document.body.dataset.screen === 'game' && code === 'Space') e.preventDefault();

    if (matches(S.mute, code)) { e.preventDefault(); if (!e.repeat) toggleSound(); return; }
    if (matches(S.exit, code)) {
        if (document.body.dataset.screen === 'game') { e.preventDefault(); openModal(); }
        return;
    }
    if (state.phase === 'guessing' && matches(S.reveal, code)) {
        e.preventDefault(); if (!e.repeat) revealAnswers(); return;
    }
    if (state.phase === 'revealed') {
        if (matches(S.noWinner, code)) { e.preventDefault(); if (!e.repeat) noWinner(); return; }
        const idx = winnerIndexFromCode(code);
        if (idx != null) {
            e.preventDefault();
            if (!e.repeat && idx < state.players.length) selectWinner(idx);
            return;
        }
        if (matches(S.reveal, code)) { e.preventDefault(); toastOnce('revealed', CONFIG.game.hints.alreadyRevealed, 'info'); return; }
    }
    if (state.phase === 'resolved' && matches(S.next, code)) {
        e.preventDefault(); if (!e.repeat) nextRound(); return;
    }
    if (state.phase === 'countdown' && matches(S.next, code)) e.preventDefault();
});

/* ═══════════════════════ 21. СТАРТОВЫЙ ЭКРАН: НАСТРОЙКИ ═══════════════════════ */

function refreshStartUI() {
    const alive = aliveImages().length, G = CONFIG.game;
    const fw = G.words.frame;
    const badgeImg = $('badge-images');
    badgeImg.querySelector('span').textContent = alive ? alive + ' ' + plural(alive, fw) : 'Кадры не загружены';
    badgeImg.classList.toggle('ok', alive > 0);
    $('badge-rounds').querySelector('span').textContent = state.settings.rounds + ' ' + plural(state.settings.rounds, G.words.round);
    const opts = G.playerOptions;
    $('badge-players').querySelector('span').textContent =
        Math.min(...opts) + '–' + Math.max(...opts) + ' ' + plural(Math.max(...opts), G.words.player);

    $('val-rounds').textContent = state.settings.rounds;
    $('val-countdown').textContent = state.settings.countdown + ' с';
    document.querySelectorAll('[data-step]').forEach((b) => {
        const [key, dir] = b.dataset.step.split(':');
        const v = state.settings[key];
        const min = key === 'rounds' ? G.roundsMin : G.countdownMin;
        const max = key === 'rounds' ? G.roundsMax : G.countdownMax;
        b.disabled = (+dir < 0 && v <= min) || (+dir > 0 && v >= max);
    });

    // Старт заблокирован и при пустой коллекции, и во время чтения новой.
    const start = $('btn-start');
    start.disabled = !alive || state.imagesLoading;
    $('start-hint').textContent = state.imagesLoading
        ? G.hints.loading
        : alive
            ? 'Режим: ' + G.modes[state.settings.mode].label + ' · Раундов: ' + state.settings.rounds +
            ' · Отсчёт: ' + state.settings.countdown + ' с · Стрелков: до ' + Math.max(...opts)
            : 'Сначала выберите папку с кадрами';
}

function updateModeButtons() {
    document.querySelectorAll('.mode-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.mode === state.settings.mode);
    });
}

function bindSettings() {
    document.querySelectorAll('[data-step]').forEach((b) => {
        b.addEventListener('click', () => {
            const [key, dir] = b.dataset.step.split(':');
            const G = CONFIG.game;
            const min = key === 'rounds' ? G.roundsMin : G.countdownMin;
            const max = key === 'rounds' ? G.roundsMax : G.countdownMax;
            state.settings[key] = clamp(state.settings[key] + (+dir), min, max);
            Sound.play('click');
            refreshStartUI();
        });
    });
    $('toggle-prettify').addEventListener('change', (e) => {
        state.settings.prettify = e.target.checked;
        Sound.play('click');
    });
    document.querySelectorAll('.mode-btn').forEach((b) => {
        b.addEventListener('click', () => {
            if (state.settings.mode === b.dataset.mode) return;
            state.settings.mode = b.dataset.mode;
            updateModeButtons();
            Sound.play('click');
            refreshStartUI();
        });
    });
}

/* ═══════════════════════ 22. ИНИЦИАЛИЗАЦИЯ ═══════════════════════ */

function init() {
    applyTheme();
    const G = CONFIG.game;

    // Тексты из конфигурации
    document.title = G.title + ' — угадай героя вестерна';
    $('brand-name').textContent = G.title;
    const sp = G.title.indexOf(' ');
    $('title-red').textContent = sp > 0 ? G.title.slice(0, sp) : G.title;
    $('title-cream').textContent = sp > 0 ? G.title.slice(sp + 1) : '';
    $('brand-latin').textContent = G.brandLatin;
    $('game-subtitle').textContent = G.subtitle;
    $('mast-ornament').textContent = G.ornament;
    $('hud-tagline').textContent = G.subtitle;
    $('note-security').textContent = G.securityNote;
    $('note-filename').textContent = G.filenameNote;
    const rules = $('rules-list');
    G.rules.forEach((r) => { const li = document.createElement('li'); li.textContent = r; rules.appendChild(li); });

    const S = CONFIG.shortcuts;
    const legend = S.reveal.label + ' — ответ · ' + S.winners.label + ' — победитель · ' +
        S.noWinner.label + ' — без победителя · ' + S.next.label + ' — дальше · ' +
        S.mute.label + ' — звук · ' + S.exit.label + ' — выход';
    $('shortcut-legend').textContent = legend;
    $('foot-shortcuts').textContent = 'Клавиши ведущего: ' + legend;

    // Переключатель режимов: подписи из CONFIG, активен режим по умолчанию
    document.querySelectorAll('.mode-btn').forEach((b) => {
        const m = G.modes[b.dataset.mode];
        if (m) {
            b.querySelector('b').textContent = m.label;
            b.querySelector('span').textContent = m.desc;
        }
    });
    updateModeButtons();

    // Выбор файлов
    const inputFolder = $('input-folder'), inputFiles = $('input-files');
    const accept = CONFIG.files.extensions.map((e) => '.' + e).join(',');
    inputFiles.setAttribute('accept', accept);
    if (supportsDir) {
        inputFolder.setAttribute('webkitdirectory', '');
        inputFolder.setAttribute('directory', '');
        inputFolder.setAttribute('multiple', '');
    } else {
        $('btn-folder-label').textContent = 'Выбрать файлы с кадрами';
        $('btn-files').hidden = true;
    }
    $('btn-folder').addEventListener('click', () => { Sound.ensure(); (supportsDir ? inputFolder : inputFiles).click(); });
    $('btn-files').addEventListener('click', () => { Sound.ensure(); inputFiles.click(); });
    inputFolder.addEventListener('change', () => { handleFiles(inputFolder.files); inputFolder.value = ''; });
    inputFiles.addEventListener('change', () => { handleFiles(inputFiles.files); inputFiles.value = ''; });

    // Кнопки потока игры
    $('btn-start').addEventListener('click', () => { Sound.play('click'); showScreen('players'); });
    $('btn-back-menu').addEventListener('click', () => { Sound.play('click'); state.phase = 'menu'; showScreen('start'); });
    $('btn-reroll-all').addEventListener('click', () => {
        // Свежий набор только для текущего числа игроков; правки вне состава не трогаем.
        const used = new Set();
        for (let i = 0; i < state.playerCount; i++) state.rosterNames[i] = uniqueName(used);
        renderRoster();
        Sound.play('click');
    });
    $('btn-go').addEventListener('click', startGame);
    $('btn-reveal').addEventListener('click', revealAnswers);
    $('btn-no-winner').addEventListener('click', noWinner);
    $('btn-next').addEventListener('click', nextRound);
    $('chk-multi').addEventListener('change', (e) => setMultiWinner(e.target.checked));
    $('btn-confirm-multi').addEventListener('click', confirmMultiWinners);
    $('btn-again').addEventListener('click', () => { clearTimers(); Sound.play('click'); showScreen('players'); });
    $('btn-home').addEventListener('click', () => { clearTimers(); Sound.play('click'); state.phase = 'menu'; showScreen('start'); });
    $('btn-sound').addEventListener('click', toggleSound);
    $('btn-exit').addEventListener('click', openModal);
    $('btn-stay').addEventListener('click', closeModal);
    $('btn-quit').addEventListener('click', () => { Sound.play('click'); exitToMenu(); });
    $('modal-exit').addEventListener('click', (e) => { if (e.target === $('modal-exit')) closeModal(); });

    buildCountButtons();
    bindSettings();
    $('toggle-prettify').checked = state.settings.prettify;
    updateSoundButton();
    refreshStartUI();
    FX.init();

    // Пересчёт раскладки при изменении окна (без пересоздания карточек)
    let resizeRaf = 0;
    window.addEventListener('resize', () => {
        cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(() => { FX.resize(); applyLayout(); refitRosterInputs(); });
    });
}

init();