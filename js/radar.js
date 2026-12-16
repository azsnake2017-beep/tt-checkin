// js/radar.js — Логика столов, чекинов, таймеров и отказоустойчивой погоды (Челябинск)

// Вспомогательная функция: возвращает список всех локаций города из config.js
function getAllLocs() {
  return (typeof ALL_LOCATIONS !== 'undefined' && Array.isArray(ALL_LOCATIONS)) 
    ? ALL_LOCATIONS 
    : ['park', 'vostok', 'tttop', 'olimp', 'chemk'];
}

// ==========================================
// ПОГОДНЫЙ ВИДЖЕТ (Идеальная версия: Fail-Fast 2.5 сек)
// ==========================================
function loadParkWeather() {
  var container = document.getElementById('weather-park'); 
  if (!container) return;
  
  var cachedW = localStorage.getItem('tt_weather_cache');
  var cachedTime = localStorage.getItem('tt_weather_cache_ts');
  if (cachedW && cachedTime && (Date.now() - parseInt(cachedTime, 10) < 600000)) {
    container.innerHTML = cachedW;
    return;
  }

  var getWindDirection = function(deg) {
    if (deg >= 337.5 || deg < 22.5) return 'С';
    if (deg >= 22.5 && deg < 67.5) return 'СВ';
    if (deg >= 67.5 && deg < 112.5) return 'В';
    if (deg >= 112.5 && deg < 157.5) return 'ЮВ';
    if (deg >= 157.5 && deg < 202.5) return 'Ю';
    if (deg >= 202.5 && deg < 247.5) return 'ЮЗ';
    if (deg >= 247.5 && deg < 292.5) return 'З';
    return 'СЗ';
  };

  var url = 'https://api.open-meteo.com/v1/forecast?latitude=55.25&longitude=61.40&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&wind_speed_unit=ms&timezone=auto';

  var fetchPromise = fetch(url, { cache: 'no-store' }).then(function(res) { return res.json(); });
  
  var timeoutPromise = new Promise(function(_, reject) {
    setTimeout(function() { reject(new Error('Weather timeout')); }, 2500);
  });

  Promise.race([fetchPromise, timeoutPromise])
  .then(function(data) {
    try {
      var c = data.current, d = data.daily;
      if (!c) throw new Error("No current data");
      
      var getW = function(code) { 
        if(code <= 3) return code == 0 ? "☀️ Ясно" : "⛅️ Облачно"; 
        if(code <= 67) return "🌧 Дождь"; 
        if(code <= 77) return "❄️ Снег"; 
        return "🌧 Ливень"; 
      };
      
      var tmrStr = '';
      if (d && d.weather_code && d.weather_code.length > 1 && d.temperature_2m_min && d.temperature_2m_max) {
          tmrStr = '<div class="weather-badge" style="background: rgba(168, 85, 247, 0.1); border-color: rgba(168, 85, 247, 0.2); color: #9333ea; margin-top: 4px;"><span>Завтра: ' + getW(d.weather_code[1]).split(' ')[1].toLowerCase() + ', от ' + Math.round(d.temperature_2m_min[1]) + '° до ' + Math.round(d.temperature_2m_max[1]) + '°C</span></div>';
      }
      
      var weatherDesc = getW(c.weather_code); 
      var weatherHtml = '<div class="weather-badge"><span>' + weatherDesc + ', ' + Math.round(c.temperature_2m) + '°C • ветер ' + Math.round(c.wind_speed_10m) + ' м/с (' + getWindDirection(c.wind_direction_10m) + ')</span></div>' + tmrStr;
      
      container.innerHTML = weatherHtml;
      localStorage.setItem('tt_weather_cache', weatherHtml);
      localStorage.setItem('tt_weather_cache_ts', Date.now().toString());

    } catch (innerE) { 
      if (cachedW) container.innerHTML = cachedW;
      else container.innerHTML = '<div class="weather-badge"><span>Парк: столы на открытом воздухе 🌳</span></div>'; 
    }
  }).catch(function(e) { 
    if (cachedW) container.innerHTML = cachedW;
    else container.innerHTML = '<div class="weather-badge"><span>Парк: столы на открытом воздухе 🌳</span></div>';
  });
}

function handleCheckInClick(loc) { 
  if (isUserVerified()) { checkIn(loc); } 
  else if (typeof promptAuthRedirect === 'function') { promptAuthRedirect('Войдите, чтобы отметиться за столом и видеть соперников.'); }
  else { if(typeof customAlert==='function') customAlert("❌ Только авторизованные игроки могут занимать столы!"); }
}

function handlePlanClick(loc) { 
  if (isUserVerified()) { activePlanningLoc = loc; openModalSmoothly('plan-modal'); } 
  else if (typeof promptAuthRedirect === 'function') { promptAuthRedirect('Войдите, чтобы запланировать время тренировки.'); }
  else { if(typeof customAlert==='function') customAlert("❌ Только авторизованные игроки могут планировать тренировки!"); }
}

function closePlanModal() { 
  if(typeof closeModalSmoothly === 'function') closeModalSmoothly('plan-modal'); 
  activePlanningLoc = null; 
}

function recordTrainingTime(uid, name, durationMinutes) {
  if (!uid || durationMinutes <= 0) return Promise.resolve();
  var userRef = db.collection('leaderboard').doc(uid);
  return db.runTransaction(function(t) {
    return t.get(userRef).then(function(doc) {
        var data = doc.exists ? doc.data() : { name: name, totalMinutes: 0, sessions: 0 };
        t.set(userRef, {
          name: name,
          uid: uid,
          totalMinutes: (data.totalMinutes || 0) + durationMinutes,
          sessions: (data.sessions || 0) + 1,
          lastPlayed: Date.now()
        }, { merge: true });
    });
  }).catch(function(e) {});
}

window.isTableActionRunning = false; 

// ==========================================
// БЕЗОПАСНЫЙ CHECK-IN НА ВСЕ ЛОКАЦИИ ГОРОДА
// ==========================================
function checkIn(loc) {
  var uid = getVerifiedUserId(); if (!uid) return;
  if (window.isTableActionRunning) return; 
  window.isTableActionRunning = true;

  var btnBox = document.getElementById('btn-container-' + loc);
  if (btnBox) btnBox.innerHTML = '<div style="padding: 12px; font-size: 13px; font-weight: bold; color: var(--accent-sky); text-align: center;">⏳ Отмечаем...</div>';

  if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  var now = Date.now();
  var allLocs = getAllLocs();
  var finalList = [];
  
  db.runTransaction(function(t) {
      var reads = allLocs.map(function(l) { return t.get(db.collection('locations').doc(l)); });
      return Promise.all(reads).then(function(docs) {
          var targetIdx = allLocs.indexOf(loc);
          if (targetIdx === -1) return;

          var tDoc = docs[targetIdx];
          var tP = tDoc.exists ? (tDoc.data().players || []) : [];
          var tPl = tDoc.exists ? (tDoc.data().plans || []) : [];
          
          var alreadyIn = false;
          for(var i=0; i<tP.length; i++) { if ((tP[i].uid || tP[i]) === uid) alreadyIn = true; }
          if (alreadyIn) return; // Мы уже тут

          var fFn = function(p) { return (p.uid || p) !== uid; };

          // Удаляем себя из всех других локаций города (чужих игроков НЕ ТРОГАЕМ)
          for (var k = 0; k < allLocs.length; k++) {
              if (k === targetIdx) continue;
              var oDoc = docs[k];
              if (oDoc.exists) {
                  var oP = oDoc.data().players || [];
                  var filteredOP = oP.filter(fFn);
                  if (filteredOP.length !== oP.length) {
                      t.set(db.collection('locations').doc(allLocs[k]), { players: filteredOP }, { merge: true });
                  }
              }
          }

          tP = tP.filter(fFn);
          tPl = tPl.filter(fFn);
          
          tP.unshift({ 
              name: currentUserProfile.name || 'Игрок', 
              time: now, 
              uid: uid, 
              avatarSvg: currentUserProfile.avatarSvg || '', 
              maxLimitMs: (typeof DEFAULT_LIMIT_MS !== 'undefined' ? DEFAULT_LIMIT_MS : 7200000) 
          });
          finalList = tP;
          
          t.set(db.collection('locations').doc(loc), { players: tP, plans: tPl }, { merge: true }); 
      });
  }).then(function() {
      if(typeof hasTriggeredPush !== 'undefined') hasTriggeredPush = false; 
      if (typeof canSendTgAlert === 'function' && canSendTgAlert('status_checkin_' + loc + '_' + uid)) {
          var lName = (typeof LOCATION_NAMES !== 'undefined' && LOCATION_NAMES[loc]) ? LOCATION_NAMES[loc] : loc;
          if (typeof sendTelegramAlert === 'function') sendTelegramAlert("🏓 игрок <b>" + cleanHtml(currentUserProfile.name || 'Игрок') + "</b> уже у стола " + lName + "!" + (typeof buildBlockquoteList === 'function' ? buildBlockquoteList(finalList, "Сейчас за столом") : "") + "\n\nКто составит компанию?");
      }
      window.isTableActionRunning = false; 
      if(typeof renderAll === 'function') renderAll(); 
  }).catch(function(e) { 
      window.isTableActionRunning = false; 
      if(typeof renderAll === 'function') renderAll(); 
  });
}

function leave(loc) {
  var uid = getVerifiedUserId(); if (!uid) return; 
  if (window.isTableActionRunning) return; 
  window.isTableActionRunning = true;

  var btnBox = document.getElementById('btn-container-' + loc);
  if (btnBox) btnBox.innerHTML = '<div style="padding: 12px; font-size: 13px; font-weight: bold; color: var(--text-muted); text-align: center;">⏳ Выходим...</div>';

  var spentMins = 0, spentStr = "", finalList = [];
  
  db.runTransaction(function(t) {
      return t.get(db.collection('locations').doc(loc)).then(function(d) {
          if (!d.exists) return;
          var p = d.data().players || [];
          var cPlayer = null;
          for(var i=0; i<p.length; i++) { if ((p[i].uid || p[i]) === uid) cPlayer = p[i]; }
          
          if (cPlayer) { 
              var tParsed = typeof parseTime === 'function' ? parseTime(cPlayer.time) : cPlayer.time;
              if (tParsed > 0) {
                spentMins = Math.floor((Date.now() - tParsed) / 60000); 
                var limitMins = Math.floor((cPlayer.maxLimitMs || 7200000) / 60000);
                if (spentMins > limitMins) spentMins = limitMins;
                if(typeof formatDuration === 'function') spentStr = formatDuration(tParsed); 
              }
          }
          p = p.filter(function(pl) { return (pl.uid || pl) !== uid; }); finalList = p;
          t.set(db.collection('locations').doc(loc), { players: p }, { merge: true });
      });
  }).then(function() {
      if (spentMins > 0) recordTrainingTime(uid, currentUserProfile.name || 'Игрок', spentMins);
      if(typeof closeModalSmoothly === 'function') closeModalSmoothly('extend-modal'); 
      if(typeof hasTriggeredPush !== 'undefined') hasTriggeredPush = false;
      
      if (typeof canSendTgAlert === 'function' && canSendTgAlert('status_leave_' + loc + '_' + uid)) {
          var lName = (typeof LOCATION_NAMES !== 'undefined' && LOCATION_NAMES[loc]) ? LOCATION_NAMES[loc] : loc;
          if (typeof sendTelegramAlert === 'function') sendTelegramAlert("👋 игрок <b>" + cleanHtml(currentUserProfile.name || 'Игрок') + "</b> закончил тренировку и покинул стол " + lName + (spentStr ? " (время: <code>" + spentStr + "</code>)." : ".") + (finalList.length > 0 && typeof buildBlockquoteList === 'function' ? buildBlockquoteList(finalList, "Остались у столов") : "\n\n<i>(столы освободились)</i>"));
      }
      window.isTableActionRunning = false; 
      if(typeof renderAll === 'function') renderAll(); 
  }).catch(function(e) { 
      window.isTableActionRunning = false; 
      if(typeof renderAll === 'function') renderAll(); 
  });
}

function confirmLeaveFromModal() { if (typeof currentUserActiveLoc !== 'undefined' && currentUserActiveLoc) leave(currentUserActiveLoc); }

function extendSession(addMins) {
  var uid = getVerifiedUserId(); if (!uid || typeof currentUserActiveLoc === 'undefined' || !currentUserActiveLoc) return;
  db.runTransaction(function(t) {
      return t.get(db.collection('locations').doc(currentUserActiveLoc)).then(function(d) {
          if(!d.exists) return;
          var p = (d.data().players || []).map(function(pl) {
              if ((pl.uid||pl) === uid) {
                  var nPl = {};
                  for(var k in pl) nPl[k] = pl[k];
                  nPl.maxLimitMs = (pl.maxLimitMs || 7200000) + (addMins*60000);
                  return nPl;
              }
              return pl;
          });
          t.set(db.collection('locations').doc(currentUserActiveLoc), { players: p }, { merge: true });
      });
  }).then(function() {
      if(typeof hasTriggeredPush !== 'undefined') hasTriggeredPush = false; 
      if(typeof closeModalSmoothly === 'function') closeModalSmoothly('extend-modal');
  }).catch(function(e) {});
}

function submitQuickPlan(m) { applyPlan(Date.now() + m * 60000); }

function submitExactPlan() { 
    var val = document.getElementById('exact-time-input').value; if(!val) return; 
    var parts = val.split(':'); var d = new Date(); d.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), 0, 0); 
    if(d.getTime() <= Date.now()) d.setDate(d.getDate() + 1); 
    applyPlan(d.getTime()); 
}

function applyPlan(ts) {
  var uid = getVerifiedUserId(), loc = activePlanningLoc; if(!uid || !loc) return; closePlanModal();
  db.runTransaction(function(t) {
      return t.get(db.collection('locations').doc(loc)).then(function(d) {
          var pl = (d.exists ? d.data().plans || [] : []).filter(function(p) { return (p.uid||p) !== uid; });
          pl.push({ 
              name: currentUserProfile.name || 'Игрок', 
              planTime: ts, 
              uid: uid, 
              avatarSvg: currentUserProfile.avatarSvg || '' 
          }); 
          t.set(db.collection('locations').doc(loc), { plans: pl }, { merge: true });
      });
  }).then(function() {
      if (typeof canSendTgAlert === 'function' && canSendTgAlert('status_plan_' + loc + '_' + uid)) {
          var lName = (typeof getRadarLocTitle === 'function') ? getRadarLocTitle(loc) : ((typeof LOCATION_NAMES !== 'undefined' && LOCATION_NAMES[loc]) ? LOCATION_NAMES[loc] : loc);
          if(typeof sendTelegramAlert === 'function') sendTelegramAlert("⏳ игрок <b>" + cleanHtml(currentUserProfile.name || 'Игрок') + "</b> планирует быть у стола " + lName + " <b>" + (typeof formatUntil==='function' ? formatUntil(ts) : '') + "</b>!\n\nКто готов составить пару?");
      }
  }).catch(function(e) {});
}

function cancelPlan(loc) { 
    var uid = getVerifiedUserId(); if(!uid) return; 
    db.runTransaction(function(t) { 
        return t.get(db.collection('locations').doc(loc)).then(function(d) { 
            if(!d.exists) return; 
            t.set(db.collection('locations').doc(loc), { plans: (d.data().plans || []).filter(function(p) { return (p.uid||p) !== uid; }) }, { merge: true }); 
        }); 
    }).catch(function(e) {}); 
}

function closeExtendModal() {
  if(typeof closeModalSmoothly === 'function') closeModalSmoothly('extend-modal');
}

// ==========================================
// УМНЫЙ МОНИТОРИНГ (Удаляет ТОЛЬКО себя во всех локациях)
// ==========================================
function monitorSessions() {
  var myUid = getVerifiedUserId();
  var now = Date.now();
  
  getAllLocs().forEach(function(loc) {
    db.runTransaction(function(t) {
      return t.get(db.collection('locations').doc(loc)).then(function(doc) {
        if (!doc.exists) return null;
        
        var players = doc.data().players || [];
        var plans = doc.data().plans || [];
        var changed = false;
        var activePlayers = [];
        var activePlans = [];
        var leftPlayers = [];
        
        for (var i = 0; i < players.length; i++) {
            var p = players[i];
            var pTime = typeof parseTime === 'function' ? parseTime(p.time) : p.time;
            var elapsed = now - (pTime || now);
            var limit = p.maxLimitMs || 7200000;
            
            var isMe = myUid && ((p.uid || p) === myUid);
            
            if (isMe && elapsed >= limit) {
                // Мое время вышло - выгоняем САМОГО СЕБЯ
                changed = true;
                leftPlayers.push({ uid: p.uid, name: p.name || 'Игрок', recordedMins: Math.floor(limit / 60000) });
            } else if (!isMe && elapsed >= limit + 10800000) { 
                // Чужое время вышло 3 часа назад (защита от зависших сессий)
                changed = true;
            } else {
                activePlayers.push(p);
            }
        }
        
        for (var j = 0; j < plans.length; j++) {
            var pl = plans[j];
            var pt = typeof parseTime === 'function' ? parseTime(pl.planTime) : pl.planTime;
            var isMyPlan = myUid && ((pl.uid || pl) === myUid);
            if (!pt) continue;
            
            if (isMyPlan && now > pt + 300000) { 
                changed = true; // Свой план истек 5 мин назад
            } else if (!isMyPlan && now > pt + 10800000) { 
                changed = true; // Чужой план висит 3 часа
            } else {
                activePlans.push(pl);
            }
        }

        if (changed) {
            t.set(db.collection('locations').doc(loc), { players: activePlayers, plans: activePlans }, { merge: true });
            return { leftPlayers: leftPlayers, locName: (typeof LOCATION_NAMES !== 'undefined' && LOCATION_NAMES[loc]) ? LOCATION_NAMES[loc] : loc };
        }
        return null;
      });
    }).then(function(res) {
        if (res && res.leftPlayers && res.leftPlayers.length > 0) {
            res.leftPlayers.forEach(function(lp) {
                recordTrainingTime(lp.uid, lp.name, lp.recordedMins);
                if (typeof canSendTgAlert === 'function' && canSendTgAlert('status_leave_' + loc + '_' + lp.uid)) {
                    if (typeof sendTelegramAlert === 'function') sendTelegramAlert('👋 игрок <b>' + cleanHtml(lp.name) + '</b> закончил тренировку (время вышло) и покинул стол ' + res.locName + '.');
                }
            });
        }
    }).catch(function(e) {});
  });
}

function renderAll() {
  var myUid = getVerifiedUserId(); var now = Date.now();
  if (typeof currentUserActiveLoc !== 'undefined') currentUserActiveLoc = null; 
  if (typeof currentUserActivePlayer !== 'undefined') currentUserActivePlayer = null;

  getAllLocs().forEach(function(loc) {
    try {
      var rawData = (typeof locationsData !== 'undefined' && locationsData[loc]) ? locationsData[loc] : { players: [], plans: [] };
      
      var players = (rawData.players || []).filter(function(p) { 
        var pt = typeof parseTime === 'function' ? parseTime(p.time) : p.time;
        if (!pt) return true;
        return (now - pt) < (p.maxLimitMs || 7200000); 
      });

      var plans = (rawData.plans || []).filter(function(p) { 
        var pt = typeof parseTime === 'function' ? parseTime(p.planTime) : p.planTime;
        if (!pt) return false;
        return pt + 300000 > now; 
      });
      
      var badge = document.getElementById('badge-' + loc); 
      if(badge) { badge.innerText = players.length + ' ' + (typeof getPlayersCountSuffix === 'function' ? getPlayersCountSuffix(players.length) : 'игр.'); badge.className = players.length > 0 ? 'counter has-players' : 'counter'; }

      // 1. РЕНДЕР ИГРОКОВ ЗА СТОЛОМ (С МИНИ-АВАТАРАМИ)
      var listEl = document.getElementById('list-' + loc);
      if(listEl) {
        if (players.length === 0) { listEl.innerHTML = '<span class="empty-note">У столов пока свободно</span>'; } 
        else { 
            var pRows = [];
            for(var i=0; i<players.length; i++) {
                var item = players[i];
                var itemTime = typeof parseTime === 'function' ? parseTime(item.time) : (item.time || Date.now());
                var avatarHtml = item.avatarSvg ? '<div class="mini-avatar">' + item.avatarSvg + '</div>' : '<div class="mini-avatar">👤</div>';
                
                pRows.push('<div class="player-row"><div class="player-name">' + avatarHtml + '<span class="clickable-name" onclick="showUserInfoModal(\'' + escapeJS(item.uid) + '\')">' + cleanHtml(item.name || 'Игрок') + '</span></div><div style="display: flex; align-items: center; gap: 8px;"><div class="player-time-box"><span>с ' + (typeof formatTime === 'function' ? formatTime(itemTime) : '') + '</span><span class="time-badge">'+ (typeof formatDuration === 'function' ? formatDuration(itemTime) : '') + '</span></div>' + (item.uid ? '<button class="btn-info" onclick="showUserInfoModal(\'' + escapeJS(item.uid) + '\')">i</button>' : '') + '</div></div>');
            }
            listEl.innerHTML = pRows.join(''); 
        }
      }

      // 2. РЕНДЕР ПЛАНИРУЮЩИХ (С МИНИ-АВАТАРАМИ)
      var planListEl = document.getElementById('plan-list-' + loc);
      if(planListEl) {
        if (plans.length === 0) { planListEl.innerHTML = '<span class="empty-note">Никто не планировал</span>'; } 
        else { 
            var plRows = [];
            for(var j=0; j<plans.length; j++) {
                var p = plans[j];
                var pPlanTime = typeof parseTime === 'function' ? parseTime(p.planTime) : p.planTime;
                var avatarHtml = p.avatarSvg ? '<div class="mini-avatar">' + p.avatarSvg + '</div>' : '<div class="mini-avatar">👤</div>';
                
                plRows.push('<div class="player-row"><div class="player-name">' + avatarHtml + '<span class="clickable-name" onclick="showUserInfoModal(\'' + escapeJS(p.uid) + '\')">' + cleanHtml(p.name || 'Игрок') + '</span></div><div style="display: flex; align-items: center; gap: 8px;"><div class="player-time-box"><span>к ' + (typeof formatTime === 'function' ? formatTime(pPlanTime) : '') + '</span><span class="time-badge-plan">' + (typeof formatUntil === 'function' ? formatUntil(pPlanTime) : '') + '</span></div>' + (p.uid ? '<button class="btn-info" onclick="showUserInfoModal(\'' + escapeJS(p.uid) + '\')">i</button>' : '') + '</div></div>');
            }
            planListEl.innerHTML = plRows.join(''); 
        }
      }

      var activePlayerObj = null; for(var x=0; x<players.length; x++) { if((players[x].uid||players[x])===myUid) activePlayerObj = players[x]; }
      var isUserOpened = false; for(var y=0; y<plans.length; y++) { if((plans[y].uid||plans[y])===myUid) isUserOpened = true; }
      var btnBox = document.getElementById('btn-container-' + loc);
      
      if(btnBox) {
        var ico = typeof ttIcon === 'function' ? ttIcon : function(id){ return ''; };
        if (!myUid) {
          btnBox.innerHTML = '<button class="btn btn-join" style="background: var(--card-border);" onclick="if(typeof openAuthOverlay===\'function\') openAuthOverlay(\'Войдите в профиль, чтобы отметиться за столом:\')">' + ico('icon-lock') + ' Войти в профиль</button>';
        } else if (activePlayerObj) { 
            if(typeof currentUserActiveLoc !== 'undefined') currentUserActiveLoc = loc; 
            if(typeof currentUserActivePlayer !== 'undefined') currentUserActivePlayer = activePlayerObj; 
            btnBox.innerHTML = '<div style="font-size: 11px; color: #059669; text-align: center; margin-bottom: 2px; display:flex; align-items:center; justify-content:center; gap:4px;">' + ico('icon-check') + ' Вы у этого стола</div><button class="btn btn-leave" onclick="leave(\'' + loc + '\')">' + ico('icon-exit') + ' Покинуть стол</button>'; 
        } else if (isUserOpened) { 
            btnBox.innerHTML = '<button class="btn btn-join" onclick="handleCheckInClick(\'' + loc + '\')">' + ico('icon-loc-tttop') + ' Я уже пришел</button><button class="btn btn-leave" style="padding: 8px; font-size: 13px;" onclick="cancelPlan(\'' + loc + '\')">Отменить визит</button>'; 
        } else { 
            btnBox.innerHTML = '<button class="btn btn-join" onclick="handleCheckInClick(\'' + loc + '\')">' + ico('icon-loc-tttop') + ' Я уже у стола</button><button class="btn btn-plan" onclick="handlePlanClick(\'' + loc + '\')">' + ico('icon-clock') + ' Буду позже...</button>'; 
        }
      }
    } catch(e) {}
  });

  if (typeof currentUserActiveLoc !== 'undefined' && currentUserActiveLoc && currentUserActivePlayer) {
    var pTime = typeof parseTime === 'function' ? parseTime(currentUserActivePlayer.time) : (currentUserActivePlayer.time || Date.now());
    var elap = Date.now() - pTime;
    var lim = currentUserActivePlayer.maxLimitMs || 7200000;
    var rem = typeof REMIND_BEFORE_MS !== 'undefined' ? REMIND_BEFORE_MS : 900000;
    if (elap >= (lim - rem) && elap < lim) { 
        document.getElementById('extend-modal').style.display = 'flex'; 
        if(typeof hasTriggeredPush !== 'undefined' && !hasTriggeredPush) { 
            hasTriggeredPush = true; 
            if (typeof sendDevicePushNotification === 'function') sendDevicePushNotification("🏓 Настольный теннис Челябинск", "Вы уже давно у стола! Продлите визит."); 
        } 
    } else { document.getElementById('extend-modal').style.display = 'none'; } 
  } else { 
      var extModal = document.getElementById('extend-modal');
      if (extModal) extModal.style.display = 'none'; 
      if (typeof hasTriggeredPush !== 'undefined') hasTriggeredPush = false; 
  }
}


// ==========================================
// ЗАЯВКИ «ИЩУ СОПЕРНИКА» (OPEN CHALLENGES)
// ==========================================
window.setChallengeQuickTime = function(val) {
  var timeEl = document.getElementById('challenge-time-input');
  var dateEl = document.getElementById('challenge-date-input');
  var now = new Date();
  if (dateEl) {
    var yyyy = now.getFullYear();
    var mm = ('0' + (now.getMonth() + 1)).slice(-2);
    var dd = ('0' + now.getDate()).slice(-2);
    dateEl.value = yyyy + '-' + mm + '-' + dd;
  }
  if (!timeEl) return;
  if (val === 'now') {
    var soon = new Date(now.getTime() + 15 * 60000);
    timeEl.value = ('0' + soon.getHours()).slice(-2) + ':' + ('0' + soon.getMinutes()).slice(-2);
  } else {
    timeEl.value = val;
  }
};

window.openChallengeModal = function() {
  var uid = typeof getVerifiedUserId === 'function' ? getVerifiedUserId() : null;
  if (!uid) {
    if (typeof promptAuthRedirect === 'function') promptAuthRedirect('Войдите, чтобы создать заявку «Ищу соперника сегодня».');
    else if (typeof customAlert === 'function') customAlert('Сначала авторизуйтесь в клубе!');
    return;
  }
  var dateEl = document.getElementById('challenge-date-input');
  if (dateEl && !dateEl.value) {
    var now = new Date();
    var yyyy = now.getFullYear();
    var mm = ('0' + (now.getMonth() + 1)).slice(-2);
    var dd = ('0' + now.getDate()).slice(-2);
    dateEl.value = yyyy + '-' + mm + '-' + dd;
    dateEl.min = yyyy + '-' + mm + '-' + dd;
  }
  if (typeof openModalSmoothly === 'function') openModalSmoothly('challenge-modal');
};

function formatChallengeDay(dateStr) {
  if (!dateStr) return 'Сегодня';
  var parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  var target = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var diffDays = Math.round((target.getTime() - today.getTime()) / 86400000);
  var shortDate = parts[2] + '.' + parts[1];
  if (diffDays === 0) return 'Сегодня (' + shortDate + ')';
  if (diffDays === 1) return 'Завтра (' + shortDate + ')';
  return shortDate;
}

window.submitOpenChallenge = function() {
  var uid = typeof getVerifiedUserId === 'function' ? getVerifiedUserId() : null;
  if (!uid) return;
  var loc = document.getElementById('challenge-loc-select').value;
  var dateVal = document.getElementById('challenge-date-input').value;
  var timeVal = (document.getElementById('challenge-time-input').value || '').trim() || '19:00';
  var dayLabel = formatChallengeDay(dateVal);
  var timeStr = dayLabel + ', ' + timeVal;
  var noteStr = (document.getElementById('challenge-note-input').value || '').trim();
  var name = (typeof currentUserProfile !== 'undefined' && currentUserProfile && currentUserProfile.name) ? currentUserProfile.name : 'Игрок';
  var elo = (typeof currentUserProfile !== 'undefined' && currentUserProfile && currentUserProfile.elo) ? currentUserProfile.elo : 1000;

  var expiresAt = Date.now() + (48 * 3600 * 1000);
  if (dateVal) {
    var dp = dateVal.split('-');
    if (dp.length === 3) {
      var endOfDay = new Date(parseInt(dp[0], 10), parseInt(dp[1], 10) - 1, parseInt(dp[2], 10), 23, 59, 59).getTime();
      expiresAt = Math.max(expiresAt, endOfDay);
    }
  }

  db.collection('open_challenges').add({
    uid: uid,
    name: name,
    elo: elo,
    loc: loc,
    dateVal: dateVal || '',
    timeVal: timeVal,
    timeStr: timeStr,
    note: noteStr,
    acceptedBy: null,
    expiresAt: expiresAt,
    createdAt: Date.now()
  }).then(function() {
    if (typeof closeModalSmoothly === 'function') closeModalSmoothly('challenge-modal');
    document.getElementById('challenge-note-input').value = '';
    if (typeof vibrate === 'function') vibrate('medium');

    if (typeof sendTelegramAlert === 'function') {
      var locTitle = (typeof getRadarLocTitle === 'function') ? getRadarLocTitle(loc) : ((typeof LOCATIONS !== 'undefined' && LOCATIONS[loc]) ? LOCATIONS[loc].name : loc);
      var spotInfo = (typeof getStreetSpotById === 'function') ? getStreetSpotById(loc) : null;
      var msg = "⚔️ <b>Ищу соперника!</b>\n\n" +
        "🏓 Игрок: <b>" + cleanHtml(name) + "</b> (Эло: <b>" + elo + "</b>)\n" +
        "📍 Площадка: <b>" + cleanHtml(locTitle) + "</b>\n" +
        (spotInfo && spotInfo.gisUrl ? ("🗺 2ГИС: " + spotInfo.gisUrl + "\n") : "") +
        "🕒 Когда: <b>" + cleanHtml(timeStr) + "</b>" +
        (noteStr ? ("\n💬 Описание: <i>" + cleanHtml(noteStr) + "</i>") : "") +
        "\n\nОткройте вкладку «Радар» в приложении, чтобы принять вызов!";
      sendTelegramAlert(msg);
    }
  }).catch(function() {});
};

window.acceptOpenChallenge = function(id) {
  var uid = typeof getVerifiedUserId === 'function' ? getVerifiedUserId() : null;
  if (!uid) {
    if (typeof promptAuthRedirect === 'function') promptAuthRedirect('Войдите, чтобы откликнуться на игру.');
    else if (typeof customAlert === 'function') customAlert('Авторизуйтесь, чтобы принять вызов!');
    return;
  }
  var name = (typeof currentUserProfile !== 'undefined' && currentUserProfile && currentUserProfile.name) ? currentUserProfile.name : 'Игрок';
  var docRef = db.collection('open_challenges').doc(id);
  docRef.get().then(function(doc) {
    var chData = doc.exists ? doc.data() : null;
    return docRef.update({
      acceptedBy: { uid: uid, name: name }
    }).then(function() {
      if (typeof vibrate === 'function') vibrate('medium');
      if (chData && typeof sendTelegramAlert === 'function') {
        var locTitle = (typeof getRadarLocTitle === 'function') ? getRadarLocTitle(chData.loc) : ((typeof LOCATIONS !== 'undefined' && LOCATIONS[chData.loc]) ? LOCATIONS[chData.loc].name : (chData.loc || ''));
        sendTelegramAlert("🤝 <b>Вызов принят!</b>\n\n<b>" + cleanHtml(name) + "</b> сыграет с <b>" + cleanHtml(chData.name || 'Игроком') + "</b>\n📍 " + cleanHtml(locTitle) + " • " + cleanHtml(chData.timeStr || ''));
      }
    });
  }).catch(function() {});
};

window.deleteOpenChallenge = function(id) {
  db.collection('open_challenges').doc(id).delete().catch(function() {});
};

window.listenOpenChallenges = function() {
  var box = document.getElementById('open-challenges-list');
  if (!box || typeof db === 'undefined') return;
  db.collection('open_challenges').orderBy('createdAt', 'desc').limit(15).onSnapshot(function(snap) {
    var uid = typeof getVerifiedUserId === 'function' ? getVerifiedUserId() : null;
    var nowTs = Date.now();
    var fallbackCutoff = nowTs - (48 * 3600 * 1000);
    var html = '';
    snap.forEach(function(doc) {
      var d = doc.data();
      if (!d) return;
      var isExpired = d.expiresAt ? (nowTs > d.expiresAt) : (d.createdAt && d.createdAt < fallbackCutoff);
      if (isExpired) return;
      var locTitle = (typeof getRadarLocTitle === 'function') ? getRadarLocTitle(d.loc) : ((typeof LOCATIONS !== 'undefined' && LOCATIONS[d.loc]) ? LOCATIONS[d.loc].name : d.loc);
      var actHtml = '';
      if (d.acceptedBy) {
        actHtml = '<span style="font-size:11px; color:var(--accent-green); font-weight:700;">Принял: ' + cleanHtml(d.acceptedBy.name) + '</span>';
      } else if (uid && d.uid === uid) {
        actHtml = '<button class="btn-leave" style="width:auto; padding:5px 10px; font-size:11px;" onclick="deleteOpenChallenge(\'' + escapeJS(doc.id) + '\')">Удалить</button>';
      } else {
        actHtml = '<button class="btn btn-join" style="width:auto; padding:6px 12px; font-size:11px; border-radius:999px;" onclick="acceptOpenChallenge(\'' + escapeJS(doc.id) + '\')">Принять</button>';
      }
      html += '<div class="challenge-card">' +
        '<div class="challenge-meta">' +
          '<div class="challenge-title">' + cleanHtml(d.name) + ' <span style="color:var(--accent-violet-text); font-size:11px;">(' + (d.elo || 1000) + ')</span></div>' +
          '<div class="challenge-sub">' + cleanHtml(locTitle) + ' • ' + cleanHtml(d.timeStr) + (d.note ? (' • ' + cleanHtml(d.note)) : '') + '</div>' +
        '</div>' +
        '<div>' + actHtml + '</div>' +
      '</div>';
    });
    box.innerHTML = html || '<span class="empty-note" style="padding: 2px 0;">Пока никто не оставил заявку на сегодня — будь первым!</span>';
  }, function() {});
};

document.addEventListener('DOMContentLoaded', function() {
  setTimeout(function() {
    if (typeof listenOpenChallenges === 'function') listenOpenChallenges();
  }, 600);
});

// ==========================================
// ЛЕНИВАЯ ЗАГРУЗКА КАРТЫ И УЛИЧНЫХ СТОЛОВ
// ==========================================
(function() {
  var streetModulePromise = null;
  function loadCssOnce(href) {
    if (document.querySelector('link[href="' + href + '"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    l.crossOrigin = '';
    document.head.appendChild(l);
  }
  function loadScript(src) {
    return new Promise(function(resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      if (src.indexOf('http') === 0) s.crossOrigin = '';
      s.onload = resolve;
      s.onerror = reject;
      document.body.appendChild(s);
    });
  }
  window.ensureStreetModule = function() {
    if (streetModulePromise) return streetModulePromise;
    loadCssOnce('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');
    var pLeaflet = (typeof L !== 'undefined')
      ? Promise.resolve()
      : loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js');
    streetModulePromise = pLeaflet.then(function() {
      return loadScript('js/street.js?v=13');
    });
    return streetModulePromise;
  };
  if (typeof window.switchRadarMode !== 'function') {
    window.switchRadarMode = function(mode) {
      var isStreet = (mode === 'street');
      var btnClubs = document.getElementById('radar-tab-btn-clubs');
      var btnStreet = document.getElementById('radar-tab-btn-street');
      var clubsEl = document.getElementById('radar-clubs-content');
      var streetEl = document.getElementById('radar-street-content');
      if (btnClubs) btnClubs.classList.toggle('active', !isStreet);
      if (btnStreet) btnStreet.classList.toggle('active', isStreet);
      if (clubsEl) clubsEl.style.display = isStreet ? 'none' : 'flex';
      if (streetEl) streetEl.style.display = isStreet ? 'flex' : 'none';
      if (!isStreet) return;

      var selBox = document.getElementById('street-selected-spot');
      if (selBox && !selBox.innerHTML.trim()) {
        selBox.innerHTML = '<div class="street-empty-hint">⏳ Загружаем карту и 465 уличных столов...</div>';
      }
      window.ensureStreetModule().then(function() {
        if (typeof window.switchRadarMode === 'function') {
          window.switchRadarMode('street');
        }
      }).catch(function() {
        if (selBox) selBox.innerHTML = '<div class="street-empty-hint">Не удалось загрузить карту. Проверьте интернет.</div>';
      });
    };
  }
})();
