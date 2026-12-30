// js/bracket-pro.js — PRO-сетка турнира: SVG-линии, основная/утешительная сетка, подсветка пути игрока, зум и мобильные табы

(function() {
  var bpSeq = 0;

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function(c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function normPlayer(name) {
    return String(name || '').trim().toLowerCase();
  }

  function isConsolationMatch(m) {
    if (!m) return false;
    if (typeof m.placeFrom === 'number' && m.placeFrom >= 5) return true;
    if (typeof m.poolFrom === 'number' && m.poolFrom >= 5) return true;
    var title = String(m.title || '');
    if (/(за\s+[5-9]|за\s+1\d|5[-–]8|9[-–]16|утеш|нижн)/i.test(title)) return true;
    return false;
  }

  function getRoundMeta(m) {
    if (m.olympicRound) {
      return { key: 'R' + m.olympicRound, label: 'Раунд ' + m.olympicRound, order: Number(m.olympicRound) || 1 };
    }
    var st = String(m.stage || '').toLowerCase();
    if (st === 'round16') return { key: '1/8', label: '1/8 финала', order: 1 };
    if (st === 'quarter') return { key: '1/4', label: '1/4 финала', order: 2 };
    if (st === 'semi') return { key: '1/2', label: '1/2 финала', order: 3 };
    if (st === 'final') return { key: 'Финал', label: 'Финал', order: 4 };
    return { key: 'Финал', label: 'Финал', order: 4 };
  }

  function buildStageHtml(matches, liveTableMap) {
    var roundsMap = {};
    var roundList = [];
    for (var i = 0; i < matches.length; i++) {
      var m = matches[i];
      if (!m || m.stage === 'group') continue;
      var meta = getRoundMeta(m);
      if (!roundsMap[meta.key]) {
        roundsMap[meta.key] = { key: meta.key, label: meta.label, order: meta.order, items: [] };
        roundList.push(roundsMap[meta.key]);
      }
      roundsMap[meta.key].items.push(m);
    }
    if (roundList.length === 0) return { stageHtml: '', roundTabsHtml: '', roundsCount: 0 };

    roundList.sort(function(a, b) { return a.order - b.order; });

    var lastRound = roundList[roundList.length - 1];
    if (lastRound && lastRound.key.indexOf('R') === 0) {
      var hasFinalTitle = lastRound.items.some(function(x) {
        return x.id === 'first' || /финал/i.test(x.title || '');
      });
      if (hasFinalTitle) lastRound.label = 'Финалы';
    }

    var activeRoundIdx = roundList.length - 1;
    for (var ar = 0; ar < roundList.length; ar++) {
      var hasOpen = roundList[ar].items.some(function(pm) {
        return pm.score1 === null || pm.score1 === undefined || pm.score2 === null || pm.score2 === undefined;
      });
      if (hasOpen) { activeRoundIdx = ar; break; }
    }

    var roundTabsHtml = '';
    var colsHtml = '';
    for (var r = 0; r < roundList.length; r++) {
      var rd = roundList[r];
      var isActiveRound = r === activeRoundIdx;
      roundTabsHtml += '<button type="button" class="bp-round-tab ' + (isActiveRound ? 'active' : '') + '" data-round-idx="' + r + '">' + esc(rd.label) + '</button>';

      var cardsHtml = '';
      for (var j = 0; j < rd.items.length; j++) {
        var pm = rd.items[j];
        var done = pm.score1 !== null && pm.score1 !== undefined && pm.score2 !== null && pm.score2 !== undefined;
        var p1Win = done && Number(pm.score1) > Number(pm.score2);
        var p2Win = done && Number(pm.score2) > Number(pm.score1);
        var isFinal = pm.id === 'first' || /финал\b/i.test(pm.title || '');
        var liveTable = liveTableMap && (liveTableMap[pm.id] || liveTableMap[normPlayer(pm.p1Name) + '|' + normPlayer(pm.p2Name)]);
        var p1Key = normPlayer(pm.p1Name);
        var p2Key = normPlayer(pm.p2Name);
        var winKey = p1Win ? p1Key : (p2Win ? p2Key : '');

        cardsHtml += '<div class="bp-card ' + (isFinal ? 'is-final ' : '') + (liveTable ? 'is-live ' : '') + '"' +
          ' data-round="' + r + '"' +
          ' data-p1="' + esc(p1Key) + '"' +
          ' data-p2="' + esc(p2Key) + '"' +
          ' data-winner="' + esc(winKey) + '"' +
          ' data-final="' + (isFinal ? '1' : '0') + '">' +
            '<div class="bp-card-head">' +
              '<span>' + esc(pm.title || ('Матч ' + (j + 1))) + '</span>' +
              (liveTable ? '<span class="bp-live-badge"><span class="bp-live-dot"></span>СТОЛ №' + esc(liveTable) + '</span>' : '') +
            '</div>' +
            '<div class="bp-player ' + (p1Win ? 'is-winner' : (p2Win ? 'is-loser' : '')) + '" data-player="' + esc(p1Key) + '">' +
              '<span class="bp-name">' + esc(pm.p1Name || 'Ожидание...') + '</span>' +
              '<span class="bp-score">' + (done ? esc(pm.score1) + (pm.techLoss && p2Win ? ' ТП' : '') : '–') + '</span>' +
            '</div>' +
            '<div class="bp-player ' + (p2Win ? 'is-winner' : (p1Win ? 'is-loser' : '')) + '" data-player="' + esc(p2Key) + '">' +
              '<span class="bp-name">' + esc(pm.p2Name || 'Ожидание...') + '</span>' +
              '<span class="bp-score">' + (done ? esc(pm.score2) + (pm.techLoss && p1Win ? ' ТП' : '') : '–') + '</span>' +
            '</div>' +
          '</div>';
      }

      colsHtml += '<div class="bp-col ' + (isActiveRound ? 'is-active-round' : '') + '" data-round-idx="' + r + '">' +
        '<div class="bp-col-title">' + esc(rd.label) + '</div>' +
        '<div class="bp-col-cards">' + cardsHtml + '</div>' +
      '</div>';
    }

    var stageHtml = '<div class="bp-viewport">' +
      '<div class="bp-stage">' +
        '<svg class="bp-svg-layer" aria-hidden="true"></svg>' +
        colsHtml +
      '</div>' +
    '</div>';

    return { stageHtml: stageHtml, roundTabsHtml: roundTabsHtml, roundsCount: roundList.length };
  }

  function renderHtml(matches, opts) {
    opts = opts || {};
    var nonGroup = (matches || []).filter(function(m) { return m && m.stage !== 'group'; });
    if (nonGroup.length === 0) return '';

    var mainMatches = [];
    var consMatches = [];
    for (var i = 0; i < nonGroup.length; i++) {
      if (isConsolationMatch(nonGroup[i])) consMatches.push(nonGroup[i]);
      else mainMatches.push(nonGroup[i]);
    }
    var hasCons = consMatches.length > 0 && mainMatches.length > 0;
    var rootId = 'bp-' + (++bpSeq);
    var isTv = !!opts.tvMode;
    var mobileDefault = !isTv;

    var mainData = buildStageHtml(hasCons ? mainMatches : nonGroup, opts.liveTableMap);
    var consData = hasCons ? buildStageHtml(consMatches, opts.liveTableMap) : null;
    var allData = hasCons ? buildStageHtml(nonGroup, opts.liveTableMap) : null;

    var tabsHtml = '';
    if (hasCons) {
      tabsHtml = '<div class="bp-tabs-group">' +
        '<button type="button" class="bp-tab active" data-bp-view="main">🏆 Основная сетка</button>' +
        '<button type="button" class="bp-tab bp-tab-cons" data-bp-view="cons">🔄 Утешительная (5+)</button>' +
        '<button type="button" class="bp-tab" data-bp-view="all">Все матчи</button>' +
      '</div>';
    } else {
      tabsHtml = '<div class="bp-tabs-group"><span style="font-size:13px;font-weight:900;color:#fbbf24;">🌳 Турнирная сетка</span></div>';
    }

    var toolsHtml = '<div class="bp-tools-group">' +
      '<button type="button" class="bp-tool-btn bp-reset-hl" data-bp-action="reset-hl">✕ Сбросить путь</button>' +
      (!isTv ? '<button type="button" class="bp-tool-btn bp-mobile-toggle" data-bp-action="toggle-mobile">🌳 Всё дерево</button>' : '') +
      '<span class="bp-zoom-controls" style="display:inline-flex;gap:5px;align-items:center;">' +
        '<button type="button" class="bp-tool-btn" data-bp-action="zoom-out" title="Уменьшить">−</button>' +
        '<button type="button" class="bp-tool-btn" data-bp-action="zoom-fit" title="Вписать в экран">Вписать</button>' +
        '<button type="button" class="bp-tool-btn" data-bp-action="zoom-in" title="Увеличить">+</button>' +
      '</span>' +
      (!isTv ? '<button type="button" class="bp-tool-btn" data-bp-action="fullscreen" title="Открыть сетку на весь экран">⛶ Весь экран</button>' : '') +
    '</div>';

    var panelsHtml =
      '<div class="bp-panel" data-bp-panel="main">' +
        '<div class="bp-round-tabs">' + mainData.roundTabsHtml + '</div>' +
        mainData.stageHtml +
      '</div>';

    if (hasCons) {
      panelsHtml +=
        '<div class="bp-panel" data-bp-panel="cons" style="display:none;">' +
          '<div class="bp-round-tabs">' + consData.roundTabsHtml + '</div>' +
          consData.stageHtml +
        '</div>' +
        '<div class="bp-panel" data-bp-panel="all" style="display:none;">' +
          '<div class="bp-round-tabs">' + allData.roundTabsHtml + '</div>' +
          allData.stageHtml +
        '</div>';
    }

    var forceMobile = !!(opts && opts.forceMobile);
    return '<div id="' + rootId + '" class="bp-root ' + (isTv ? 'bp-tv-mode ' : '') + (mobileDefault ? 'bp-mobile-rounds ' : '') + (forceMobile ? 'bp-force-mobile' : '') + '">' +
      '<div class="bp-toolbar">' + tabsHtml + toolsHtml + '</div>' +
      (!isTv ? '<div class="bp-hint">💡 Нажмите на имя любого игрока, чтобы подсветить весь его путь по сетке</div>' : '') +
      panelsHtml +
    '</div>';
  }

  function drawConnectorsForPanel(panel, root) {
    if (!panel || panel.style.display === 'none') return;
    var stage = panel.querySelector('.bp-stage');
    var svg = panel.querySelector('.bp-svg-layer');
    if (!stage || !svg) return;

    var cols = stage.querySelectorAll('.bp-col');
    if (cols.length < 2) {
      svg.innerHTML = '';
      return;
    }

    var prevTransform = stage.style.transform;
    stage.style.transform = 'none';
    var stageRect = stage.getBoundingClientRect();
    var paths = [];
    var hlPlayer = root.getAttribute('data-hl-player') || '';

    for (var c = 0; c < cols.length - 1; c++) {
      var curCards = cols[c].querySelectorAll('.bp-card');
      var nextCards = cols[c + 1].querySelectorAll('.bp-card');

      for (var i = 0; i < curCards.length; i++) {
        var src = curCards[i];
        var sp1 = src.getAttribute('data-p1') || '';
        var sp2 = src.getAttribute('data-p2') || '';
        var swin = src.getAttribute('data-winner') || '';
        var srcRect = src.getBoundingClientRect();

        var targets = [];
        for (var j = 0; j < nextCards.length; j++) {
          var dst = nextCards[j];
          var dp1 = dst.getAttribute('data-p1') || '';
          var dp2 = dst.getAttribute('data-p2') || '';
          var matchedPlayer = '';
          if (swin && (dp1 === swin || dp2 === swin)) {
            matchedPlayer = swin;
          } else if (sp1 && (dp1 === sp1 || dp2 === sp1)) {
            matchedPlayer = sp1;
          } else if (sp2 && (dp1 === sp2 || dp2 === sp2)) {
            matchedPlayer = sp2;
          }
          if (matchedPlayer) {
            targets.push({ dst: dst, player: matchedPlayer, isWinnerEdge: !!(swin && matchedPlayer === swin) });
          }
        }

        if (targets.length === 0 && nextCards.length > 0 && curCards.length >= nextCards.length) {
          var fallbackIdx = Math.min(Math.floor(i / 2), nextCards.length - 1);
          targets.push({ dst: nextCards[fallbackIdx], player: '', isWinnerEdge: false });
        }

        for (var t = 0; t < targets.length; t++) {
          var trg = targets[t];
          var dstRect = trg.dst.getBoundingClientRect();
          var x1 = srcRect.right - stageRect.left;
          var y1 = srcRect.top + srcRect.height / 2 - stageRect.top;
          var x2 = dstRect.left - stageRect.left;
          var y2 = dstRect.top + dstRect.height / 2 - stageRect.top;
          var midX = x1 + (x2 - x1) * 0.5;
          var dAttr = 'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
                      ' C ' + midX.toFixed(1) + ' ' + y1.toFixed(1) + ', ' +
                      midX.toFixed(1) + ' ' + y2.toFixed(1) + ', ' +
                      x2.toFixed(1) + ' ' + y2.toFixed(1);

          var cls = 'bp-conn';
          var isGold = trg.isWinnerEdge && trg.dst.getAttribute('data-final') === '1';
          if (isGold) cls += ' is-gold';
          else if (trg.isWinnerEdge) cls += ' is-win';
          if (hlPlayer && trg.player === hlPlayer) cls += ' is-hl';

          paths.push('<path class="' + cls + '" d="' + dAttr + '" data-edge-player="' + esc(trg.player) + '"></path>');
        }
      }
    }

    svg.setAttribute('width', Math.ceil(stage.scrollWidth));
    svg.setAttribute('height', Math.ceil(stage.scrollHeight));
    svg.innerHTML = paths.join('');
    stage.style.transform = prevTransform;
  }

  function applyHighlight(root, playerKey) {
    var current = root.getAttribute('data-hl-player') || '';
    var next = (current === playerKey || !playerKey) ? '' : playerKey;
    root.setAttribute('data-hl-player', next);
    root.classList.toggle('bp-has-highlight', !!next);

    var cards = root.querySelectorAll('.bp-card');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var match = next && (c.getAttribute('data-p1') === next || c.getAttribute('data-p2') === next);
      c.classList.toggle('is-hl', !!match);
    }
    var players = root.querySelectorAll('.bp-player');
    for (var j = 0; j < players.length; j++) {
      players[j].classList.toggle('is-hl-player', !!(next && players[j].getAttribute('data-player') === next));
    }
    var edges = root.querySelectorAll('.bp-conn');
    for (var e = 0; e < edges.length; e++) {
      edges[e].classList.toggle('is-hl', !!(next && edges[e].getAttribute('data-edge-player') === next));
    }
  }

  function setZoom(root, scale) {
    var clamped = Math.max(0.55, Math.min(1.25, scale));
    root.setAttribute('data-zoom', String(clamped));
    var stages = root.querySelectorAll('.bp-stage');
    for (var i = 0; i < stages.length; i++) {
      stages[i].style.transform = clamped === 1 ? 'none' : ('scale(' + clamped.toFixed(3) + ')');
    }
  }

  function fitToViewport(root) {
    var activePanel = root.querySelector('.bp-panel:not([style*="display: none"])');
    if (!activePanel) return;
    var vp = activePanel.querySelector('.bp-viewport');
    var stage = activePanel.querySelector('.bp-stage');
    if (!vp || !stage) return;
    stage.style.transform = 'none';
    var avail = vp.clientWidth - 12;
    var need = stage.scrollWidth;
    if (need > avail && avail > 200) {
      setZoom(root, avail / need);
    } else {
      setZoom(root, 1);
    }
  }

  function hydrateRoot(root) {
    if (!root || root.getAttribute('data-bp-ready') === '1') return;
    root.setAttribute('data-bp-ready', '1');
    root.setAttribute('data-zoom', '1');

    root.addEventListener('click', function(ev) {
      var tab = ev.target.closest('.bp-tab');
      if (tab) {
        var view = tab.getAttribute('data-bp-view');
        root.querySelectorAll('.bp-tab').forEach(function(b) { b.classList.toggle('active', b === tab); });
        root.querySelectorAll('.bp-panel').forEach(function(p) {
          var show = p.getAttribute('data-bp-panel') === view;
          p.style.display = show ? '' : 'none';
          if (show) {
            requestAnimationFrame(function() { drawConnectorsForPanel(p, root); });
          }
        });
        return;
      }

      var rTab = ev.target.closest('.bp-round-tab');
      if (rTab) {
        var panel = rTab.closest('.bp-panel');
        var idx = rTab.getAttribute('data-round-idx');
        panel.querySelectorAll('.bp-round-tab').forEach(function(b) { b.classList.toggle('active', b === rTab); });
        panel.querySelectorAll('.bp-col').forEach(function(col) {
          col.classList.toggle('is-active-round', col.getAttribute('data-round-idx') === idx);
        });
        return;
      }

      var actBtn = ev.target.closest('[data-bp-action]');
      if (actBtn) {
        var act = actBtn.getAttribute('data-bp-action');
        var curZoom = parseFloat(root.getAttribute('data-zoom') || '1') || 1;
        if (act === 'reset-hl') applyHighlight(root, '');
        else if (act === 'zoom-in') setZoom(root, curZoom + 0.12);
        else if (act === 'zoom-out') setZoom(root, curZoom - 0.12);
        else if (act === 'zoom-fit') fitToViewport(root);
        else if (act === 'toggle-mobile') {
          var isRounds = root.classList.toggle('bp-mobile-rounds');
          actBtn.textContent = isRounds ? '🌳 Всё дерево' : '📱 По раундам';
          if (!isRounds) {
            var visPanel = root.querySelector('.bp-panel:not([style*="display: none"])');
            requestAnimationFrame(function() { drawConnectorsForPanel(visPanel, root); });
          }
        } else if (act === 'fullscreen') {
          var isFs = root.classList.toggle('bp-is-fullscreen');
          actBtn.textContent = isFs ? '✕ Закрыть' : '⛶ Весь экран';
          var pVis = root.querySelector('.bp-panel:not([style*="display: none"])');
          setTimeout(function() {
            drawConnectorsForPanel(pVis, root);
            if (isFs) fitToViewport(root); else setZoom(root, 1);
          }, 80);
        }
        return;
      }

      var playerRow = ev.target.closest('.bp-player');
      if (playerRow) {
        var pKey = playerRow.getAttribute('data-player') || '';
        if (pKey) applyHighlight(root, pKey);
      }
    });

    var scheduleRedraw = function() {
      var p = root.querySelector('.bp-panel:not([style*="display: none"])');
      if (!p) return;
      drawConnectorsForPanel(p, root);
      if (root.classList.contains('bp-tv-mode') || window.innerWidth >= 1024) {
        fitToViewport(root);
      }
    };
    requestAnimationFrame(scheduleRedraw);
    setTimeout(scheduleRedraw, 360);

    if (typeof ResizeObserver !== 'undefined') {
      var ro = new ResizeObserver(function() {
        var p = root.querySelector('.bp-panel:not([style*="display: none"])');
        if (p && p.offsetWidth > 0 && p.offsetHeight > 0) {
          drawConnectorsForPanel(p, root);
        }
      });
      ro.observe(root);
    }
  }

  function hydrateAll(container) {
    var scope = container || document;
    var roots = scope.querySelectorAll('.bp-root');
    for (var i = 0; i < roots.length; i++) {
      hydrateRoot(roots[i]);
    }
  }

  function redrawAll() {
    var roots = document.querySelectorAll('.bp-root');
    for (var i = 0; i < roots.length; i++) {
      var p = roots[i].querySelector('.bp-panel:not([style*="display: none"])');
      drawConnectorsForPanel(p, roots[i]);
    }
  }

  window.TTBracketPro = {
    renderHtml: renderHtml,
    hydrateAll: hydrateAll,
    redrawAll: redrawAll,
    fitToViewport: fitToViewport
  };

  function installOverride() {
    window.renderOlympicBracketTree = function(matches) {
      var html = renderHtml(matches, { tvMode: false });
      setTimeout(function() { hydrateAll(document); }, 30);
      return html;
    };
  }

  installOverride();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      installOverride();
      hydrateAll(document);
    });
  }
  window.addEventListener('load', function() {
    installOverride();
    hydrateAll(document);
  });
  window.addEventListener('resize', function() {
    setTimeout(redrawAll, 120);
  });

  if (typeof MutationObserver !== 'undefined') {
    var mo = new MutationObserver(function() {
      if (document.querySelector('.bp-root:not([data-bp-ready="1"])')) {
        hydrateAll(document);
      }
    });
    var startMo = function() {
      if (document.body) mo.observe(document.body, { childList: true, subtree: true });
    };
    if (document.body) startMo();
    else document.addEventListener('DOMContentLoaded', startMo);
  }
})();
