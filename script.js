(function() {
    var $ = function(s, c) {
        return (c || document).querySelector(s)
    }
      , $$ = function(s, c) {
        return [].slice.call((c || document).querySelectorAll(s))
    };
    var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
    var sleep = function(ms) {
        return new Promise(function(r) {
            setTimeout(r, ms)
        }
        )
    };

    /* match clock (0' to 90'+, then loops) */
    var matchMin = 0
      , sheetVis = true;
    function renderClock() {
        $('#clock').textContent = matchMin <= 90 ? matchMin + "'" : "90'+" + (matchMin - 90)
    }
    renderClock();
    setInterval(function() {
        if (!sheetVis || document.hidden)
            return;
        matchMin = (matchMin + 1) % 94;
        renderClock()
    }, 900);

    /* hero: fake cursor clicks the extension icon, popup drops */
    var sheet = $('#sheet')
      , cur = $('#hcur')
      , me = $('#me')
      , entered = false;
    function play() {
        var s = sheet.getBoundingClientRect()
          , m = me.getBoundingClientRect();
        cur.style.setProperty('--to', 'translate(' + (m.left - s.left + m.width / 2 - 3) + 'px,' + (m.top - s.top + m.height / 2 - 2) + 'px)');
        cur.style.setProperty('--from', 'translate(' + (s.width * .55) + 'px,' + (s.height * .8) + 'px)');
        sheet.classList.add('enter');
    }
    if (reduce || !('IntersectionObserver' in window)) {
        sheet.classList.add('enter')
    } else {
        var io = new IntersectionObserver(function(e) {
            sheetVis = e[0].isIntersecting;
            if (sheetVis && !entered) {
                entered = true;
                play()
            }
        }
        ,{
            threshold: .25
        });
        io.observe(sheet)
    }

    /* culé mode toggle */
    var sw = $('#sw')
      , source = $('#source')
      , culeOn = true;
    function renderBars(flat) {
        $$('i', bars).forEach(function(b, i) {
            b.style.height = Math.round((flat ? .08 : vals[i]) * 20) + 'px'
        })
    }
    function setCule(v) {
        culeOn = v;
        sw.checked = v;
        source.classList.toggle('on', v);
        source.setAttribute('aria-pressed', v);
        document.documentElement.classList.toggle('cule-off', !v);
        $('#tag').textContent = v ? '● active' : '○ off';
        $('#state').textContent = v ? '● blaugrana on' : '○ greyscale mode';
        $('#verdict').textContent = v ? '● live' : '○ off';
        if (bars)
            renderBars(!v);
        var tr = $('#trophy');
        if (tr) {
            tr.classList.toggle('on', v);
            $('#trophyst').textContent = v ? '● shining' : '○ paused'
        }
    }
    sw.addEventListener('click', function(e) {
        e.stopPropagation();
        setCule(sw.checked)
    });
    source.addEventListener('click', function() {
        setCule(!culeOn)
    });
    source.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setCule(!culeOn)
        }
    });

    /* hero graph: match intensity */
    var bars = $('#bars')
      , vals = [];
    for (var i = 0; i < 30; i++) {
        bars.appendChild(document.createElement('i'));
        vals.push(reduce ? .45 : .3)
    }
    renderBars(!culeOn);
    if (!reduce) {
        setInterval(function() {
            if (!sheetVis || document.hidden)
                return;
            vals.shift();
            vals.push(culeOn ? .2 + Math.random() * .8 : .08);
            renderBars(false)
        }, 140)
    }

    /* tactic tiles */
    var modes = {
        attack: 'attack',
        midfield: 'midfield',
        defence: 'defence'
    }
      , gameMode = 'midfield'
      , onModeChange = null;
    function setMode(w) {
        w = modes[w] || 'midfield';
        gameMode = w;
        $$('#tiles .tile').forEach(function(x) {
            x.setAttribute('aria-checked', $('b', x).textContent === w)
        });
        $('#stchip').textContent = w;
        $('#now').textContent = w;
        if (onModeChange)
            onModeChange(w)
    }
    $$('#tiles .tile').forEach(function(t) {
        t.addEventListener('click', function() {
            setMode($('b', t).textContent)
        })
    });

    /* heading: types itself, then keeps re-typing the last word */
    var h1 = $('#h1')
      , h1a = $('#h1a')
      , h1b = $('#h1b')
      , caret = document.createElement('i');
    caret.className = 'tcaret';
    async function typeTo(el, txt, sp) {
        for (var i = 0; i <= txt.length; i++) {
            el.textContent = txt.slice(0, i);
            el.parentNode.appendChild(caret);
            if (i < txt.length)
                await sleep(sp + Math.random() * 35)
        }
    }
    async function eraseTo(el, sp) {
        var t = el.textContent;
        for (var i = t.length - 1; i >= 0; i--) {
            el.textContent = t.slice(0, i);
            await sleep(sp)
        }
    }
    if (reduce) {
        h1.classList.add('go')
    } else {
        h1a.textContent = '';
        h1b.textContent = '';
        h1.classList.add('go');
        (async function() {
            await sleep(400);
            await typeTo(h1a, 'Born to', 70);
            await typeTo(h1b, 'play.', 75);
            while (true) {
                await sleep(5200);
                await eraseTo(h1b, 50);
                await sleep(350);
                await typeTo(h1b, 'play.', 80)
            }
        }
        )()
    }

    /* pixel player sprites (shared by the pitch players and the cursor follower) */
    var PL = {
        "BODY": [".........hhhhh..........", "........hhhhhhh.........", "........hhfffff.........", "........hffffff.........", ".........ffffff.........", ".......bbgyyygbb........", ".......bbgbgbgbb........", ".......fbgbgbgbf........", ".......fbgbgbgbf........", "........bgbgbgb.........", "........sssssss.........", "........ss...ss........."],
        "EYE": ["........................", "........................", "...........e.e..........", "...........e.e..........", "........................", "........................", "........................", "........................", "........................", "........................", "........................", "........................"],
        "EYEC": ["........................", "........................", "........................", "...........e.e..........", "........................", "........................", "........................", "........................", "........................", "........................", "........................", "........................"],
        "LEGS": {
            "S": ["........ff...ff.........", "........bb...bb.........", "........gg...gg.........", "........kkk..kkk........"],
            "A": [".......ff.....ff........", "......bb.......bb.......", ".....gg.........gg......", ".....kkk........kkk....."],
            "B": [".........ff.ff..........", ".........bb.bb..........", "........gg...gg.........", "........kkk..kkk........"],
            "J": [".......ff.....ff........", "......bb.......bbggkkk..", ".....gg.................", ".....kkk................"]
        }
    }
      , PALS = {
        "p1": {
            "f": "#f0c4a0",
            "h": "#2c1e16",
            "e": "#111111",
            "b": "#004D98",
            "g": "#A50044",
            "y": "#EDBB00",
            "s": "#002f6c",
            "k": "#1a1a1a"
        },
        "p2": {
            "f": "#d89b6e",
            "h": "#c9963b",
            "e": "#111111",
            "b": "#004D98",
            "g": "#A50044",
            "y": "#EDBB00",
            "s": "#002f6c",
            "k": "#1a1a1a"
        },
        "p3": {
            "f": "#8c5638",
            "h": "#151518",
            "e": "#111111",
            "b": "#004D98",
            "g": "#A50044",
            "y": "#EDBB00",
            "s": "#002f6c",
            "k": "#1a1a1a"
        }
    };
    function layer(rows, pal) {
        var o = '';
        rows.forEach(function(r, y) {
            var x = 0;
            while (x < r.length) {
                var c = r.charAt(x);
                if (pal[c]) {
                    var e = x;
                    while (e + 1 < r.length && r.charAt(e + 1) === c)
                        e++;
                    o += '<rect x="' + x + '" y="' + y + '" width="' + (e - x + 1) + '" height="1" fill="' + pal[c] + '"/>';
                    x = e + 1
                } else
                    x++
            }
        });
        return o
    }
    function playerSVG(name) {
        var p = PALS[name] || PALS.p1;
        return '<svg class="ct" viewBox="0 0 24 16" shape-rendering="crispEdges" aria-hidden="true"><g class="bodyg">' + ['S', 'A', 'B', 'J'].map(function(k) {
            return '<g class="lg' + k + '" transform="translate(0 12)">' + layer(PL.LEGS[k], p) + '</g>'
        }).join('') + layer(PL.BODY, p) + '<g class="eye">' + layer(PL.EYE, p) + '</g><g class="eyec">' + layer(PL.EYEC, p) + '</g></g></svg>'
    }

    /* pitch corner: three blaugrana players dribbling and shooting a football */
    (function() {
        var scene = $('#scene')
          , pitch = $('#pitch');
        if (!scene)
            return;
        var FLOOR = 30
          , CW = 96
          , CH = 64
          , BR = 8
          , W = 0
          , H = 0;
        function size() {
            W = scene.clientWidth;
            H = scene.clientHeight
        }
        size();
        addEventListener('resize', size);
        var ball = document.createElement('div');
        ball.className = 'ball';
        ball.innerHTML = '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#e4e4e4" stroke="#262626" stroke-width="1"/><polygon points="8,5.2 10.6,7.1 9.6,10.1 6.4,10.1 5.4,7.1" fill="#1a1a1a"/><path d="M8 5.2V1.5M10.6 7.1l3.6-1.2M9.6 10.1l2.2 3.2M6.4 10.1L4.2 13.3M5.4 7.1L1.8 5.9" stroke="#1a1a1a" stroke-width="1"/></svg>';
        scene.appendChild(ball);
        var B = {
            x: W * .5,
            z: 0,
            vx: 0,
            vz: 0,
            rot: 0,
            userShot: false,
            blockCool: 0,
            kickAge: 0
        };
        var LEVEL_ORDER = ['easy', 'medium', 'hard']
          , LEVELS = {
            attack: {
                easy: {
                    defSpeed: .6,
                    reactMs: 600,
                    predict: false,
                    clearMin: 180,
                    clearVar: 90,
                    clearVz: 110,
                    goalScale: 1.2
                },
                medium: {
                    defSpeed: 1,
                    reactMs: 300,
                    predict: false,
                    clearMin: 260,
                    clearVar: 140,
                    clearVz: 150,
                    goalScale: 1
                },
                hard: {
                    defSpeed: 1.3,
                    reactMs: 100,
                    predict: true,
                    clearMin: 360,
                    clearVar: 180,
                    clearVz: 190,
                    goalScale: .8
                }
            },
            defence: {
                easy: {
                    shootInterval: 3000,
                    shotSpeed: .72,
                    accuracy: 'easy',
                    fakeChance: 0
                },
                medium: {
                    shootInterval: 2000,
                    shotSpeed: 1,
                    accuracy: 'medium',
                    fakeChance: 0
                },
                hard: {
                    shootInterval: 1200,
                    shotSpeed: 1.32,
                    accuracy: 'hard',
                    fakeChance: .35
                }
            }
        }
          , isCoarse = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches)
          , level = 'easy'
          , pitchCard = $('#pitchCard')
          , lvlBtns = $$('.lchip', pitchCard || document)
          , modeStatus = {
            attack: '● attack · press & shoot',
            midfield: '● midfield · tiki-taka',
            defence: '● defence · hold the line'
        }
          , goalEl = $('.goal', scene)
          , scoreEl = $('#score')
          , scVal = $('#scVal')
          , scoreAtkEl = $('#scoreAtk')
          , scYou = $('#scYou')
          , scDef = $('#scDef')
          , scoreDefEl = $('#scoreDef')
          , scSav = $('#scSav')
          , scGol = $('#scGol')
          , bestYouEl = $('#bestYou')
          , bestSavEl = $('#bestSav')
          , bestMap = {}
          , ftBanner = $('#ftBanner')
          , aimEl = $('#aim')
          , aimLn = $('#aimLn')
          , GK_W = 34
          , GK_H = 34
          , gkEl = document.createElement('div')
          , gkX = W - 56
          , gkZ = 18
          , gkTargetX = W - 56
          , gkTargetZ = 18
          , saves = 0
          , conceded = 0
          , defShooterIdx = 0
          , defTimer = 1100
          , defShotLive = false
          , defShotAge = 0
          , defFakeMs = 0
          , defFakeDone = false
          , lastShooter = null
          , fullTime = false
          , ftTm = 0
          , lvlTm = 0
          , lvlPending = false
          , passes = 0
          , youScore = 0
          , defScore = 0
          , lastKicker = null
          , passReady = false
          , goalTm = 0
          , resetBallTm = 0
          , goalResetting = false
          , drag = null
          , stt;
        function atkCfg() {
            return LEVELS.attack[level]
        }
        function defCfg() {
            return LEVELS.defence[level]
        }
        function goalMaxZ() {
            return Math.round(94 * (gameMode === 'attack' ? atkCfg().goalScale : 1))
        }
        function syncGoalScale() {
            scene.style.setProperty('--gscale', gameMode === 'attack' ? atkCfg().goalScale : 1)
        }
        function syncLvlChips() {
            lvlBtns.forEach(function(b) {
                b.setAttribute('aria-pressed', b.dataset.lvl === level)
            })
        }
        function bestKey(m, l) {
            return 'fan-best-' + m + '-' + l
        }
        function loadBestAll() {
            ['attack', 'defence'].forEach(function(m) {
                LEVEL_ORDER.forEach(function(l) {
                    var k = bestKey(m, l)
                      , v = 0;
                    try {
                        var p = parseInt(localStorage.getItem(k), 10);
                        if (p > 0 && isFinite(p))
                            v = p
                    } catch (err) {}
                    bestMap[k] = v
                })
            })
        }
        function getBest(m, l) {
            return bestMap[bestKey(m, l)] || 0
        }
        function saveBestVal(m, l, val) {
            var k = bestKey(m, l);
            bestMap[k] = val;
            try {
                localStorage.setItem(k, String(val))
            } catch (err) {}
        }
        function renderBest() {
            if (bestYouEl)
                bestYouEl.textContent = getBest('attack', level);
            if (bestSavEl)
                bestSavEl.textContent = getBest('defence', level)
        }
        loadBestAll();
        renderBest();
        syncLvlChips();
        gkEl.className = 'gk';
        gkEl.setAttribute('aria-hidden', 'true');
        gkEl.innerHTML = '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">'
            + '<rect x="5" y="1" width="6" height="2" fill="#2c1e16"/>'
            + '<rect x="5" y="3" width="6" height="3" fill="#f0c4a0"/>'
            + '<rect x="6" y="4" width="1" height="1" fill="#111"/>'
            + '<rect x="9" y="4" width="1" height="1" fill="#111"/>'
            + '<rect x="1" y="5" width="3" height="3" fill="#e4e4e4"/>'
            + '<rect x="12" y="5" width="3" height="3" fill="#e4e4e4"/>'
            + '<rect x="3" y="6" width="2" height="2" fill="#22c55e"/>'
            + '<rect x="11" y="6" width="2" height="2" fill="#22c55e"/>'
            + '<rect x="5" y="6" width="6" height="5" fill="#22c55e"/>'
            + '<rect x="7" y="7" width="2" height="2" fill="#EDBB00"/>'
            + '<rect x="5" y="11" width="6" height="2" fill="#1a1a1a"/>'
            + '<rect x="5" y="13" width="2" height="2" fill="#f0c4a0"/>'
            + '<rect x="9" y="13" width="2" height="2" fill="#f0c4a0"/>'
            + '<rect x="4" y="15" width="3" height="1" fill="#111"/>'
            + '<rect x="9" y="15" width="3" height="1" fill="#111"/>'
            + '</svg>';
        scene.appendChild(gkEl);
        function placeGk() {
            var base = H - FLOOR + 8
              , tilt = reduce ? 0 : Math.max(-10, Math.min(10, (gkTargetZ - gkZ) * .35));
            gkEl.style.transform = 'translate(' + (gkX - GK_W / 2) + 'px,' + (base - GK_H - gkZ) + 'px) rotate(' + tilt + 'deg)'
        }
        function setLevel(l, resetRound) {
            if (!LEVELS.attack[l])
                return;
            clearTimeout(lvlTm);
            lvlPending = false;
            level = l;
            syncLvlChips();
            syncGoalScale();
            renderBest();
            if (resetRound) {
                if (gameMode === 'attack') {
                    setAtkScore(0, 0);
                    resetBallCenter();
                    if (typeof players !== 'undefined')
                        initDefenders()
                } else if (gameMode === 'defence') {
                    if (typeof players !== 'undefined')
                        initDefMode()
                }
            }
        }
        function triggerLevelShift(nextLvl, label) {
            if (lvlPending)
                return;
            lvlPending = true;
            showBubble(label + ': ' + nextLvl.toUpperCase(), W / 2, 42, 'lsay');
            clearTimeout(lvlTm);
            var fromMode = gameMode;
            lvlTm = setTimeout(function() {
                lvlPending = false;
                if (gameMode === fromMode)
                    setLevel(nextLvl, true)
            }, 650)
        }
        lvlBtns.forEach(function(b) {
            b.addEventListener('click', function() {
                setLevel(b.dataset.lvl, true)
            })
        });
        function setDefScore(sv, gl) {
            saves = sv;
            conceded = gl;
            if (sv > getBest('defence', level))
                saveBestVal('defence', level, sv);
            if (scSav)
                scSav.textContent = sv;
            if (scGol)
                scGol.textContent = gl;
            renderBest();
            if (scoreDefEl)
                scoreDefEl.setAttribute('aria-label', 'Defence score: SAVES ' + sv + ' - ' + gl + ' GOALS, best ' + getBest('defence', level))
        }
        function shooterHomeX(i) {
            return Math.max(CW / 2 + 4, Math.min(W - 140, W * [.16, .34, .52][i]))
        }
        function initDefMode() {
            clearTimeout(ftTm);
            clearTimeout(lvlTm);
            lvlPending = false;
            fullTime = false;
            if (ftBanner)
                ftBanner.classList.remove('on');
            var oldLv = $('.lsay', scene);
            if (oldLv)
                oldLv.remove();
            setDefScore(0, 0);
            defShooterIdx = 0;
            defTimer = Math.min(1200, defCfg().shootInterval);
            defShotLive = false;
            defShotAge = 0;
            defFakeMs = 0;
            defFakeDone = false;
            lastShooter = null;
            gkX = gkTargetX = W - 56;
            gkZ = gkTargetZ = 18;
            placeGk();
            players.forEach(function(p, i) {
                p.mode = 'defidle';
                p.x = shooterHomeX(i) - CW / 2;
                p.z = 0;
                p.vz = 0;
                p.dir = 1;
                p.fd = 1;
                p.sp.style.transform = '';
                p.cool = 0;
                p.hit = true;
                setCls(p, 'st');
                p.el.style.transform = 'translate(' + p.x + 'px,' + (H - FLOOR + 8 - CH) + 'px)'
            });
            B.x = shooterHomeX(0) + 22;
            B.z = 0;
            B.vx = 0;
            B.vz = 0;
            B.userShot = false;
            ball.style.transition = '';
            placeBall()
        }
        function onDefSave() {
            defShotLive = false;
            setDefScore(saves + 1, conceded);
            bumpEl(scoreDefEl);
            B.vx = -(240 + Math.random() * 140);
            B.vz = 110 + Math.random() * 120;
            var base = H - FLOOR + 8;
            showBubble('What a save!', Math.max(48, Math.min(W - 50, gkX)), Math.max(40, base - GK_H - gkZ - 28), 'ssay');
            if (!reduce) {
                gkEl.classList.remove('save');
                void gkEl.offsetWidth;
                gkEl.classList.add('save')
            }
            var li = LEVEL_ORDER.indexOf(level);
            if (saves >= 5 && li >= 0 && li < LEVEL_ORDER.length - 1)
                triggerLevelShift(LEVEL_ORDER[li + 1], 'LEVEL UP')
        }
        function onDefGoal() {
            defShotLive = false;
            setDefScore(saves, conceded + 1);
            bumpEl(scoreDefEl);
            showBubble('GOOOL!', Math.max(38, Math.min(W - 38, W - 42)), Math.max(40, H - 154), 'gsay');
            goalBurst(Math.max(20, W - 42), H - 80);
            if (lastShooter) {
                lastShooter.mode = 'happy';
                lastShooter.t = 900;
                lastShooter.z = 0;
                lastShooter.vz = reduce ? 0 : 180
            }
            var li = LEVEL_ORDER.indexOf(level);
            if (conceded >= 3 && li > 0) {
                triggerLevelShift(LEVEL_ORDER[li - 1], 'LEVEL DOWN')
            } else if (li === 0 && conceded >= 5) {
                fullTime = true;
                if (ftBanner)
                    ftBanner.classList.add('on');
                clearTimeout(ftTm);
                ftTm = setTimeout(function() {
                    if (gameMode === 'defence')
                        initDefMode()
                }, 2200)
            }
        }
        function setPasses(n) {
            passes = n;
            if (scVal)
                scVal.textContent = n;
            if (scoreEl)
                scoreEl.setAttribute('aria-label', 'Passes: ' + n)
        }
        function bumpEl(el) {
            if (el && !reduce) {
                el.classList.remove('bump');
                void el.offsetWidth;
                el.classList.add('bump')
            }
        }
        function bumpPass() {
            setPasses(passes + 1);
            bumpEl(scoreEl)
        }
        function setAtkScore(y, d) {
            youScore = y;
            defScore = d;
            if (y > getBest('attack', level))
                saveBestVal('attack', level, y);
            if (scYou)
                scYou.textContent = y;
            if (scDef)
                scDef.textContent = d;
            renderBest();
            if (scoreAtkEl)
                scoreAtkEl.setAttribute('aria-label', 'Attack score: YOU ' + y + ' - ' + d + ' DEF, best ' + getBest('attack', level))
        }
        function placeBall() {
            var base = H - FLOOR + 8;
            ball.style.transform = 'translate(' + (B.x - BR) + 'px,' + (base - 2 * BR - B.z) + 'px) rotate(' + B.rot + 'deg)'
        }
        function resetBallCenter() {
            clearTimeout(resetBallTm);
            goalResetting = false;
            B.x = W * .5;
            B.z = 0;
            B.vx = 0;
            B.vz = 0;
            B.userShot = false;
            B.blockCool = 0;
            ball.style.transition = '';
            placeBall()
        }
        function clearAim() {
            if (aimEl)
                aimEl.classList.remove('on')
        }
        function endDrag() {
            if (!drag)
                return;
            try {
                ball.releasePointerCapture(drag.id)
            } catch (err) {}
            drag = null;
            ball.classList.remove('drag');
            clearAim()
        }
        function showBubble(txt, x, y, cls) {
            if (cls) {
                var old = $('.' + cls, scene);
                if (old)
                    old.remove()
            }
            var sy = document.createElement('span');
            sy.className = 'say' + (cls ? ' ' + cls : '');
            sy.textContent = txt;
            sy.style.left = x + 'px';
            sy.style.top = y + 'px';
            sy.addEventListener('animationend', function() {
                sy.remove()
            });
            scene.appendChild(sy)
        }
        function goalBurst(x, y) {
            if (reduce)
                return;
            for (var i = 0; i < 12; i++)
                (function(i) {
                    var h = document.createElement('i');
                    h.className = 'cnf';
                    h.style.background = ccols[i % ccols.length];
                    h.style.left = (x + (i - 5.5) * 4) + 'px';
                    h.style.top = y + 'px';
                    h.style.setProperty('--dx', ((i - 5.5) * 10 + (Math.random() * 12 - 6)) + 'px');
                    h.style.setProperty('--dy', (-36 - (i % 3) * 16) + 'px');
                    h.style.setProperty('--rot', ((i % 2 ? 1 : -1) * (140 + i * 25)) + 'deg');
                    h.style.animationDelay = (i * 40) + 'ms';
                    h.addEventListener('animationend', function() {
                        h.remove()
                    });
                    scene.appendChild(h)
                }
                )(i)
        }
        function onAtkGoal() {
            if (goalResetting)
                return;
            goalResetting = true;
            var base = H - FLOOR + 8
              , gMax = goalMaxZ();
            setAtkScore(youScore + 1, defScore);
            bumpEl(scoreAtkEl);
            showBubble('GOOOL!', Math.max(38, Math.min(W - 38, W - 42)), Math.max(42, base - gMax - 58), 'gsay');
            goalBurst(Math.max(20, W - 42), Math.max(60, base - gMax * .55));
            var li = LEVEL_ORDER.indexOf(level);
            if (youScore >= 3 && li >= 0 && li < LEVEL_ORDER.length - 1) {
                triggerLevelShift(LEVEL_ORDER[li + 1], 'LEVEL UP')
            }
            resetBallTm = setTimeout(function() {
                if (gameMode === 'attack')
                    resetBallCenter()
            }, 380)
        }
        function onAtkBlock(c) {
            setAtkScore(youScore, defScore + 1);
            bumpEl(scoreAtkEl);
            var base = H - FLOOR + 8;
            showBubble('block', Math.max(28, Math.min(W - 28, c.x + CW / 2)), Math.max(40, base - CH - 18), 'bsay');
            B.blockCool = 260;
            B.userShot = false;
            c.cool = 850
        }
        function syncGoal(hide, instant) {
            clearTimeout(goalTm);
            if (!goalEl)
                return;
            if (hide) {
                scene.classList.add('goal-fade');
                if (instant || reduce) {
                    scene.classList.add('goal-none')
                } else {
                    goalTm = setTimeout(function() {
                        if (gameMode === 'midfield')
                            scene.classList.add('goal-none')
                    }, 380)
                }
            } else {
                scene.classList.remove('goal-none');
                if (!instant && !reduce)
                    void goalEl.offsetWidth;
                scene.classList.remove('goal-fade')
            }
        }
        function initDefenders() {
            players.forEach(function(p) {
                p.mode = 'defend';
                p.z = 0;
                p.vz = 0;
                p.cool = 0;
                p.hit = true
            })
        }
        function initDefaultAI() {
            players[0].mode = 'dribble';
            players[0].t = 7000;
            players[1].mode = 'dribble';
            players[1].t = 6000;
            players[2].mode = 'rest';
            players[2].t = 8000;
            players.forEach(function(p) {
                p.z = 0;
                p.vz = 0;
                p.hit = true
            })
        }
        function applyMode(w, instant) {
            var prev = scene.dataset.mode;
            scene.dataset.mode = w;
            if (pitchCard)
                pitchCard.classList.toggle('is-mid', w === 'midfield');
            endDrag();
            clearTimeout(resetBallTm);
            clearTimeout(ftTm);
            clearTimeout(lvlTm);
            lvlPending = false;
            goalResetting = false;
            fullTime = false;
            defShotLive = false;
            if (ftBanner)
                ftBanner.classList.remove('on');
            var oldLv = $('.lsay', scene);
            if (oldLv)
                oldLv.remove();
            syncGoalScale();
            renderBest();
            syncGoal(w === 'midfield', instant);
            if (w === 'midfield') {
                setPasses(0);
                lastKicker = null;
                passReady = false;
                B.userShot = false;
                if ((prev === 'attack' || prev === 'defence') && typeof players !== 'undefined')
                    initDefaultAI()
            } else if (w === 'attack') {
                setAtkScore(0, 0);
                resetBallCenter();
                if (typeof players !== 'undefined')
                    initDefenders()
            } else if (w === 'defence') {
                B.userShot = false;
                if (typeof players !== 'undefined')
                    initDefMode()
            }
            clearTimeout(stt);
            var st = $('#pitchst');
            if (st)
                st.textContent = modeStatus[w] || '● 3 players on pitch'
        }
        function updateKeeperTarget(e) {
            if (gameMode !== 'defence')
                return;
            var sr = scene.getBoundingClientRect()
              , base = H - FLOOR + 8
              , fx = Math.max(0, Math.min(1, (e.clientX - sr.left) / Math.max(1, W)))
              , rawZ = base - (e.clientY - sr.top) - GK_H / 2;
            gkTargetX = (W - 72) + fx * 30;
            gkTargetZ = Math.max(0, Math.min(62, rawZ));
            if (reduce) {
                gkX = gkTargetX;
                gkZ = gkTargetZ;
                placeGk()
            }
        }
        scene.addEventListener('pointermove', updateKeeperTarget);
        scene.addEventListener('pointerdown', function(e) {
            if (gameMode !== 'defence')
                return;
            if (e.target.closest('.pc'))
                return;
            updateKeeperTarget(e)
        });
        ball.addEventListener('pointerdown', function(e) {
            if (gameMode !== 'attack' || goalResetting)
                return;
            if (e.pointerType === 'mouse' && e.button !== 0)
                return;
            e.preventDefault();
            e.stopPropagation();
            drag = {
                id: e.pointerId,
                sx: e.clientX,
                sy: e.clientY,
                samples: [{
                    x: e.clientX,
                    y: e.clientY,
                    t: performance.now()
                }]
            };
            ball.classList.add('drag');
            ball.style.transition = '';
            B.vx = 0;
            B.vz = 0;
            B.userShot = false;
            try {
                ball.setPointerCapture(e.pointerId)
            } catch (err) {}
        });
        window.addEventListener('pointermove', function(e) {
            if (!drag || e.pointerId !== drag.id)
                return;
            var now = performance.now();
            drag.samples.push({
                x: e.clientX,
                y: e.clientY,
                t: now
            });
            while (drag.samples.length > 2 && now - drag.samples[0].t > 140)
                drag.samples.shift();
            if (aimEl && aimLn) {
                var base = H - FLOOR + 8
                  , bx = B.x
                  , by = base - BR - B.z
                  , dx = e.clientX - drag.sx
                  , dy = e.clientY - drag.sy
                  , len = Math.hypot(dx, dy);
                if (len >= 6) {
                    var cl = Math.min(96, len);
                    aimLn.setAttribute('x1', bx);
                    aimLn.setAttribute('y1', by);
                    aimLn.setAttribute('x2', bx + dx / len * cl);
                    aimLn.setAttribute('y2', by + dy / len * cl);
                    aimEl.classList.add('on')
                } else {
                    aimEl.classList.remove('on')
                }
            }
        });
        function finishBallDrag(e, cancelled) {
            if (!drag || e.pointerId !== drag.id)
                return;
            var d = drag;
            endDrag();
            if (cancelled || gameMode !== 'attack' || goalResetting)
                return;
            var dx = e.clientX - d.sx
              , dy = e.clientY - d.sy;
            if (Math.hypot(dx, dy) < 8)
                return;
            if (reduce) {
                var base = H - FLOOR + 8
                  , maxZ = base - 2 * BR - 4
                  , nx = Math.max(BR, Math.min(W - BR - 24, B.x + dx * 2.2))
                  , nz = Math.max(0, Math.min(maxZ, B.z - dy * 1.4));
                B.x = nx;
                B.z = nz;
                ball.style.transition = 'transform .24s ease-out';
                placeBall();
                if (nx >= W - 68 && nz <= goalMaxZ()) {
                    onAtkGoal()
                } else if (dx > 0 && nz <= (atkCfg().predict ? 52 : 44)) {
                    for (var i = 0; i < players.length; i++) {
                        if (Math.abs((players[i].x + CW / 2) - nx) < 34 && nx < W - 46) {
                            onAtkBlock(players[i]);
                            B.x = Math.max(BR, nx - 55);
                            placeBall();
                            break
                        }
                    }
                }
                return
            }
            var vx = dx * 9
              , vz = -dy * 9;
            if (d.samples.length >= 2) {
                var s0 = d.samples[0]
                  , s1 = d.samples[d.samples.length - 1]
                  , dtMs = s1.t - s0.t;
                if (dtMs >= 16) {
                    var fvx = (s1.x - s0.x) / dtMs * 820
                      , fvz = -(s1.y - s0.y) / dtMs * 820;
                    if (Math.hypot(fvx, fvz) > Math.hypot(vx, vz)) {
                        vx = fvx;
                        vz = fvz
                    }
                }
            }
            var spd = Math.hypot(vx, vz);
            if (spd > 940) {
                vx = vx / spd * 940;
                vz = vz / spd * 940
            }
            if (vz < 120 && Math.abs(vx) > 80)
                vz = Math.max(vz, 160);
            B.vx = vx;
            B.vz = Math.max(-200, Math.min(720, vz));
            B.userShot = true;
            B.kickAge = 0;
            go()
        }
        window.addEventListener('pointerup', function(e) {
            finishBallDrag(e, false)
        });
        window.addEventListener('pointercancel', function(e) {
            finishBallDrag(e, true)
        });
        setMode(gameMode);
        applyMode(gameMode, true);
        onModeChange = function(w) {
            applyMode(w, false)
        }
        ;
        var defs = ['p1', 'p2', 'p3'];
        function setCls(c, cls) {
            if (cls !== c.cls) {
                c.el.classList.remove('st', 'w1', 'w2', 'jp', 'lf', 'hp');
                c.el.classList.add(cls);
                c.cls = cls
            }
        }
        var players = defs.map(function(n, i) {
            var el = document.createElement('div');
            el.className = 'pc st';
            el.tabIndex = 0;
            el.setAttribute('role', 'button');
            el.setAttribute('aria-label', 'Celebrate goal with player ' + (i + 1));
            el.innerHTML = '<div class="sp">' + playerSVG(n) + '</div><i class="zz">z</i>';
            scene.appendChild(el);
            var c = {
                el: el,
                sp: $('.sp', el),
                x: W * (.16 + .28 * i),
                z: 0,
                vz: 0,
                dir: i % 2 ? -1 : 1,
                mode: 'idle',
                t: 800 + i * 700,
                tx: 0,
                cool: 0,
                fr: 0,
                ft: 0,
                cls: 'st',
                fd: null,
                hit: true
            };
            el.addEventListener('click', function() {
                celebrate(c)
            });
            el.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    celebrate(c)
                }
            });
            return c
        });
        players[0].mode = 'dribble';
        players[0].t = 7000;
        players[1].mode = 'dribble';
        players[1].t = 6000;
        players[2].mode = 'rest';
        players[2].t = 8000;
        function pick(c) {
            c.mode = 'idle';
            var r = Math.random()
              , np = players.filter(function(k) {
                return k.mode === 'dribble' || k.mode === 'shoot'
            }).length
              , nn = players.filter(function(k) {
                return k.mode === 'rest'
            }).length;
            if (np < 2 && r < .5) {
                c.mode = 'dribble';
                c.t = 5000 + Math.random() * 5000
            } else if (r < .74) {
                c.mode = 'wander';
                c.tx = 24 + Math.random() * Math.max(24, W - CW - 76);
                c.t = 7000
            } else if (r < .9 || nn >= 1) {
                c.t = 2000 + Math.random() * 2500
            } else {
                c.mode = 'rest';
                c.t = 6000 + Math.random() * 3500
            }
        }
        function separate() {
            if (gameMode === 'defence')
                return;
            for (var i = 0; i < players.length; i++)
                for (var k = i + 1; k < players.length; k++) {
                    var a = players[i]
                      , b = players[k]
                      , d = a.x - b.x
                      , ov = (gameMode === 'attack' ? 56 : 92) - Math.abs(d);
                    if (ov > 0) {
                        var sg = d >= 0 ? 1 : -1
                          , na = a.mode === 'rest'
                          , nb = b.mode === 'rest';
                        if (na && !nb)
                            b.x -= sg * ov * .4;
                        else if (nb && !na)
                            a.x += sg * ov * .4;
                        else if (!na && !nb) {
                            a.x += sg * ov * .25;
                            b.x -= sg * ov * .25
                        }
                    }
                }
        }
        function step(dt) {
            var s = dt / 1000
              , base = H - FLOOR + 8
              , maxZ = base - 2 * BR - 4;
            if (B.blockCool > 0)
                B.blockCool -= dt;
            if (B.userShot)
                B.kickAge += dt;
            if (gameMode === 'defence') {
                gkX += (gkTargetX - gkX) * Math.min(1, s * 18);
                gkZ += (gkTargetZ - gkZ) * Math.min(1, s * 18);
                placeGk();
                if (!fullTime && !lvlPending) {
                    if (defShotLive) {
                        defShotAge += dt;
                        if (defShotAge > 2800)
                            defShotLive = false
                    } else {
                        defTimer -= dt;
                        if (defTimer <= 0) {
                            var sh = players[defShooterIdx]
                              , dc = defCfg();
                            defShooterIdx = (defShooterIdx + 1) % players.length;
                            lastShooter = sh;
                            sh.mode = 'defshoot';
                            sh.z = 0;
                            sh.vz = 180;
                            sh.dir = 1;
                            sh.hit = false;
                            defFakeMs = Math.random() < dc.fakeChance ? 380 + Math.random() * 180 : 0;
                            defFakeDone = false;
                            B.x = sh.x + CW / 2 + 22;
                            B.z = 0;
                            B.vx = 0;
                            B.vz = 0;
                            defShotLive = true;
                            defShotAge = 0;
                            defTimer = dc.shootInterval
                        }
                    }
                }
            }
            if (!drag && !goalResetting) {
                B.vx *= Math.pow(.4, s);
                B.x += B.vx * s;
                if (gameMode === 'defence' && defShotLive && B.vx > 0 && B.x >= gkX - 24 && B.x <= gkX + 24 && B.z >= gkZ - 10 && B.z <= gkZ + GK_H + 6) {
                    onDefSave()
                }
                if (B.x < BR) {
                    B.x = BR;
                    B.vx = Math.abs(B.vx) * .8
                }
                var rMax = W - BR - (gameMode === 'midfield' ? 4 : 24);
                if (B.x > rMax) {
                    B.x = rMax;
                    if (gameMode === 'attack' && B.vx > 0 && B.z <= goalMaxZ()) {
                        onAtkGoal()
                    } else if (gameMode === 'defence' && defShotLive && B.vx > 0) {
                        onDefGoal()
                    }
                    B.vx = -Math.abs(B.vx) * .8
                }
                if (B.z > 0 || B.vz !== 0) {
                    B.vz -= 900 * s;
                    B.z += B.vz * s;
                    if ((gameMode === 'attack' || gameMode === 'defence') && B.z > maxZ) {
                        B.z = maxZ;
                        B.vz = -Math.abs(B.vz) * .45
                    }
                    if (B.z <= 0) {
                        B.z = 0;
                        B.vz = Math.abs(B.vz) > 40 ? -B.vz * .45 : 0
                    }
                }
                B.rot += B.vx * s * 3
            }
            placeBall();
            players.forEach(function(c, pi) {
                c.t -= dt;
                if (c.cool > 0)
                    c.cool -= dt;
                var cx = c.x + CW / 2
                  , moving = false
                  , sp = 0
                  , want = null;
                if (c.mode === 'happy') {
                    if (c.z > 0 || c.vz !== 0) {
                        c.vz -= 900 * s;
                        c.z += c.vz * s;
                        if (c.z <= 0) {
                            c.z = 0;
                            c.vz = 0
                        }
                    }
                    if (c.t <= 0) {
                        c.mode = gameMode === 'attack' ? 'defend' : (gameMode === 'defence' ? 'defidle' : 'idle');
                        c.t = 1500
                    }
                } else if (c.mode === 'defidle') {
                    want = shooterHomeX(pi);
                    sp = 100;
                    if (Math.abs(want - cx) <= 4)
                        c.dir = 1
                } else if (c.mode === 'defshoot') {
                    if (!c.hit && c.vz <= 0 && defFakeMs > 0 && !defFakeDone) {
                        defFakeMs -= dt;
                        c.z = 0;
                        if (defFakeMs <= 0) {
                            defFakeDone = true;
                            c.vz = 180
                        }
                    } else {
                        c.vz -= 900 * s;
                        c.z += c.vz * s;
                        if (!c.hit && c.vz <= 0) {
                            c.hit = true;
                            var dc = defCfg()
                              , spd = dc.shotSpeed * (isCoarse && level === 'hard' ? .85 : 1)
                              , dk = -Math.log(.4)
                              , dDist = (W - 32) - B.x
                              , baseT = (W < 480 ? .48 : .62) + Math.random() * .24
                              , dT = baseT / spd
                              , cornerZ = 40;
                            if (dc.accuracy === 'easy') {
                                cornerZ = Math.random() < .8 ? Math.max(8, Math.min(82, gkTargetZ + GK_H * .5 + (Math.random() * 28 - 14))) : 24 + Math.random() * 38
                            } else if (dc.accuracy === 'hard') {
                                var topC = 70 + Math.random() * 18
                                  , botC = 4 + Math.random() * 16
                                  , gkMid = gkTargetZ + GK_H * .5;
                                cornerZ = Math.random() < .65 ? (Math.abs(topC - gkMid) > Math.abs(botC - gkMid) ? topC : botC) : (Math.random() < .5 ? topC : botC)
                            } else {
                                var cp = Math.floor(Math.random() * 3);
                                cornerZ = cp === 0 ? 6 + Math.random() * 18 : (cp === 1 ? 32 + Math.random() * 22 : 64 + Math.random() * 22)
                            }
                            B.vx = dDist * dk / (1 - Math.exp(-dk * dT));
                            B.vz = (cornerZ - B.z + 450 * dT * dT) / dT
                        }
                        if (c.z <= 0) {
                            c.z = 0;
                            c.vz = 0;
                            c.mode = 'defidle'
                        }
                    }
                } else if (c.mode === 'defend') {
                    var ac = atkCfg();
                    if (c.z > 0 || c.vz !== 0) {
                        c.vz -= 900 * s;
                        c.z += c.vz * s;
                        if (c.z <= 0) {
                            c.z = 0;
                            c.vz = 0
                        }
                    }
                    var gLine = W - 64
                      , minDef = Math.min(gLine - 16, B.x + 115)
                      , frac = [.15, .55, .95][pi]
                      , trackX = ac.predict && B.vx > 20 ? Math.min(gLine + 6, B.x + B.vx * .22) : B.x
                      , home = Math.max(CW / 2 + 2, Math.min(gLine + 6, (ac.predict && B.vx > 20 ? Math.min(gLine - 16, trackX + 20) : minDef) + (gLine - minDef) * frac))
                      , bd = B.x - cx
                      , bLimit = ac.predict ? 52 : 44
                      , bKick = ac.predict ? 100 : 120;
                    if (!goalResetting && B.vx > 35 && B.kickAge >= bKick && B.blockCool <= 0 && c.cool <= 0 && B.x < W - 46 && Math.abs(bd) < 22 && B.z <= bLimit) {
                        c.z = 0;
                        c.vz = ac.predict ? 200 : 160;
                        c.dir = -1;
                        B.vx = -(ac.clearMin + Math.random() * ac.clearVar);
                        B.vz = ac.clearVz + Math.random() * 70;
                        onAtkBlock(c)
                    } else if (!goalResetting && B.vx > 20 && B.kickAge >= ac.reactMs && Math.abs(trackX - cx) < (ac.predict ? 150 : 105) && B.x < gLine) {
                        want = trackX;
                        sp = 175 * ac.defSpeed
                    } else {
                        want = home;
                        sp = 115 * ac.defSpeed
                    }
                    if (want !== null && Math.abs(want - cx) <= 4) {
                        c.dir = B.x >= cx ? 1 : -1
                    }
                } else if (c.mode === 'shoot') {
                    c.vz -= 900 * s;
                    c.z += c.vz * s;
                    c.x += c.dir * 70 * s;
                    if (!c.hit && c.vz <= 0) {
                        c.hit = true;
                        var kk = c.dir;
                        if (kk > 0 && B.x > W * .7)
                            kk = -1;
                        else if (kk < 0 && B.x < W * .3)
                            kk = 1;
                        B.vx = kk * (170 + Math.random() * 190);
                        B.vz = 130 + Math.random() * 100;
                        if (gameMode === 'midfield') {
                            if (passReady && lastKicker && lastKicker !== c)
                                bumpPass();
                            lastKicker = c;
                            passReady = true
                        }
                    }
                    if (c.z <= 0) {
                        c.z = 0;
                        c.vz = 0;
                        c.mode = 'dribble';
                        c.cool = 700
                    }
                } else if (c.mode === 'dribble') {
                    var d = B.x - cx;
                    if (Math.abs(d) < 50 && c.cool <= 0) {
                        c.mode = 'shoot';
                        c.vz = 230;
                        c.hit = false;
                        c.dir = d >= 0 ? 1 : -1
                    } else {
                        want = B.x - (d >= 0 ? 1 : -1) * 40;
                        sp = 150
                    }
                    if (c.t <= 0) {
                        c.mode = 'idle';
                        c.t = 1500
                    }
                } else if (c.mode === 'wander') {
                    want = c.tx;
                    sp = 70;
                    if (Math.abs(want - cx) < 6 || c.t <= 0) {
                        c.mode = 'idle';
                        c.t = 1800 + Math.random() * 2000
                    }
                } else if (c.t <= 0)
                    pick(c);
                if (want !== null) {
                    var dx = want - cx;
                    if (Math.abs(dx) > 4) {
                        c.x += Math.sign(dx) * Math.min(sp * s, Math.abs(dx));
                        c.dir = dx > 0 ? 1 : -1;
                        moving = true
                    }
                }
                c.x = Math.max(2, Math.min(W - CW - 2, c.x));
                var cls;
                if (c.mode === 'happy')
                    cls = 'hp';
                else if (c.mode === 'shoot' || c.mode === 'defshoot' || (c.mode === 'defend' && c.z > 0))
                    cls = 'jp';
                else if (c.mode === 'rest')
                    cls = 'lf';
                else if (moving) {
                    c.ft += dt;
                    if (c.ft > (sp > 100 ? 110 : 170)) {
                        c.ft = 0;
                        c.fr = 1 - c.fr
                    }
                    cls = c.fr ? 'w1' : 'w2'
                } else
                    cls = 'st';
                setCls(c, cls);
                if (c.dir !== c.fd) {
                    c.sp.style.transform = c.dir < 0 ? 'scaleX(-1)' : '';
                    c.fd = c.dir
                }
            });
            separate();
            players.forEach(function(c) {
                c.x = Math.max(2, Math.min(W - CW - 2, c.x));
                c.el.style.transform = 'translate(' + c.x + 'px,' + (base - CH - c.z) + 'px)'
            });
            if (gameMode === 'midfield' && passReady && lastKicker && B.z < 52) {
                for (var i = 0; i < players.length; i++) {
                    var p = players[i];
                    if (p !== lastKicker && Math.abs((p.x + CW / 2) - B.x) < 42) {
                        bumpPass();
                        lastKicker = p;
                        passReady = false;
                        break
                    }
                }
            }
        }
        var words = ['GOOOL!', 'VISCA!', 'FORÇA!']
          , ccols = ['var(--blue)', 'var(--garnet)', 'var(--ok)']
          , wi = 0;
        function celebrate(c) {
            c.mode = 'happy';
            c.t = 2600;
            c.z = 0;
            c.vz = reduce ? 0 : 210;
            if (reduce) {
                setCls(c, 'hp');
                setTimeout(function() {
                    setCls(c, 'st')
                }, 2600)
            }
            var cx = c.x + CW / 2
              , base = H - FLOOR + 8;
            var sy = document.createElement('span');
            sy.className = 'say';
            sy.textContent = words[wi++ % words.length];
            sy.style.left = cx + 'px';
            sy.style.top = (base - CH - 18) + 'px';
            sy.addEventListener('animationend', function() {
                sy.remove()
            });
            scene.appendChild(sy);
            if (!reduce) {
                for (var i = 0; i < 9; i++)
                    (function(i) {
                        var h = document.createElement('i');
                        h.className = 'cnf';
                        h.style.background = ccols[i % ccols.length];
                        h.style.left = (cx + (i - 4) * 5) + 'px';
                        h.style.top = (base - CH + 6) + 'px';
                        h.style.setProperty('--dx', ((i - 4) * 11) + 'px');
                        h.style.setProperty('--dy', (-38 - (i % 3) * 14) + 'px');
                        h.style.setProperty('--rot', ((i % 2 ? 1 : -1) * (140 + i * 25)) + 'deg');
                        h.style.animationDelay = (i * 45) + 'ms';
                        h.addEventListener('animationend', function() {
                            h.remove()
                        });
                        scene.appendChild(h)
                    }
                    )(i)
            }
            var st = $('#pitchst');
            st.textContent = '★ feeling the goal';
            clearTimeout(stt);
            stt = setTimeout(function() {
                st.textContent = modeStatus[gameMode] || '● 3 players on pitch'
            }, 2600)
        }
        var vis = false
          , raf = 0
          , last = 0;
        function frame(ts) {
            raf = 0;
            if (!vis || document.hidden)
                return;
            if (!last)
                last = ts;
            var dt = Math.min(50, ts - last);
            last = ts;
            step(dt);
            raf = requestAnimationFrame(frame)
        }
        function go() {
            if (!raf && vis && !reduce) {
                last = 0;
                raf = requestAnimationFrame(frame)
            }
        }
        if (reduce) {
            players[2].mode = 'rest';
            step(16)
        } else if ('IntersectionObserver' in window) {
            new IntersectionObserver(function(e) {
                vis = e[0].isIntersecting;
                go()
            }
            ,{
                threshold: .1
            }).observe(scene);
            if (pitch) {
                new IntersectionObserver(function(e) {
                    pitch.classList.toggle('off', !e[0].isIntersecting)
                }
                ,{
                    threshold: .05
                }).observe(pitch)
            }
            document.addEventListener('visibilitychange', go)
        } else {
            vis = true;
            go()
        }
    }
    )();

    /* cursor styles: pixel player by default, plus rolling ball, boot prints, confetti and precision styles */
    (function() {
        if (reduce || !matchMedia('(hover:hover) and (pointer:fine)').matches)
            return;
        var root = document.documentElement
          , S = [['player', 'player'], ['arrow', 'arrow'], ['ball', 'ball'], ['pixel', 'pixels'], ['box', 'brackets'], ['boot', 'boot'], ['confetti', 'confetti']];
        var cur = 'player';
        try {
            var sv = localStorage.getItem('fan-cur1');
            if (sv && S.some(function(x) {
                return x[0] === sv
            }))
                cur = sv
        } catch (e) {}
        function mk(tag, cls, inner) {
            var e = document.createElement(tag);
            e.className = cls;
            if (inner)
                e.innerHTML = inner;
            document.body.appendChild(e);
            return e
        }
        var PIXBALL = '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="5" y="1" width="6" height="1" fill="#1a1a1a"/><rect x="3" y="2" width="2" height="1" fill="#1a1a1a"/><rect x="5" y="2" width="6" height="1" fill="#e4e4e4"/><rect x="11" y="2" width="2" height="1" fill="#1a1a1a"/><rect x="2" y="3" width="1" height="2" fill="#1a1a1a"/><rect x="3" y="3" width="10" height="2" fill="#e4e4e4"/><rect x="13" y="3" width="1" height="2" fill="#1a1a1a"/><rect x="7" y="2" width="2" height="2" fill="#1a1a1a"/><rect x="1" y="5" width="1" height="6" fill="#1a1a1a"/><rect x="2" y="5" width="12" height="6" fill="#e4e4e4"/><rect x="14" y="5" width="1" height="6" fill="#1a1a1a"/><rect x="6" y="6" width="4" height="3" fill="#1a1a1a"/><rect x="7" y="5" width="2" height="1" fill="#1a1a1a"/><rect x="2" y="7" width="2" height="2" fill="#1a1a1a"/><rect x="12" y="7" width="2" height="2" fill="#1a1a1a"/><rect x="2" y="11" width="1" height="2" fill="#1a1a1a"/><rect x="3" y="11" width="10" height="2" fill="#cfcfcf"/><rect x="13" y="11" width="1" height="2" fill="#1a1a1a"/><rect x="4" y="11" width="2" height="2" fill="#1a1a1a"/><rect x="10" y="11" width="2" height="2" fill="#1a1a1a"/><rect x="3" y="13" width="2" height="1" fill="#1a1a1a"/><rect x="5" y="13" width="6" height="1" fill="#a8a8a8"/><rect x="11" y="13" width="2" height="1" fill="#1a1a1a"/><rect x="5" y="14" width="6" height="1" fill="#1a1a1a"/></svg>';
        var fx = mk('div', 'fx')
          , kd = mk('div', 'k-d')
          , kb = mk('div', 'k-b')
          , kp = mk('div', 'k-player st', '<div class="sp">' + playerSVG('p1') + '</div><i class="zz">z</i>')
          , kball = mk('div', 'k-ball', '<div class="sp">' + PIXBALL + '</div>')
          , pSp = $('.sp', kp)
          , bSp = $('.sp', kball);
        var box = mk('aside', 'curbox', '<div class="ch"><span>cursor</span><b>pick a style</b></div><div class="cchips" id="cc"></div>');
        box.setAttribute('aria-label', 'Cursor styles');
        var cc = $('#cc');
        var px = -60
          , py = innerHeight * .62
          , bx = -40
          , by = innerHeight * .62
          , pdir = 1
          , mx = innerWidth * .34
          , my = innerHeight * .55
          , idle = 0
          , cf = 0
          , cft = 0
          , pcls = ''
          , pfd = null
          , rot = 0
          , followRaf = 0
          , boxRaf = 0
          , fl = 0;
        kp.style.transform = 'translate(-100px,' + py + 'px)';
        kball.style.transform = 'translate(-100px,' + by + 'px)';
        function chips() {
            cc.innerHTML = '';
            S.forEach(function(x) {
                var b = document.createElement('button');
                b.className = 'cchip';
                b.textContent = x[1];
                b.dataset.id = x[0];
                b.setAttribute('aria-pressed', cur === x[0]);
                cc.appendChild(b)
            })
        }
        function apply() {
            root.dataset.cur = cur;
            chips();
            try {
                localStorage.setItem('fan-cur1', cur)
            } catch (e) {}
            if (cur === 'player' || cur === 'ball')
                startFollow();
            if (cur === 'box')
                startBox()
        }
        function setP(c) {
            if (c !== pcls) {
                kp.classList.remove('st', 'w1', 'w2', 'lf');
                kp.classList.add(c);
                pcls = c
            }
        }
        function followFrame(ts) {
            followRaf = 0;
            if ((cur !== 'player' && cur !== 'ball') || document.hidden)
                return;
            if (!fl)
                fl = ts;
            var dt = Math.min(50, ts - fl);
            fl = ts;
            var s = dt / 1000;
            if (cur === 'player') {
                var tx = Math.max(26, Math.min(innerWidth - 26, mx - 34))
                  , ty = Math.max(36, Math.min(innerHeight - 4, my + 26));
                var dx = tx - px
                  , dy = ty - py
                  , d = Math.hypot(dx, dy);
                if (d > 8) {
                    var sp = Math.min(d > 300 ? 480 : d > 120 ? 300 : 170, d * 7)
                      , k = Math.min(sp * s, d) / d;
                    px += dx * k;
                    py += dy * k;
                    idle = 0;
                    if (Math.abs(dx) > 3)
                        pdir = dx > 0 ? 1 : -1;
                    cft += dt;
                    if (cft > (sp > 250 ? 100 : 160)) {
                        cft = 0;
                        cf = 1 - cf
                    }
                    setP(cf ? 'w1' : 'w2')
                } else {
                    idle += dt;
                    setP(idle > 4500 ? 'lf' : 'st')
                }
                kp.style.transform = 'translate(' + (px - 24) + 'px,' + (py - 32) + 'px)';
                if (pdir !== pfd) {
                    pSp.style.transform = pdir < 0 ? 'scaleX(-1)' : '';
                    pfd = pdir
                }
            } else {
                var btx = Math.max(16, Math.min(innerWidth - 16, mx - 24))
                  , bty = Math.max(16, Math.min(innerHeight - 16, my + 20));
                var bdx = btx - bx
                  , bdy = bty - by
                  , bd = Math.hypot(bdx, bdy);
                if (bd > 2) {
                    var bsp = Math.min(bd > 300 ? 520 : bd > 120 ? 320 : 190, bd * 7.5)
                      , stepDist = Math.min(bsp * s, bd)
                      , bk = stepDist / bd;
                    bx += bdx * bk;
                    by += bdy * bk;
                    rot += (bdx >= 0 ? 1 : -1) * stepDist * 4.5
                }
                kball.style.transform = 'translate(' + (bx - 12) + 'px,' + (by - 12) + 'px)';
                bSp.style.transform = 'rotate(' + rot + 'deg)'
            }
            followRaf = requestAnimationFrame(followFrame)
        }
        function startFollow() {
            if (!followRaf && !document.hidden) {
                fl = 0;
                followRaf = requestAnimationFrame(followFrame)
            }
        }
        function boxLoop() {
            boxRaf = 0;
            if (cur !== 'box' || document.hidden)
                return;
            rx += (mx - rx) * .2;
            ry += (my - ry) * .2;
            kb.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
            boxRaf = requestAnimationFrame(boxLoop)
        }
        function startBox() {
            if (!boxRaf && !document.hidden)
                boxRaf = requestAnimationFrame(boxLoop)
        }
        document.addEventListener('visibilitychange', function() {
            if (cur === 'player' || cur === 'ball')
                startFollow();
            if (cur === 'box')
                startBox()
        });
        cc.addEventListener('click', function(e) {
            var b = e.target.closest('button');
            if (!b)
                return;
            cur = b.dataset.id;
            apply()
        });
        $('.ch', box).addEventListener('click', function() {
            box.classList.toggle('min')
        });
        apply();

        var BOOT = '<svg viewBox="0 0 14 18"><g fill="currentColor"><rect x="3" y="1" width="8" height="9" rx="4"/><rect x="4" y="11" width="6" height="6" rx="2.5"/><circle cx="4.5" cy="3.5" r="1" fill="#0b0b0b"/><circle cx="9.5" cy="3.5" r="1" fill="#0b0b0b"/><circle cx="4.5" cy="7.5" r="1" fill="#0b0b0b"/><circle cx="9.5" cy="7.5" r="1" fill="#0b0b0b"/><circle cx="5" cy="14" r="1" fill="#0b0b0b"/><circle cx="9" cy="14" r="1" fill="#0b0b0b"/></g></svg>';
        var ccols = ['var(--blue)', 'var(--garnet)', 'var(--ok)'];
        var gap = {
            pixel: 14,
            boot: 36,
            confetti: 26
        }
          , flip = 1
          , acc = 0
          , lx = null
          , ly = null
          , rx = 0
          , ry = 0
          , ci = 0;
        function spawn(dx, dy) {
            if (!gap[cur] || acc < gap[cur])
                return;
            acc = 0;
            var p = document.createElement('i');
            p.className = 'pt ' + cur;
            if (cur === 'pixel') {
                p.style.left = mx + 'px';
                p.style.top = my + 'px';
                p.style.setProperty('--x', (Math.random() * 18 - 9) + 'px');
                p.style.setProperty('--y', (Math.random() * 18 - 9) + 'px')
            } else if (cur === 'boot') {
                var a = Math.atan2(dy, dx);
                p.style.left = (mx - Math.sin(a) * 7 * flip) + 'px';
                p.style.top = (my + Math.cos(a) * 7 * flip) + 'px';
                flip = -flip;
                p.style.setProperty('--rot', (a * 180 / Math.PI + 90) + 'deg');
                p.innerHTML = BOOT
            } else {
                p.style.left = mx + 'px';
                p.style.top = my + 'px';
                p.style.background = ccols[ci++ % ccols.length];
                p.style.setProperty('--x', (Math.random() * 28 - 14) + 'px');
                p.style.setProperty('--y', (Math.random() * 24 - 6) + 'px');
                p.style.setProperty('--rot', (Math.random() * 260 - 130) + 'deg')
            }
            p.addEventListener('animationend', function() {
                p.remove()
            });
            fx.appendChild(p)
        }
        addEventListener('mousemove', function(e) {
            mx = e.clientX;
            my = e.clientY;
            root.classList.add('moved');
            root.classList.remove('out');
            idle = 0;
            kd.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
            if (lx !== null) {
                var dx = mx - lx
                  , dy = my - ly
                  , dd = Math.hypot(dx, dy);
                if (dd < 400) {
                    acc += dd;
                    spawn(dx, dy)
                }
            }
            lx = mx;
            ly = my
        }, {
            passive: true
        });
        document.addEventListener('mouseover', function(e) {
            var h = !!e.target.closest('a,button,[role=button],label,input,.tile,.source');
            kb.classList.toggle('h', h)
        });
        root.addEventListener('mouseleave', function() {
            root.classList.add('out')
        });
    }
    )();

    /* copy */
    var toast = $('#toast'), tm;
    function fallbackCopy(txt) {
        var ta = document.createElement('textarea');
        ta.value = txt;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy')
        } catch (err) {}
        ta.remove()
    }
    $$('[data-copy]').forEach(function(a) {
        a.addEventListener('click', function(e) {
            e.preventDefault();
            var txt = a.getAttribute('data-copy');
            var done = function() {
                toast.classList.add('show');
                clearTimeout(tm);
                tm = setTimeout(function() {
                    toast.classList.remove('show')
                }, 1400)
            };
            if (navigator.clipboard && navigator.clipboard.writeText)
                navigator.clipboard.writeText(txt).then(done, function() {
                    fallbackCopy(txt);
                    done()
                });
            else {
                fallbackCopy(txt);
                done()
            }
        })
    });
}
)();
