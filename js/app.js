// ==========================================
// ОСНОВНОЙ ДВИЖОК: ПРОФИЛЬ, ТУРНИРЫ, АНОНСЫ И UI
// ==========================================

function isUserVerified() {
  var tgUser = null;
  if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user) {
      tgUser = window.Telegram.WebApp.initDataUnsafe.user;
  }
  var tgId = tgUser ? tgUser.id : null;
  var localId = localStorage.getItem('tt_member_id');
  var localMatch = false;
  if (localId && (localId.indexOf('tg_') === 0 || localId.indexOf('google_') === 0 || localId.indexOf('guest_') === 0)) { localMatch = true; }
  return !!(tgId || localMatch);
}

function getVerifiedUserId() {
  if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user) {
      if (window.Telegram.WebApp.initDataUnsafe.user.id) {
          return 'tg_' + window.Telegram.WebApp.initDataUnsafe.user.id;
      }
  }
  var id = localStorage.getItem('tt_member_id');
  if (id && (id.indexOf('tg_') === 0 || id.indexOf('google_') === 0 || id.indexOf('guest_') === 0)) return id;
  return null;
}

function isSuperAdmin() {
  if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user) {
      if (window.Telegram.WebApp.initDataUnsafe.user.username && window.Telegram.WebApp.initDataUnsafe.user.username.toLowerCase() === 'azsnake') {
          return true;
      }
  }
  var uid = getVerifiedUserId();
  return uid ? (ADMIN_UIDS.indexOf(uid) !== -1) : false;
}

function updateAdminControls() {
  var isAdmin = isSuperAdmin();
  var btnAddTour = document.getElementById('btn-add-tournament'); 
  if (btnAddTour) btnAddTour.style.display = isAdmin ? 'block' : 'none';
  var demoTourBar = document.getElementById('admin-tour-demo-bar');
  if (demoTourBar) demoTourBar.style.display = isAdmin ? 'flex' : 'none';
  var btnAddStreet = document.getElementById('btn-add-street-spot');
  if (btnAddStreet) btnAddStreet.style.display = isAdmin ? 'inline-flex' : 'none';
  
  ['vostok', 'blabla'].forEach(function(loc) {
    var btnEditAnn = document.getElementById('btn-edit-announcement-' + loc);
    if (btnEditAnn) btnEditAnn.style.display = isAdmin ? 'block' : 'none';
  });
}

window.onTelegramAuth = function(user) {
  var uid = 'tg_' + user.id; 
  var defaultName = (user.first_name + (user.last_name ? ' ' + user.last_name : '')).trim() || user.username || "Игрок";
  var savedId = localStorage.getItem('tt_member_id');
  var savedName = localStorage.getItem('tt_name');
  var uiName = (savedId === uid && savedName) ? savedName : defaultName;
  
  localStorage.setItem('tt_member_id', uid);
  
  currentUserProfile = { uid: uid, name: uiName, elo: 1000, isVerified: true, totalMinutes: currentUserProfile.totalMinutes || 0 };
  var authScreen = document.getElementById('mandatory-auth-screen');
  if (authScreen) authScreen.style.display = 'none';
  if (typeof closeGuestTourModal === 'function') closeGuestTourModal();
  subscribeToUserLeaderboard(uid);
  updateProfileDisplay();
  updateAdminControls();
  if(typeof renderAll === 'function') renderAll();

  syncUserProfile(uid, defaultName, 'tg');
};

function loginWithGoogle() {
  firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()).then(function(res) {
    if (res && res.user) {
      var uid = 'google_' + res.user.uid; 
      var defaultName = res.user.displayName || res.user.email.split('@')[0];
      var savedId = localStorage.getItem('tt_member_id');
      var savedName = localStorage.getItem('tt_name');
      var uiName = (savedId === uid && savedName) ? savedName : defaultName;
      
      localStorage.setItem('tt_member_id', uid);
      
      currentUserProfile = { uid: uid, name: uiName, elo: 1000, isVerified: true, totalMinutes: currentUserProfile.totalMinutes || 0 };
      var authScreen = document.getElementById('mandatory-auth-screen');
      if (authScreen) authScreen.style.display = 'none';
      if (typeof closeGuestTourModal === 'function') closeGuestTourModal();
      subscribeToUserLeaderboard(uid);
      updateProfileDisplay();
      updateAdminControls();
      if(typeof renderAll === 'function') renderAll();

      syncUserProfile(uid, defaultName, 'google');
    }
  }).catch(function(e) { customAlert("Ошибка входа: " + e.message); });
}

function logoutProfile() {
  if (typeof vibrate === 'function') vibrate('medium');
  firebase.auth().signOut().then(function(){}).catch(function(){});
  localStorage.removeItem('tt_member_id'); 
  localStorage.removeItem('tt_name');
  window.location.reload();
}

function subscribeToUserLeaderboard(uid) {
  if (!uid) return;
  if (currentUserLeaderboardUnsubscribe) currentUserLeaderboardUnsubscribe();
  currentUserLeaderboardUnsubscribe = db.collection('leaderboard').doc(uid).onSnapshot(function(doc) {
      if (doc.exists && doc.data()) {
        currentUserProfile.totalMinutes = doc.data().totalMinutes || 0;
      } else {
        currentUserProfile.totalMinutes = 0;
      }
      updateProfileDisplay();
  }, function(err) {});
}

function syncUserProfile(uid, defaultName, platform) {
  var ref = db.collection('users').doc(uid);
  ref.get().then(function(snap) {
    if (!snap.exists) {
      var userData = { 
        uid: uid, name: defaultName, platform: platform, 
        elo: 1000, matches: 0, wins: 0, losses: 0, winStreak: 0, lastEloDelta: 0, 
        tournamentsPlayed: 0, medals: {gold:0, silver:0, bronze:0}, 
        isVerified: true, createdAt: Date.now() 
      };
      ref.set(userData).then(function() {
          db.collection('users').get().then(function(usersSnap) { 
              sendTelegramAlert("🎉 <b>Новое пополнение в клубе!</b>\n\nВ приложении зарегистрировался новый участник: <b>" + cleanHtml(defaultName) + "</b>\n\n📈 Теперь нас в рейтинге: <b>" + usersSnap.size + "</b> человек!"); 
          }).catch(function(){});
      });
      finishSync(uid, userData);
    } else { 
        var snapData = snap.data() || {};
        var currentTm = currentUserProfile.totalMinutes || 0;
        for (var k in snapData) { currentUserProfile[k] = snapData[k]; }
        currentUserProfile.totalMinutes = currentTm;
        finishSync(uid, currentUserProfile);
    }
  }).catch(function(e) {
    finishSync(uid, currentUserProfile);
  });
}

function finishSync(uid, userData) {
    var tm = currentUserProfile.totalMinutes || 0;
    for (var k in userData) { currentUserProfile[k] = userData[k]; }
    currentUserProfile.totalMinutes = tm;
    
    var authScreen = document.getElementById('mandatory-auth-screen');
    if (authScreen) authScreen.style.display = 'none';
    
    subscribeToUserLeaderboard(uid); 
    updateProfileDisplay();
    updateAdminControls();
    if (currentUserProfile.name) localStorage.setItem('tt_name', currentUserProfile.name); 
    if(typeof renderAll === 'function') renderAll();
    
    if (typeof processReferralBonus === 'function') {
        processReferralBonus(uid, currentUserProfile.name);
    }
    if (typeof completePendingTourJoin === 'function') {
        completePendingTourJoin(uid, currentUserProfile.name);
    }
}

function initUserProfile() {
  var authScreen = document.getElementById('mandatory-auth-screen');
  var tgUser = null;
  if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user) {
      tgUser = window.Telegram.WebApp.initDataUnsafe.user;
  }

  var savedId = localStorage.getItem('tt_member_id');
  var savedName = localStorage.getItem('tt_name');

  if (tgUser && tgUser.id) {
    var uid = 'tg_' + tgUser.id;
    var defaultName = (tgUser.first_name + (tgUser.last_name ? ' ' + tgUser.last_name : '')).trim() || tgUser.username || "Игрок";
    var uiName = (savedId === uid && savedName) ? savedName : defaultName;
    
    localStorage.setItem('tt_member_id', uid);
    
    currentUserProfile = { uid: uid, name: uiName, elo: 1000, isVerified: true, totalMinutes: 0 };
    if (authScreen) authScreen.style.display = 'none';
    subscribeToUserLeaderboard(uid);
    updateProfileDisplay();
    updateAdminControls();
    if(typeof renderAll === 'function') renderAll();

    syncUserProfile(uid, defaultName, 'tg');
    
    db.collection('users').doc(uid).onSnapshot(function(snap) {
      if (snap.exists) {
        var data = snap.data() || {};
        var currentTm = currentUserProfile.totalMinutes || 0;
        for (var k in data) currentUserProfile[k] = data[k];
        currentUserProfile.totalMinutes = currentTm;
        updateProfileDisplay();
        updateAdminControls();
        if(typeof renderAll === 'function') renderAll();
      }
    }, function(err) {});
    return;
  }
  
  if (savedId && (savedId.indexOf('tg_') === 0 || savedId.indexOf('google_') === 0 || savedId.indexOf('guest_') === 0)) {
    currentUserProfile = { uid: savedId, name: savedName || "Игрок", elo: 1000, isVerified: true, totalMinutes: 0 };
    if (authScreen) authScreen.style.display = 'none';
    subscribeToUserLeaderboard(savedId);
    updateProfileDisplay();
    updateAdminControls();
    if(typeof renderAll === 'function') renderAll();

    db.collection('users').doc(savedId).onSnapshot(function(snap) {
      if (snap.exists) {
        var data = snap.data() || {};
        var currentTm = currentUserProfile.totalMinutes || 0;
        for (var k in data) currentUserProfile[k] = data[k];
        currentUserProfile.totalMinutes = currentTm;
        updateProfileDisplay();
        updateAdminControls();
        if(typeof renderAll === 'function') renderAll();
      }
    }, function(err) {});
    return;
  }
  
  showAuthRequired(authScreen);
}

function ensureTelegramAuthWidget(targetId) {
    var container = document.getElementById(targetId || 'telegram-login-container');
    if (container && container.children.length === 0 && typeof TELEGRAM_BOT_USERNAME !== 'undefined') {
      var script = document.createElement('script');
      script.src = "https://telegram.org/js/telegram-widget.js?22";
      script.setAttribute('data-telegram-login', TELEGRAM_BOT_USERNAME);
      script.setAttribute('data-size', 'large'); 
      script.setAttribute('data-radius', '10');
      script.setAttribute('data-onauth', 'onTelegramAuth(user)'); 
      script.setAttribute('data-request-access', 'write');
      container.appendChild(script);
    }
}

function buildGuestUidFromContact(rawContact) {
  var raw = String(rawContact || '').trim();
  if (!raw) return { error: 'Укажите номер телефона или E-mail для сохранения вашего ID и рейтинга.' };
  if (raw.indexOf('@') !== -1) {
    var email = raw.toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return { error: 'Проверьте корректность E-mail адреса.' };
    }
    var h1 = 2166136261, h2 = 33554467;
    for (var i = 0; i < email.length; i++) {
      var c = email.charCodeAt(i);
      h1 ^= c; h1 = Math.imul(h1, 16777619);
      h2 ^= (c + i); h2 = Math.imul(h2, 16777619);
    }
    return {
      uid: 'guest_e_' + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16),
      type: 'email'
    };
  }
  var digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && digits.charAt(0) === '8') {
    digits = '7' + digits.slice(1);
  } else if (digits.length === 10 && digits.charAt(0) === '9') {
    digits = '7' + digits;
  }
  if (digits.length < 7 || digits.length > 15) {
    return { error: 'Введите корректный номер телефона (минимум 7 цифр) или E-mail.' };
  }
  return {
    uid: 'guest_p_' + digits,
    type: 'phone'
  };
}

window.openGuestTourModal = function(tourId, tourTitle, isBarLogo) {
  window.__pendingJoinTourId = tourId || '';
  window.__pendingJoinTourTitle = tourTitle || 'Турнир клуба';
  var titleEl = document.getElementById('guest-tour-title');
  if (titleEl) titleEl.innerText = window.__pendingJoinTourTitle;
  var logoEl = document.getElementById('guest-tour-logo');
  if (logoEl) {
    var isBar = isBarLogo !== undefined ? !!isBarLogo : /(bla\s*bla|бла\s*бла|бар|чвч)/i.test(window.__pendingJoinTourTitle);
    logoEl.src = isBar ? 'assets/blablabar-logo.webp?v=2' : 'logo.webp';
  }
  var nameInput = document.getElementById('guest-tour-name');
  var contactInput = document.getElementById('guest-tour-contact');
  if (nameInput && !nameInput.value) nameInput.value = localStorage.getItem('tt_name') || '';
  if (contactInput && !contactInput.value) contactInput.value = localStorage.getItem('tt_guest_contact') || '';
  ensureTelegramAuthWidget('guest-telegram-login-container');
  if (typeof openModalSmoothly === 'function') openModalSmoothly('guest-tour-modal');
};

window.closeGuestTourModal = function() {
  if (typeof closeModalSmoothly === 'function') closeModalSmoothly('guest-tour-modal');
};

window.completePendingTourJoin = function(uid, name) {
  var tourId = window.__pendingJoinTourId;
  if (!tourId || !uid) return;
  var isCheckin = !!window.__pendingJoinCheckin;
  window.__pendingJoinTourId = '';
  window.__pendingJoinCheckin = false;
  var tourTitle = window.__pendingJoinTourTitle || 'Турнир';
  window.__pendingJoinTourTitle = '';
  if (typeof switchNavTab === 'function') switchNavTab('tournaments');
  if (typeof joinTournament === 'function') {
    joinTournament(tourId, tourTitle, isCheckin);
    if (typeof customAlert === 'function') {
      customAlert(isCheckin
        ? ('✅ Готово, <b>' + cleanHtml(name || 'Игрок') + '</b>! Вы записаны и подтвердили участие на месте в турнире «' + cleanHtml(tourTitle) + '».')
        : ('✅ Готово, <b>' + cleanHtml(name || 'Игрок') + '</b>! Вы записаны на турнир «' + cleanHtml(tourTitle) + '». В день турнира отсканируйте QR-код на ТВ, чтобы подтвердить присутствие.'));
    }
  }
};

window.submitGuestAuth = function(source) {
  var nameEl = document.getElementById(source === 'profile' ? 'profile-guest-name' : 'guest-tour-name');
  var contactEl = document.getElementById(source === 'profile' ? 'profile-guest-contact' : 'guest-tour-contact');
  var name = nameEl ? nameEl.value.trim() : '';
  var contact = contactEl ? contactEl.value.trim() : '';
  if (name.length < 2) {
    if (typeof customAlert === 'function') customAlert('Введите Имя и Фамилию или Никнейм (минимум 2 символа).');
    return;
  }
  var parsed = buildGuestUidFromContact(contact);
  if (parsed.error) {
    if (typeof customAlert === 'function') customAlert(parsed.error);
    return;
  }
  var uid = parsed.uid;
  localStorage.setItem('tt_member_id', uid);
  localStorage.setItem('tt_name', name);
  localStorage.setItem('tt_guest_contact', contact);

  currentUserProfile = {
    uid: uid,
    name: name,
    elo: 1000,
    isVerified: true,
    platform: 'guest',
    totalMinutes: currentUserProfile.totalMinutes || 0
  };

  var authScreen = document.getElementById('mandatory-auth-screen');
  if (authScreen) authScreen.style.display = 'none';
  closeGuestTourModal();

  subscribeToUserLeaderboard(uid);
  updateProfileDisplay();
  updateAdminControls();
  if (typeof renderAll === 'function') renderAll();

  syncUserProfile(uid, name, 'guest');

  db.collection('users').doc(uid).onSnapshot(function(snap) {
    if (snap.exists) {
      var data = snap.data() || {};
      var currentTm = currentUserProfile.totalMinutes || 0;
      for (var k in data) currentUserProfile[k] = data[k];
      currentUserProfile.totalMinutes = currentTm;
      updateProfileDisplay();
      updateAdminControls();
      if (typeof renderAll === 'function') renderAll();
    }
  }, function() {});
};

window.openAuthOverlay = function(hint) {
    if (typeof switchNavTab === 'function') {
      switchNavTab('profile');
    }
    var authScreen = document.getElementById('mandatory-auth-screen');
    var hintEl = document.getElementById('auth-overlay-hint');
    if (hintEl) {
      hintEl.innerText = hint || 'Войдите, чтобы отмечать визиты за столами, искать соперников и сохранять рейтинг Эло:';
    }
    ensureTelegramAuthWidget();
    if (authScreen) authScreen.style.display = 'flex';
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.promptAuthRedirect = function(hint) {
    var msg = (hint || 'Для этого действия требуется вход в профиль.') +
      '<div style="margin-top:12px;"><button type="button" class="btn btn-join" style="padding:10px 16px; border-radius:999px;" onclick="if(typeof closeCustomAlert===\'function\') closeCustomAlert(); if(typeof openAuthOverlay===\'function\') openAuthOverlay(\'' + String(hint || '').replace(/'/g, "\\'") + '\');">Войти в профиль →</button></div>';
    if (typeof customAlert === 'function') customAlert(msg);
    else openAuthOverlay(hint);
};

window.closeAuthOverlay = function() {
    var authScreen = document.getElementById('mandatory-auth-screen');
    if (authScreen) authScreen.style.display = 'none';
};

function showAuthRequired(authScreen) {
    currentUserProfile = { uid: null, name: "", totalMinutes: 0 };
    // Гостевой режим: не блокируем просмотр при открытии, показываем кнопку входа в профиле
    if (authScreen) authScreen.style.display = 'none';
    
    var nameBox = document.getElementById('user-name-container');
    var statsBox = document.getElementById('user-stats-container');
    if (nameBox) nameBox.innerHTML = '<span class="user-name-text">Режим: <b style="color: var(--accent-sky);">Гость</b></span>';
    if (statsBox) statsBox.innerHTML = '<button class="btn btn-join" style="padding:7px 14px; font-size:12px; width:auto; margin-top:4px; border-radius:999px;" onclick="openAuthOverlay()">Войти в профиль</button>';
    
    ensureTelegramAuthWidget();
    
    if (typeof window.setAppProgress === 'function') {
        window.setAppProgress(100, 'Готово');
    }
    
    if(typeof renderAll === 'function') renderAll();
}

function updateProfileDisplay() {
  // В самом начале функции
  var avatarBox = document.getElementById('main-profile-avatar-box');
  if (avatarBox) {
      avatarBox.innerHTML = currentUserProfile.avatarSvg ? currentUserProfile.avatarSvg : '👤';
  }
  if (!currentUserProfile.uid) return;
  var isAdmin = isSuperAdmin();
  var adminTag = isAdmin ? '<button class="badge-admin-btn" onclick="openAdminMenu()">Админ ⚙️</button>' : '';
  var customBadge = typeof getCustomBadge === 'function' ? getCustomBadge(currentUserProfile.uid) : '';
  var elo = parseInt(currentUserProfile.elo, 10) || 1000;

  if (currentUserProfile.matches !== undefined) { 
    var currentStatus = typeof getPlayerStatus === 'function' ? getPlayerStatus(elo) : 'Игрок';
    var savedStatus = localStorage.getItem('tt_last_known_status_' + currentUserProfile.uid);
    
    if (savedStatus && savedStatus !== currentStatus) {
      var parts = currentStatus.split(' ');
      var icon = parts.pop() || '🏆';
      var cleanStatusName = parts.join(' ');
      var savedElo = parseInt(localStorage.getItem('tt_last_known_elo_' + currentUserProfile.uid), 10) || 0;
      if (elo > savedElo) {
        setTimeout(function() {
          if (typeof showAchievement === 'function') {
            showAchievement('🏆 Повышение ранга!', icon, cleanStatusName, 'Ваш рейтинг достиг ' + elo + ' Эло. Так держать!');
          }
        }, 1000);
      }
    }
    
    localStorage.setItem('tt_last_known_status_' + currentUserProfile.uid, currentStatus);
    localStorage.setItem('tt_last_known_elo_' + currentUserProfile.uid, elo);
  }
  
  var authScreen = document.getElementById('mandatory-auth-screen'); 
  if (authScreen) authScreen.style.display = 'none';

  var lastDelta = parseInt(currentUserProfile.lastEloDelta, 10) || 0;
  var deltaHtml = lastDelta ? (lastDelta > 0 ? '<span class="elo-delta elo-up">+' + lastDelta + '</span>' : '<span class="elo-delta elo-down">' + lastDelta + '</span>') : '';

  document.getElementById('user-score-container').innerHTML =
    '<div class="profile-elo-inline" style="display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; margin-top: 2px;">' +
      '<span style="font-size: 11px; color: var(--text-muted); font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;">Рейтинг Эло</span>' +
      '<span class="rating-score" style="font-size: 26px; line-height: 1; font-weight: 800;">' + elo + '</span>' + deltaHtml +
    '</div>';
  
  var wins = parseInt(currentUserProfile.wins, 10) || 0;
  var losses = parseInt(currentUserProfile.losses, 10) || 0;
  var matches = parseInt(currentUserProfile.matches, 10) || 0;
  var winrate = matches > 0 ? Math.round((wins / matches) * 100) : 0;
  var minsTotal = currentUserProfile.totalMinutes || 0;
  var pStatusHtml = typeof getPlayerStatusHtml === 'function' ? getPlayerStatusHtml(elo) : (typeof getPlayerStatus === 'function' ? getPlayerStatus(elo) : 'Игрок');

  document.getElementById('user-name-container').innerHTML =
    '<div style="display: flex; flex-direction: column; gap: 4px; min-width: 0;">' +
      '<div style="display: flex; align-items: center; flex-wrap: wrap; gap: 6px;">' +
        '<span class="user-name-text" style="font-size: 16px; font-weight: 800; line-height: 1.25; white-space: normal;">' + cleanHtml(currentUserProfile.name) + '</span>' +
        adminTag +
      '</div>' +
      '<span class="player-status-tag">' + pStatusHtml + '</span>' +
    '</div>';

  document.getElementById('user-stats-container').innerHTML =
    '<span class="player-status-tag" style="font-variant-numeric: tabular-nums;">' + wins + 'В – ' + losses + 'П (' + winrate + '%)</span>' +
    '<span class="player-status-tag" style="font-variant-numeric: tabular-nums;">За столом: ' + (typeof formatMinutes === 'function' ? formatMinutes(minsTotal) : minsTotal+' мин') + '</span>';
  
  if (typeof renderQuestBoard === 'function') renderQuestBoard();

  var mContainer = document.getElementById('user-medals-container');
  if (mContainer) mContainer.style.display = 'none';

  var invContainer = document.getElementById('user-inventory-container');
  if (invContainer) invContainer.style.display = 'none';

  var bEdit = document.getElementById('btn-edit-profile'); if (bEdit) bEdit.style.display = 'block';
  var bShare = document.getElementById('btn-share-card'); if (bShare) bShare.style.display = 'inline-flex';
  var bLogout = document.getElementById('btn-logout'); if (bLogout) bLogout.style.display = 'block';

  // --- ФОНОВЫЙ ПОИСК МАТЧЕЙ ДЛЯ ПРОФИЛЯ (СТАРЫЙ РАБОЧИЙ МЕТОД, КАК В КАРТОЧКЕ) ---
  try {
      db.collection('matches_history')
        .where('participants', 'array-contains', currentUserProfile.uid)
        .orderBy('timestamp', 'desc')
        .limit(20)
        .get().then(function(allSnaps) {
          var matches = [];
          allSnaps.forEach(function(docX) {
              var mx = docX.data();
              if (mx) { matches.push(mx); }
          });
          window._lastProfileMatches = matches;
          
          var lastMatchStr = 'Ещё не играл';
          if (matches.length > 0) {
              matches.sort(function(a, b) { return (typeof parseTime==='function'?parseTime(b.timestamp):b.timestamp) - (typeof parseTime==='function'?parseTime(a.timestamp):a.timestamp); });
              try {
                  var lastTs = typeof parseTime==='function'?parseTime(matches[0].timestamp):matches[0].timestamp;
                  if (lastTs) {
                      var mDate = new Date(lastTs);
                      var day = ('0' + mDate.getDate()).slice(-2);
                      var month = ('0' + (mDate.getMonth() + 1)).slice(-2);
                      var today = new Date(); today.setHours(0,0,0,0);
                      var matchDay = new Date(lastTs); matchDay.setHours(0,0,0,0);
                      var diffDays = Math.round((today.getTime() - matchDay.getTime()) / 86400000);
                      var daysText = (diffDays === 0) ? " (Сегодня)" : (diffDays === 1) ? " (Вчера)" : ' (' + diffDays + ' дн. назад)';
                      lastMatchStr = day + '.' + month + '.' + mDate.getFullYear() + daysText;
                  }
              } catch(e) {}
          }
          
var el = document.getElementById('main-profile-last-match');
          if (el) {
              el.innerHTML = '🗓 Последняя игра: ' + lastMatchStr;
              el.style.color = 'var(--accent-sky)';
              el.style.fontWeight = 'normal';
          }
      }).catch(function(e) {
          var el = document.getElementById('main-profile-last-match');
          if (el) el.innerHTML = '🗓 Последняя игра: Ошибка';
      });
  } catch(e) {}
}


function handleEditProfileClick() { 
 window.currentPreviewAvatarSvg = currentUserProfile.avatarSvg || '';
  if (!window.currentPreviewAvatarSvg) {
      generateRandomAvatar();
  } else {
      var container = document.getElementById('avatar-preview-container');
      if (container) container.innerHTML = window.currentPreviewAvatarSvg;
  }
  if (typeof vibrate === 'function') vibrate('light'); 
  if (isUserVerified()) { 
    document.getElementById('name-input').value = currentUserProfile.name || ''; 
    document.getElementById('blade-input').value = currentUserProfile.blade || ''; 
    document.getElementById('rubber-l-input').value = currentUserProfile.rubberL || ''; 
    document.getElementById('rubber-r-input').value = currentUserProfile.rubberR || ''; 
    document.getElementById('rttf-input').value = currentUserProfile.rttf || ''; 
    openModalSmoothly('name-modal');
  } else {
    if(typeof customAlert==='function') customAlert("Требуется авторизация!");
  }
}
function hideNameModal() { if(typeof closeModalSmoothly === 'function') closeModalSmoothly('name-modal'); }

function saveCustomNameWithCheck() {
  var uid = getVerifiedUserId(); if (!uid) return;
  var val = document.getElementById('name-input').value.trim();
  var bladeVal = document.getElementById('blade-input').value.trim();
  var rubberLVal = document.getElementById('rubber-l-input').value.trim();
  var rubberRVal = document.getElementById('rubber-r-input').value.trim();
  var rttfRaw = document.getElementById('rttf-input').value.trim();
  var rttfVal = rttfRaw ? parseInt(rttfRaw, 10) : null;
  
  if (val.length < 2) return; 
  if (rttfVal !== null && (rttfVal < 0 || rttfVal > 4000)) return customAlert("❌ Рейтинг РТТФ должен быть от 0 до 4000!");
  
  var updateData = { 
      name: val,
      avatarSvg: window.currentPreviewAvatarSvg || ''
  };
  if (bladeVal) updateData.blade = bladeVal; else updateData.blade = firebase.firestore.FieldValue.delete();
  if (rubberLVal) updateData.rubberL = rubberLVal; else updateData.rubberL = firebase.firestore.FieldValue.delete();
  if (rubberRVal) updateData.rubberR = rubberRVal; else updateData.rubberR = firebase.firestore.FieldValue.delete();
  if (rttfVal !== null) updateData.rttf = rttfVal; else updateData.rttf = firebase.firestore.FieldValue.delete();
    
  db.collection('users').doc(uid).set(updateData, { merge: true }).then(function() {
    currentUserProfile.avatarSvg = window.currentPreviewAvatarSvg;  
    currentUserProfile.name = val; 
      currentUserProfile.blade = bladeVal || null; 
      currentUserProfile.rubberL = rubberLVal || null; 
      currentUserProfile.rubberR = rubberRVal || null; 
      currentUserProfile.rttf = rttfVal;
      localStorage.setItem('tt_name', val); 
      updateProfileDisplay(); 
      updateAdminControls();
      hideNameModal(); 
      if(typeof renderAll === 'function') renderAll();
  }).catch(function(e) { if(typeof customAlert==='function') customAlert("Не удалось сохранить профиль: " + e.message); });
}

function openAdminMenu() { 
  openModalSmoothly('admin-modal');
  if (isSuperAdmin()) {
    db.collection('users').orderBy('elo', 'desc').get().then(function(snap) {
      var sel = document.getElementById('admin-bounty-select');
      if (!sel) return;
      sel.innerHTML = '<option value="">-- Выберите цель --</option>';
      snap.forEach(function(doc) {
        var d = doc.data();
        sel.innerHTML += '<option value="' + doc.id + '">' + cleanHtml(d.name) + ' (' + (d.elo || 1000) + ')</option>';
      });
    });
  }
}

window.currentBountyTargets = {};

window.openBountyProfile = function(uid) {
  if (uid && typeof showUserInfoModal === 'function') {
    showUserInfoModal(uid);
  }
};

window.saveBounty = function() {
  if (!isSuperAdmin()) return;
  var sel = document.getElementById('admin-bounty-select');
  var targetUid = sel.value;
  if (!targetUid) return customAlert("Выберите игрока!");
  var targetText = sel.options[sel.selectedIndex].text.split(' (')[0];

  db.collection('settings').doc('bounty').get().then(function(doc) {
    var targets = (doc.exists && doc.data().targets) ? doc.data().targets : {};
    targets[targetUid] = targetText;

    db.collection('settings').doc('bounty').set({ targets: targets }, { merge: true }).then(function() {
      var msg = "🎯 <b>СЕЗОН ОХОТЫ РАСШИРЯЕТСЯ!</b> 🎯\n\nВ списке разыскиваемых пополнение. Назначена награда за голову: <b>" + targetText + "</b>!\n\n💰 <b>Награда: +100 Эло</b> за победу (1х1).\n\n<i>Кто заберет куш?</i> 🩸🐺";
      if(typeof sendTelegramAlert==='function') sendTelegramAlert(msg);
      if(typeof customAlert==='function') customAlert("✅ " + targetText + " добавлен в список розыска!");
      closeAdminMenu();
    });
  });
};
window.saveEloBoost = function() {
  if (!isSuperAdmin()) return;
  
  var selectEl = document.getElementById('admin-elo-boost');
  if (!selectEl) return;
  
  var mult = parseInt(selectEl.value, 10) || 1;
  
  db.collection('settings').doc('elo_boost').set({ multiplier: mult }, { merge: true }).then(function() {
    if (mult > 1) {
      var tgMsg = "";
      
      // Генерируем веселые сообщения в зависимости от уровня безумия
      if (mult === 2) {
          tgMsg = "🔥 <b>ДВОЙНОЙ ФОРСАЖ! (БУСТ x2)</b> 🔥\n\nАдмин сегодня в хорошем настроении! Все победы приносят в 2 раза больше рейтинга.\n\n<i>Идеальное время, чтобы поднять свой статус!</i> 🏓";
      } else if (mult === 3) {
          tgMsg = "🚀 <b>ТРОЙНОЙ КУШ! (БУСТ x3)</b> 🚀\n\nВ клубе становится жарко! Залетайте за столы, Эло умножается на 3!\n\n<i>Рискуй, побеждай, доминируй!</i> 🏓";
      } else if (mult === 5) {
          tgMsg = "😱 <b>АДМИН СОШЕЛ С УМА! (БУСТ x5)</b> 😱\n\nПолная анархия в клубе ЧМЗ! За победу насыпают в 5 РАЗ БОЛЬШЕ рейтинга!\n\n<i>Хватай ракетку, бросай все дела, Эло само себя не заработает!</i> 🌪️";
      } else if (mult >= 10) {
          tgMsg = "🤯 <b>ПОЛНЫЙ БЕСПРЕДЕЛ! (БУСТ x10)</b> 🤯\n\nКнопка сломалась! Неслыханная щедрость! Рейтинг летит в космос!\n\n<i>Один матч может сделать тебя легендой. Бегом к столу!</i> 💥";
      } else {
          tgMsg = "🔥 <b>ВКЛЮЧЕН ГЛОБАЛЬНЫЙ БУСТ x" + mult + "!</b> 🔥\n\nОчки за победу умножены!\n\n<i>Скорее за стол!</i> 🏓";
      }
      
      if (typeof sendTelegramAlert === 'function') sendTelegramAlert(tgMsg);
      if (typeof customAlert === 'function') customAlert("✅ Буст x" + mult + " успешно включен!");
      
    } else {
      // Сообщение об отключении
      if (typeof sendTelegramAlert === 'function') sendTelegramAlert("🛑 <b>Халява кончилась.</b> Буст Эло отключен, возвращаемся к суровым будням и стандартному начислению (x1).");
      if (typeof customAlert === 'function') customAlert("✅ Буст отключен!");
    }
    
    closeAdminMenu();
  }).catch(function(e) {
    if (typeof customAlert === 'function') customAlert("Ошибка сохранения: " + e.message);
  });
};
window.clearBounty = function(silent) {
  if (!isSuperAdmin()) return;
  db.collection('settings').doc('bounty').delete().then(function() {
    if (!silent) {
      if(typeof sendTelegramAlert==='function') sendTelegramAlert("🛑 <b>Охота отменена.</b> Все награды отозваны.");
      if(typeof customAlert==='function') customAlert("✅ Все охоты отменены!");
      closeAdminMenu();
    }
  });
};

try {
  db.collection('settings').doc('bounty').onSnapshot(function(doc) {
    var banner = document.getElementById('global-bounty-banner');
    var container = document.getElementById('bounty-targets-container');
    
    if (doc.exists && doc.data().targets && Object.keys(doc.data().targets).length > 0) {
      window.currentBountyTargets = doc.data().targets;
      
      if (banner) banner.style.display = 'block';
      if (container) {
        container.innerHTML = ''; 
        Object.keys(window.currentBountyTargets).forEach(function(uid) {
          var name = window.currentBountyTargets[uid];
          
          var badge = document.createElement('div');
          badge.style = "display: inline-flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.5); border: 1px solid #ef4444; padding: 6px 14px; border-radius: 8px; cursor: pointer; transition: 0.2s;";
          badge.onmousedown = function(){ this.style.opacity='0.7'; };
          badge.onmouseup = function(){ this.style.opacity='1'; };
          badge.onmouseleave = function(){ this.style.opacity='1'; };
          badge.onclick = function() { window.openBountyProfile(uid); };
          
          badge.innerHTML = '<span style="font-size: 14px; margin-right: 8px;">👤</span>' +
                            '<span style="font-size: 14px; font-weight: 900; color: #fde047; text-shadow: 0 2px 4px rgba(0,0,0,0.5);">' + cleanHtml(name) + '</span>' +
                            '<span id="bounty-tag-' + uid + '" style="display: none; margin-left: 8px; align-items: center;"></span>';
          container.appendChild(badge);

          db.collection('users').doc(uid).get().then(function(uDoc) {
            if (uDoc.exists) {
              var uData = uDoc.data();
              var tagEl = document.getElementById('bounty-tag-' + uid);
              if (tagEl) {
                var adminTag = (typeof ADMIN_UIDS !== 'undefined' && ADMIN_UIDS.indexOf(uid) !== -1) ? '<span class="platform-badge badge-admin" style="font-size:10px; padding: 2px 4px;">Админ ⭐</span>' : '';
                var customBadge = (typeof getCustomBadge === 'function') ? getCustomBadge(uid) : '';
                var dbTag = uData.tag || uData.role || uData.status || uData.customTag || uData.roleTag || uData.title || "";
                var dbTagHtml = dbTag ? '<span style="background: #eab308; color: #000; font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 4px;">' + cleanHtml(dbTag) + '</span>' : '';

                var combinedTags = (adminTag + " " + customBadge + " " + dbTagHtml).trim();
                if (combinedTags) {
                  tagEl.innerHTML = combinedTags;
                  tagEl.style.display = 'inline-flex';
                  tagEl.style.gap = '4px';
                  tagEl.style.background = 'transparent';
                  tagEl.style.padding = '0';
                }
              }
            }
          });
        });
      }
    } else {
      window.currentBountyTargets = {};
      if (banner) banner.style.display = 'none';
      if (container) container.innerHTML = '';
    }
  });
} catch(e) {}

function closeAdminMenu() { if(typeof closeModalSmoothly === 'function') closeModalSmoothly('admin-modal'); }
function sendAdminBroadcast() {
  if(!isSuperAdmin()) return; var t = document.getElementById('admin-broadcast-text').value.trim(); if(!t) return;
  if(typeof sendTelegramAlert==='function') sendTelegramAlert("📢 <b>Сообщение от администрации клуба:</b>\n\n" + cleanHtml(t)); document.getElementById('admin-broadcast-text').value = ''; closeAdminMenu(); if(typeof customAlert==='function') customAlert("✅ Отправлено");
}

function sendClubStatsBroadcast() {
  if (!isSuperAdmin()) return;
  Promise.all([
    db.collection('users').get(),
    db.collection('matches_history').get(),
    db.collection('leaderboard').get()
  ]).then(function(results) {
    var usersSnap = results[0];
    var matchesSnap = results[1];
    var leadSnap = results[2];

    var totalUsers = 0;
    var usersList = [];
    
    usersSnap.forEach(function(doc) {
      var d = doc.data() || {};
      if (doc.id.match(/^(tg|google)_/) || d.isVerified) {
        totalUsers++;
        usersList.push({
          name: d.name || 'Игрок',
          elo: parseInt(d.elo, 10) || 1000,
          wins: parseInt(d.wins, 10) || 0,
          losses: parseInt(d.losses, 10) || 0,
          matches: parseInt(d.matches, 10) || 0
        });
      }
    });

    usersList.sort(function(a, b) { return b.elo - a.elo; });
    var topList = usersList.slice(0, 10);

    var totalMinutesAll = 0;
    leadSnap.forEach(function(doc) {
      totalMinutesAll += ((doc.data() && doc.data().totalMinutes) || 0);
    });
    var totalHoursAll = Math.round(totalMinutesAll / 60);

    var text = "📊 <b>Официальная статистика Клуба ЧМЗ</b>\n\n" +
      "👥 Игроков в рейтинге: <b>" + totalUsers + "</b>\n" +
      "⚔️ Всего сыграно матчей: <b>" + matchesSnap.size + "</b>\n" +
      "⏱ Общее время тренировок: <b>" + totalHoursAll + " ч</b>\n\n" +
      "🏆 <b>ТОП-10 ИГРОКОВ КЛУБА (ЭЛО):</b>\n";

    for (var i = 0; i < topList.length; i++) {
      var p = topList[i];
      var medal = (i === 0) ? '🥇 ' : (i === 1) ? '🥈 ' : (i === 2) ? '🥉 ' : ((i + 1) + '. ');
      var winrate = p.matches > 0 ? Math.round((p.wins / p.matches) * 100) : 0;
      text += medal + "<b>" + cleanHtml(p.name) + "</b> — <code>" + p.elo + "</code> (" + p.wins + "В-" + p.losses + "П, " + winrate + "%)\n";
    }

    text += "\n📲 <i>Смотрите полную таблицу и бронируйте столы в нашем приложении!</i>";

    if(typeof sendTelegramAlert==='function') sendTelegramAlert(text);
    closeAdminMenu();
    if(typeof customAlert==='function') customAlert("✅ Статистика и ТОП-10 отправлены в чат!");
  }).catch(function(err) {
    if(typeof customAlert==='function') customAlert("Ошибка сбора статистики: " + err.message);
  });
}

function openAnnouncementModal(loc) { 
  if(!isSuperAdmin()) return; 
  var targetLoc = loc || 'vostok';
  document.getElementById('announcement-target-loc').value = targetLoc; 
  
  var aData = announcementsData[targetLoc];
  var dateInput = document.getElementById('announcement-date');
  var descInput = document.getElementById('announcement-textarea');

  if (aData && typeof aData === 'object') {
      dateInput.value = aData.date || '';
      descInput.value = aData.desc || '';
  } else {
      dateInput.value = '';
      descInput.value = aData || '';
  }
  openModalSmoothly('announcement-modal'); 
}

function closeAnnouncementModal() { if(typeof closeModalSmoothly === 'function') closeModalSmoothly('announcement-modal'); }

function saveAnnouncement() { 
  var targetLoc = document.getElementById('announcement-target-loc').value || 'vostok';
  var dateStr = document.getElementById('announcement-date').value.trim();
  var descStr = document.getElementById('announcement-textarea').value.trim();
  
  if (!dateStr && !descStr) return deleteAnnouncement();

  var obj = {};
  obj[targetLoc] = { date: dateStr, desc: descStr };
  
  db.collection('settings').doc('announcements').set(obj, { merge: true }).then(function() {
      closeAnnouncementModal(); 
      var locTitle = (typeof LOCATION_NAMES !== 'undefined' && LOCATION_NAMES[targetLoc]) ? LOCATION_NAMES[targetLoc] : ('в клубе');
      var tgText = "📢 <b>АНОНС ВСТРЕЧИ КЛУБА!</b>\n\n📍 Место: <b>" + locTitle + "</b>\n";
      if (dateStr) tgText += "🗓 <b>Дата и время:</b> " + cleanHtml(dateStr) + "\n";
      if (descStr) tgText += "\n📝 " + cleanHtml(descStr) + "\n";
      tgText += "\n<i>Заходите в приложение, чтобы спланировать визит и занять стол!</i> 🏓";
      
      if(typeof sendTelegramAlert==='function') sendTelegramAlert(tgText);
  });
}

function deleteAnnouncement() { 
  if(!isSuperAdmin()) return; 
  var targetLoc = document.getElementById('announcement-target-loc').value || 'vostok';
  var obj = {};
  obj[targetLoc] = null;
  db.collection('settings').doc('announcements').set(obj, { merge: true }).then(function() {
      closeAnnouncementModal(); 
      if(typeof customAlert==='function') customAlert("✅ Анонс успешно удален");
  });
}

function showUserInfoModal(uid) {
  if(!uid) return;
  document.getElementById('info-modal-title').innerHTML = "👤 Загрузка..."; 
  document.getElementById('info-modal-content-area').innerHTML = "Загрузка данных профиля...";
  document.getElementById('info-modal-history').innerHTML = '<span class="empty-note">Загрузка матчей...</span>';
  
  var mMedals = document.getElementById('info-modal-medals');
  if(mMedals) mMedals.style.display = 'none';
  var mInv = document.getElementById('info-modal-inventory');
  if(mInv) mInv.style.display = 'none';
  
  var mShareBtn = document.getElementById('btn-modal-share-card');
  if (mShareBtn) mShareBtn.style.display = 'none';

  openModalSmoothly('user-info-modal');
  
  var userPromise = db.collection('users').doc(uid).get({ source: 'server' }).catch(function() {
      return db.collection('users').doc(uid).get(); 
  });

  Promise.all([
    userPromise,
    db.collection('leaderboard').doc(uid).get()
  ]).then(function(docs) {
    var d = docs[0], ld = docs[1];
    if (!d.exists) { closeUserInfoModal(); return; }

    var u = d.data() || {};
    var myUid = typeof getVerifiedUserId === 'function' ? getVerifiedUserId() : null;
    var mShareBtn2 = document.getElementById('btn-modal-share-card');
    if (mShareBtn2) mShareBtn2.style.display = (uid === myUid) ? 'inline-flex' : 'none';
    if (uid === myUid && typeof currentUserProfile !== 'undefined') {
      if (!u.blade && currentUserProfile.blade) u.blade = currentUserProfile.blade;
      if (!u.rubberL && currentUserProfile.rubberL) u.rubberL = currentUserProfile.rubberL;
      if (!u.rubberR && currentUserProfile.rubberR) u.rubberR = currentUserProfile.rubberR;
    }

    var adminTag = (typeof ADMIN_UIDS !== 'undefined' && ADMIN_UIDS.indexOf(uid) !== -1) ? '<span class="platform-badge badge-admin" style="margin-left:4px;">Админ ⭐</span>' : '';
    var customBadge = (typeof getCustomBadge === 'function') ? getCustomBadge(uid) : '';
    var qBadge = (u.activeBadge && u.activeBadge.expires > Date.now()) ? '<span class="temporary-badge" style="color: ' + u.activeBadge.color + '; border-color: ' + u.activeBadge.color + '; cursor: pointer;" onclick="showBadgeInfo(\'' + cleanHtml(u.activeBadge.text) + '\')">' + cleanHtml(u.activeBadge.text) + '</span>' : '';
   
    var uidHtml = (typeof isSuperAdmin === 'function' && isSuperAdmin()) ? '<div style="display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px; padding-bottom: 8px; border-bottom: 1px solid var(--card-border);"><span style="color: var(--text-muted);">UID:</span><span style="font-weight: 600; color: #f87171; font-family: monospace; font-size: 11px;">' + cleanHtml(uid) + '</span></div>' : '';
    
    var mins = (ld.exists && ld.data()) ? (ld.data().totalMinutes || 0) : 0;
    var wins = parseInt(u.wins, 10) || 0;
    var losses = parseInt(u.losses, 10) || 0;
    var matchesCount = parseInt(u.matches, 10) || 0;
    var winrate = matchesCount > 0 ? Math.round((wins / matchesCount) * 100) : 0;
    var lastDelta = parseInt(u.lastEloDelta, 10) || 0;
    var deltaHtml = lastDelta ? (lastDelta > 0 ? '<span class="elo-delta elo-up">(+' + lastDelta + ') 📈</span>' : '<span class="elo-delta elo-down">(' + lastDelta + ') 📉</span>') : '';
    var streakText = (u.winStreak && u.winStreak >= 3) ? '<span class="streak-fire" title="Серия побед">🔥' + u.winStreak + ' побед</span>' : '';

    var eloDisplay = u.elo !== undefined ? u.elo : 1000;
    var pStatus = typeof getPlayerStatusHtml === 'function' ? getPlayerStatusHtml(eloDisplay) : (typeof getPlayerStatus === 'function' ? getPlayerStatus(eloDisplay) : 'Игрок');
    
    var invHtml = '';
    if (u.blade || u.rubberL || u.rubberR) {
        var renderRow = function(icon, label, val, searchPrefix) {
            if (!val) return '';
            var searchUrl = 'https://www.google.com/search?q=' + encodeURIComponent(searchPrefix + ' ' + val);
            return '<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; min-height: 24px;">' +
                     '<div style="display: flex; align-items: center; gap: 6px; color: var(--text-muted); flex-shrink: 0;"><span>' + icon + '</span><span>' + label + '</span></div>' +
                     '<div style="display: flex; align-items: center; gap: 6px; min-width: 0; justify-content: flex-end; text-align: right;">' +
                       '<b style="color: var(--text); font-size: 12px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 170px;" title="' + cleanHtml(val) + '">' + cleanHtml(val) + '</b>' +
                       '<button class="btn-info" style="width: 20px; height: 20px; font-size: 10px; padding: 0; flex-shrink: 0;" onclick="openExternalLink(\'' + searchUrl + '\')">i</button>' +
                     '</div></div>';
        };

        invHtml = '<div style="margin-top: 10px; padding-top: 10px; border-top: 1px dashed rgba(255, 255, 255, 0.08); display: flex; flex-direction: column; gap: 6px;">' +
                  '<div style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px;">Ракетка:</div>' +
                  renderRow('🏓', 'Основание:', u.blade, 'Основание для ракетки настольного тенниса') +
                  renderRow('🔴', 'Накладка L:', u.rubberL, 'Накладка для ракетки настольного тенниса') +
                  renderRow('⚫', 'Накладка R:', u.rubberR, 'Накладка для ракетки настольного тенниса') +
                  '</div>';
    }
    
    var confirmedInvites = Math.max(0, parseInt(u.confirmedInvitesCount, 10) || 0);
    var pendingInvites = Math.max(0, parseInt(u.pendingInvitesCount, 10) || 0);

   var ambassadorBadge = (confirmedInvites >= 5) 
  ? '<span class="platform-badge" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #fff; margin-left: 4px; font-weight: 700; border: none; padding: 2px 7px; border-radius: 6px; font-size: 11px; cursor: pointer;" onclick="showBadgeInfo(\'🤝 Амбассадор\')">Амбассадор 🤝</span>' 
  : '';

    var customTagBadge = u.customTag ? '<span class="platform-badge" style="background: linear-gradient(135deg, #0f172a 0%, #000000 100%); color: #10b981; border: 1px solid #10b981; margin-left: 4px; box-shadow: 0 0 10px rgba(16, 185, 129, 0.5); cursor: pointer;" onclick="showBadgeInfo(\'' + cleanHtml(u.customTag) + '\')">' + cleanHtml(u.customTag) + '</span>' : '';

    document.getElementById('info-modal-title').innerHTML = "👤 " + cleanHtml(u.name || "Игрок") + " " + adminTag + " " + customBadge + " " + qBadge + " " + ambassadorBadge + " " + customTagBadge;

    var invitesHtml = '';
    if (confirmedInvites > 0 || pendingInvites > 0) {
      var pendingStr = pendingInvites > 0 ? '<span style="color: var(--text-muted); opacity: 0.45; font-size: 12px; margin-left: 5px;" title="Ожидают квалификации (сыграно менее 3 матчей)">(+' + pendingInvites + ' ожид.)</span>' : '';
      invitesHtml = '<div style="display: flex; justify-content: space-between; align-items: center; font-size: 13px; border-bottom: 1px dashed rgba(255,255,255,0.05); padding-bottom: 6px; margin-bottom: 4px;">' +
                    '<span style="color: var(--text-muted);">Добавил участников:</span><div><span style="font-weight: 700; color: #10b981; font-size: 13px;">' + confirmedInvites + '</span>' + pendingStr + '<span style="margin-left: 4px;">🤝</span></div></div>';
    }

    var avatarHtml = u.avatarSvg ? 
        '<div style="display: flex; justify-content: center; margin-bottom: 16px;">' +
          '<div style="width: 96px; height: 96px; border-radius: 16px; overflow: hidden; border: 3px solid var(--accent-sky); background: #000; box-shadow: 0 8px 20px rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center;">' + 
            u.avatarSvg + 
          '</div>' +
        '</div>' : 
        '<div style="display: flex; justify-content: center; margin-bottom: 16px;">' +
          '<div style="width: 96px; height: 96px; border-radius: 16px; overflow: hidden; border: 3px solid var(--card-border); background: var(--list-bg); display: flex; align-items: center; justify-content: center; font-size: 40px;">' +
            '👤' +
          '</div>' +
        '</div>';

   // === МЕДАЛИ ЗА ТУРНИРЫ С ПОДПИСЬЮ И ИКОНКАМИ ===
    var medalsHtml = '';
    var m = u.medals || { gold:0, silver:0, bronze:0 };
    var totalTournaments = u.tournamentsPlayed || 0;
    
    if (totalTournaments > 0 || m.gold > 0 || m.silver > 0 || m.bronze > 0) {
        medalsHtml = '<div style="margin-bottom: 16px; background: rgba(255,255,255,0.03); border: 1px solid var(--card-border); border-radius: 12px; padding: 10px 12px;">' +
                     '<div style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; text-align: center;">🏆 Медали за турниры (Участий: ' + totalTournaments + ')</div>' +
                     '<div style="display: flex; gap: 8px; justify-content: center;">' +
                     // Золото
                     '<div style="background: rgba(251, 191, 36, 0.1); border: 1px solid rgba(251, 191, 36, 0.3); padding: 6px 10px; border-radius: 8px; font-size: 14px; font-weight: bold; color: #fbbf24; text-align: center; flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px;">' +
                         '<span style="font-size: 20px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));">🥇</span>' +
                         '<span>' + (m.gold || 0) + '</span>' +
                         '<div style="font-size: 9px; opacity: 0.8; font-weight: normal;">Золото</div>' +
                     '</div>' +
                     // Серебро
                     '<div style="background: rgba(148, 163, 184, 0.1); border: 1px solid rgba(148, 163, 184, 0.3); padding: 6px 10px; border-radius: 8px; font-size: 14px; font-weight: bold; color: #94a3b8; text-align: center; flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px;">' +
                         '<span style="font-size: 20px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));">🥈</span>' +
                         '<span>' + (m.silver || 0) + '</span>' +
                         '<div style="font-size: 9px; opacity: 0.8; font-weight: normal;">Серебро</div>' +
                     '</div>' +
                     // Бронза
                     '<div style="background: rgba(180, 83, 9, 0.1); border: 1px solid rgba(180, 83, 9, 0.3); padding: 6px 10px; border-radius: 8px; font-size: 14px; font-weight: bold; color: #b45309; text-align: center; flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px;">' +
                         '<span style="font-size: 20px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));">🥉</span>' +
                         '<span>' + (m.bronze || 0) + '</span>' +
                         '<div style="font-size: 9px; opacity: 0.8; font-weight: normal;">Бронза</div>' +
                     '</div>' +
                     '</div></div>';
    }

    // Вставляем аватарку и динамические медали
    document.getElementById('info-modal-content-area').innerHTML = avatarHtml + medalsHtml + uidHtml +
      '<div style="display: flex; justify-content: space-between; font-size: 13px;"><span style="color: var(--text-muted);">Клубный рейтинг:</span><div><span style="font-weight: 700; color: #9333ea;">' + eloDisplay + '</span>' + deltaHtml + '</div></div>' +
      '<div style="display: flex; justify-content: space-between; font-size: 13px;"><span style="color: var(--text-muted);">Рейтинг РТТФ:</span><span style="font-weight: 600; color: var(--text-muted);">' + (u.rttf || "Не указан") + '</span></div>' +
      '<div style="display: flex; justify-content: space-between; font-size: 13px;"><span style="color: var(--text-muted);">Статус:</span><span style="font-weight: 600;">' + pStatus + '</span></div>' +
      '<div id="dynamic-last-match-date" style="display: flex; justify-content: space-between; font-size: 13px; border-top: 1px dashed rgba(255,255,255,0.05); padding-top: 6px; margin-top: 4px;"><span style="color: var(--text-muted);">Последняя игра:</span><span style="font-weight: 600; color: var(--text-muted);">Загрузка...</span></div>' +
      '<div style="display: flex; justify-content: space-between; font-size: 13px; border-bottom: 1px dashed rgba(255,255,255,0.05); padding-bottom: 6px; margin-bottom: 4px;"><span style="color: var(--text-muted);">Время за столом:</span><span style="font-weight: 600; color: var(--accent-gold);">' + (typeof formatMinutes === 'function' ? formatMinutes(mins) : mins+' мин') + '</span></div>' +
      invitesHtml +
      invHtml;

    // БЛОК УНИКАЛЬНЫХ ТРОФЕЕВ
    if (u.customTag) {
        document.getElementById('info-modal-content-area').innerHTML += 
            '<div style="margin-top: 10px; padding-top: 10px; border-top: 1px dashed rgba(255, 255, 255, 0.08); display: flex; flex-direction: column; gap: 6px;">' +
            '<div style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px;">🏆 Особые достижения:</div>' +
            '<div style="display: flex; align-items: center; gap: 10px; background: rgba(16, 185, 129, 0.05); border: 1px solid rgba(16, 185, 129, 0.3); padding: 8px 12px; border-radius: 8px; box-shadow: inset 0 0 15px rgba(16,185,129,0.05);">' +
            '<span style="font-size: 30px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));">🥷</span>' +
            '<div style="display: flex; flex-direction: column;"><span style="color: #10b981; font-weight: 800; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">' + cleanHtml(u.customTag) + '</span><span style="font-size: 11px; color: var(--text-muted);">Абсолютный чемпион турнира</span></div>' +
            '</div></div>';
    }
    
    // Грузим историю матчей
    db.collection('matches_history').where('participants', 'array-contains', uid).get().then(function(allSnaps) {
        var matches = [];
        allSnaps.forEach(function(docX) {
          var mx = docX.data();
          mx.docId = docX.id; 
          matches.push(mx);
        });

        var lastMatchStr = '<span style="font-weight: 600; color: var(--text-muted); opacity: 0.6;">Ещё не играл</span>';
        if (matches.length > 0) {
          matches.sort(function(a, b) { return (typeof parseTime==='function'?parseTime(b.timestamp):b.timestamp) - (typeof parseTime==='function'?parseTime(a.timestamp):a.timestamp); });
          try {
            var lastTs = typeof parseTime==='function'?parseTime(matches[0].timestamp):matches[0].timestamp;
            if (lastTs) {
              var mDate = new Date(lastTs);
              var day = ('0' + mDate.getDate()).slice(-2);
              var month = ('0' + (mDate.getMonth() + 1)).slice(-2);
              var today = new Date(); today.setHours(0,0,0,0);
              var matchDay = new Date(lastTs); matchDay.setHours(0,0,0,0);
              var diffDays = Math.round((today.getTime() - matchDay.getTime()) / 86400000);
              var daysText = (diffDays === 0) ? " (Сегодня)" : (diffDays === 1) ? " (Вчера)" : ' (<span style="' + (diffDays >= 7 ? 'color: var(--accent-red);' : 'color: var(--text-muted);') + '">' + diffDays + ' дн. назад</span>)';
              lastMatchStr = '<span style="font-weight: 600; color: var(--accent-sky);">' + day + '.' + month + '.' + mDate.getFullYear() + '<span style="font-size: 11px; margin-left: 6px;">' + daysText + '</span></span>';
            }
          } catch(e) {}
        }
        
        var dynRow = document.getElementById('dynamic-last-match-date');
        if (dynRow) dynRow.innerHTML = '<span style="color: var(--text-muted);">Последняя игра:</span>' + lastMatchStr;

        if (typeof renderUserHistoryList === 'function') renderUserHistoryList(matches, uid);
        if (typeof renderProfileAnalytics === 'function') {
          var histEl = document.getElementById('info-modal-history');
          if (histEl) {
            var oldAn = document.getElementById('modal-analytics-box');
            if (oldAn) oldAn.remove();
            var anDiv = document.createElement('div');
            anDiv.id = 'modal-analytics-box';
            histEl.parentNode.insertBefore(anDiv, histEl);
            renderProfileAnalytics('modal-analytics-box', u, matches, uid, mins);
          }
        }
    }).catch(function(err) {
        document.getElementById('info-modal-history').innerHTML = '<span class="empty-note">История матчей временно недоступна</span>';
        var dynRow = document.getElementById('dynamic-last-match-date');
        if (dynRow) dynRow.innerHTML = '<span style="color: var(--text-muted);">Последняя игра:</span><span style="font-weight: 600; color: var(--text-muted); opacity: 0.6;">Ошибка сети</span>';
    });
  }).catch(function(e) { closeUserInfoModal(); });
}

function processMatchesData(matches, uid) {
    var lastMatchStr = '<span style="font-weight: 600; color: var(--text-muted); opacity: 0.6;">Ещё не играл</span>';
    if (matches.length > 0) {
      matches.sort(function(a, b) { return (typeof parseTime==='function'?parseTime(b.timestamp):b.timestamp) - (typeof parseTime==='function'?parseTime(a.timestamp):a.timestamp); });
      try {
        var lastTs = typeof parseTime==='function'?parseTime(matches[0].timestamp):matches[0].timestamp;
        if (lastTs) {
          var mDate = new Date(lastTs);
          var day = ('0' + mDate.getDate()).slice(-2);
          var month = ('0' + (mDate.getMonth() + 1)).slice(-2);
          var today = new Date(); today.setHours(0,0,0,0);
          var matchDay = new Date(lastTs); matchDay.setHours(0,0,0,0);
          var diffDays = Math.round((today.getTime() - matchDay.getTime()) / 86400000);
          var daysText = (diffDays === 0) ? " (Сегодня)" : (diffDays === 1) ? " (Вчера)" : ' (<span style="' + (diffDays >= 7 ? 'color: var(--accent-red);' : 'color: var(--text-muted);') + '">' + diffDays + ' дн. назад</span>)';
          lastMatchStr = '<span style="font-weight: 600; color: var(--accent-sky);">' + day + '.' + month + '.' + mDate.getFullYear() + '<span style="font-size: 11px; margin-left: 6px;">' + daysText + '</span></span>';
        }
      } catch(e) {}
    }
    
    var dynRow = document.getElementById('dynamic-last-match-date');
    if (dynRow) dynRow.innerHTML = '<span style="color: var(--text-muted);">Последняя игра:</span>' + lastMatchStr;
    if (typeof renderUserHistoryList === 'function') renderUserHistoryList(matches, uid);
}

function renderUserHistoryFromSnaps(snaps, uid) {
  var matches = [];
  snaps.forEach(function(docX) { matches.push(docX.data()); });
  if (typeof renderUserHistoryList === 'function') renderUserHistoryList(matches, uid);
}

function renderUserHistoryList(matches, uid) {
  var hEl = document.getElementById('info-modal-history');
  if (!hEl) return;
  if (!matches || matches.length === 0) { hEl.innerHTML = '<span class="empty-note">Матчей пока нет</span>'; return; }
  
  matches.sort(function(a, b) { return (typeof parseTime==='function'?parseTime(b.timestamp):b.timestamp) - (typeof parseTime==='function'?parseTime(a.timestamp):a.timestamp); });
  var recentMatches = matches.slice(0, 10);
  var html = '';
  
  recentMatches.forEach(function(m) {
    try {
      var isDoubles = m.type === 'doubles';
      var s1 = isDoubles ? m.team1Score : m.p1Score;
      var s2 = isDoubles ? m.team2Score : m.p2Score;
      
      var isMyTeamWin = false;
      if (isDoubles) {
        var isTeam1 = m.team1Uids && m.team1Uids.indexOf(uid) !== -1;
        isMyTeamWin = isTeam1 ? (s1 > s2) : (s2 > s1);
      } else {
        var isP1 = m.p1Uid === uid;
        isMyTeamWin = isP1 ? (s1 > s2) : (s2 > s1);
      }

      var p1Color = isMyTeamWin && ((isDoubles && m.team1Uids.indexOf(uid) !== -1) || (!isDoubles && m.p1Uid === uid)) ? 'color: #10b981;' : '';
      var p2Color = isMyTeamWin && ((isDoubles && m.team2Uids.indexOf(uid) !== -1) || (!isDoubles && m.p2Uid === uid)) ? 'color: #10b981;' : '';

      var d = new Date(typeof parseTime==='function'?parseTime(m.timestamp):m.timestamp);
      var day = ('0' + d.getDate()).slice(-2);
      var month = ('0' + (d.getMonth() + 1)).slice(-2);
      var hours = ('0' + d.getHours()).slice(-2);
      var minutes = ('0' + d.getMinutes()).slice(-2);
      var timeStr = day + '.' + month + '.' + d.getFullYear() + ' ' + hours + ':' + minutes;
      
      var badgeHtml = isDoubles ? '<span class="badge-mode badge-mode-doubles">2x2</span> ' : '<span class="badge-mode badge-mode-singles">1x1</span> ';

      var leftSideHtml = '';
      var rightSideHtml = '';

      if (isDoubles) {
        leftSideHtml = '<span style="text-align:right; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 600; ' + p1Color + '">' + cleanHtml(m.team1Names) + '</span>';
        rightSideHtml = '<span style="text-align:left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 600; ' + p2Color + '">' + cleanHtml(m.team2Names) + '</span>';
      } else {
        leftSideHtml = '<span class="clickable-name" style="text-align:right; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; ' + p1Color + '" onclick="showUserInfoModal(\'' + escapeJS(m.p1Uid) + '\')">' + cleanHtml(m.p1Name) + '</span>';
        rightSideHtml = '<span class="clickable-name" style="text-align:left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; ' + p2Color + '" onclick="showUserInfoModal(\'' + escapeJS(m.p2Uid) + '\')">' + cleanHtml(m.p2Name) + '</span>';
      }

      var adminDelBtn = (typeof isSuperAdmin === 'function' && isSuperAdmin() && m.docId) ? 
        '<div style="margin-left: 6px; cursor: pointer; font-size: 13px; opacity: 0.6; flex-shrink: 0;" onclick="deleteHistoryMatch(\'' + escapeJS(m.docId) + '\', \'' + escapeJS(uid) + '\')" title="Удалить из истории">🗑️</div>' : '';

      html += '<div style="background: var(--list-bg); border: 1px solid var(--card-border); border-radius: 10px; padding: 8px 10px; display: flex; flex-direction: column; font-size: 13px; margin-bottom: 6px;">' +
                '<div style="display: flex; justify-content: space-between; align-items: center;">' +
                  '<div style="display:flex; flex:1; justify-content: flex-end; overflow: hidden;">' + leftSideHtml + '</div>' +
                  '<div style="font-weight: 800; font-size: 14px; background: var(--row-bg); border-radius: 6px; padding: 2px 8px; margin: 0 8px; white-space: nowrap;">' + s1 + ' : ' + s2 + '</div>' +
                  '<div style="display:flex; flex:1; justify-content: flex-start; overflow: hidden;">' + rightSideHtml + '</div>' +
                  adminDelBtn +
                '</div>' +
                '<div style="font-size: 10px; color: var(--text-muted); text-align: center; margin-top: 4px;">' + badgeHtml + timeStr + '</div>' +
              '</div>';
    } catch(errRow) {}
  });
  hEl.innerHTML = html;
}

function closeUserInfoModal() { if(typeof closeModalSmoothly === 'function') closeModalSmoothly('user-info-modal'); }

function openTournamentModal(tourId) { 
  if (!isSuperAdmin()) return; currentEditingTourId = (tourId && typeof tourId === 'string') ? tourId : null; var btn = document.getElementById('btn-save-tour');
  var tSel = document.getElementById('tour-tables-select');
  var barCb = document.getElementById('tour-bar-logo');
  if (currentEditingTourId) { btn.innerText = 'Сохранить изменения'; db.collection('tournaments').doc(currentEditingTourId).get().then(function(doc) { if (doc.exists) { var d = doc.data(); document.getElementById('tour-title').value = d.title || ''; document.getElementById('tour-date').value = d.rawDate || ''; document.getElementById('tour-desc').value = d.desc || ''; if (tSel) tSel.value = String(d.tablesCount || 2); if (barCb) barCb.checked = !!d.isBarLogo; } }); } 
  else { btn.innerText = 'Создать'; document.getElementById('tour-title').value = ''; document.getElementById('tour-date').value = ''; document.getElementById('tour-desc').value = ''; if (tSel) tSel.value = '5'; if (barCb) barCb.checked = true; }
  openModalSmoothly('tournament-modal');
}
function closeTournamentModal() { if(typeof closeModalSmoothly === 'function') closeModalSmoothly('tournament-modal'); }

function saveTournament() {
  if (!isSuperAdmin()) return; 
  var title = document.getElementById('tour-title').value.trim();
  var dateVal = document.getElementById('tour-date').value;
  var desc = document.getElementById('tour-desc').value.trim();
  var tSel = document.getElementById('tour-tables-select');
  var tablesCount = tSel ? (parseInt(tSel.value, 10) || 2) : 2;
  var barCb = document.getElementById('tour-bar-logo');
  var isBarLogo = barCb ? !!barCb.checked : false;
  
  if (!title) { if(typeof customAlert === 'function') customAlert('Введите название турнира'); return; }
  
  var dateStr = ''; 
  if (dateVal) { 
      var d = new Date(dateVal); 
      dateStr = d.toLocaleString([], {day: '2-digit', month: '2-digit', hour: '2-digit', minute:'2-digit'}); 
  }
  
  var obj = { title: title, dateStr: dateStr, rawDate: dateVal, desc: desc, tablesCount: tablesCount, isBarLogo: isBarLogo };
  
  if (currentEditingTourId) { 
      // Режим редактирования существующего турнира
      db.collection('tournaments').doc(currentEditingTourId).update(obj).then(function() { 
          if(typeof customAlert === 'function') customAlert('✅ Турнир обновлен'); 
          closeTournamentModal(); 
      }).catch(function(e) { 
          if(typeof customAlert === 'function') customAlert('Ошибка сохранения: ' + e.message); 
      }); 
  } else { 
      // Режим создания НОВОГО турнира
      obj.status = 'registration'; 
      obj.likes = []; 
      obj.dislikes = []; 
      obj.participants = []; 
      obj.groups = {A:[], B:[]}; 
      obj.matches = []; 
      obj.playoffs = {}; 
      obj.results = null; 
      obj.createdAt = Date.now(); 
      
      db.collection('tournaments').add(obj).then(function() { 
          if(typeof customAlert === 'function') customAlert('✅ Турнир успешно создан'); 
          closeTournamentModal(); 
          
          // --- ОТПРАВКА АНОНСА В TELEGRAM ---
          var tgMsg = "🏆 <b>АНОНС ТУРНИРА!</b>\n\nОткрыта регистрация на турнир <b>«" + cleanHtml(title) + "»</b>!\n";
          if (dateStr) tgMsg += "🗓 <b>Дата и время:</b> " + dateStr + "\n";
          if (desc) tgMsg += "\n📝 <b>Информация:</b>\n" + cleanHtml(desc) + "\n";
          tgMsg += "\n<i>Заходите в приложение во вкладку «Турниры», чтобы успеть занять место!</i> 🏓";
          
          if(typeof sendTelegramAlert === 'function') sendTelegramAlert(tgMsg);
          
      }).catch(function(e) { 
          if(typeof customAlert === 'function') customAlert('Ошибка сохранения: ' + e.message); 
      }); 
  }
}

function deleteTournament(id) { 
  if (!isSuperAdmin()) return; 
  if(typeof openConfirmModal === 'function') openConfirmModal('Вы уверены, что хотите удалить этот турнир?', function() { db.collection('tournaments').doc(id).delete().then(function() { if(typeof customAlert === 'function') customAlert("✅ Турнир удален"); }).catch(function(e) { if(typeof customAlert === 'function') customAlert("❌ Ошибка удаления: " + e.message); }); });
}

function toggleTourReaction(id, type) {
  var uid = getVerifiedUserId(); if (!uid) return typeof customAlert==='function'?customAlert('Авторизуйтесь!'):null;
  var ref = db.collection('tournaments').doc(id);
  db.runTransaction(function(t) {
      return t.get(ref).then(function(doc) {
          if (!doc.exists) return; var data = doc.data(), likes = data.likes || [], dislikes = data.dislikes || [];
          if (type === 'like') { if (likes.indexOf(uid) !== -1) { likes = likes.filter(function(u) { return u !== uid; }); } else { likes.push(uid); dislikes = dislikes.filter(function(u) { return u !== uid; }); } } 
          else { if (dislikes.indexOf(uid) !== -1) { dislikes = dislikes.filter(function(u) { return u !== uid; }); } else { dislikes.push(uid); likes = likes.filter(function(u) { return u !== uid; }); } }
          t.update(ref, { likes: likes, dislikes: dislikes });
      });
  }).catch(function(e) {});
}

function copyTourJoinLink(tourId) {
  var url = 'https://azsnake2017-beep.github.io/tt-checkin/?joinTour=' + encodeURIComponent(tourId);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(function() {
      if (typeof customAlert === 'function') customAlert('🔗 Ссылка на регистрацию скопирована:\n' + url);
    }).catch(function() {
      if (typeof customAlert === 'function') customAlert('🔗 Ссылка на регистрацию:\n' + url);
    });
  } else {
    if (typeof customAlert === 'function') customAlert('🔗 Ссылка на регистрацию:\n' + url);
  }
}

window.setTourTvMode = function(tourId, mode) {
  if (!isSuperAdmin() || !tourId) return;
  if (typeof vibrate === 'function') vibrate('light');
  db.collection('tournaments').doc(tourId).update({
    tvMode: mode || 'auto',
    tvModeUpdatedAt: Date.now()
  }).catch(function(e) { console.error('Ошибка переключения ТВ:', e); });
};

function buildAdminTvRemoteHtml(id, d) {
  var curMode = (d && d.tvMode) ? d.tvMode : 'auto';
  var btns = [
    { m: 'auto', label: '▶ Авто' },
    { m: 'logo', label: '🏅 Заставка (Перерыв)' }
  ];
  if (d.status === 'registration') {
    btns.push({ m: 'lobby', label: '👥 Участники' });
  } else {
    if (d.status !== 'completed') btns.push({ m: 'tables', label: '🏓 Столы' });
    if (d.status === 'completed' && d.results) btns.push({ m: 'podium', label: '🏆 Пьедестал' });
    var hasBr = (d.matches || []).some(function(m) { return m && m.stage !== 'group'; });
    if (hasBr) btns.push({ m: 'bracket', label: '🌳 Сетка' });
    var hasGr = d.groups && Object.keys(d.groups).some(function(k) { return (d.groups[k] || []).length > 0; });
    if (hasGr) btns.push({ m: 'groups', label: '📊 Группы' });
  }
  return '<div class="tv-remote-panel">' +
    '<div class="tv-remote-head"><span>📺 Пульт ТВ-экрана</span><a href="tv.html?id=' + encodeURIComponent(id) + '" target="_blank" rel="noopener" class="tv-remote-open">Открыть ТВ ↗</a></div>' +
    '<div class="tv-remote-grid">' +
      btns.map(function(b) {
        return '<button type="button" class="tv-remote-btn' + (curMode === b.m ? ' active' : '') + '" onclick="setTourTvMode(\'' + escapeJS(id) + '\', \'' + b.m + '\')">' + b.label + '</button>';
      }).join('') +
    '</div>' +
  '</div>';
}

window.shareTournamentInvite = function(tourId, tourTitle) {
  if (typeof vibrate === 'function') vibrate('light');
  var url = 'https://azsnake2017-beep.github.io/tt-checkin/?joinTour=' + encodeURIComponent(tourId);
  var title = tourTitle ? ('Турнир: ' + tourTitle) : 'Турнир по настольному теннису';
  var text = '🏓 Приглашаю поучаствовать в турнире «' + (tourTitle || 'Клуб настольного тенниса') + '»! Регистрация по ссылке:';
  if (navigator.share) {
    navigator.share({ title: title, text: text, url: url }).catch(function(err) {
      if (err && err.name === 'AbortError') return;
      copyTourJoinLink(tourId);
    });
  } else {
    copyTourJoinLink(tourId);
  }
};

// ==========================================
// ТЕХНИЧЕСКОЕ ПОРАЖЕНИЕ (ВЫБЫВАНИЕ УЧАСТНИКА)
// ==========================================
window.openTourWithdrawModal = function(tourId) {
  if (!isSuperAdmin()) return;
  if (typeof vibrate === 'function') vibrate('light');
  var idEl = document.getElementById('withdraw-tour-id');
  if (idEl) idEl.value = tourId;
  var listEl = document.getElementById('tour-withdraw-list');
  if (listEl) listEl.innerHTML = '<span class="empty-note">Загрузка участников...</span>';
  if (typeof openModalSmoothly === 'function') openModalSmoothly('tour-withdraw-modal');

  db.collection('tournaments').doc(tourId).get().then(function(doc) {
    if (!doc.exists || !listEl) return;
    var data = doc.data() || {};
    var matches = data.matches || [];
    var activeMap = {};
    matches.forEach(function(m) {
      if (m && m.score1 === null && m.p1Uid && m.p2Uid) {
        if (!activeMap[m.p1Uid]) activeMap[m.p1Uid] = { uid: m.p1Uid, name: m.p1Name || 'Игрок', cnt: 0 };
        if (!activeMap[m.p2Uid]) activeMap[m.p2Uid] = { uid: m.p2Uid, name: m.p2Name || 'Игрок', cnt: 0 };
        activeMap[m.p1Uid].cnt++;
        activeMap[m.p2Uid].cnt++;
      }
    });
    var list = Object.keys(activeMap).map(function(k) { return activeMap[k]; })
      .sort(function(a, b) { return a.name.localeCompare(b.name, 'ru'); });

    if (list.length === 0) {
      listEl.innerHTML = '<span class="empty-note">Нет игроков с несыгранными матчами в текущей стадии</span>';
      return;
    }
    var html = '';
    list.forEach(function(pl, idx) {
      html += '<div class="roster-player-row">' +
        '<div class="roster-player-info">' +
          '<span class="roster-player-num">' + (idx + 1) + '.</span>' +
          '<span class="roster-player-name">' + cleanHtml(pl.name) + '</span>' +
          '<span class="roster-player-elo">' + pl.cnt + ' мат.</span>' +
        '</div>' +
        '<button type="button" class="roster-del-btn" onclick="applyTourTechLossForPlayer(\'' + escapeJS(tourId) + '\', \'' + escapeJS(pl.uid) + '\', \'' + escapeJS(pl.name) + '\')">ТП</button>' +
      '</div>';
    });
    listEl.innerHTML = html;
  }).catch(function() {
    if (listEl) listEl.innerHTML = '<span class="empty-note">Ошибка загрузки</span>';
  });
};

window.closeTourWithdrawModal = function() {
  if (typeof closeModalSmoothly === 'function') closeModalSmoothly('tour-withdraw-modal');
};

window.applyTourTechLossForPlayer = function(tourId, playerUid, playerName) {
  if (!isSuperAdmin()) return;
  var safeName = cleanHtml(playerName || 'Игрок');
  var cBtn = document.querySelector('#confirm-modal .btn-join');
  var cTitle = document.querySelector('#confirm-modal h3');
  var cBox = document.querySelector('#confirm-modal .modal-box');
  if (cBtn) { cBtn.innerText = 'Засчитать ТП'; cBtn.style.background = 'var(--accent-red)'; }
  if (cTitle) { cTitle.innerText = 'Техническое поражение'; cTitle.style.color = 'var(--accent-red)'; }
  if (cBox) { cBox.style.borderColor = 'var(--accent-red)'; }

  openConfirmModal(
    'Снять игрока <b>' + safeName + '</b> с турнира?<br><br><span style="font-size:12px; color:var(--text-muted);">Во всех его несыгранных матчах текущей стадии будет проставлено ТП (0:2 / 0:3) без изменения Эло, соперники пройдут дальше по сетке.</span>',
    function() {
      closeTourWithdrawModal();
      var updatedCount = 0;
      db.runTransaction(function(t) {
        var ref = db.collection('tournaments').doc(tourId);
        return t.get(ref).then(function(doc) {
          if (!doc.exists) return;
          var data = doc.data() || {};
          var matches = data.matches || [];
          var groups = data.groups || null;
          var withdrawn = Array.isArray(data.withdrawnUids) ? data.withdrawnUids.slice() : [];
          if (withdrawn.indexOf(playerUid) === -1) withdrawn.push(playerUid);

          for (var i = 0; i < matches.length; i++) {
            var m = matches[i];
            if (!m || m.score1 !== null) continue;
            if (m.p1Uid !== playerUid && m.p2Uid !== playerUid) continue;

            var isBo5 = (m.stage === 'semi' || m.stage === 'final' || m.id === 'first' || m.id === 'third' || m.id === 'semi1' || m.id === 'semi2');
            var winScore = isBo5 ? 3 : 2;
            var p1Lost = (m.p1Uid === playerUid);
            m.score1 = p1Lost ? 0 : winScore;
            m.score2 = p1Lost ? winScore : 0;
            m.techLoss = true;
            m.techLoserUid = playerUid;
            updatedCount++;

            if (m.stage === 'group' && groups && groups[m.group]) {
              var grp = groups[m.group];
              var pl1 = null, pl2 = null;
              for (var k = 0; k < grp.length; k++) {
                if (grp[k].uid === m.p1Uid) pl1 = grp[k];
                if (grp[k].uid === m.p2Uid) pl2 = grp[k];
              }
              if (pl1 && pl2) {
                if (p1Lost) { pl2.w = (pl2.w || 0) + 1; pl2.pts = (pl2.pts || 0) + 2; pl1.l = (pl1.l || 0) + 1; }
                else { pl1.w = (pl1.w || 0) + 1; pl1.pts = (pl1.pts || 0) + 2; pl2.l = (pl2.l || 0) + 1; }
              }
            }
          }

          var upd = { matches: matches, withdrawnUids: withdrawn };
          if (groups) upd.groups = groups;
          t.update(ref, upd);
        });
      }).then(function() {
        if (typeof customAlert === 'function') {
          customAlert('🚫 Игроку <b>' + safeName + '</b> засчитано техническое поражение (' + updatedCount + ' мат.). Сетка и таблица обновлены.');
        }
      }).catch(function(e) { console.error('Ошибка ТП:', e); });
    }
  );
};

window.applySingleMatchTechLoss = function(tourId, matchId, loserSide) {
  if (!isSuperAdmin()) return;
  var loserName = loserSide === 1 ? (window.tourMatchP1Name || 'Игрок 1') : (window.tourMatchP2Name || 'Игрок 2');
  var cBtn = document.querySelector('#confirm-modal .btn-join');
  var cTitle = document.querySelector('#confirm-modal h3');
  var cBox = document.querySelector('#confirm-modal .modal-box');
  if (cBtn) { cBtn.innerText = 'Засчитать ТП'; cBtn.style.background = 'var(--accent-red)'; }
  if (cTitle) { cTitle.innerText = 'Техническое поражение'; cTitle.style.color = 'var(--accent-red)'; }
  if (cBox) { cBox.style.borderColor = 'var(--accent-red)'; }

  openConfirmModal(
    'Засчитать техническое поражение игроку <b>' + cleanHtml(loserName) + '</b> в этом матче?<br><br><span style="font-size:12px; color:var(--text-muted);">Эло не изменится, соперник получит победу и пройдёт дальше.</span>',
    function() {
      closeTourMatchModal();
      db.runTransaction(function(t) {
        var ref = db.collection('tournaments').doc(tourId);
        return t.get(ref).then(function(doc) {
          if (!doc.exists) return;
          var data = doc.data() || {};
          var matches = data.matches || [];
          var mIdx = -1;
          for (var j = 0; j < matches.length; j++) { if (matches[j].id === matchId) { mIdx = j; break; } }
          if (mIdx === -1) return;
          var m = matches[mIdx];
          var isBo5 = (m.stage === 'semi' || m.stage === 'final' || m.id === 'first' || m.id === 'third' || m.id === 'semi1' || m.id === 'semi2');
          var winScore = isBo5 ? 3 : 2;
          var oldDone = (m.score1 !== null && m.score1 !== undefined);
          var oldP1Win = oldDone ? (m.score1 > m.score2) : false;
          var oldTech = !!m.techLoss;

          var s1 = loserSide === 1 ? 0 : winScore;
          var s2 = loserSide === 1 ? winScore : 0;
          var isP1Win = s1 > s2;
          m.score1 = s1;
          m.score2 = s2;
          m.techLoss = true;
          m.techLoserUid = loserSide === 1 ? m.p1Uid : m.p2Uid;

          if (m.stage === 'group' && data.groups && data.groups[m.group]) {
            var groups = data.groups;
            var grp = groups[m.group];
            var pl1 = null, pl2 = null;
            for (var k = 0; k < grp.length; k++) {
              if (grp[k].uid === m.p1Uid) pl1 = grp[k];
              if (grp[k].uid === m.p2Uid) pl2 = grp[k];
            }
            if (pl1 && pl2) {
              if (oldDone) {
                if (oldP1Win) { pl1.w--; pl1.pts -= 2; pl2.l--; if (!oldTech) pl2.pts -= 1; }
                else { pl2.w--; pl2.pts -= 2; pl1.l--; if (!oldTech) pl1.pts -= 1; }
              }
              if (isP1Win) { pl1.w++; pl1.pts += 2; pl2.l++; }
              else { pl2.w++; pl2.pts += 2; pl1.l++; }
            }
            t.update(ref, { matches: matches, groups: groups });
          } else {
            t.update(ref, { matches: matches });
          }
        });
      }).then(function() {
        if (typeof customAlert === 'function') customAlert('🚫 Техническое поражение засчитано.');
      }).catch(function(e) { console.error('Ошибка ТП матча:', e); });
    }
  );
};

function joinTournament(id, title, isCheckin) {
  var uid = getVerifiedUserId(); if (!uid) return typeof customAlert==='function'?customAlert('Авторизуйтесь!'):null;
  var ref = db.collection('tournaments').doc(id); var joined = false;
  db.runTransaction(function(t) {
      return t.get(ref).then(function(doc) {
          if (!doc.exists || doc.data().status !== 'registration') return;
          var parts = doc.data().participants || []; var foundIdx = -1;
          for(var i=0; i<parts.length; i++) { if (parts[i].uid === uid) { foundIdx = i; break; } }
          if (foundIdx === -1) {
            parts.push({
              uid: uid,
              name: currentUserProfile.name,
              elo: parseInt(currentUserProfile.elo, 10) || 1000,
              checkedIn: !!isCheckin,
              checkedInAt: isCheckin ? Date.now() : null
            });
            t.update(ref, { participants: parts });
            joined = true;
          } else if (isCheckin && !parts[foundIdx].checkedIn) {
            parts[foundIdx].checkedIn = true;
            parts[foundIdx].checkedInAt = Date.now();
            t.update(ref, { participants: parts });
          }
      });
  }).then(function() {
    if (joined && typeof canSendTgAlert === 'function' && canSendTgAlert('tour_join_' + uid + '_' + id)) {
      if(typeof sendTelegramAlert === 'function') sendTelegramAlert("🏆 Игрок <b>" + cleanHtml(currentUserProfile.name) + "</b> зарегистрировался на турнир <b>" + title + "</b>" + (isCheckin ? " (✅ на месте)" : "") + "!\n\nЗаходите в приложение, чтобы тоже принять участие!");
    }
  }).catch(function(e) {});
}

function leaveTournament(id) {
  var uid = getVerifiedUserId(); if (!uid) return;
  var ref = db.collection('tournaments').doc(id);
  db.runTransaction(function(t) { return t.get(ref).then(function(doc) { if (!doc.exists || doc.data().status !== 'registration') return; var parts = doc.data().participants || []; parts = parts.filter(function(p) { return p.uid !== uid; }); t.update(ref, { participants: parts }); }); }).catch(function(e) {});
}
// ==========================================
// УПРАВЛЕНИЕ УЧАСТНИКАМИ ТУРНИРА (АДМИНКА)
// ==========================================
window.openTourPlayersModal = function(tourId) {
    if (typeof vibrate === 'function') vibrate('light');
    document.getElementById('manage-tour-id').value = tourId;
    openModalSmoothly('tour-players-modal');
    
    // Слушаем список участников в реальном времени
    db.collection('tournaments').doc(tourId).onSnapshot(function(doc) {
        if (!doc.exists) return;
        var parts = doc.data().participants || [];
        var listEl = document.getElementById('tour-players-list');
        if (!listEl) return;
        
        var html = '';
        parts.forEach(function(p) {
            html += '<div style="display: flex; justify-content: space-between; align-items: center; background: var(--list-bg); padding: 8px 12px; border-radius: 8px; border: 1px solid var(--card-border);">' +
                    '<span style="font-size: 14px; font-weight: bold; color: #fff;">' + cleanHtml(p.name) + '</span>' +
                    '<button class="btn-info" style="background: var(--accent-red); color: #fff; width: auto; height: auto; padding: 4px 10px; border-radius: 4px; border: none; font-weight: bold;" onclick="removePlayerFromTour(\''+escapeJS(tourId)+'\', \''+escapeJS(p.uid)+'\')">Удалить</button>' +
                    '</div>';
        });
        listEl.innerHTML = html || '<span class="empty-note">Пока никто не записался</span>';
    });
};

window.closeTourPlayersModal = function() {
    if(typeof closeModalSmoothly === 'function') closeModalSmoothly('tour-players-modal');
};

// Удаление игрока админом
window.removePlayerFromTour = function(tourId, playerUid) {
    if (!isSuperAdmin()) return;
    if (typeof vibrate === 'function') vibrate('light');
    var ref = db.collection('tournaments').doc(tourId);
    
    db.runTransaction(function(t) {
        return t.get(ref).then(function(doc) {
            if (!doc.exists) return;
            var parts = doc.data().participants || [];
            parts = parts.filter(function(p) { return p.uid !== playerUid; });
            t.update(ref, { participants: parts });
        });
    }).catch(function(e) { console.error("Ошибка удаления", e); });
};

// Добавление гостя (без приложения) админом
window.addPlayerToTour = function() {
    if (!isSuperAdmin()) return;
    var tourId = document.getElementById('manage-tour-id').value;
    var input = document.getElementById('new-tour-player-name');
    var name = input.value.trim();
    if (!name || !tourId) return;
    
    if (typeof vibrate === 'function') vibrate('light');
    
    var fakeUid = 'guest_' + generateId(); // Генерируем ID для гостя
    
    // 1. Создаем теневой профиль в БД, чтобы при внесении счета Эло не выдавало ошибку
    db.collection('users').doc(fakeUid).set({
        uid: fakeUid,
        name: name + " (Гость)",
        elo: 1000,
        isVerified: false,
        matches: 0, wins: 0, losses: 0,
        createdAt: Date.now()
    }, { merge: true });

    // 2. Вносим гостя в турнир
    var ref = db.collection('tournaments').doc(tourId);
    db.runTransaction(function(t) {
        return t.get(ref).then(function(doc) {
            if (!doc.exists) return;
            var parts = doc.data().participants || [];
            parts.push({ uid: fakeUid, name: name, elo: 1000, checkedIn: true, checkedInAt: Date.now() });
            t.update(ref, { participants: parts });
        });
    }).then(function() {
        input.value = ''; // Очищаем поле ввода
    }).catch(function(e) { console.error("Ошибка добавления", e); });
};
function generateId() { return Math.random().toString(36).substr(2, 9); }

// ==========================================
// АЛГОРИТМ БЕРГЕРА (КРУГОВАЯ СИСТЕМА ПО ТУРАМ)
// ==========================================
function buildBergerRounds(groupPlayers, groupName) {
  var list = groupPlayers.slice();
  if (list.length % 2 !== 0) {
    list.push({ uid: 'BYE', name: 'BYE' });
  }
  var n = list.length;
  var totalRounds = n - 1;
  var half = n / 2;
  var rounds = [];

  for (var r = 0; r < totalRounds; r++) {
    var roundMatches = [];
    for (var i = 0; i < half; i++) {
      var p1 = list[i];
      var p2 = list[n - 1 - i];
      if (p1.uid !== 'BYE' && p2.uid !== 'BYE') {
        roundMatches.push({
          id: generateId(),
          group: groupName,
          round: r + 1,
          p1Uid: p1.uid,
          p1Name: p1.name,
          p2Uid: p2.uid,
          p2Name: p2.name,
          score1: null,
          score2: null,
          eloDelta: null,
          stage: 'group'
        });
      }
    }
    rounds.push(roundMatches);
    // Вращаем список по часовой стрелке, фиксируя первого игрока
    list.splice(1, 0, list.pop());
  }
  return rounds;
}

// ==========================================
// РАСЧЕТ ЖИВОЙ ОЧЕРЕДИ МАТЧЕЙ (К СТОЛУ / ГОТОВЯТСЯ)
// ==========================================
function getTournamentQueueMap(allMatches, tablesCount) {
  var maxTables = tablesCount || 2; // Одновременно идут матчи на 2 столах
  var map = {};
  if (!allMatches || allMatches.length === 0) return map;

  // Присваиваем каждому матчу сквозной порядковый номер
  var indexed = allMatches.map(function(m, idx) {
    return { match: m, orderNum: m.orderNum || (idx + 1) };
  });

  indexed.sort(function(a, b) { return a.orderNum - b.orderNum; });

  var busyLivePlayers = {};
  var busyNextPlayers = {};
  var liveCount = 0;
  var nextCount = 0;

  for (var i = 0; i < indexed.length; i++) {
    var m = indexed[i].match;
    var num = indexed[i].orderNum;

    if (m.score1 !== null && m.score1 !== undefined) {
      map[m.id] = { num: num, state: 'done', tableNum: null };
      continue;
    }

    var p1 = m.p1Uid || m.p1Name;
    var p2 = m.p2Uid || m.p2Name;

    // Если есть свободный стол и оба игрока сейчас не играют за соседним столом
    if (liveCount < maxTables && !busyLivePlayers[p1] && !busyLivePlayers[p2]) {
      liveCount++;
      busyLivePlayers[p1] = true;
      busyLivePlayers[p2] = true;
      map[m.id] = { num: num, state: 'live', tableNum: liveCount };
    } 
    // Иначе если очередь "Готовятся" еще не заполнена
    else if (nextCount < maxTables && !busyNextPlayers[p1] && !busyNextPlayers[p2]) {
      nextCount++;
      busyNextPlayers[p1] = true;
      busyNextPlayers[p2] = true;
      map[m.id] = { num: num, state: 'next', tableNum: null };
    } 
    else {
      map[m.id] = { num: num, state: 'wait', tableNum: null };
    }
  }
  return map;
}

// ==========================================
// ГЕНЕРАЦИЯ СВОДНОЙ ТАБЛИЦЫ "ИТОГИ ТУРНИРА"
// ==========================================
function buildTournamentSummaryHtml(tourData) {
  if (!tourData) return '';
  var statsMap = {};
  var orderKeys = [];

  var ensurePlayer = function(uid, name, startElo) {
    var key = uid || name;
    if (!key) return null;
    if (!statsMap[key]) {
      statsMap[key] = {
        uid: uid || '',
        name: name || 'Игрок',
        simElo: parseInt(startElo, 10) || 1000,
        w: 0,
        l: 0,
        setsW: 0,
        setsL: 0,
        eloDelta: 0
      };
      orderKeys.push(key);
    }
    return statsMap[key];
  };

  (tourData.participants || []).forEach(function(p) {
    ensurePlayer(p.uid, p.name, p.elo);
  });
  if (tourData.groups) {
    Object.keys(tourData.groups).sort().forEach(function(gKey) {
      (tourData.groups[gKey] || []).forEach(function(p) { ensurePlayer(p.uid, p.name, 1000); });
    });
  }

  var matches = tourData.matches || [];
  var finishedMatchesCount = 0;

  matches.forEach(function(m) {
    if (m.score1 === null || m.score2 === null || m.score1 === undefined || m.score2 === undefined) return;
    var s1 = parseInt(m.score1, 10);
    var s2 = parseInt(m.score2, 10);
    if (isNaN(s1) || isNaN(s2)) return;

    finishedMatchesCount++;
    var st1 = ensurePlayer(m.p1Uid, m.p1Name, 1000);
    var st2 = ensurePlayer(m.p2Uid, m.p2Name, 1000);
    if (!st1 || !st2) return;

    st1.setsW += s1; st1.setsL += s2;
    st2.setsW += s2; st2.setsL += s1;

    var isP1Win = s1 > s2;
    var absDelta = 0;

    if (m.eloDelta !== undefined && m.eloDelta !== null) {
      absDelta = Math.abs(parseInt(m.eloDelta, 10));
    } else if (typeof calculateElo === 'function') {
      absDelta = Math.abs(calculateElo(st1.simElo, st2.simElo, isP1Win ? 1 : 0, 32));
    } else {
      absDelta = 16;
    }

    if (isP1Win) {
      st1.w++; st2.l++;
      st1.eloDelta += absDelta;
      st2.eloDelta -= absDelta;
      st1.simElo = Math.max(100, st1.simElo + absDelta);
      st2.simElo = Math.max(100, st2.simElo - absDelta);
    } else if (s2 > s1) {
      st2.w++; st1.l++;
      st2.eloDelta += absDelta;
      st1.eloDelta -= absDelta;
      st2.simElo = Math.max(100, st2.simElo + absDelta);
      st1.simElo = Math.max(100, st1.simElo - absDelta);
    }
  });

  if (orderKeys.length === 0) return '';

  // Определяем призеров, если турнир завершен
  var fixedRank = {};
  if (tourData.status === 'completed' && tourData.results) {
    if (tourData.results.gold && tourData.results.gold.uid) fixedRank[tourData.results.gold.uid] = 1;
    if (tourData.results.silver && tourData.results.silver.uid) fixedRank[tourData.results.silver.uid] = 2;
    if (tourData.results.bronze && tourData.results.bronze.uid) fixedRank[tourData.results.bronze.uid] = 3;
    // 4 место — проигравший в матче за 3-е место
    for (var idx = 0; idx < matches.length; idx++) {
      if (matches[idx].id === 'third' && matches[idx].score1 !== null) {
        var fourthUid = matches[idx].score1 > matches[idx].score2 ? matches[idx].p2Uid : matches[idx].p1Uid;
        if (fourthUid && !fixedRank[fourthUid]) fixedRank[fourthUid] = 4;
      }
    }
  }

  var list = orderKeys.map(function(k) { return statsMap[k]; });
  list.sort(function(a, b) {
    var rA = fixedRank[a.uid] || 999;
    var rB = fixedRank[b.uid] || 999;
    if (rA !== rB) return rA - rB;
    if (b.w !== a.w) return b.w - a.w;
    var diffA = a.setsW - a.setsL;
    var diffB = b.setsW - b.setsL;
    if (diffB !== diffA) return diffB - diffA;
    if (b.setsW !== a.setsW) return b.setsW - a.setsW;
    return b.eloDelta - a.eloDelta;
  });

  var rowsHtml = '';
  for (var j = 0; j < list.length; j++) {
    var p = list[j];
    var place = j + 1;
    var placeBadge = place === 1 ? '🥇' : (place === 2 ? '🥈' : (place === 3 ? '🥉' : place + '.'));
    var deltaStr = p.eloDelta > 0 ? '+' + p.eloDelta : (p.eloDelta < 0 ? String(p.eloDelta) : '0');
    var deltaClass = p.eloDelta > 0 ? 'delta-plus' : (p.eloDelta < 0 ? 'delta-minus' : 'delta-zero');

    var playerCell = p.uid
      ? '<span class="clickable-name" onclick="showUserInfoModal(\'' + escapeJS(p.uid) + '\')">' + cleanHtml(p.name) + '</span>'
      : cleanHtml(p.name);

    rowsHtml += '<tr>' +
      '<td style="font-weight: 800;">' + placeBadge + '</td>' +
      '<td>' + playerCell + '</td>' +
      '<td style="font-weight: 700;">' + p.w + ' - ' + p.l + '</td>' +
      '<td style="color: var(--text-muted);">' + p.setsW + ':' + p.setsL + '</td>' +
      '<td><span class="delta-pill ' + deltaClass + '">' + deltaStr + '</span></td>' +
    '</tr>';
  }

  var subtitle = tourData.status === 'completed' ? 'ФИНАЛЬНЫЙ ПРОТОКОЛ' : ('СЫГРАНО МАТЧЕЙ: ' + finishedMatchesCount + ' ИЗ ' + matches.length);

  return '<div class="tour-summary-box">' +
    '<div class="tour-summary-title"><span>📊 Итоги турнира</span><span style="font-size: 9.5px; color: var(--text-muted); font-weight: 600;">' + subtitle + '</span></div>' +
    '<table class="tour-summary-table">' +
      '<thead><tr><th width="28">#</th><th>Игрок</th><th width="52">Игры</th><th width="48">Сеты</th><th width="54">Δ Эло</th></tr></thead>' +
      '<tbody>' + rowsHtml + '</tbody>' +
    '</table>' +
  '</div>';
}

function getOlympicPoolStageAndTitle(placeFrom, poolLen, roundNum) {
  if (placeFrom === 1 && poolLen === 2) {
    return { stage: 'final', title: 'ФИНАЛ (за 1-е место)', bo: 5 };
  }
  if (placeFrom === 3 && poolLen === 2) {
    return { stage: 'final', title: 'Матч за 3-е место', bo: 5 };
  }
  if (placeFrom === 1 && poolLen <= 4) {
    return { stage: 'semi', title: '1/2 Финала (за 1–4 места)', bo: 5 };
  }
  if (poolLen === 2) {
    return { stage: 'olympic_place', title: 'Матч за ' + placeFrom + '-е место', bo: 3 };
  }
  var placeTo = placeFrom + poolLen - 1;
  if (placeFrom === 1) {
    var frac = poolLen <= 8 ? '1/4 Финала' : (poolLen <= 16 ? '1/8 Финала' : '1/16 Финала');
    return { stage: 'olympic_main', title: frac + ' (за 1–' + placeTo + ' места)', bo: 3 };
  }
  return { stage: 'olympic_cons', title: 'Сетка за ' + placeFrom + '–' + placeTo + ' места', bo: 3 };
}

function generateMatchesForOlympicPools(pools, roundNum, startOrderNum) {
  var matches = [];
  var nextPools = [];
  var autoPlaced = [];
  var orderCounter = startOrderNum || 1;

  for (var pIdx = 0; pIdx < pools.length; pIdx++) {
    var pool = pools[pIdx];
    var players = pool.players || [];
    if (players.length === 0) continue;

    if (players.length === 1) {
      autoPlaced.push({ place: pool.placeFrom, uid: players[0].uid, name: players[0].name });
      continue;
    }

    var bracketSize = 2;
    while (bracketSize < players.length && bracketSize < 32) { bracketSize *= 2; }
    var seedOrder = buildOlympicSeedOrder(bracketSize);
    var meta = getOlympicPoolStageAndTitle(pool.placeFrom, players.length, roundNum);
    var byes = [];
    var poolMatchesCount = 0;

    for (var s = 0; s < seedOrder.length; s += 2) {
      var p1 = players[seedOrder[s]] || null;
      var p2 = players[seedOrder[s + 1]] || null;
      var slotIdx = (s / 2) + 1;

      if (p1 && p2) {
        poolMatchesCount++;
        var mId;
        if (meta.stage === 'final' && pool.placeFrom === 1) mId = 'first';
        else if (meta.stage === 'final' && pool.placeFrom === 3) mId = 'third';
        else if (meta.stage === 'semi') mId = 'semi' + slotIdx;
        else mId = 'oly_r' + roundNum + '_p' + pool.placeFrom + '_' + slotIdx;

        matches.push({
          id: mId,
          orderNum: orderCounter++,
          stage: meta.stage,
          olympicRound: roundNum,
          poolFrom: pool.placeFrom,
          poolSize: players.length,
          slot: slotIdx,
          p1Uid: p1.uid, p1Name: p1.name,
          p2Uid: p2.uid, p2Name: p2.name,
          score1: null, score2: null, eloDelta: null,
          title: meta.title + (players.length > 2 ? (' — Пара ' + slotIdx) : '')
        });
      } else if (p1 || p2) {
        var adv = p1 || p2;
        byes.push({ uid: adv.uid, name: adv.name, slot: slotIdx });
      }
    }

    nextPools.push({
      placeFrom: pool.placeFrom,
      placeTo: pool.placeFrom + players.length - 1,
      playersCount: players.length,
      stage: meta.stage,
      title: meta.title,
      bo: meta.bo,
      byes: byes,
      matchesCount: poolMatchesCount
    });
  }

  return { matches: matches, pools: nextPools, autoPlaced: autoPlaced };
}

function buildOlympicSeedOrder(size) {
  var order = [0, 1];
  while (order.length < size) {
    var next = [];
    var sum = order.length * 2 - 1;
    for (var i = 0; i < order.length; i++) {
      next.push(order[i]);
      next.push(sum - order[i]);
    }
    order = next;
  }
  return order;
}

function startTournament(id, type) {
  if (!isSuperAdmin()) return; var ref = db.collection('tournaments').doc(id);
  ref.get().then(function(doc) {
    if (!doc.exists) return; var data = doc.data(); var allParts = data.participants || [];
    var parts = allParts.filter(function(p) { return !!(p && p.checkedIn); });
    var noShowParts = allParts.filter(function(p) { return !(p && p.checkedIn); });
    if (parts.length < 4) {
      if(typeof customAlert === 'function') customAlert('Для запуска нужно минимум 4 подтверждённых на месте участника (сейчас подтверждено: <b>' + parts.length + '</b> из ' + allParts.length + ').<br><br><span style="font-size:12px; color:var(--text-muted);">Попросите игроков отсканировать QR-код на ТВ или отметьте их в «Составе» (есть кнопка «Подтвердить всех»).</span>');
      return;
    }

    if (type === 'olympic') {
      var seeded = parts.slice().sort(function(a, b) {
        return (parseInt(b.elo, 10) || 1000) - (parseInt(a.elo, 10) || 1000);
      }).map(function(p) { return { uid: p.uid, name: p.name }; });

      var gen = generateMatchesForOlympicPools([{ placeFrom: 1, players: seeded }], 1, 1);
      var allFinalOnly = gen.pools.every(function(pl) { return pl.stage === 'final'; });
      var nextStatus = allFinalOnly ? 'finals' : 'olympic';

      ref.update({
        format: 'olympic',
        status: nextStatus,
        participants: parts,
        noShowParticipants: noShowParts,
        olympicRound: 1,
        olympicPools: gen.pools,
        olympicStandings: gen.autoPlaced,
        groups: { A: [], B: [] },
        matches: gen.matches
      });
      return;
    }

    if (type === 'groups4' || type === 'groups8') {
      var numGroups = type === 'groups8' ? 8 : 4;
      if (parts.length < numGroups * 2) {
        if (typeof customAlert === 'function') customAlert('Для ' + numGroups + ' групп нужно минимум ' + (numGroups * 2) + ' подтверждённых на месте участников (сейчас подтверждено: <b>' + parts.length + '</b> из ' + allParts.length + ').');
        return;
      }
      var groupNames = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].slice(0, numGroups);
      var groupsObj = {};
      groupNames.forEach(function(gn) { groupsObj[gn] = []; });

      var sortedPlayers = parts.slice().sort(function(a, b) {
        return (parseInt(b.elo, 10) || 1000) - (parseInt(a.elo, 10) || 1000);
      });
      // Змейка посева по N группам
      for (var sIdx = 0; sIdx < sortedPlayers.length; sIdx++) {
        var cycle = Math.floor(sIdx / numGroups);
        var posInCycle = sIdx % numGroups;
        var gIndex = (cycle % 2 === 0) ? posInCycle : (numGroups - 1 - posInCycle);
        var gName = groupNames[gIndex];
        groupsObj[gName].push({ uid: sortedPlayers[sIdx].uid, name: sortedPlayers[sIdx].name, pts: 0, w: 0, l: 0 });
      }

      var roundsByGroup = {};
      var maxRoundsN = 0;
      groupNames.forEach(function(gn) {
        var rds = buildBergerRounds(groupsObj[gn], gn);
        roundsByGroup[gn] = rds;
        if (rds.length > maxRoundsN) maxRoundsN = rds.length;
      });

      var matchesN = [];
      var ordN = 1;
      for (var rIdx = 0; rIdx < maxRoundsN; rIdx++) {
        var maxPairsR = 0;
        groupNames.forEach(function(gn) {
          var arr = roundsByGroup[gn][rIdx] || [];
          if (arr.length > maxPairsR) maxPairsR = arr.length;
        });
        for (var pairIdx = 0; pairIdx < maxPairsR; pairIdx++) {
          groupNames.forEach(function(gn) {
            var arr = roundsByGroup[gn][rIdx] || [];
            if (arr[pairIdx]) {
              arr[pairIdx].orderNum = ordN++;
              matchesN.push(arr[pairIdx]);
            }
          });
        }
      }
      ref.update({ status: 'active', format: type, participants: parts, noShowParticipants: noShowParts, groups: groupsObj, matches: matchesN });
      return;
    }

    var grpA = [], grpB = [];
    if (type === 'smart') {
      var sorted = parts.slice().sort(function(a,b) { return (parseInt(b.elo, 10) || 1000) - (parseInt(a.elo, 10) || 1000); });
      for(var i=0; i<sorted.length; i++) { if ((i % 4) === 0 || (i % 4) === 3) grpA.push({uid: sorted[i].uid, name: sorted[i].name, pts:0, w:0, l:0}); else grpB.push({uid: sorted[i].uid, name: sorted[i].name, pts:0, w:0, l:0}); }
    } else {
      var shuffled = parts.slice().sort(function() { return 0.5 - Math.random(); });
      for(var j=0; j<shuffled.length; j++) { if (j < shuffled.length / 2) grpA.push({uid: shuffled[j].uid, name: shuffled[j].name, pts:0, w:0, l:0}); else grpB.push({uid: shuffled[j].uid, name: shuffled[j].name, pts:0, w:0, l:0}); }
    }

    // Генерируем туры по алгоритму Бергера и чередуем Группу А и Группу В
    var roundsA = buildBergerRounds(grpA, 'A');
    var roundsB = buildBergerRounds(grpB, 'B');
    var maxRounds = Math.max(roundsA.length, roundsB.length);
    var matches = [];
    var orderCounter = 1;

    for (var r = 0; r < maxRounds; r++) {
      var rA = roundsA[r] || [];
      var rB = roundsB[r] || [];
      var maxPairs = Math.max(rA.length, rB.length);
      for (var pIdx = 0; pIdx < maxPairs; pIdx++) {
        if (rA[pIdx]) {
          rA[pIdx].orderNum = orderCounter++;
          matches.push(rA[pIdx]);
        }
        if (rB[pIdx]) {
          rB[pIdx].orderNum = orderCounter++;
          matches.push(rB[pIdx]);
        }
      }
    }

    ref.update({ status: 'active', participants: parts, noShowParticipants: noShowParts, groups: { A: grpA, B: grpB }, matches: matches });
  }).catch(function(e) {});
}

function generatePlayoffs(id) {
  if (!isSuperAdmin()) return; 
  var ref = db.collection('tournaments').doc(id);
  ref.get().then(function(doc) {
    if (!doc.exists) return; 
    var data = doc.data();
    var groupsMap = data.groups || {};
    var gKeys = Object.keys(groupsMap).sort().filter(function(k) { return (groupsMap[k] || []).length > 0; });

    var sortGrp = function(arr) {
      return arr.slice().sort(function(x, y) { return (y.w || 0) - (x.w || 0) || (y.pts || 0) - (x.pts || 0); });
    };

    var matches = data.matches || [];
    var nextNum = matches.length + 1;

    // 8 групп -> 1/8 финала (Топ-16, до 2 побед)
    if (gKeys.length === 8) {
      var sg8 = {};
      for (var i8 = 0; i8 < gKeys.length; i8++) {
        sg8[gKeys[i8]] = sortGrp(groupsMap[gKeys[i8]]);
        if (sg8[gKeys[i8]].length < 2) {
          if (typeof customAlert === 'function') customAlert('В каждой группе должно быть минимум 2 игрока!');
          return;
        }
      }
      var pairs16 = [
        ['A', 0, 'B', 1], ['C', 0, 'D', 1], ['E', 0, 'F', 1], ['G', 0, 'H', 1],
        ['B', 0, 'A', 1], ['D', 0, 'C', 1], ['F', 0, 'E', 1], ['H', 0, 'G', 1]
      ];
      pairs16.forEach(function(pr, idx) {
        var p1 = sg8[pr[0]][pr[1]], p2 = sg8[pr[2]][pr[3]];
        matches.push({
          id: 'r16_' + (idx + 1), orderNum: nextNum + idx, stage: 'round16',
          p1Uid: p1.uid, p1Name: p1.name, p2Uid: p2.uid, p2Name: p2.name,
          score1: null, score2: null, eloDelta: null,
          title: '1/8 Финала (' + pr[0] + (pr[1] + 1) + ' — ' + pr[2] + (pr[3] + 1) + ')'
        });
      });
      ref.update({ status: 'round16', matches: matches });
      return;
    }

    // 4 группы -> 1/4 финала (Топ-8, до 2 побед)
    if (gKeys.length === 4) {
      var sg4 = {};
      for (var i4 = 0; i4 < gKeys.length; i4++) {
        sg4[gKeys[i4]] = sortGrp(groupsMap[gKeys[i4]]);
        if (sg4[gKeys[i4]].length < 2) {
          if (typeof customAlert === 'function') customAlert('В каждой группе должно быть минимум 2 игрока!');
          return;
        }
      }
      var pairs8 = [
        ['A', 0, 'B', 1], ['C', 0, 'D', 1], ['B', 0, 'A', 1], ['D', 0, 'C', 1]
      ];
      pairs8.forEach(function(pr, idx) {
        var p1 = sg4[pr[0]][pr[1]], p2 = sg4[pr[2]][pr[3]];
        matches.push({
          id: 'qf' + (idx + 1), orderNum: nextNum + idx, stage: 'quarter',
          p1Uid: p1.uid, p1Name: p1.name, p2Uid: p2.uid, p2Name: p2.name,
          score1: null, score2: null, eloDelta: null,
          title: '1/4 Финала (' + pr[0] + (pr[1] + 1) + ' — ' + pr[2] + (pr[3] + 1) + ')'
        });
      });
      ref.update({ status: 'quarters', matches: matches });
      return;
    }

    var aRaw = groupsMap.A || [];
    var bRaw = groupsMap.B || [];
    var a = sortGrp(aRaw);
    var b = sortGrp(bRaw);
    
    if (a.length < 2 || b.length < 2) { 
      if(typeof customAlert === 'function') customAlert("Недостаточно игроков в группах для плей-офф!"); 
      return; 
    }

    // Если в обеих группах по 4+ игрока (от 8 участников) — запускаем с 1/4 финала (до 2 побед)
    if (a.length >= 4 && b.length >= 4) {
      matches.push({ id: 'qf1', orderNum: nextNum,     stage: 'quarter', p1Uid: a[0].uid, p1Name: a[0].name, p2Uid: b[3].uid, p2Name: b[3].name, score1: null, score2: null, eloDelta: null, title: '1/4 Финала (А1 — В4)' });
      matches.push({ id: 'qf2', orderNum: nextNum + 1, stage: 'quarter', p1Uid: b[1].uid, p1Name: b[1].name, p2Uid: a[2].uid, p2Name: a[2].name, score1: null, score2: null, eloDelta: null, title: '1/4 Финала (В2 — А3)' });
      matches.push({ id: 'qf3', orderNum: nextNum + 2, stage: 'quarter', p1Uid: b[0].uid, p1Name: b[0].name, p2Uid: a[3].uid, p2Name: a[3].name, score1: null, score2: null, eloDelta: null, title: '1/4 Финала (В1 — А4)' });
      matches.push({ id: 'qf4', orderNum: nextNum + 3, stage: 'quarter', p1Uid: a[1].uid, p1Name: a[1].name, p2Uid: b[2].uid, p2Name: b[2].name, score1: null, score2: null, eloDelta: null, title: '1/4 Финала (А2 — В3)' });
      
      ref.update({ status: 'quarters', matches: matches });
    } else {
      // Если меньше 8 участников — сразу 1/2 финала (до 3 побед)
      matches.push({ id: 'semi1', orderNum: nextNum,     stage: 'semi', p1Uid: a[0].uid, p1Name: a[0].name, p2Uid: b[1].uid, p2Name: b[1].name, score1: null, score2: null, eloDelta: null, title: 'Полуфинал 1 (А1 — В2)' });
      matches.push({ id: 'semi2', orderNum: nextNum + 1, stage: 'semi', p1Uid: b[0].uid, p1Name: b[0].name, p2Uid: a[1].uid, p2Name: a[1].name, score1: null, score2: null, eloDelta: null, title: 'Полуфинал 2 (В1 — А2)' });
      
      ref.update({ status: 'playoffs', matches: matches, playoffs: { a1: a[0], a2: a[1], b1: b[0], b2: b[1] } });
    }
  }).catch(function(e) {});
}

function generateQuartersFromRound16(id) {
  if (!isSuperAdmin()) return;
  var ref = db.collection('tournaments').doc(id);
  ref.get().then(function(doc) {
    if (!doc.exists) return;
    var data = doc.data();
    var matches = data.matches || [];
    var r16 = matches.filter(function(m) { return m.stage === 'round16'; });
    if (r16.length < 8) return;
    for (var i = 0; i < r16.length; i++) {
      if (r16[i].score1 === null) return;
    }
    var getWinner = function(m) {
      return m.score1 > m.score2 ? { uid: m.p1Uid, name: m.p1Name } : { uid: m.p2Uid, name: m.p2Name };
    };
    var nextNum = matches.length + 1;
    for (var q = 0; q < 4; q++) {
      var wA = getWinner(r16[q * 2]);
      var wB = getWinner(r16[q * 2 + 1]);
      matches.push({
        id: 'qf' + (q + 1), orderNum: nextNum + q, stage: 'quarter',
        p1Uid: wA.uid, p1Name: wA.name, p2Uid: wB.uid, p2Name: wB.name,
        score1: null, score2: null, eloDelta: null,
        title: '1/4 Финала ' + (q + 1)
      });
    }
    ref.update({ status: 'quarters', matches: matches });
  }).catch(function(e) {});
}

function generateSemisFromQuarters(id) {
  if (!isSuperAdmin()) return; 
  var ref = db.collection('tournaments').doc(id);
  ref.get().then(function(doc) {
    if (!doc.exists) return; 
    var data = doc.data();
    var matches = data.matches || [];
    var qfs = matches.filter(function(m) { return m.stage === 'quarter'; });
    if (qfs.length < 4) return;
    
    for (var i = 0; i < qfs.length; i++) {
      if (qfs[i].score1 === null) return;
    }

    var getWinner = function(m) {
      return m.score1 > m.score2 ? { uid: m.p1Uid, name: m.p1Name } : { uid: m.p2Uid, name: m.p2Name };
    };

    var qf1 = matches.find(function(m) { return m.id === 'qf1'; }) || qfs[0];
    var qf2 = matches.find(function(m) { return m.id === 'qf2'; }) || qfs[1];
    var qf3 = matches.find(function(m) { return m.id === 'qf3'; }) || qfs[2];
    var qf4 = matches.find(function(m) { return m.id === 'qf4'; }) || qfs[3];

    var w1 = getWinner(qf1);
    var w2 = getWinner(qf2);
    var w3 = getWinner(qf3);
    var w4 = getWinner(qf4);

    var nextNum = matches.length + 1;
    matches.push({ id: 'semi1', orderNum: nextNum,     stage: 'semi', p1Uid: w1.uid, p1Name: w1.name, p2Uid: w2.uid, p2Name: w2.name, score1: null, score2: null, eloDelta: null, title: 'Полуфинал 1' });
    matches.push({ id: 'semi2', orderNum: nextNum + 1, stage: 'semi', p1Uid: w3.uid, p1Name: w3.name, p2Uid: w4.uid, p2Name: w4.name, score1: null, score2: null, eloDelta: null, title: 'Полуфинал 2' });

    ref.update({ status: 'playoffs', matches: matches });
  }).catch(function(e) {});
}

function generateFinals(id) {
  if (!isSuperAdmin()) return; var ref = db.collection('tournaments').doc(id);
  ref.get().then(function(doc) {
    if (!doc.exists) return; var data = doc.data();
    var semis = (data.matches || []).filter(function(m) { return m.stage === 'semi'; });
    var isUnfinished = false; for(var i=0; i<semis.length; i++) { if (semis[i].score1 === null) isUnfinished = true; } if (isUnfinished) return;
    
    var w1 = semis[0].score1 > semis[0].score2 ? {uid: semis[0].p1Uid, name: semis[0].p1Name} : {uid: semis[0].p2Uid, name: semis[0].p2Name};
    var l1 = semis[0].score1 > semis[0].score2 ? {uid: semis[0].p2Uid, name: semis[0].p2Name} : {uid: semis[0].p1Uid, name: semis[0].p1Name};
    var w2 = semis[1].score1 > semis[1].score2 ? {uid: semis[1].p1Uid, name: semis[1].p1Name} : {uid: semis[1].p2Uid, name: semis[1].p2Name};
    var l2 = semis[1].score1 > semis[1].score2 ? {uid: semis[1].p2Uid, name: semis[1].p2Name} : {uid: semis[1].p1Uid, name: semis[1].p1Name};

    var matches = data.matches || [];
    var nextNum = matches.length + 1;
    matches.push({ id: 'third', orderNum: nextNum, stage: 'final', p1Uid: l1.uid, p1Name: l1.name, p2Uid: l2.uid, p2Name: l2.name, score1: null, score2: null, eloDelta: null, title: 'Матч за 3-е место' });
    matches.push({ id: 'first', orderNum: nextNum + 1, stage: 'final', p1Uid: w1.uid, p1Name: w1.name, p2Uid: w2.uid, p2Name: w2.name, score1: null, score2: null, eloDelta: null, title: 'ФИНАЛ' });

    ref.update({ status: 'finals', matches: matches });
  }).catch(function(e) {});
}

function advanceOlympicRound(id) {
  if (!isSuperAdmin()) return;
  var ref = db.collection('tournaments').doc(id);
  ref.get().then(function(doc) {
    if (!doc.exists) return;
    var data = doc.data();
    var curRound = data.olympicRound || 1;
    var matches = data.matches || [];
    var curMatches = matches.filter(function(m) { return (m.olympicRound || 1) === curRound; });

    for (var i = 0; i < curMatches.length; i++) {
      if (curMatches[i].score1 === null) {
        if (typeof customAlert === 'function') customAlert('Сначала завершите все матчи текущего раунда!');
        return;
      }
    }

    var pools = data.olympicPools || [];
    var standings = (data.olympicStandings || []).slice();
    var nextRoundPools = [];

    for (var pIdx = 0; pIdx < pools.length; pIdx++) {
      var pool = pools[pIdx];
      var pMatches = curMatches.filter(function(m) { return m.poolFrom === pool.placeFrom; });
      pMatches.sort(function(a, b) { return (a.slot || 0) - (b.slot || 0); });

      if (pool.playersCount === 2 && pMatches.length === 1) {
        var fm = pMatches[0];
        var w = fm.score1 > fm.score2 ? { uid: fm.p1Uid, name: fm.p1Name } : { uid: fm.p2Uid, name: fm.p2Name };
        var l = fm.score1 > fm.score2 ? { uid: fm.p2Uid, name: fm.p2Name } : { uid: fm.p1Uid, name: fm.p1Name };
        standings.push({ place: pool.placeFrom, uid: w.uid, name: w.name });
        standings.push({ place: pool.placeFrom + 1, uid: l.uid, name: l.name });
        continue;
      }

      var winners = [];
      var losers = [];
      var byes = pool.byes || [];
      for (var b = 0; b < byes.length; b++) {
        winners.push({ uid: byes[b].uid, name: byes[b].name });
      }
      for (var mIdx = 0; mIdx < pMatches.length; mIdx++) {
        var cm = pMatches[mIdx];
        if (cm.score1 > cm.score2) {
          winners.push({ uid: cm.p1Uid, name: cm.p1Name });
          losers.push({ uid: cm.p2Uid, name: cm.p2Name });
        } else {
          winners.push({ uid: cm.p2Uid, name: cm.p2Name });
          losers.push({ uid: cm.p1Uid, name: cm.p1Name });
        }
      }

      if (winners.length > 0) {
        nextRoundPools.push({ placeFrom: pool.placeFrom, players: winners });
      }
      if (losers.length > 0) {
        nextRoundPools.push({ placeFrom: pool.placeFrom + winners.length, players: losers });
      }
    }

    var nextRound = curRound + 1;
    var gen = generateMatchesForOlympicPools(nextRoundPools, nextRound, matches.length + 1);
    for (var ap = 0; ap < gen.autoPlaced.length; ap++) {
      standings.push(gen.autoPlaced[ap]);
    }

    standings.sort(function(a, b) { return a.place - b.place; });
    var allNewMatches = matches.concat(gen.matches);

    ref.update({
      status: 'olympic',
      olympicRound: nextRound,
      olympicPools: gen.pools,
      olympicStandings: standings,
      matches: allNewMatches
    });
  }).catch(function(e) {});
}

function completeTournament(id) {
  if (!isSuperAdmin()) return;
  var ref = db.collection('tournaments').doc(id);
  ref.get().then(function(doc) {
    if (!doc.exists) return;
    var data = doc.data();
    if (data.status === 'completed') {
      if (typeof customAlert === 'function') customAlert("Турнир уже завершён, награды уже начислены.");
      return;
    }

    var firstM = null, thirdM = null;
    var mArr = data.matches || [];
    for (var i = 0; i < mArr.length; i++) {
      if (mArr[i].id === 'first') firstM = mArr[i];
      if (mArr[i].id === 'third') thirdM = mArr[i];
    }
    if (!firstM || !thirdM || firstM.score1 === null || thirdM.score1 === null) {
      if (typeof customAlert === 'function') customAlert("Завершите финалы!");
      return;
    }

    var gld = firstM.score1 > firstM.score2 ? {uid: firstM.p1Uid, name: firstM.p1Name} : {uid: firstM.p2Uid, name: firstM.p2Name};
    var slv = firstM.score1 > firstM.score2 ? {uid: firstM.p2Uid, name: firstM.p2Name} : {uid: firstM.p1Uid, name: firstM.p1Name};
    var brn = thirdM.score1 > thirdM.score2 ? {uid: thirdM.p1Uid, name: thirdM.p1Name} : {uid: thirdM.p2Uid, name: thirdM.p2Name};

    // Для олимпийской системы дозаписываем места финального раунда в olympicStandings
    var finalStandings = (data.olympicStandings || []).slice();
    if (data.format === 'olympic') {
      var curRound = data.olympicRound || 1;
      var pools = data.olympicPools || [];
      var curMatches = mArr.filter(function(m) { return (m.olympicRound || 1) === curRound; });
      for (var plIdx = 0; plIdx < pools.length; plIdx++) {
        var pl = pools[plIdx];
        if (pl.playersCount === 2) {
          var pm = curMatches.find(function(m) { return m.poolFrom === pl.placeFrom; });
          if (pm && pm.score1 !== null) {
            var pw = pm.score1 > pm.score2 ? { uid: pm.p1Uid, name: pm.p1Name } : { uid: pm.p2Uid, name: pm.p2Name };
            var pLose = pm.score1 > pm.score2 ? { uid: pm.p2Uid, name: pm.p2Name } : { uid: pm.p1Uid, name: pm.p1Name };
            finalStandings.push({ place: pl.placeFrom, uid: pw.uid, name: pw.name });
            finalStandings.push({ place: pl.placeFrom + 1, uid: pLose.uid, name: pLose.name });
          }
        }
      }
      finalStandings.sort(function(a, b) { return a.place - b.place; });
    }

    // Собираем уникальный список UID всех участников + призёров
    var uniqueUids = [];
    var seenUid = {};
    var parts = data.participants || [];
    for (var j = 0; j < parts.length; j++) {
      if (parts[j] && parts[j].uid && !seenUid[parts[j].uid]) {
        seenUid[parts[j].uid] = true;
        uniqueUids.push(parts[j].uid);
      }
    }
    [gld.uid, slv.uid, brn.uid].forEach(function(pUid) {
      if (pUid && !seenUid[pUid]) {
        seenUid[pUid] = true;
        uniqueUids.push(pUid);
      }
    });

    var batch = db.batch();
    var promises = [];

    for (var uIdx = 0; uIdx < uniqueUids.length; uIdx++) {
      var targetUid = uniqueUids[uIdx];
      var uRef = db.collection('users').doc(targetUid);
      promises.push(uRef.get().then((function(puid, refDoc) {
        return function(uDoc) {
          if (!uDoc.exists) return;
          var uData = uDoc.data();
          var m = uData.medals || {gold:0, silver:0, bronze:0};

          m.gold = parseInt(m.gold, 10) || 0;
          m.silver = parseInt(m.silver, 10) || 0;
          m.bronze = parseInt(m.bronze, 10) || 0;

          if (puid === gld.uid) m.gold += 1;
          if (puid === slv.uid) m.silver += 1;
          if (puid === brn.uid) m.bronze += 1;

          var updateObj = {
            tournamentsPlayed: (parseInt(uData.tournamentsPlayed, 10) || 0) + 1,
            medals: m
          };

          if (puid === gld.uid && data.title) {
            updateObj.customTag = data.title.trim() + ' 🏆';
          }

          batch.update(refDoc, updateObj);
        };
      })(targetUid, uRef)));
    }

    Promise.all(promises).then(function() {
      var tourUpdate = { status: 'completed', results: { gold: gld, silver: slv, bronze: brn } };
      if (data.format === 'olympic') {
        tourUpdate.olympicStandings = finalStandings;
      }
      batch.update(ref, tourUpdate);
      return batch.commit();
    }).then(function() {
      if (typeof triggerConfetti === 'function') triggerConfetti();
      if (typeof sendTelegramAlert === 'function') {
        sendTelegramAlert("🏆 <b>Турнир «" + cleanHtml(data.title) + "» завершен!</b>\n\n🥇 <b>1 место:</b> " + cleanHtml(gld.name) + "\n🥈 <b>2 место:</b> " + cleanHtml(slv.name) + "\n🥉 <b>3 место:</b> " + cleanHtml(brn.name) + "\n\nСпасибо всем участникам! Заходите в приложение, чтобы посмотреть сетку и обновленные профили.");
      }
    }).catch(function(err) {
      if (typeof customAlert === 'function') customAlert("Ошибка при начислении наград: " + (err && err.message ? err.message : err));
    });
  }).catch(function(e) {
    if (typeof customAlert === 'function') customAlert("Ошибка при завершении: " + (e && e.message ? e.message : e));
  });
}


function openTourMatchModal(tourId, matchId, p1Name, p2Name, stage) {
  document.getElementById('tour-match-id-val').value = matchId; 
  document.getElementById('tour-id-val').value = tourId; 
  document.getElementById('tour-match-players-label').innerText = cleanHtml(p1Name) + ' ПРОТИВ ' + cleanHtml(p2Name);
  
  var picker = document.getElementById('tour-match-score-picker');
  if (picker) {
      // Полуфиналы (1/2) и Финалы (1-е и 3-е места) играются до 3 побед (из 5 партий)!
      if (stage === 'semi' || stage === 'final') {
          picker.style.gridTemplateColumns = 'repeat(3, 1fr)';
          picker.innerHTML = 
              '<button class="score-btn tour-score-btn" onclick="selectTourScore(3, 0)">3 : 0</button>' +
              '<button class="score-btn tour-score-btn" onclick="selectTourScore(3, 1)">3 : 1</button>' +
              '<button class="score-btn tour-score-btn" onclick="selectTourScore(3, 2)">3 : 2</button>' +
              '<button class="score-btn tour-score-btn" onclick="selectTourScore(2, 3)">2 : 3</button>' +
              '<button class="score-btn tour-score-btn" onclick="selectTourScore(1, 3)">1 : 3</button>' +
              '<button class="score-btn tour-score-btn" onclick="selectTourScore(0, 3)">0 : 3</button>';
          selectTourScore(3, 0);
      } else {
          // Группы, 1/4 и все утешительные круги олимпийки — до 2 побед (из 3 партий)!
          picker.style.gridTemplateColumns = 'repeat(2, 1fr)';
          picker.innerHTML = 
              '<button class="score-btn tour-score-btn" onclick="selectTourScore(2, 0)">2 : 0</button>' +
              '<button class="score-btn tour-score-btn" onclick="selectTourScore(2, 1)">2 : 1</button>' +
              '<button class="score-btn tour-score-btn" onclick="selectTourScore(1, 2)">1 : 2</button>' +
              '<button class="score-btn tour-score-btn" onclick="selectTourScore(0, 2)">0 : 2</button>';
          selectTourScore(2, 0);
      }
  }
  
  if (typeof openModalSmoothly === 'function') {
      openModalSmoothly('tour-match-modal'); 
  } else {
      document.getElementById('tour-match-modal').style.display = 'flex';
  }
}

function closeTourMatchModal() { if(typeof closeModalSmoothly === 'function') closeModalSmoothly('tour-match-modal'); }

function selectTourScore(s1, s2) { 
    document.getElementById('tour-match-s1').value = s1; 
    document.getElementById('tour-match-s2').value = s2; 
    var btns = document.querySelectorAll('.tour-score-btn');
    for(var i=0; i<btns.length; i++) {
        if (btns[i].innerText.replace(/\s+/g,'') === (s1 + ":" + s2)) {
            btns[i].classList.add('active');
            btns[i].style.background = 'var(--accent-amber)';
            btns[i].style.color = '#0b1120';
            btns[i].style.borderColor = 'var(--accent-amber)';
        } else {
            btns[i].classList.remove('active');
            btns[i].style.background = '';
            btns[i].style.color = '';
            btns[i].style.borderColor = '';
        }
    }
}

function submitTourMatchScore() {
  var s1 = parseInt(document.getElementById('tour-match-s1').value, 10);
  var s2 = parseInt(document.getElementById('tour-match-s2').value, 10);
  
  openConfirmModal('Вы точно согласны с результатами матча (<b>' + s1 + ' : ' + s2 + '</b>)?<br><br><span style="font-size: 12px; color: var(--text-muted);">После подтверждения Эло будет пересчитано, а очередь и таблица обновлены.</span>', function() {
      
      var tourId = document.getElementById('tour-id-val').value;
      var matchId = document.getElementById('tour-match-id-val').value;
      var uid = getVerifiedUserId();
      
      closeTourMatchModal();
      var recordedMatch = null;
      var isEditMode = false;

      db.runTransaction(function(t) {
          var ref = db.collection('tournaments').doc(tourId);
          return t.get(ref).then(function(doc) {
              if (!doc.exists) return; var data = doc.data(); var matches = data.matches || [];
              var mIdx = -1; for (var j = 0; j < matches.length; j++) { if (matches[j].id === matchId) { mIdx = j; break; } }
              if (mIdx === -1) return;
              var match = matches[mIdx];
              if (!isSuperAdmin() && match.p1Uid !== uid && match.p2Uid !== uid) return; 

              // === БЛОК РЕДАКТИРОВАНИЯ ===
              if (match.score1 !== null) {
                  isEditMode = true;
                  var oldS1 = match.score1, oldS2 = match.score2;
                  var oldPWin = oldS1 > oldS2, isPWin = s1 > s2;
                  match.score1 = s1; match.score2 = s2;

                  if (match.stage === 'group') {
                      var groups = data.groups; var grp = groups[match.group];
                      var pl1 = null, pl2 = null;
                      for(var k=0; k<grp.length; k++) { if(grp[k].uid === match.p1Uid) pl1 = grp[k]; if(grp[k].uid === match.p2Uid) pl2 = grp[k]; }
                      
                      if (oldPWin) { pl1.w--; pl1.pts -= 2; pl2.l--; pl2.pts -= 1; } else { pl2.w--; pl2.pts -= 2; pl1.l--; pl1.pts -= 1; }
                      if (isPWin) { pl1.w++; pl1.pts += 2; pl2.l++; pl2.pts += 1; } else { pl2.w++; pl2.pts += 2; pl1.l++; pl1.pts += 1; }
                      
                      t.update(ref, { matches: matches, groups: groups });
                  } else {
                      t.update(ref, { matches: matches });
                  }
                  return; 
              }

              // === БЛОК НОВОГО СОХРАНЕНИЯ ===
              match.score1 = s1; match.score2 = s2;

              var p1Ref = db.collection('users').doc(match.p1Uid), p2Ref = db.collection('users').doc(match.p2Uid);
              
              return Promise.all([t.get(p1Ref), t.get(p2Ref)]).then(function(uDocs) {
                  var p1Doc = uDocs[0], p2Doc = uDocs[1];
                  var p1Data = p1Doc.exists ? p1Doc.data() : { elo: 1000, wins:0, losses:0, matches:0, winStreak:0 };
                  var p2Data = p2Doc.exists ? p2Doc.data() : { elo: 1000, wins:0, losses:0, matches:0, winStreak:0 };
                  
                  var isPWin = s1 > s2; 
                  var p1Elo = parseInt(p1Data.elo, 10) || 1000; 
                  var p2Elo = parseInt(p2Data.elo, 10) || 1000;
                  var rawDelta = typeof calculateElo === 'function' ? calculateElo(p1Elo, p2Elo, isPWin ? 1 : 0) : (isPWin ? 16 : -16);
                  var absDelta = Math.abs(rawDelta);
                  
                  match.eloDelta = absDelta;
                  recordedMatch = match;

                  var p1Gain = isPWin ? absDelta : -absDelta;
                  var p2Gain = isPWin ? -absDelta : absDelta;

                  var newP1Elo = Math.max(100, p1Elo + p1Gain); 
                  var newP2Elo = Math.max(100, p2Elo + p2Gain);
                  var p1S = isPWin ? ((parseInt(p1Data.winStreak, 10) || 0) + 1) : 0; 
                  var p2S = isPWin ? 0 : ((parseInt(p2Data.winStreak, 10) || 0) + 1);

                  t.update(p1Ref, { 
                    elo: newP1Elo, lastEloDelta: p1Gain, winStreak: p1S, 
                    matches: (parseInt(p1Data.matches, 10) || 0) + 1, wins: (parseInt(p1Data.wins, 10) || 0) + (isPWin ? 1 : 0), losses: (parseInt(p1Data.losses, 10) || 0) + (isPWin ? 0 : 1) 
                  });

                  t.update(p2Ref, { 
                    elo: newP2Elo, lastEloDelta: p2Gain, winStreak: p2S, 
                    matches: (parseInt(p2Data.matches, 10) || 0) + 1, wins: (parseInt(p2Data.wins, 10) || 0) + (isPWin ? 0 : 1), losses: (parseInt(p2Data.losses, 10) || 0) + (isPWin ? 1 : 0) 
                  });
                  
                  if (match.stage === 'group') {
                    var groups = data.groups; var grp = groups[match.group];
                    var pl1 = null, pl2 = null;
                    for(var k=0; k<grp.length; k++) { if(grp[k].uid === match.p1Uid) pl1 = grp[k]; if(grp[k].uid === match.p2Uid) pl2 = grp[k]; }
                    if (isPWin) { pl1.w++; pl1.pts += 2; pl2.l++; pl2.pts += 1; } else { pl2.w++; pl2.pts += 2; pl1.l++; pl1.pts += 1; }
                    t.update(ref, { matches: matches, groups: groups });
                  } else { 
                    t.update(ref, { matches: matches }); 
                  }
              });
          });
      }).then(function() {
          if (isEditMode) {
              if (typeof customAlert === 'function') customAlert('✏️ <b>Счет успешно изменен!</b><br><br><span style="font-size: 12px; color: var(--text-muted);">Таблица групп обновлена. Эло игроков не пересчитывалось, чтобы не было задвоений.</span>');
          } else if (recordedMatch) {
            db.collection('matches_history').add({ 
              type: 'singles', p1Uid: recordedMatch.p1Uid, p1Name: recordedMatch.p1Name, p1Score: s1, p2Uid: recordedMatch.p2Uid, p2Name: recordedMatch.p2Name, p2Score: s2, participants: [recordedMatch.p1Uid, recordedMatch.p2Uid], timestamp: Date.now() 
            });
            if (typeof triggerConfetti === 'function') triggerConfetti();
          }
      }).catch(function(e){});
  });
}

function renderGroupTable(groupPlayers, groupName) {
  if (!groupPlayers || groupPlayers.length === 0 || !Array.isArray(groupPlayers)) return '';
  var sorted = groupPlayers.slice().sort(function(a,b) { return (b.w||0) - (a.w||0) || (b.pts||0) - (a.pts||0); });
  var rows = '';
  for(var i=0; i<sorted.length; i++) { 
      var p = sorted[i]; 
      rows += '<tr><td>'+(i+1)+'. <span class="clickable-name" onclick="showUserInfoModal(\''+escapeJS(p.uid)+'\')">' + cleanHtml(p.name) + '</span></td><td>' + (p.w||0) + '</td><td>' + (p.l||0) + '</td><td>' + (p.pts||0) + '</td></tr>'; 
  }
  return '<div style="font-size: 13px; font-weight: 700; color: var(--text-muted); margin-bottom: 4px; margin-top: 12px;">Группа ' + groupName + '</div><table class="tour-group-table"><tr><th>Игрок</th><th width="30">В</th><th width="30">П</th><th width="30">О</th></tr>' + rows + '</table>';
}

window.setTourMatchFilter = function(tourId, mode) {
  window.__tourMatchFilterByTour = window.__tourMatchFilterByTour || {};
  window.__tourMatchFilterByTour[tourId] = mode;
  var wraps = document.querySelectorAll('.tour-matches-wrap[data-tour-id="' + tourId + '"]');
  for (var w = 0; w < wraps.length; w++) {
    wraps[w].setAttribute('data-filter', mode);
    var btns = wraps[w].querySelectorAll('.tour-filter-btn');
    for (var b = 0; b < btns.length; b++) {
      btns[b].classList.toggle('active', btns[b].getAttribute('data-mode') === mode);
    }
  }
};

function renderMatchList(matches, tourId, titleFilter, queueMap) {
  if (!matches || matches.length === 0) return '';
  var myUid = getVerifiedUserId();
  var isAdmin = isSuperAdmin();
  var myCount = 0;
  for (var c = 0; c < matches.length; c++) {
    if (myUid && (matches[c].p1Uid === myUid || matches[c].p2Uid === myUid)) myCount++;
  }

  // На мобильном (и вообще для обычного игрока, который играет в турнире) по умолчанию показываем ТОЛЬКО «Мои матчи»,
  // чтобы игрок не путался. Админ по умолчанию всегда видит «Все матчи» и может править любые игры.
  window.__tourMatchFilterByTour = window.__tourMatchFilterByTour || {};
  var savedMode = window.__tourMatchFilterByTour[tourId];
  var defaultMode = (!isAdmin && myCount > 0) ? 'mine' : 'all';
  var activeMode = savedMode || defaultMode;
  if (myCount === 0) activeMode = 'all';

  var filterBarHtml = '';
  if (myCount > 0) {
    filterBarHtml = '<div class="tour-match-filter-bar">' +
      '<button type="button" class="tour-filter-btn' + (activeMode === 'mine' ? ' active' : '') + '" data-mode="mine" onclick="setTourMatchFilter(\'' + escapeJS(tourId) + '\', \'mine\')">🎯 Мои матчи (' + myCount + ')</button>' +
      '<button type="button" class="tour-filter-btn' + (activeMode === 'all' ? ' active' : '') + '" data-mode="all" onclick="setTourMatchFilter(\'' + escapeJS(tourId) + '\', \'all\')">📋 Все матчи (' + matches.length + ')</button>' +
    '</div>';
  }

  var str = '';
  for(var i=0; i<matches.length; i++) {
    var m = matches[i]; var isDone = m.score1 !== null && m.score1 !== undefined;
    var isMyMatch = !!(myUid && (m.p1Uid === myUid || m.p2Uid === myUid));
    var canEditScore = isAdmin || isMyMatch;
    var qInfo = (queueMap && queueMap[m.id]) ? queueMap[m.id] : { num: m.orderNum || (i + 1), state: isDone ? 'done' : 'wait', tableNum: null };
    
    var rowClass = 'tour-match-row' + (isMyMatch ? ' is-my-match' : ' is-other-match');
    if (qInfo.state === 'live') rowClass += ' match-live';
    else if (qInfo.state === 'next') rowClass += ' match-next';
    else if (qInfo.state === 'done') rowClass += ' match-done';

    var groupTag = m.group ? (' • Гр. ' + m.group) : '';
    var stageTag = (titleFilter && m.title) ? (' • ' + cleanHtml(m.title)) : groupTag;
    var orderLabel = '';

    if (qInfo.state === 'live') {
      orderLabel = '🟢 К СТОЛУ ' + (qInfo.tableNum ? '#' + qInfo.tableNum : '') + ' • МАТЧ #' + qInfo.num + stageTag;
    } else if (qInfo.state === 'next') {
      orderLabel = '⏳ ГОТОВЯТСЯ • МАТЧ #' + qInfo.num + stageTag;
    } else if (qInfo.state === 'done') {
      orderLabel = '✅ ЗАВЕРШЕН • МАТЧ #' + qInfo.num + stageTag;
    } else {
      orderLabel = '🕒 В ОЧЕРЕДИ • МАТЧ #' + qInfo.num + stageTag;
    }

    var orderBadgeHtml = '<div class="match-order-badge">' + orderLabel + '</div>';

    var scoreLabelText = m.score1 + ' : ' + m.score2 + (m.techLoss ? ' (ТП)' : '');
    var badge = '';
    if (isDone) {
      // Редактировать уже внесённый счёт до перехода на следующий этап может только админ
      badge = isAdmin
        ? '<span class="tour-score-badge" style="cursor:pointer;" onclick="openTourMatchModal(\''+escapeJS(tourId)+'\', \''+escapeJS(m.id)+'\', \''+escapeJS(cleanHtml(m.p1Name))+'\', \''+escapeJS(cleanHtml(m.p2Name))+'\', \''+escapeJS(m.stage)+'\')" title="Изменить счет (админ)">' + scoreLabelText + ' ✏️</span>'
        : '<span class="tour-score-badge" style="opacity:0.9;">' + scoreLabelText + '</span>';
    } else {
      badge = canEditScore
        ? '<button class="btn-info" style="font-size: 11px; width: auto; padding: 7px 12px; border-radius: 8px; height: auto; font-weight: 800;" onclick="openTourMatchModal(\''+escapeJS(tourId)+'\', \''+escapeJS(m.id)+'\', \''+escapeJS(cleanHtml(m.p1Name))+'\', \''+escapeJS(cleanHtml(m.p2Name))+'\', \''+escapeJS(m.stage)+'\')">Указать счет</button>'
        : '<span style="font-size: 11px; color: var(--text-muted); font-weight: 700; white-space: nowrap;">' + (qInfo.state === 'live' ? 'Идёт игра' : 'Ожидает') + '</span>';
    }
    
    var n1C = (isDone && m.score1 > m.score2) ? 'tour-badge-winner' : '';
    var n2C = (isDone && m.score2 > m.score1) ? 'tour-badge-winner' : '';
    str += '<div class="' + rowClass + '"><div class="tour-match-names">' + orderBadgeHtml + '<span class="'+n1C+' clickable-name" onclick="showUserInfoModal(\''+escapeJS(m.p1Uid)+'\')">' + cleanHtml(m.p1Name) + '</span><span class="'+n2C+' clickable-name" onclick="showUserInfoModal(\''+escapeJS(m.p2Uid)+'\')">' + cleanHtml(m.p2Name) + '</span></div>' + badge + '</div>';
  }
  return '<div class="tour-matches-wrap" data-tour-id="' + cleanHtml(tourId) + '" data-filter="' + activeMode + '">' + filterBarHtml + str + '</div>';
}

function listenTournaments() {
  db.collection('tournaments').orderBy('createdAt', 'desc').onSnapshot(function(snap) {
    try {
      var activeEl = document.getElementById('tournaments-list-active');
      var archiveEl = document.getElementById('tournaments-list-archive');
      var activeHtml = '', archiveHtml = '';
      var myUid = getVerifiedUserId(), isAdmin = isSuperAdmin();

      snap.forEach(function(doc) {
        try {
          var d = doc.data() || {}, id = doc.id, likes = d.likes || [], dislikes = d.dislikes || [], parts = d.participants || [];
          var ico = typeof ttIcon === 'function' ? ttIcon : function(){ return ''; };
          var isLiked = myUid && likes.indexOf(myUid) !== -1;
          var isDisliked = myUid && dislikes.indexOf(myUid) !== -1;
          var isPart = false; for(var i=0; i<parts.length; i++) { if (parts[i].uid === myUid) isPart = true; }
          var withdrawBtnHtml = (isAdmin && d.status !== 'registration' && d.status !== 'completed') ? '<button class="btn btn-leave" style="flex: 1; padding: 8px 10px; font-size: 12px; color: #fbbf24; border-color: rgba(251,191,36,0.4);" onclick="openTourWithdrawModal(\''+escapeJS(id)+'\')">🚫 Снять (ТП)</button>' : '';
          var tvRemoteHtml = isAdmin ? buildAdminTvRemoteHtml(id, d) : '';
          var adminActionHtml = isAdmin ? tvRemoteHtml + '<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; width: 100%;">' + withdrawBtnHtml + '<button class="btn btn-plan" style="flex: 1; padding: 8px 10px; font-size: 12px;" onclick="openTournamentModal(\''+escapeJS(id)+'\')">Изменить</button><button class="btn btn-leave" style="flex: 1; padding: 8px 10px; font-size: 12px; color: var(--accent-red); border-color: rgba(244,63,94,0.35);" onclick="deleteTournament(\''+escapeJS(id)+'\')">Удалить</button></div>' : '';

          if (d.status === 'completed') {
            var res = d.results || {};
            var goldName = (res.gold && res.gold.name) ? res.gold.name : '';
            var silverName = (res.silver && res.silver.name) ? res.silver.name : '';
            var bronzeName = (res.bronze && res.bronze.name) ? res.bronze.name : '';
            var goldUid = (res.gold && res.gold.uid) ? res.gold.uid : '';
            var silverUid = (res.silver && res.silver.uid) ? res.silver.uid : '';
            var bronzeUid = (res.bronze && res.bronze.uid) ? res.bronze.uid : '';
            
            var groupA = d.groups && d.groups.A ? d.groups.A : []; 
            var groupB = d.groups && d.groups.B ? d.groups.B : [];
            var detailsHtml = '';
            
            var tPartsCount = d.participants ? d.participants.length : 0;
            var tMatchesCount = d.matches ? d.matches.filter(function(m){ return m.score1 !== null; }).length : 0;
            
            var infoHtml = '<div style="background: linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%); border: 2px solid var(--accent-amber); border-radius: 16px; padding: 20px 16px; text-align: center; margin-top: 16px; margin-bottom: 16px; box-shadow: 0 8px 25px rgba(251, 191, 36, 0.15); position: relative;">' +
                '<div style="position: absolute; top: 10px; right: 10px; display: flex; gap: 4px;">' +
                    '<button onclick="downloadTournamentPoster(\'' + escapeJS(id) + '\', \'' + escapeJS(d.title) + '\')" class="btn-info" style="font-size: 11px; padding: 6px 10px; background: rgba(0,0,0,0.5); border: 1px solid var(--card-border); border-radius: 8px; display:inline-flex; align-items:center; gap:4px;">' + ico('icon-download') + ' PNG</button>' +
                    '<button onclick="downloadTournamentPDF(\'' + escapeJS(id) + '\', \'' + escapeJS(d.title) + '\')" class="btn-info" style="font-size: 11px; padding: 6px 10px; background: rgba(0,0,0,0.5); border: 1px solid var(--card-border); border-radius: 8px; display:inline-flex; align-items:center; gap:4px;">' + ico('icon-download') + ' PDF</button>' +
                '</div>' +
                '<div style="font-size: 18px; font-weight: 900; color: #fbbf24; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; padding-top: 26px; display:flex; align-items:center; justify-content:center; gap:6px;">' + ico('icon-nav-ratings') + ' ИТОГИ ТУРНИРА</div>' +
                '<div style="font-size: 15px; font-weight: 700; color: #fff; margin-bottom: 6px;">' + cleanHtml(d.title) + '</div>' +
                '<div style="font-size: 11px; color: var(--text-muted); margin-bottom: 30px;">' + (d.dateStr || 'Завершен') + '</div>' +
                '<div style="display: flex; justify-content: center; align-items: flex-end; gap: 8px; margin-bottom: 24px; min-height: 120px; padding-top: 8px;">' +
                    '<div style="display: flex; flex-direction: column; align-items: center; width: 30%;">' +
                        '<div style="font-size: 11px; font-weight: 700; color: #fff; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%;">' + cleanHtml(silverName || '-') + '</div>' +
                        '<div style="font-size: 26px; margin: 4px 0; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));">🥈</div>' +
                        '<div style="width: 100%; height: 50px; background: linear-gradient(to top, #475569, #94a3b8); border-radius: 8px 8px 0 0; display: flex; justify-content: center; align-items: center; font-weight: 900; color: #fff; font-size: 18px; box-shadow: inset 0 2px 5px rgba(255,255,255,0.3);">2</div>' +
                    '</div>' +
                    '<div style="display: flex; flex-direction: column; align-items: center; width: 38%; z-index: 2;">' +
                        '<div style="font-size: 13px; font-weight: 900; color: #fbbf24; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%;">' + cleanHtml(goldName || '-') + '</div>' +
                        '<div style="font-size: 34px; margin: 4px 0; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.6));">🥇</div>' +
                        '<div style="width: 100%; height: 75px; background: linear-gradient(to top, #b45309, #fbbf24); border-radius: 8px 8px 0 0; display: flex; justify-content: center; align-items: center; font-weight: 900; color: #fff; font-size: 24px; box-shadow: inset 0 2px 5px rgba(255,255,255,0.4);">1</div>' +
                    '</div>' +
                    '<div style="display: flex; flex-direction: column; align-items: center; width: 30%;">' +
                        '<div style="font-size: 11px; font-weight: 700; color: #fff; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%;">' + cleanHtml(bronzeName || '-') + '</div>' +
                        '<div style="font-size: 26px; margin: 4px 0; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));">🥉</div>' +
                        '<div style="width: 100%; height: 40px; background: linear-gradient(to top, #78350f, #b45309); border-radius: 8px 8px 0 0; display: flex; justify-content: center; align-items: center; font-weight: 900; color: #fff; font-size: 18px; box-shadow: inset 0 2px 5px rgba(255,255,255,0.2);">3</div>' +
                    '</div>' +
                '</div>' +
                '<div style="display: flex; justify-content: space-around; background: rgba(0,0,0,0.4); padding: 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.05);">' +
                    '<div style="text-align: center;">' +
                        '<div style="font-size: 20px; font-weight: 900; color: #10b981;">' + tPartsCount + '</div>' +
                        '<div style="font-size: 10px; color: var(--text-muted); text-transform: uppercase; font-weight: 600; margin-top: 2px;">Игроков</div>' +
                    '</div>' +
                    '<div style="text-align: center;">' +
                        '<div style="font-size: 20px; font-weight: 900; color: #0ea5e9;">' + tMatchesCount + '</div>' +
                        '<div style="font-size: 10px; color: var(--text-muted); text-transform: uppercase; font-weight: 600; margin-top: 2px;">Сыграно матчей</div>' +
                    '</div>' +
                '</div>' +
            '</div>';
            
            detailsHtml += infoHtml;
            detailsHtml += buildTournamentSummaryHtml(d);
            
            if (d.groups && Object.keys(d.groups).length > 0) {
                var grpKeysArch = Object.keys(d.groups).sort().filter(function(k) { return (d.groups[k] || []).length > 0; });
                if (grpKeysArch.length > 0) {
                  detailsHtml += '<div style="margin-top: 12px; border-top: 1px dashed rgba(255,255,255,0.1); padding-top: 16px;">';
                  detailsHtml += '<div style="font-size: 14px; font-weight: 800; color: var(--accent-amber); margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px; text-align: center;">📊 Групповой этап:</div>';
                  detailsHtml += '<div class="tour-groups-grid">' + grpKeysArch.map(function(k) { return renderGroupTable(d.groups[k], k); }).join('') + '</div>';
                  detailsHtml += '</div>';
                }
            }
            var allMatches = d.matches || [];
            if (allMatches.length > 0) {
                detailsHtml += '<div style="margin-top: 12px; border-top: 1px dashed rgba(255,255,255,0.1); padding-top: 16px;">';
                var playoffsMatches = allMatches.filter(function(m){ return m.stage !== 'group'; });
                if (playoffsMatches.length > 0 && typeof renderOlympicBracketTree === 'function') {
                    detailsHtml += '<div style="font-size: 13px; font-weight: 800; color: var(--accent-amber); margin: 16px 0 4px 0; text-transform: uppercase; text-align: center;">Дерево турнира</div>';
                    detailsHtml += renderOlympicBracketTree(playoffsMatches);
                }
                if (playoffsMatches.length > 0) {
                        playoffsMatches.sort(function(a, b) {
                            var rank = function(m) {
                              if (m.stage === 'olympic_r32') return 0;
                              if (m.stage === 'olympic_r16') return 1;
                              if (m.stage === 'quarter' || m.stage === 'olympic_q') return 2;
                              if (m.stage === 'semi') return 3;
                              if (m.id === 'third') return 4;
                              return 5;
                            };
                            return rank(a) - rank(b);
                        });

                        detailsHtml += '<div style="font-size: 14px; font-weight: 800; color: var(--accent-sky); margin: 24px 0 12px 0; text-transform: uppercase; letter-spacing: 0.5px; text-align: center;">⚔️ Сетка Плей-Офф:</div>';
                        for(var pmi=0; pmi<playoffsMatches.length; pmi++) {
                            var pm = playoffsMatches[pmi];
                            var stLabel = pm.title ? pm.title.toUpperCase() : (pm.stage === 'quarter' ? '1/4 ФИНАЛА' : (pm.stage === 'semi' ? 'ПОЛУФИНАЛ' : 'ФИНАЛ'));
                            var isP1Win = pm.score1 !== null && pm.score1 > pm.score2;
                            var isP2Win = pm.score1 !== null && pm.score2 > pm.score1;
                            var p1Color = isP1Win ? '#10b981' : '#fff';
                            var p2Color = isP2Win ? '#10b981' : '#fff';
                            var p1Weight = isP1Win ? '800' : '500';
                            var p2Weight = isP2Win ? '800' : '500';
                            var borderColor = pm.id === 'first' ? 'var(--accent-gold)' : (pm.id === 'third' ? '#b45309' : 'rgba(255,255,255,0.1)');

                            detailsHtml += '<div style="background: rgba(0,0,0,0.4); border: 1px solid ' + borderColor + '; border-radius: 10px; padding: 10px; margin-bottom: 8px; box-shadow: inset 0 2px 10px rgba(0,0,0,0.5);">' +
                                '<div style="font-size: 10px; color: var(--text-muted); margin-bottom: 6px; text-align: center; font-weight: 700; letter-spacing: 1px;">' + stLabel + '</div>' +
                                '<div style="display: flex; justify-content: space-between; align-items: center; font-size: 14px;">' +
                                    '<span style="flex: 1; text-align: right; font-weight: ' + p1Weight + '; color: ' + p1Color + '; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">' + cleanHtml(pm.p1Name) + '</span>' +
                                    '<span style="font-weight: 900; background: var(--row-bg); padding: 4px 10px; border-radius: 8px; margin: 0 12px; border: 1px solid rgba(255,255,255,0.05);">' + (pm.score1 !== null ? pm.score1 + ' : ' + pm.score2 : '-') + '</span>' +
                                    '<span style="flex: 1; text-align: left; font-weight: ' + p2Weight + '; color: ' + p2Color + '; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">' + cleanHtml(pm.p2Name) + '</span>' +
                                '</div>' +
                            '</div>';
                        }
                    }
                    
                    var groupMatches = allMatches.filter(function(m){ return m.stage === 'group'; });
                    if (groupMatches.length > 0) {
                        detailsHtml += '<div style="font-size: 12px; font-weight: 700; color: var(--text-muted); margin: 24px 0 10px 0; text-transform: uppercase; text-align: center;">📋 Матчи группового этапа:</div>';
                        for(var mi=0; mi<groupMatches.length; mi++) {
                            var m = groupMatches[mi];
                            var mgIsP1Win = m.score1 !== null && m.score1 > m.score2;
                            var mgIsP2Win = m.score1 !== null && m.score2 > m.score1;
                            var numStr = m.orderNum ? ('#' + m.orderNum + ' ') : '';

                            detailsHtml += '<div style="display: flex; justify-content: space-between; align-items: center; font-size: 12px; background: var(--list-bg); padding: 8px 12px; border-radius: 8px; margin-bottom: 4px; border: 1px solid rgba(255,255,255,0.02);">' +
                                           '<span style="font-size: 10px; color: var(--text-muted); margin-right: 6px;">' + numStr + '</span>' +
                                           '<span style="flex: 1; text-align: right; font-weight: ' + (mgIsP1Win ? '700' : 'normal') + '; color: ' + (mgIsP1Win ? '#10b981' : 'var(--text-muted)') + '; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">' + cleanHtml(m.p1Name) + '</span>' +
                                           '<b style="margin: 0 12px; color: #fff; font-size: 13px; background: rgba(0,0,0,0.3); padding: 2px 8px; border-radius: 4px;">' + (m.score1 !== null ? m.score1 + ':' + m.score2 : 'vs') + '</b>' +
                                           '<span style="flex: 1; text-align: left; font-weight: ' + (mgIsP2Win ? '700' : 'normal') + '; color: ' + (mgIsP2Win ? '#10b981' : 'var(--text-muted)') + '; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">' + cleanHtml(m.p2Name) + '</span></div>';
                        }
                    }
                detailsHtml += '</div>';
            }

            archiveHtml += '<div class="card" style="border-color: var(--card-border); opacity: 0.9;">' +
                           '<div style="display: flex; justify-content: space-between; align-items: flex-start;">' +
                                '<div><div style="font-size: 15px; font-weight: 700; color: var(--text-muted);">' + cleanHtml(d.title) + '</div><div style="font-size: 12px; color: var(--text-muted); margin-bottom: 6px;">' + (d.dateStr || '') + '</div></div>' +
                                '<button class="btn btn-plan" style="font-size: 12px; width: auto; padding: 7px 12px; min-height: 34px;" onclick="toggleArchiveTour(\''+escapeJS(id)+'\')">' + ico('icon-folder') + ' История</button>' +
                           '</div>' +
                           '<div style="display: flex; flex-direction: column; gap: 4px; font-size: 13px; margin-top: 8px;">' +
                                '<div style="color: var(--accent-gold);">🥇 <span class="clickable-name" onclick="showUserInfoModal(\''+escapeJS(goldUid)+'\')">' + cleanHtml(goldName) + '</span></div>' +
                                '<div style="color: var(--text-muted);">🥈 <span class="clickable-name" onclick="showUserInfoModal(\''+escapeJS(silverUid)+'\')">' + cleanHtml(silverName) + '</span></div>' +
                                '<div style="color: #b45309;">🥉 <span class="clickable-name" onclick="showUserInfoModal(\''+escapeJS(bronzeUid)+'\')">' + cleanHtml(bronzeName) + '</span></div>' +
                           '</div>' +
                           '<div id="archive-details-' + id + '" style="display: none;">' + detailsHtml + '</div>' +
                           adminActionHtml + '</div>';
            return;
          }

          var content = '', buttonsHtml = '';
          var tablesCnt = d.tablesCount || 2;
          var queueMap = getTournamentQueueMap(d.matches || [], tablesCnt);

          if (d.status === 'registration') {
            var checkedInCount = parts.filter(function(p) { return !!(p && p.checkedIn); }).length;
            var myPartObj = myUid ? parts.find(function(p) { return p && p.uid === myUid; }) : null;
            var pListItems = [];
            for(var j=0; j<parts.length; j++) {
              var pj = parts[j];
              var mark = pj.checkedIn
                ? '<span title="Подтверждён на месте" style="color:#34d399; font-weight:900;">✅</span> '
                : '<span title="Предварительная запись" style="opacity:0.65;">⏳</span> ';
              pListItems.push(mark + '<span class="clickable-name" style="' + (pj.checkedIn ? 'color:#f8fafc;' : 'opacity:0.75;') + '" onclick="showUserInfoModal(\''+escapeJS(pj.uid)+'\')">' + cleanHtml(pj.name) + '</span>');
            }
            var pList = pListItems.length > 0 ? pListItems.join(', ') : 'Пока никто не записался';
            var isBarReg = !!(d.isBarLogo || (d.tablesCount >= 5) || /(bla\s*bla|бла\s*бла|бар|чвч)/i.test((d.title || '') + ' ' + (d.desc || '')));
            content = '<div style="font-size: 12px; color: var(--text-muted); margin-top: 8px; line-height: 1.6;"><b>Участники (✅ на месте: ' + checkedInCount + ' из ' + parts.length + '):</b> ' + pList + '</div>' +
              (myPartObj ? ('<div style="font-size: 11px; margin-top: 6px; padding: 6px 10px; border-radius: 8px; font-weight: 700; ' + (myPartObj.checkedIn ? 'background:rgba(16,185,129,0.14); border:1px solid rgba(52,211,153,0.4); color:#34d399;">✅ Ваше участие подтверждено на месте!' : 'background:rgba(245,158,11,0.12); border:1px solid rgba(251,191,36,0.35); color:#fde68a;">⏳ Предварительная запись — в день турнира отсканируйте QR-код на ТВ в зале для подтверждения') + '</div>') : '');
            if (myUid) {
              buttonsHtml += isPart
                ? '<button class="btn btn-leave" style="flex: 1; padding: 8px 12px; font-size: 12px;" onclick="leaveTournament(\''+escapeJS(id)+'\')">Отказаться</button>'
                : '<button class="btn btn-join" style="flex: 1; padding: 8px 12px; font-size: 12px;" onclick="joinTournament(\''+escapeJS(id)+'\', \''+escapeJS(cleanHtml(d.title))+'\', false)">Участвовать</button>';
            } else {
              buttonsHtml += '<button class="btn btn-join" style="flex: 1; padding: 8px 12px; font-size: 12px;" onclick="openGuestTourModal(\''+escapeJS(id)+'\', \''+escapeJS(cleanHtml(d.title))+'\', ' + (isBarReg ? 'true' : 'false') + ')">Участвовать (Гость / Вход)</button>';
            }
            if (isAdmin) {
              var pCnt = parts.length;
              var recFormat = checkedInCount >= 41 ? 'olympic' : (checkedInCount >= 29 ? 'groups8' : (checkedInCount >= 15 ? 'groups4' : (checkedInCount >= 4 ? 'smart' : '')));
              var recBadge = '<span class="tour-format-rec-badge">Оптимально</span>';
              buttonsHtml += '</div><div class="tour-admin-panel">' +
                '<div class="tour-admin-head"><span>⚙️ Управление турниром</span><span class="tour-admin-count-pill">✅ На месте: ' + checkedInCount + ' / ' + pCnt + '</span></div>' +
                '<div class="tour-admin-quick">' +
                  '<button type="button" class="btn btn-plan" onclick="openTourPlayersModal(\''+escapeJS(id)+'\')">' + ico('icon-users') + ' Состав (' + checkedInCount + '/' + pCnt + ')</button>' +
                  '<button type="button" class="btn btn-plan" onclick="copyTourJoinLink(\''+escapeJS(id)+'\')">🔗 Ссылка на запись</button>' +
                '</div>' +
                '<div style="font-size:11px; font-weight:700; color:var(--text-muted); margin-top:2px;">Запуск сетки (берутся только ✅ подтверждённые на месте):</div>' +
                '<div class="tour-format-grid">' +
                  '<button type="button" class="tour-format-btn" onclick="startTournament(\''+escapeJS(id)+'\', \'random\')">' +
                    '<div class="tour-format-title"><span>🎲 2 группы (случайно)</span></div>' +
                    '<div class="tour-format-sub">На 8–14 чел. • ~1.5–2 ч • выход в Топ-4/8</div>' +
                  '</button>' +
                  '<button type="button" class="tour-format-btn' + (recFormat === 'smart' ? ' is-recommended' : '') + '" onclick="startTournament(\''+escapeJS(id)+'\', \'smart\')">' +
                    '<div class="tour-format-title"><span>📊 2 группы (по Эло)</span>' + (recFormat === 'smart' ? recBadge : '') + '</div>' +
                    '<div class="tour-format-sub">На 8–14 чел. • ~1.5–2 ч • посев змейкой</div>' +
                  '</button>' +
                  '<button type="button" class="tour-format-btn' + (recFormat === 'groups4' ? ' is-recommended' : '') + '" onclick="startTournament(\''+escapeJS(id)+'\', \'groups4\')">' +
                    '<div class="tour-format-title"><span>🏆 4 группы (Топ-8)</span>' + (recFormat === 'groups4' ? recBadge : '') + '</div>' +
                    '<div class="tour-format-sub">На 15–28 чел. • ~1.5–2.5 ч • по 2 лучших в 1/4</div>' +
                  '</button>' +
                  '<button type="button" class="tour-format-btn' + (recFormat === 'groups8' ? ' is-recommended' : '') + '" onclick="startTournament(\''+escapeJS(id)+'\', \'groups8\')">' +
                    '<div class="tour-format-title"><span>🔥 8 групп (Топ-16)</span>' + (recFormat === 'groups8' ? recBadge : '') + '</div>' +
                    '<div class="tour-format-sub">На 29–40 чел. • ~2–3 ч • по 2 лучших в 1/8</div>' +
                  '</button>' +
                  '<button type="button" class="tour-format-btn tour-format-wide' + (recFormat === 'olympic' ? ' is-recommended' : '') + '" onclick="startTournament(\''+escapeJS(id)+'\', \'olympic\')">' +
                    '<div class="tour-format-title"><span>⚔️ Олимпийка (розыгрыш всех мест)</span>' + (recFormat === 'olympic' ? recBadge : '') + '</div>' +
                    '<div class="tour-format-sub">На 41–50+ чел. • ~2.5–3 ч • без групп, каждый играет за своё итоговое место</div>' +
                  '</button>' +
                '</div>' +
              '</div><div style="display:none;">';
            }
          } 
          else if (d.status === 'olympic') {
            var curRound = d.olympicRound || 1;
            var pools = d.olympicPools || [];
            var curMatches = d.matches ? d.matches.filter(function(m) { return (m.olympicRound || 1) === curRound; }) : [];
            var isAllMatchesDone = curMatches.every(function(m) { return m.score1 !== null; });

            content += '<div class="olympic-round-header"><span>🏆 Олимпийка — Раунд ' + curRound + '</span><span class="olympic-bo5-badge">1/2 И ФИНАЛЫ: ДО 3 ПОБЕД • ОСТАЛЬНЫЕ: ДО 2</span></div>';

            for (var plIdx = 0; plIdx < pools.length; plIdx++) {
              var pl = pools[plIdx];
              var plMatches = curMatches.filter(function(m) { return m.poolFrom === pl.placeFrom; });
              var boBadge = pl.bo === 5 ? 'ДО 3 ПОБЕД' : 'ДО 2 ПОБЕД';
              content += '<div style="font-size: 12px; font-weight: 800; color: ' + (pl.placeFrom === 1 ? 'var(--accent-gold)' : 'var(--accent-sky)') + '; margin: 10px 0 4px 0; display: flex; justify-content: space-between;"><span>' + cleanHtml(pl.title) + '</span><span style="font-size: 10px; opacity: 0.8;">' + boBadge + '</span></div>';
              if (plMatches.length > 0) {
                content += renderMatchList(plMatches, id, false, queueMap);
              }
              if (pl.byes && pl.byes.length > 0) {
                var byeNames = pl.byes.map(function(b) { return cleanHtml(b.name); }).join(', ');
                content += '<div style="font-size: 11px; color: var(--text-muted); margin-top: 4px; padding: 6px 10px; background: var(--row-bg); border-radius: 8px; border: 1px dashed var(--card-border);">Автопроход (BYE): <b>' + byeNames + '</b></div>';
              }
            }

            if (d.olympicStandings && d.olympicStandings.length > 0) {
              var stRows = d.olympicStandings.slice().sort(function(a, b) { return a.place - b.place; }).map(function(s) {
                return '<div style="display:flex; justify-content:space-between; font-size:12px; padding:3px 0; border-bottom:1px solid rgba(255,255,255,0.04);"><span><b>' + s.place + ' место</b></span><span>' + cleanHtml(s.name) + '</span></div>';
              }).join('');
              content += '<div style="margin-top:10px; background:var(--row-bg); padding:10px; border-radius:10px; border:1px solid var(--card-border);"><div style="font-size:11px; font-weight:800; color:var(--accent-green); margin-bottom:4px; text-transform:uppercase;">Распределённые места:</div>' + stRows + '</div>';
            }

            content += buildTournamentSummaryHtml(d);
            if (typeof renderOlympicBracketTree === 'function' && d.matches && d.matches.length > 0) {
              content += renderOlympicBracketTree(d.matches);
            }
            var hasMoreToPlay = pools.some(function(pl) { return pl.playersCount > 2; });
            if (isAdmin && isAllMatchesDone && curMatches.length > 0) {
              if (hasMoreToPlay) {
                adminActionHtml = '<button class="btn btn-join" style="padding: 9px 12px; margin-top: 10px; width: 100%; font-size: 12px;" onclick="advanceOlympicRound(\''+escapeJS(id)+'\')">Сформировать следующий раунд</button>' + adminActionHtml;
              } else {
                adminActionHtml = '<button class="btn btn-join" style="padding: 9px 12px; margin-top: 10px; width: 100%; font-size: 12px;" onclick="completeTournament(\''+escapeJS(id)+'\')">Завершить турнир</button>' + adminActionHtml;
              }
            }
          } 
          else if (d.status === 'active') {
            var gKeysAct = d.groups ? Object.keys(d.groups).sort().filter(function(k) { return (d.groups[k] || []).length > 0; }) : [];
            content += '<div class="tour-groups-grid">' + gKeysAct.map(function(k) { return renderGroupTable(d.groups[k], k); }).join('') + '</div>';
            
            var groupMatches = d.matches ? d.matches.filter(function(m) { return m.stage === 'group'; }).slice() : [];
            groupMatches.sort(function(a, b) { return (a.orderNum || 0) - (b.orderNum || 0); });

            var tablesLabel = tablesCnt === 5 ? '5 СТОЛОВ' : (tablesCnt + ' СТОЛА');
            content += '<div style="font-size: 13px; font-weight: 800; color: var(--accent-green); margin: 14px 0 8px 0; display: flex; justify-content: space-between; align-items: center;"><span>⚡ Очередь матчей (До 2 побед)</span><span style="font-size: 10px; color: var(--text-muted); font-weight: 600;">' + tablesLabel + '</span></div>';
            content += renderMatchList(groupMatches, id, false, queueMap);
            content += buildTournamentSummaryHtml(d);
            
            var isUnfinishedGroups = false; for(var k=0; k<groupMatches.length; k++) { if (groupMatches[k].score1 === null) isUnfinishedGroups = true; }
            var nextStageBtnText = gKeysAct.length === 8 ? 'Сформировать 1/8 Финала (Топ-16)' : (gKeysAct.length === 4 || ((d.groups.A||[]).length >= 4 && (d.groups.B||[]).length >= 4) ? 'Сформировать 1/4 Финала (Топ-8)' : 'Сформировать 1/2 Финала (Топ-4)');
            if (isAdmin && groupMatches.length > 0 && !isUnfinishedGroups) { adminActionHtml = '<button class="btn-join" style="background: var(--accent-purple); padding: 8px; margin-top: 12px; width: 100%;" onclick="generatePlayoffs(\''+escapeJS(id)+'\')">' + nextStageBtnText + '</button>' + adminActionHtml; }
          }
          else if (d.status === 'round16') {
            content += '<div style="font-size: 13px; font-weight: 800; color: var(--accent-sky); margin: 12px 0 6px 0; display: flex; justify-content: space-between; align-items: center;"><span>⚔️ 1/8 Финала (Топ-16)</span><span style="font-size: 10px; color: var(--text-muted);">ДО 2 ПОБЕД</span></div>';
            var r16Matches = d.matches ? d.matches.filter(function(m) { return m.stage === 'round16'; }) : [];
            content += renderMatchList(r16Matches, id, true, queueMap);
            content += buildTournamentSummaryHtml(d);

            var isUnfinishedR16 = false; for(var r16i=0; r16i<r16Matches.length; r16i++) { if (r16Matches[r16i].score1 === null) isUnfinishedR16 = true; }
            if (isAdmin && r16Matches.length > 0 && !isUnfinishedR16) { adminActionHtml = '<button class="btn-join" style="background: var(--accent-purple); padding: 8px; margin-top: 12px; width: 100%;" onclick="generateQuartersFromRound16(\''+escapeJS(id)+'\')">Сформировать 1/4 Финала</button>' + adminActionHtml; }
          }
          else if (d.status === 'quarters') {
            content += '<div style="font-size: 13px; font-weight: 800; color: var(--accent-sky); margin: 12px 0 6px 0; display: flex; justify-content: space-between; align-items: center;"><span>⚔️ 1/4 Финала (Плей-офф)</span><span style="font-size: 10px; color: var(--text-muted);">ДО 2 ПОБЕД</span></div>';
            var qfMatches = d.matches ? d.matches.filter(function(m) { return m.stage === 'quarter'; }) : [];
            content += renderMatchList(qfMatches, id, true, queueMap);
            content += buildTournamentSummaryHtml(d);

            var isUnfinishedQfs = false; for(var q=0; q<qfMatches.length; q++) { if (qfMatches[q].score1 === null) isUnfinishedQfs = true; }
            if (isAdmin && qfMatches.length > 0 && !isUnfinishedQfs) { adminActionHtml = '<button class="btn-join" style="background: var(--accent-purple); padding: 8px; margin-top: 12px; width: 100%;" onclick="generateSemisFromQuarters(\''+escapeJS(id)+'\')">Сформировать 1/2 Финала</button>' + adminActionHtml; }
          }
          else if (d.status === 'playoffs') {
            content += '<div style="font-size: 13px; font-weight: 800; color: var(--accent-purple); margin: 12px 0 6px 0; display: flex; justify-content: space-between; align-items: center;"><span>🔥 1/2 Финала (Полуфиналы)</span><span style="font-size: 10px; color: var(--text-muted);">ДО 3 ПОБЕД</span></div>';
            var semiMatches = d.matches ? d.matches.filter(function(m) { return m.stage === 'semi'; }) : []; 
            content += renderMatchList(semiMatches, id, true, queueMap);
            content += buildTournamentSummaryHtml(d);
            
            var isUnfinishedSemis = false; for(var l=0; l<semiMatches.length; l++) { if (semiMatches[l].score1 === null) isUnfinishedSemis = true; }
            if (isAdmin && semiMatches.length > 0 && !isUnfinishedSemis) { adminActionHtml = '<button class="btn-join" style="background: var(--accent-gold); color: #0b1120; padding: 8px; margin-top: 12px; width: 100%;" onclick="generateFinals(\''+escapeJS(id)+'\')">Создать Финалы</button>' + adminActionHtml; }
          }
          else if (d.status === 'finals') {
            content += '<div style="font-size: 13px; font-weight: 800; color: var(--accent-gold); margin: 12px 0 6px 0; display: flex; justify-content: space-between; align-items: center;"><span>🏆 Финалы</span><span style="font-size: 10px; color: var(--text-muted);">ДО 3 ПОБЕД</span></div>';
            var finalMatches = d.matches ? d.matches.filter(function(m) { return m.stage === 'final'; }) : []; 
            content += renderMatchList(finalMatches, id, true, queueMap);
            content += buildTournamentSummaryHtml(d);
            
            var isUnfinishedFinals = false; for(var x=0; x<finalMatches.length; x++) { if (finalMatches[x].score1 === null) isUnfinishedFinals = true; }
            if (isAdmin && finalMatches.length > 0 && !isUnfinishedFinals) { adminActionHtml = '<button class="btn-join" style="background: var(--accent-green); padding: 8px; margin-top: 12px; width: 100%;" onclick="completeTournament(\''+escapeJS(id)+'\')">Завершить турнир</button>' + adminActionHtml; }
          }

          var dDesc = d.desc ? '<div style="font-size: 13px; margin-top: 4px; white-space: pre-wrap;">' + cleanHtml(d.desc) + '</div>' : '';
          var isBarTour = !!(d.isBarLogo || (d.tablesCount >= 5) || /(bla\s*bla|бла\s*бла|бар|чвч)/i.test((d.title || '') + ' ' + (d.desc || '')));
          var tourLogoHtml = isBarTour ? '<img src="assets/blablabar-logo.webp?v=2" alt="ЧВЧ" style="width:38px; height:38px; border-radius:50%; object-fit:cover; box-shadow:0 0 12px rgba(56,189,248,0.28), 0 2px 8px rgba(0,0,0,0.4); flex-shrink:0;" onerror="this.style.display=\'none\'">' : '';
          var tvBtnHtml = isAdmin ? '<a href="tv.html?id=' + encodeURIComponent(id) + '" target="_blank" rel="noopener" style="display:inline-flex; align-items:center; gap:5px; padding:5px 10px; border-radius:8px; background:rgba(56,189,248,0.14); border:1px solid rgba(56,189,248,0.4); color:#38bdf8; font-size:11px; font-weight:700; text-decoration:none;">📺 ТВ-экран</a>' : '';
          var shareInviteBtnHtml = '<button type="button" class="btn-share-tour" onclick="shareTournamentInvite(\''+escapeJS(id)+'\', \''+escapeJS(d.title || 'Турнир')+'\')">📤 Пригласить</button>';
          activeHtml += '<div class="card" data-tour-id="' + cleanHtml(id) + '" style="border-color: var(--accent-amber);"><div style="display: flex; justify-content: space-between; align-items: center; gap: 10px;"><div style="display:flex; align-items:center; gap:10px; min-width:0;">' + tourLogoHtml + '<div style="font-size: 16px; font-weight: 700; color: var(--accent-amber);">' + cleanHtml(d.title) + '</div></div><div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">' + tvBtnHtml + '<div style="font-size: 12px; color: var(--text-muted);">' + (d.dateStr || '') + '</div></div></div>' + dDesc + content + '<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; align-items: center;"><button class="score-btn ' + (isLiked ? 'active' : '') + '" style="width: 50px; padding: 6px; font-size: 12px;" onclick="toggleTourReaction(\''+escapeJS(id)+'\', \'like\')">👍 ' + likes.length + '</button><button class="score-btn ' + (isDisliked ? 'active' : '') + '" style="width: 50px; padding: 6px; font-size: 12px;" onclick="toggleTourReaction(\''+escapeJS(id)+'\', \'dislike\')">👎 ' + dislikes.length + '</button>' + shareInviteBtnHtml + buttonsHtml + '</div>' + adminActionHtml + '</div>';
        } catch (err) {
          console.error('Ошибка рендера турнира:', doc.id, err);
          if (isAdmin) {
            activeHtml += '<div class="card" style="border-color: #ef4444; border-width: 2px;"><div style="color: #ef4444; font-weight: bold; font-size: 14px;">⚠️ Сбой в данных турнира</div><div style="font-size: 11px; color: var(--text-muted);">Этот турнир поврежден. Остальная система работает нормально. Нажмите кнопку ниже, чтобы принудительно удалить сбойный турнир из базы.</div><button class="btn-leave" style="color: #ef4444; border-color: #ef4444; margin-top: 8px;" onclick="deleteTournament(\''+escapeJS(doc.id)+'\')">🗑 Принудительно удалить</button></div>';
          }
        }
      });
      if(activeEl) activeEl.innerHTML = activeHtml || '<span class="empty-note">Пока нет активных турниров</span>';
      if(archiveEl) archiveEl.innerHTML = archiveHtml || '<span class="empty-note">Архив пуст</span>';

      if (window.__pendingJoinTourId && !window.__pendingJoinHandled) {
        var targetTourDoc = null;
        snap.forEach(function(docItem) {
          if (docItem.id === window.__pendingJoinTourId) targetTourDoc = docItem;
        });
        if (targetTourDoc) {
          window.__pendingJoinHandled = true;
          try {
            if (window.history && window.history.replaceState) {
              var cleanUrl = new URL(window.location.href);
              cleanUrl.searchParams.delete('joinTour');
              cleanUrl.searchParams.delete('checkin');
              window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
            }
          } catch (e) {}
          var td = targetTourDoc.data() || {};
          var isBarT = !!(td.isBarLogo || (td.tablesCount >= 5) || /(bla\s*bla|бла\s*бла|бар|чвч)/i.test((td.title || '') + ' ' + (td.desc || '')));
          var isCheckinScan = !!window.__pendingJoinCheckin;
          if (td.status === 'registration') {
            if (myUid) {
              var existingPart = (td.participants || []).find(function(p) { return p && p.uid === myUid; });
              window.__pendingJoinTourId = '';
              window.__pendingJoinCheckin = false;
              var safeTourTitle = cleanHtml(td.title || 'Турнир');
              var safeTourDate = td.dateStr ? ('<div style="font-size:12px; color:var(--text-muted); margin-top:4px;">📅 ' + cleanHtml(td.dateStr) + '</div>') : '';

              if (existingPart && existingPart.checkedIn) {
                if (typeof customAlert === 'function') customAlert('✅ Ваше участие в турнире «' + safeTourTitle + '» уже подтверждено! Вы отмечены на месте.');
              } else if (existingPart && isCheckinScan) {
                if (typeof openConfirmModal === 'function') {
                  var cBtn = document.querySelector('#confirm-modal .btn-join');
                  var cTitle = document.querySelector('#confirm-modal h3');
                  var cBox = document.querySelector('#confirm-modal .modal-box');
                  if (cBtn) { cBtn.innerText = '✅ Я на месте, подтвердить'; cBtn.style.background = '#059669'; }
                  if (cTitle) { cTitle.innerText = 'Подтверждение на месте'; cTitle.style.color = '#34d399'; }
                  if (cBox) { cBox.style.borderColor = '#10b981'; }
                  openConfirmModal(
                    'Вы уже в списке турнира <b>«' + safeTourTitle + '»</b>.<br><br>Подтвердите, что вы на месте, чтобы попасть в жеребьёвку и группы!' + safeTourDate,
                    function() {
                      joinTournament(targetTourDoc.id, safeTourTitle, true);
                      if (typeof customAlert === 'function') customAlert('✅ Участие подтверждено! Вы в основном списке на месте.');
                    }
                  );
                } else {
                  joinTournament(targetTourDoc.id, safeTourTitle, true);
                }
              } else if (existingPart) {
                if (typeof customAlert === 'function') customAlert('Вы уже предварительно записаны на турнир «' + safeTourTitle + '».<br><br><span style="font-size:12px; color:var(--text-muted);">В день турнира отсканируйте QR-код на ТВ-экране в зале, чтобы подтвердить участие.</span>');
              } else {
                if (typeof openConfirmModal === 'function') {
                  var cBtn2 = document.querySelector('#confirm-modal .btn-join');
                  var cTitle2 = document.querySelector('#confirm-modal h3');
                  var cBox2 = document.querySelector('#confirm-modal .modal-box');
                  if (cBtn2) { cBtn2.innerText = isCheckinScan ? '✅ Записаться (я на месте)' : 'Записаться на турнир'; cBtn2.style.background = '#059669'; }
                  if (cTitle2) { cTitle2.innerText = isCheckinScan ? 'Регистрация на месте' : 'Предварительная запись'; cTitle2.style.color = '#34d399'; }
                  if (cBox2) { cBox2.style.borderColor = '#10b981'; }
                  openConfirmModal(
                    (isCheckinScan
                      ? 'Записаться и сразу подтвердить участие на месте в турнире <b>«' + safeTourTitle + '»</b>?'
                      : 'Записаться на турнир <b>«' + safeTourTitle + '»</b>?<br><span style="font-size:11px; color:var(--text-muted);">В день турнира нужно будет подтвердить присутствие по QR-коду на ТВ.</span>') + safeTourDate,
                    function() {
                      joinTournament(targetTourDoc.id, safeTourTitle, isCheckinScan);
                      if (typeof customAlert === 'function') {
                        customAlert(isCheckinScan
                          ? ('✅ Вы записаны и подтвердили участие на месте в турнире «' + safeTourTitle + '»!')
                          : ('✅ Вы записаны на турнир «' + safeTourTitle + '»! Не забудьте подтвердить присутствие по QR на ТВ в день турнира.'));
                      }
                    }
                  );
                } else {
                  joinTournament(targetTourDoc.id, safeTourTitle, isCheckinScan);
                }
              }
            } else {
              openGuestTourModal(targetTourDoc.id, td.title || 'Турнир', isBarT);
            }
          } else {
            window.__pendingJoinTourId = '';
            window.__pendingJoinCheckin = false;
          }
        }
      }
    } catch(e) {}
  });
}
window.toggleArchiveTour = function(id) {
    var el = document.getElementById('archive-details-' + id);
    if (!el) return;
    var isHidden = el.style.display === 'none' || el.style.display === '';
    el.style.display = isHidden ? 'block' : 'none';
    if (typeof vibrate === 'function') vibrate('light');
};

function listenRatings() {
  var listElInit = document.getElementById('rating-list');
  if (listElInit) {
    try {
      var cachedRatingHtml = localStorage.getItem('tt_cache_rating_html_v1');
      if (cachedRatingHtml) listElInit.innerHTML = cachedRatingHtml;
    } catch (e) {}
  }
  db.collection('users').onSnapshot({ includeMetadataChanges: true }, function(snap) {
    var listEl = document.getElementById('rating-list');
    if (!listEl) return;
    if (snap.empty) { listEl.innerHTML = '<span class="empty-note">Сыграйте первый матч!</span>'; return; }
    
    var users = [];
    var myUid = getVerifiedUserId();
    
    var maxStreak = 0; var streakUid = null;
    var maxMatches = 0; var ironUid = null;

    snap.forEach(function(doc) {
      var d = doc.data();
      if (doc.id.match(/^(tg|google)_/) || d.isVerified) {
        users.push({ uid: doc.id, data: d });
        
        var s = parseInt(d.winStreak, 10) || 0;
        if (s > maxStreak && s >= 3) { maxStreak = s; streakUid = doc.id; }
        
        var m = parseInt(d.matches, 10) || 0;
        if (m > maxMatches && m >= 10) { maxMatches = m; ironUid = doc.id; }
      }
    });

    window.__TT_DYNAMIC_BADGES = window.__TT_DYNAMIC_BADGES || {};
    for (var k in window.__TT_DYNAMIC_BADGES) {
       window.__TT_DYNAMIC_BADGES[k] = window.__TT_DYNAMIC_BADGES[k].filter(function(b) { return b.indexOf('Несокрушимый') === -1 && b.indexOf('Гладиатор') === -1; });
    }
    if (streakUid) {
        window.__TT_DYNAMIC_BADGES[streakUid] = window.__TT_DYNAMIC_BADGES[streakUid] || [];
        window.__TT_DYNAMIC_BADGES[streakUid].push('<span class="platform-badge" style="background: linear-gradient(135deg, #ef4444 0%, #991b1b 100%); color: #fff; border:none; box-shadow: 0 0 8px rgba(239,68,68,0.5); cursor: pointer;" onclick="showBadgeInfo(\'🔥 Несокрушимый\')">🔥 Несокрушимый (' + maxStreak + ')</span>');
    }
    if (ironUid) {
        window.__TT_DYNAMIC_BADGES[ironUid] = window.__TT_DYNAMIC_BADGES[ironUid] || [];
        window.__TT_DYNAMIC_BADGES[ironUid].push('<span class="platform-badge" style="background: linear-gradient(135deg, #64748b 0%, #334155 100%); color: #fff; border:none; cursor: pointer;" onclick="showBadgeInfo(\'⚔️ Гладиатор\')">⚔️ Гладиатор</span>');
    }

    users.sort(function(a, b) { return (parseInt(b.data.elo, 10) || 1000) - (parseInt(a.data.elo, 10) || 1000); });

    var html = '', rank = 1;
    users.forEach(function(item) {
      try {
        var d = item.data;
        var docId = item.uid;
        if (docId === myUid) { 
            var currentTm = currentUserProfile.totalMinutes || 0;
            for(var pk in d) currentUserProfile[pk] = d[pk];
            currentUserProfile.totalMinutes = currentTm;
        }
        var rankClass = rank <= 3 ? 'leader-rank-' + rank : '';
        var medalColors = { 1: '#fbbf24', 2: '#cbd5e1', 3: '#d97706' };
        var medal = rank <= 3
          ? (typeof ttIcon === 'function' ? '<span style="color:' + medalColors[rank] + ';display:inline-flex;align-items:center;">' + ttIcon('icon-medal') + '</span>' : (rank + '.'))
          : (rank + '.');
        var wins = parseInt(d.wins, 10) || 0;
        var losses = parseInt(d.losses, 10) || 0;
        var matches = parseInt(d.matches, 10) || 0;
        var winrate = matches > 0 ? Math.round((wins / matches) * 100) : 0;
        var adminBadgeHTML = (typeof ADMIN_UIDS !== 'undefined' && ADMIN_UIDS.indexOf(docId) !== -1) ? '<span class="platform-badge badge-admin" style="cursor: pointer;" onclick="showBadgeInfo(\'Админ ⭐\')">Админ ⭐</span>' : '';
        var customBadge = typeof getCustomBadge === 'function' ? getCustomBadge(docId) : '';
        var customTagBadge = d.customTag ? '<span class="platform-badge" style="background: linear-gradient(135deg, #0f172a 0%, #000000 100%); color: #10b981; border: 1px solid #10b981; margin-left: 4px; box-shadow: 0 0 10px rgba(16, 185, 129, 0.5); cursor: pointer;" onclick="showBadgeInfo(\'' + cleanHtml(d.customTag) + '\')">' + cleanHtml(d.customTag) + '</span>' : '';

        var rttfText = d.rttf ? ' • РТТФ ' + d.rttf : '';
        var streakHtml = (d.winStreak && d.winStreak >= 3) ? '<span class="streak-fire" title="Серия побед"> • ' + d.winStreak + ' побед</span>' : '';
        var deltaNum = parseInt(d.lastEloDelta, 10) || 0;
        var deltaHtml = deltaNum ? (deltaNum > 0 ? '<span class="elo-delta elo-up">+' + deltaNum + '</span>' : '<span class="elo-delta elo-down">' + deltaNum + '</span>') : '';
        var avatarNode = d.avatarSvg || '<svg class="tt-icon" style="width:18px;height:18px;color:var(--text-muted);"><use href="#icon-nav-profile"></use></svg>';
        var statusMarkup = typeof getPlayerStatusHtml === 'function' ? getPlayerStatusHtml(parseInt(d.elo, 10) || 1000) : (typeof getPlayerStatus === 'function' ? getPlayerStatus(parseInt(d.elo, 10) || 1000) : 'Игрок');

        html += '<div class="leader-row leader-row-clickable" onclick="showUserInfoModal(\'' + escapeJS(docId) + '\')">' +
                  '<div class="leader-left">' +
                    '<span class="leader-rank ' + rankClass + '">' + medal + '</span>' +
                    '<div class="mini-avatar">' + avatarNode + '</div>' +
                    '<div class="leader-info-col">' +
                      '<div class="leader-name-line"><b class="leader-name-text">' + cleanHtml(d.name) + '</b></div>' +
                      '<div class="player-status-tag">' + statusMarkup + rttfText + streakHtml + '</div>' +
                    '</div>' +
                  '</div>' +
                  '<div class="leader-right-col">' +
                    '<div class="leader-score-line"><span class="rating-score">' + (parseInt(d.elo, 10) || 1000) + '</span>' + deltaHtml + '</div>' +
                    '<span class="leader-sub-stat">' + wins + 'В – ' + losses + 'П • ' + winrate + '%</span>' +
                  '</div>' +
                '</div>';

        rank++;
      } catch(e) {}
    });
    listEl.innerHTML = html || '<span class="empty-note">Сыграйте первый матч!</span>';
    if (html) {
      try { localStorage.setItem('tt_cache_rating_html_v1', html); } catch (e) {}
    }
    
    if (typeof updateProfileDisplay === 'function') updateProfileDisplay(); 
  }, function(err) {});
}

function listenLeaderboard() {
  db.collection('leaderboard').onSnapshot(function(leadSnap) {
    var listEl = document.getElementById('leaderboard-list');
    if (!listEl) return;
    
    if (leadSnap.empty) { 
        listEl.innerHTML = '<span class="empty-note">Статистика по времени пока собирается...</span>'; 
        return; 
    }

    db.collection('users').get().then(function(usersSnap) {
        var usersMap = {};
        usersSnap.forEach(function(uDoc) {
            usersMap[uDoc.id] = uDoc.data();
        });

        var items = [];
        leadSnap.forEach(function(doc) {
            var uid = doc.id;
            var lData = doc.data() || {};
            var uData = usersMap[uid]; 
            
            if (uData && (uid.match(/^(tg|google)_/) || uData.isVerified)) {
                items.push({ 
                    uid: uid, 
                    totalMinutes: lData.totalMinutes || 0,
                    name: uData.name || 'Игрок',
                    elo: uData.elo || 1000,
                    customTag: uData.customTag || '',
                    avatarSvg: uData.avatarSvg || '' // Добавили извлечение аватара
                });
            }
        });

        items.sort(function(a, b) { return b.totalMinutes - a.totalMinutes; });

        window.__TT_DYNAMIC_BADGES = window.__TT_DYNAMIC_BADGES || {};
        for (var k in window.__TT_DYNAMIC_BADGES) {
           window.__TT_DYNAMIC_BADGES[k] = window.__TT_DYNAMIC_BADGES[k].filter(function(b) { return b.indexOf('Король стола') === -1; });
        }
        if (items.length > 0 && items[0].totalMinutes > 0) {
            var kingUid = items[0].uid;
            window.__TT_DYNAMIC_BADGES[kingUid] = window.__TT_DYNAMIC_BADGES[kingUid] || [];
            window.__TT_DYNAMIC_BADGES[kingUid].push('<span class="platform-badge" style="background: linear-gradient(135deg, #fbbf24 0%, #d97706 100%); color: #000; border:none; box-shadow: 0 0 8px rgba(245,158,11,0.5); cursor: pointer;" onclick="showBadgeInfo(\'👑 Король стола\')">👑 Король стола</span>');
        }

        var html = '', rank = 1;
        items.forEach(function(item) {
          try {
            var docId = item.uid;
            var totalMins = item.totalMinutes;
            var hoursFormatted = (totalMins / 60).toFixed(1); 
            
            var rankClass = rank <= 3 ? 'leader-rank-' + rank : '';
            var medalColorsTime = { 1: '#fbbf24', 2: '#cbd5e1', 3: '#d97706' };
            var medal = rank <= 3
              ? (typeof ttIcon === 'function' ? '<span style="color:' + medalColorsTime[rank] + ';display:inline-flex;align-items:center;">' + ttIcon('icon-medal') + '</span>' : (rank + '.'))
              : (rank + '.');
            
            var adminBadgeHTML = (typeof ADMIN_UIDS !== 'undefined' && ADMIN_UIDS.indexOf(docId) !== -1) ? '<span class="platform-badge badge-admin" style="cursor: pointer;" onclick="showBadgeInfo(\'Админ ⭐\')">Админ ⭐</span>' : '';
            var customBadge = typeof getCustomBadge === 'function' ? getCustomBadge(docId) : ''; 
            var customTagBadge = item.customTag ? '<span class="platform-badge" style="background: linear-gradient(135deg, #0f172a 0%, #000000 100%); color: #10b981; border: 1px solid #10b981; margin-left: 4px; box-shadow: 0 0 10px rgba(16, 185, 129, 0.5); cursor: pointer;" onclick="showBadgeInfo(\'' + cleanHtml(item.customTag) + '\')">' + cleanHtml(item.customTag) + '</span>' : '';

            var avatarTimeNode = item.avatarSvg || '<svg class="tt-icon" style="width:18px;height:18px;color:var(--text-muted);"><use href="#icon-nav-profile"></use></svg>';

            html += '<div class="leader-row leader-row-clickable" onclick="showUserInfoModal(\'' + escapeJS(docId) + '\')">' +
                      '<div class="leader-left">' +
                        '<span class="leader-rank ' + rankClass + '">' + medal + '</span>' +
                        '<div class="mini-avatar">' + avatarTimeNode + '</div>' +
                        '<div class="leader-info-col">' +
                          '<div class="leader-name-line"><b class="leader-name-text">' + cleanHtml(item.name) + '</b></div>' +
                          '<div class="player-status-tag">Тренировки за столом</div>' +
                        '</div>' +
                      '</div>' +
                      '<div class="leader-right-col">' +
                        '<div class="leader-score-line"><span class="rating-score" style="color: var(--accent-gold);">' + hoursFormatted + ' ч</span></div>' +
                        '<span class="leader-sub-stat">' + totalMins + ' мин</span>' +
                      '</div>' +
                    '</div>';
            rank++;
          } catch (e) {
              console.error("Ошибка рендера игрока в топ-часов:", e);
          }
        });
        
        listEl.innerHTML = html || '<span class="empty-note">Никто еще не играл</span>';
        if (typeof updateProfileDisplay === 'function') updateProfileDisplay(); 
    }).catch(function(err) { console.error("Ошибка получения users:", err); });
  }, function(err) { console.error("Ошибка слушателя leaderboard:", err); });
}
// ==========================================
// ТОЧКА СТАРТА ПРИЛОЖЕНИЯ И ОТЛОЖЕННАЯ ИНИЦИАЛИЗАЦИЯ
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
  
  // 30 ВРЕДНЫХ СОВЕТОВ В СТИЛЕ ГРИГОРИЯ ОСТЕРА ПРО НАСТОЛЬНЫЙ ТЕННИС
  var ttJokes = [
    "Если Эло рухнул в пропасть,<br>Не спеши искать причин —<br>Крикни громко: «Шар квадратный!»<br>И уйди непобедим.",
    "Если ты в ДК «Востоке»<br>Слил игру со счётом ноль,<br>Улыбнись: «Я поддавался,<br>Чтоб сберечь ваш хрупкий стол!»",
    "Если в сетку бьёшь упрямо<br>Десять раз уже подряд,<br>Заяви, что это «подпись» —<br>Мастер-класс для всех ребят.",
    "Чтобы рейтинг рос как на дрожжах,<br>Не учи крутить топ-спин —<br>Нажимай «Записать победу»<br>В приложении один.",
    "Если мяч попал в ребро и<br>Улетел за горизонт,<br>Спорь до хрипа, что был край и<br>В зал пора нести ремонт.",
    "На подаче прячь свой мячик,<br>Крути финт за спину, в бок.<br>Если скажут: «Не по правилам!» —<br>Отвечай: «Такой урок!»",
    "Коль в «ТТ Топе» все столы<br>Заняты с утра до ночи,<br>Разложи доску на лавке —<br>Пусть завидуют все прочие!",
    "Если дует ветер в парке<br>И сдувает твой накат,<br>Бей со всей пролетарской дури —<br>Пусть летит в ближайший сад.",
    "Никогда не клей накладку<br>На нормальный свежий клей.<br>Мажь сгущёнкой или мёдом —<br>Так кручение сильней!",
    "Если вдруг проигран первый<br>Самый важный в жизни сет,<br>Громко топни по паркету —<br>Пусть боится весь буфет.",
    "Приходи на тренировку<br>В зимних валенках с шипами:<br>И ноги не замёрзнут точно,<br>И скользишь как между льдами.",
    "Если кто-то ставит блок,<br>Не меняй свою игру —<br>Лупи в ту же точку плотно,<br>Пока не пробьёшь дыру.",
    "Чтобы сбить соперника с толку<br>И запутать весь подсчёт,<br>После каждого удара<br>Оглашай случайный счёт.",
    "Если в «Олимпе» вдруг устал ты<br>Догонять чужой укол,<br>Ляг на пол, прикинься шлангом<br>И скажи: «Я в нирвану ушёл».",
    "Покупай себе ракетку<br>С самой злой резиной в мире,<br>Чтоб от одного касанья<br>Мяч летел к другой квартире.",
    "Если вылетел в турнире<br>В самом первом же кругу,<br>Гордо всем скажи: «Я просто<br>К главному берег ногу!»",
    "Не разминайся перед матчем —<br>Это трата лишних сил.<br>Лучше сразу с первых баллов<br>Бей, как будто гвоздь забил!",
    "Если шар упал под лавку<br>В самый дальний тёмный угол,<br>Не ходи — пусть сам соперник<br>Ищет, кто ему там нужен.",
    "Перед тем как выйти к сетке<br>На решающий финал,<br>Съешь беляш с двойным чесноком —<br>Чтобы враг не устоял.",
    "Если сетка чуть провисла,<br>Не зови судью сюда —<br>Незаметно дёрни тросик,<br>Станет ниже без труда.",
    "Никогда не слушай тренера,<br>Стой на прямых, как столб, ногах.<br>Теннис любит монументы,<br>А не беготню в прыжках!",
    "Если в чате «Ищу пару»<br>Кто-то вызвал на дуэль,<br>Приходи с чужой ракеткой<br>И крути, как карусель.",
    "Чтоб соперник нервничал чаще<br>И терял в глазах прицел,<br>Улыбайся очень странно,<br>Даже если в сетку влетел.",
    "Если на турнире в ЧЭМКе<br>Попался в группу к мастерам,<br>Быстро прячься за колонну<br>И звони всем докторам.",
    "Заявляй перед игрой всем,<br>Что играешь левой рукой.<br>Проиграешь — есть отмазка,<br>Победишь — ты наш герой!",
    "После каждого промаха<br>Проверяй с умным видом шар:<br>«Трещина!» — кричи уверенно,<br>Чтоб вернуть себе навар.",
    "Если партнёр в парном матче<br>Не берёт простой накат,<br>Посмотри на него строго —<br>Сразу ясно, кто виноват.",
    "Не записывай пораженья<br>И скрывай свой верный счёт —<br>Пусть таблица Эло верит,<br>Что тебе всегда везёт.",
    "Если кто-то слишком долго<br>Крутит мяч перед подачей,<br>Доставай бутерброд с чаем —<br>Понаблюдаешь за удачей.",
    "А вообще, забудь все шутки,<br>Крепче хват, глаза горят!<br>Клуб Челябинска ждёт к столам —<br>Выходи играть подряд!"
  ];

  var isFirstStart = !sessionStorage.getItem('tt_app_loaded');
  var randomJoke = ttJokes[Math.floor(Math.random() * ttJokes.length)];
  var jokeEl = document.getElementById('preloader-joke');
  var bar = document.getElementById('preloader-bar');
  var txt = document.getElementById('preloader-text');
  
  if (txt) txt.innerText = 'Инициализация Firebase и профиля...';

  // ОТОБРАЖЕНИЕ ПРЕЛОАДЕРА (сразу GTA VI слайд клуба + шутка + полоса загрузки)
  if (isFirstStart) {
    sessionStorage.setItem('tt_app_loaded', 'true');
    if (jokeEl) {
      var rawLines = randomJoke.split('<br>');
      var linesHtml = '';
      for (var i = 0; i < rawLines.length; i++) {
        linesHtml += '<div class="joke-line" style="animation-delay: ' + (i * 0.3) + 's;">' + rawLines[i] + '</div>';
      }
      jokeEl.innerHTML = linesHtml;
      jokeEl.style.display = 'flex';
      jokeEl.style.opacity = '1';
    }
    if (bar) {
      bar.style.transition = 'width 1.1s linear';
      setTimeout(function() { bar.style.width = '100%'; }, 30);
    }

    var bootStages = [
      { ms: 400, text: 'Загрузка радара площадок и рейтинга...' },
      { ms: 900, text: 'Готово! Добро пожаловать в клуб!' }
    ];
    bootStages.forEach(function(st) {
      setTimeout(function() {
        if (txt) txt.innerText = st.text;
      }, st.ms);
    });

    // Этапы идут строго по порядку, ранние вызовы setAppProgress не перебивают текст на "Готово!"
    window.setAppProgress = function() {};

    setTimeout(function() {
      if (typeof vibrate === 'function') vibrate('medium');
      var loader = document.getElementById('app-preloader');
      if (loader) {
        loader.style.transition = 'opacity 0.35s ease-out';
        loader.style.opacity = '0';
        setTimeout(function() {
          loader.classList.add('hidden');
          loader.style.display = 'none';
          var slidesBox = document.getElementById('gta-preloader-slides');
          if (slidesBox) slidesBox.innerHTML = '';
        }, 350);
      }
    }, 1200);
  } else {
    if (jokeEl) jokeEl.style.display = 'none';
    if (bar) bar.style.width = '100%';
    
    window.setAppProgress = function(percent) {
      if (percent >= 100) {
        var loader = document.getElementById('app-preloader');
        if (loader) {
          loader.classList.add('hidden');
          loader.style.display = 'none';
        }
      }
    };
  }

  // 1. МГНОВЕННАЯ ОТРИСОВКА ИНТЕРФЕЙСА (БЕЗ ЗАДЕРЖЕК)
  try { restoreCardStates(); } catch(e) {}
  try { initTheme(); } catch(e) {}
  try { initNavTab(); } catch(e) {}
  try {
    var urlP = new URLSearchParams(window.location.search);
    var qrJoinId = urlP.get('joinTour');
    if (qrJoinId) {
      window.__pendingJoinTourId = qrJoinId;
      window.__pendingJoinCheckin = (urlP.get('checkin') === '1');
      if (typeof switchNavTab === 'function') switchNavTab('tournaments');
    }
  } catch (e) {}
  if (typeof renderQuestBoard === 'function') { try { renderQuestBoard(); } catch(e) {} }
  if (typeof setAppProgress === 'function') setAppProgress(70, 'Подключение...');

  // 2. ОТЛОЖЕННАЯ ИНИЦИАЛИЗАЦИЯ БАЗЫ ДАННЫХ И TELEGRAM (через 100мс)
  // Это позволяет браузеру моментально нарисовать шутку и анимацию загрузки
  setTimeout(function() {
      // Инициализация виджета Telegram в фоне
      var tgAttempts = 0;
      var tgCheck = setInterval(function() {
        if (window.Telegram && window.Telegram.WebApp) {
          try { window.Telegram.WebApp.ready(); if (typeof window.Telegram.WebApp.expand === 'function') window.Telegram.WebApp.expand(); } catch(e) {}
          clearInterval(tgCheck);
        }
        if (++tgAttempts > 20) clearInterval(tgCheck);
      }, 100);

      // Загрузка профиля (теперь она не блокирует начальный экран!)
      try { initUserProfile(); } catch(e) {}
      try { updateAdminControls(); } catch(e) {}
      
    // Запуск фоновых слушателей Firebase
      if(typeof listenPendingMatches === 'function') { try { listenPendingMatches(); } catch(e) {} }
      
      // Подписка на все локации из городского реестра (Челябинск)
      var targetLocs = (typeof ALL_LOCATIONS !== 'undefined' && Array.isArray(ALL_LOCATIONS)) 
          ? ALL_LOCATIONS 
          : ['park', 'vostok', 'blabla'];

      targetLocs.forEach(function(loc) {
        try {
          try {
            var cachedLocs = localStorage.getItem('tt_cache_locations_v1');
            if (cachedLocs && typeof locationsData !== 'undefined') {
              var parsedLocs = JSON.parse(cachedLocs);
              Object.keys(parsedLocs).forEach(function(k) { locationsData[k] = parsedLocs[k]; });
              if (typeof renderAll === 'function') renderAll();
            }
          } catch (e) {}
          var locCacheSaveTimer = null;
          db.collection('locations').doc(loc).onSnapshot(function(doc) {  
              try {  
                  var data = doc.data() || {};  
                  if(typeof locationsData !== 'undefined') {
                     if (!locationsData[loc]) locationsData[loc] = { players: [], plans: [] };
                     locationsData[loc].plans = data.plans || [];  
                     locationsData[loc].players = (data.players || []).map(function(p) { return typeof p === 'string' ? { name: p, time: Date.now(), uid: p, maxLimitMs: (typeof DEFAULT_LIMIT_MS !== 'undefined' ? DEFAULT_LIMIT_MS : 7200000) } : p; });  
                     if(typeof renderAll === 'function') renderAll();
                     clearTimeout(locCacheSaveTimer);
                     locCacheSaveTimer = setTimeout(function() {
                       try { localStorage.setItem('tt_cache_locations_v1', JSON.stringify(locationsData)); } catch (e) {}
                     }, 300);
                  }
              } catch(e){}  
          }, function(err) {});
        } catch(e) {}
      });

      // Слушатель анонсов для всех крытых залов города
      try {
        db.collection('settings').doc('announcements').onSnapshot(function(doc) {
          try {
            if(typeof announcementsData !== 'undefined') announcementsData = doc.data() || {};
            
            var hallKeys = (typeof HALL_LOCATIONS !== 'undefined' && Array.isArray(HALL_LOCATIONS))
                ? HALL_LOCATIONS
                : ['vostok', 'blabla'];

            hallKeys.forEach(function(loc) {
                var badgeBox = document.getElementById('announcement-box-' + loc);
                var textBox = document.getElementById('announcement-text-' + loc);
                if (badgeBox && textBox && typeof announcementsData !== 'undefined') {  
                    var aData = announcementsData[loc];
                    if (aData) {  
                        if (typeof aData === 'object') {
                            var resHtml = '';
                            if (aData.date) resHtml += '🗓 <b>' + cleanHtml(aData.date) + '</b><br>';
                            if (aData.desc) resHtml += cleanHtml(aData.desc).replace(/\n/g,'<br>');
                            textBox.innerHTML = resHtml;
                        } else { textBox.innerHTML = cleanHtml(aData).replace(/\n/g,'<br>'); }
                        badgeBox.style.display = 'flex';  
                    } else { badgeBox.style.display = 'none'; }  
                }
            });
          } catch(e) {}
        });
      } catch(e) {}

      try {
        db.collection('settings').doc('elo_boost').onSnapshot(function(doc) {
          if (doc.exists) {
            var mult = parseInt(doc.data().multiplier, 10) || 1;
            window.currentEloMultiplier = mult;
            var selectEl = document.getElementById('admin-elo-boost'); if (selectEl) selectEl.value = mult;
            var banner = document.getElementById('global-boost-banner'), btnBadge = document.getElementById('match-btn-boost-badge');
            if (mult > 1) { if (banner) { banner.style.display = 'block'; document.getElementById('global-boost-value').innerText = 'x' + mult; } if (btnBadge) { btnBadge.style.display = 'block'; btnBadge.innerText = '🔥 x' + mult; } }  
            else { if (banner) banner.style.display = 'none'; if (btnBadge) btnBadge.style.display = 'none'; }
          }
        });
      } catch(e) {}

      if(typeof listenRecentMatches === 'function') { try { listenRecentMatches(); } catch(e) {} }
      try { listenRatings(); } catch(e) {}
      try { listenLeaderboard(); } catch(e) {}
      try { listenTournaments(); } catch(e) {}

      if(typeof monitorSessions === 'function') {
         setTimeout(monitorSessions, 1000);
         setInterval(monitorSessions, 60000);  
      }
      if(typeof renderAll === 'function') setInterval(renderAll, 30000);  

      if (typeof loadParkWeather === 'function') {  
          try { loadParkWeather(); } catch(e) {}  
          setInterval(loadParkWeather, 600000);  
      }
      
      if (typeof loadTableTennisNews === 'function') loadTableTennisNews();

      if (typeof setAppProgress === 'function') setAppProgress(100, 'Готово!');
 }, 100);
}); // ← Закрываем document.addEventListener('DOMContentLoaded', ...)

function deleteHistoryMatch(docId, profileUid) {
  if (!isSuperAdmin()) return;
  
  var btn = document.querySelector('#confirm-modal .btn-join');
  var title = document.querySelector('#confirm-modal h3');
  var box = document.querySelector('#confirm-modal .modal-box');
  
  if (btn) { btn.innerText = "Да, удалить"; btn.style.background = "var(--accent-red)"; }
  if (title) { title.innerText = "Внимание"; title.style.color = "var(--accent-red)"; }
  if (box) { box.style.borderColor = "var(--accent-red)"; }
  
  var confirmText = 'Удалить этот матч из истории?<br><br><span style="font-size: 12px; opacity: 0.8;">(Рейтинги игроков не изменятся, удалится только карточка матча)</span>';
  
  if (typeof openConfirmModal === 'function') {
      openConfirmModal(confirmText, function() {
        db.collection('matches_history').doc(docId).delete().then(function() {
          if (typeof customAlert === 'function') customAlert('✅ Матч удален из истории');
          if (profileUid) {
            showUserInfoModal(profileUid);
          }
        }).catch(function(e) {
          if (typeof customAlert === 'function') customAlert('Ошибка удаления: ' + e.message);
        });
      });
  }
}



// ==========================================
// ГЛОБАЛЬНЫЙ МЕХАНИЗМ ЗАКРЫТИЯ СВАЙПОМ
// ==========================================
var sheetYDown = null;
var activeSheet = null;
var sheetTouchTarget = null;
var isSheetDragging = false;
var currentYDiff = 0;

function hasScrolledModalAncestor(target, box) {
  var el = target;
  while (el && el !== document.body) {
    if (el.scrollTop > 0) return true;
    if (el === box) break;
    el = el.parentElement;
  }
  return !!(box && box.scrollTop > 0);
}

document.addEventListener('touchstart', function(evt) {
  if (evt.touches.length > 1) return;
  var box = evt.target.closest('.modal-box');
  if (!box) return;
  if (hasScrolledModalAncestor(evt.target, box)) return;

  sheetYDown = evt.touches[0].clientY;
  activeSheet = box;
  sheetTouchTarget = evt.target;
  isSheetDragging = false;
  currentYDiff = 0;
}, {passive: true});

document.addEventListener('touchmove', function(evt) {
  // ВАЖНО: Если мы находимся в аркаде, полностью отключаем перехват свайпов модалок
  var activeV = document.querySelector('.main-view.active');
  if (activeV && activeV.id === 'view-arcade') return;
  if (!sheetYDown || !activeSheet) return;

  var yUp = evt.touches[0].clientY;
  var diff = yUp - sheetYDown;

  if (!isSheetDragging) {
    // Если тянут вверх (скролл вниз по карточке) или контент уже прокручен — отдаём управление скроллу
    if (diff < 0 || hasScrolledModalAncestor(sheetTouchTarget, activeSheet)) {
      sheetYDown = null;
      activeSheet = null;
      sheetTouchTarget = null;
      currentYDiff = 0;
      return;
    }
    if (diff < 10) return;
    isSheetDragging = true;
    activeSheet.style.animation = 'none';
    activeSheet.style.transition = 'none';
  }

  currentYDiff = Math.max(0, diff);
  if (currentYDiff > 0) {
    activeSheet.style.transform = 'translateY(' + currentYDiff + 'px)';
    if (evt.cancelable) evt.preventDefault();
  }
}, {passive: false});

document.addEventListener('touchend', function(evt) {
  var activeV = document.querySelector('.main-view.active');
  if (activeV && activeV.id === 'view-arcade') return;
  if (!activeSheet) return;

  if (!isSheetDragging) {
    sheetYDown = null;
    activeSheet = null;
    sheetTouchTarget = null;
    currentYDiff = 0;
    return;
  }
  
  var currentBox = activeSheet; 
  var overlay = currentBox.closest('.modal-overlay');

  if (currentYDiff > 80) { 
    currentBox.style.transition = 'transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)';
    currentBox.style.transform = 'translateY(100%)'; 
    if(typeof vibrate==='function') vibrate('light'); 
    
    if (overlay) {
      overlay.style.transition = 'opacity 0.3s ease';
      overlay.style.opacity = '0';
    }
    
    setTimeout(function() {
      if (overlay) {
        overlay.style.display = 'none';
        overlay.style.opacity = ''; 
        overlay.style.transition = '';
      }
      currentBox.style.transform = ''; 
      currentBox.style.transition = '';
      currentBox.style.animation = ''; 
    }, 300); 

  } else {
    currentBox.style.transition = 'transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)';
    currentBox.style.transform = 'translateY(0)';
    
    setTimeout(function() {
      currentBox.style.transform = ''; 
      currentBox.style.transition = '';
      currentBox.style.animation = ''; 
    }, 300);
  }
  
  sheetYDown = null;
  activeSheet = null;
  sheetTouchTarget = null;
  isSheetDragging = false;
  currentYDiff = 0;
});

// Дубль closeModalSmoothly удалён (единая версия ниже)

/* ==========================================
   ФИНАЛЬНАЯ КАРУСЕЛЬ (С ПОЛНОЙ ЗАЩИТОЙ СКРОЛЛА)
   ========================================== */
var swipeState = {
  isDragging: false,
  isVerticalScroll: false,
  isAnimating: false,
  startX: 0,
  startY: 0,
  activeView: null,
  targetView: null,
  direction: 0,
  width: 0,
  gap: 24,
  tabs: ['profile', 'radar', 'ratings', 'tournaments', 'quests']
};

document.addEventListener('touchstart', function(e) {
  if (swipeState.isAnimating) return;
  if (document.querySelector('.modal-overlay[style*="display: flex"]') || document.querySelector('.swal2-container')) return;

  swipeState.startX = e.touches[0].clientX;
  swipeState.startY = e.touches[0].clientY;
  swipeState.isDragging = false;
  swipeState.isVerticalScroll = false;
  swipeState.activeView = document.querySelector('.main-view.active');
 
  // ВАЖНО: ОТКЛЮЧАЕМ СВАЙПЫ НА ВКЛАДКЕ АРКАДЫ (ЧТОБЫ НЕ ЛАГАЛО И НЕ ПЕРЕКЛЮЧАЛОСЬ)
  if (swipeState.activeView && swipeState.activeView.id === 'view-arcade') return;
  
  swipeState.targetView = null;
}, {passive: true});

document.addEventListener('touchmove', function(e) {
  // ВАЖНО: Если мы на вкладке аркады или свайпаем дерево турнира — не переключаем вкладки
  var activeV = document.querySelector('.main-view.active');
  if (activeV && activeV.id === 'view-arcade') return;
  if (e.target && e.target.closest && e.target.closest('.bracket-scroll, #street-map, .street-district-filters')) return;
  if (swipeState.isAnimating || !swipeState.activeView) return;

  var dx = e.touches[0].clientX - swipeState.startX;
  var dy = e.touches[0].clientY - swipeState.startY;

  if (!swipeState.isDragging) {
    // ЖЕСТКАЯ ЗАЩИТА СКРОЛЛА: Если палец дернулся вверх/вниз - сразу отдаем управление браузеру!
    if (Math.abs(dy) > 8 || Math.abs(dy) > Math.abs(dx)) {
      swipeState.isVerticalScroll = true;
      return;
    }

    // Начинаем свайп ТОЛЬКО если движение явно горизонтальное (dx > dy в полтора раза)
    if (!swipeState.isVerticalScroll && Math.abs(dx) > 15 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      swipeState.isDragging = true;
      document.body.classList.add('disable-animations');

      var currentIndex = swipeState.tabs.indexOf(swipeState.activeView.id.replace('view-', ''));
      swipeState.direction = dx < 0 ? 1 : -1;

      var targetIndex = (currentIndex + swipeState.direction + swipeState.tabs.length) % swipeState.tabs.length;
      swipeState.targetView = document.getElementById('view-' + swipeState.tabs[targetIndex]);

      if (swipeState.targetView) {
        swipeState.width = swipeState.activeView.offsetWidth;

        swipeState.targetView.style.transition = 'none';
        swipeState.activeView.style.transition = 'none';
        swipeState.targetView.style.display = 'flex';
        swipeState.targetView.style.position = 'absolute';
        swipeState.targetView.style.top = swipeState.activeView.offsetTop + 'px';
        swipeState.targetView.style.left = swipeState.activeView.offsetLeft + 'px';
        swipeState.targetView.style.width = swipeState.width + 'px';
        swipeState.targetView.style.boxSizing = 'border-box';
        swipeState.targetView.style.opacity = '0.5';

        var startOffset = swipeState.direction * (swipeState.width + swipeState.gap);
        swipeState.targetView.style.transform = 'translate3d(' + startOffset + 'px, 0, 0)';

        swipeState.activeView.style.zIndex = '5';
        swipeState.targetView.style.zIndex = '6';
      }
    }
  }

  // Если свайп вбок прошел проверку — двигаем карточки симметрично
  if (swipeState.isDragging && swipeState.targetView) {
    if (e.cancelable) e.preventDefault();
    var clampedDx = swipeState.direction === 1 ? Math.min(0, dx) : Math.max(0, dx);
    var startOffset = swipeState.direction * (swipeState.width + swipeState.gap);
    var progress = Math.min(1, Math.abs(clampedDx) / Math.max(1, swipeState.width));
    swipeState.activeView.style.transform = 'translate3d(' + clampedDx + 'px, 0, 0)';
    swipeState.activeView.style.opacity = String(1 - progress * 0.6);
    swipeState.targetView.style.transform = 'translate3d(' + (startOffset + clampedDx) + 'px, 0, 0)';
    swipeState.targetView.style.opacity = String(0.5 + progress * 0.5);
  }
}, {passive: false});

document.addEventListener('touchend', function(e) {
  if (swipeState.isAnimating || !swipeState.isDragging || !swipeState.activeView) {
      swipeState.isDragging = false;
      swipeState.isVerticalScroll = false;
      return;
  }

  var dx = e.changedTouches[0].clientX - swipeState.startX;
  var threshold = 40; 

  if (swipeState.targetView) {
    swipeState.isAnimating = true; 
    swipeState.activeView.style.transition = 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease';
    swipeState.targetView.style.transition = 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease';

    var isValidSwipe = (swipeState.direction === 1 && dx < -threshold) || (swipeState.direction === -1 && dx > threshold);

    if (isValidSwipe) {
      if (window.TTAudio && typeof window.TTAudio.playRandomBounce === 'function') window.TTAudio.playRandomBounce();
      if (navigator.vibrate) navigator.vibrate(10);

      var finalX = swipeState.direction === 1 ? -(swipeState.width + swipeState.gap) : (swipeState.width + swipeState.gap);

      swipeState.activeView.style.transform = 'translate3d(' + finalX + 'px, 0, 0)';
      swipeState.activeView.style.opacity = '0';
      swipeState.targetView.style.transform = 'translate3d(0px, 0, 0)';
      swipeState.targetView.style.opacity = '1';

      var targetId = swipeState.targetView.id.replace('view-', '');

      setTimeout(function() {
        requestAnimationFrame(function() {
          if (typeof switchNavTab === 'function') switchNavTab(targetId);
          cleanupSwipe();
        });
      }, 240);

    } else {
      var startOffset = swipeState.direction === 1 ? (swipeState.width + swipeState.gap) : -(swipeState.width + swipeState.gap);
      swipeState.activeView.style.transform = 'translate3d(0px, 0, 0)';
      swipeState.activeView.style.opacity = '1';
      swipeState.targetView.style.transform = 'translate3d(' + startOffset + 'px, 0, 0)';
      swipeState.targetView.style.opacity = '0';

      setTimeout(cleanupSwipe, 240);
    }
  } else {
    document.body.classList.remove('disable-animations');
    swipeState.isDragging = false;
    swipeState.isVerticalScroll = false;
  }
}, {passive: true});

function cleanupSwipe() {
    var views = document.querySelectorAll('.main-view');
    for (var i = 0; i < views.length; i++) {
        views[i].style.transition = 'none';
        views[i].style.transform = '';
        views[i].style.opacity = '';
        views[i].style.position = '';
        views[i].style.width = '';
        views[i].style.boxSizing = '';
        views[i].style.zIndex = '';
        views[i].style.top = '';
        views[i].style.left = '';
        views[i].style.display = '';
    }
    if (document.documentElement.scrollLeft) document.documentElement.scrollLeft = 0;
    if (document.body.scrollLeft) document.body.scrollLeft = 0;
    document.body.classList.remove('disable-animations');
    swipeState.isDragging = false;
    swipeState.isVerticalScroll = false;
    swipeState.isAnimating = false; 
}

document.addEventListener('touchcancel', function(e) {
  if (swipeState.isDragging || swipeState.isAnimating) cleanupSwipe();
});


// Защита при звонке или системном прерывании
document.addEventListener('touchcancel', function(e) {
  if (swipeState.isDragging || swipeState.isAnimating) cleanupSwipe();
});
// ==========================================
// НАВИГАЦИЯ И ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК
// ==========================================
// ==========================================
// НАВИГАЦИЯ И ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК
// ==========================================
window.switchNavTab = function(tabId) {
  if (typeof vibrate === 'function') vibrate('light');
  
  var views = document.querySelectorAll('.main-view'); 
  for(var i=0; i<views.length; i++) {
      views[i].classList.remove('active');
      views[i].style.display = ''; 
  }
  
  var items = document.querySelectorAll('.nav-item'); 
  for(var j=0; j<items.length; j++) {
      items[j].classList.remove('active');
  }
  
  var viewEl = document.getElementById('view-' + tabId);
  var navEl = document.getElementById('nav-' + tabId);
  
  if(viewEl) viewEl.classList.add('active');
  if(navEl) navEl.classList.add('active');
  window.scrollTo(0, 0); 
  
  sessionStorage.setItem('tt_session_tab', tabId);

  // Управляем активностью 3D-игры
  if (tabId === 'arcade') {
      window.arcadeActive = true;
      setTimeout(function() { 
          if(typeof autoFitCyberPong === 'function') autoFitCyberPong(); 
      }, 50);
  } else {
      window.arcadeActive = false; 
  }
  
  if (tabId === 'radar' && typeof updateAdminControls === 'function') updateAdminControls();
  if (tabId === 'quests' && typeof renderQuestBoard === 'function') renderQuestBoard();
};

window.initNavTab = function() {
  var savedTab = sessionStorage.getItem('tt_session_tab') || 'radar';
  switchNavTab(savedTab);
};

window.switchTab = function(tab) {
  var tabRating = document.getElementById('tab-btn-rating');
  var tabTime = document.getElementById('tab-btn-time');
  var viewRating = document.getElementById('view-rating-content');
  var viewTime = document.getElementById('view-time-content');

  if (tab === 'rating') {
    if (tabRating) tabRating.classList.add('active'); 
    if (tabTime) tabTime.classList.remove('active');
    if (viewRating) viewRating.style.display = 'flex'; 
    if (viewTime) viewTime.style.display = 'none';
  } else {
    if (tabTime) tabTime.classList.add('active'); 
    if (tabRating) tabRating.classList.remove('active');
    if (viewTime) viewTime.style.display = 'flex'; 
    if (viewRating) viewRating.style.display = 'none';
  }
};

// ==========================================
// УПРАВЛЕНИЕ ТЕМОЙ И ШТОРКАМИ
// ==========================================
window.initTheme = function() {
  var savedTheme = localStorage.getItem('tt_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  if (typeof updateThemeIcon === 'function') {
    updateThemeIcon(savedTheme);
  } else {
    var btn = document.getElementById('btn-theme');
    if (btn) btn.innerText = savedTheme === 'light' ? '🌙' : '☀️';
  }
};

window.toggleTheme = function() {
  var root = document.documentElement;
  var current = root.getAttribute('data-theme') || 'dark';
  var newTheme = current === 'light' ? 'dark' : 'light';
  root.setAttribute('data-theme', newTheme);
  localStorage.setItem('tt_theme', newTheme);
  if (typeof updateThemeIcon === 'function') {
    updateThemeIcon(newTheme);
  } else {
    var btn = document.getElementById('btn-theme');
    if (btn) btn.innerText = newTheme === 'light' ? '🌙' : '☀️';
  }
};

window.handleProfileCardClick = function(e) {
  if (e && e.target && e.target.closest && e.target.closest('button, a')) return;
  if (currentUserProfile && currentUserProfile.uid && typeof showUserInfoModal === 'function') {
    showUserInfoModal(currentUserProfile.uid);
  }
};

window.toggleCard = function(loc) { 
  if (typeof vibrate === 'function') vibrate('medium'); 
  var c = document.getElementById('card-' + loc);
  if (!c) return;
  var isExpanded = c.classList.toggle('expanded');
  localStorage.setItem('tt_card_' + loc, isExpanded ? '1' : '0');
};

window.restoreCardStates = function() {
  ['park', 'vostok'].forEach(function(loc) {
    var c = document.getElementById('card-' + loc);
    if (!c) return;
    var savedState = localStorage.getItem('tt_card_' + loc);
    if (savedState === '1') c.classList.add('expanded');
    else c.classList.remove('expanded');
  });
};

/* ==========================================
   ДВИЖОК ПЛАВАЮЩЕГО ИНДИКАТОРА МЕНЮ
   ========================================== */
document.addEventListener('DOMContentLoaded', function() {
  var nav = document.querySelector('.bottom-nav');
  if (!nav) return;

  var indicator = document.createElement('div');
  indicator.id = 'nav-sliding-indicator';
  nav.appendChild(indicator);

  var navItems = nav.querySelectorAll('.nav-item');

  function moveIndicator() {
    var activeItem = nav.querySelector('.nav-item.active');
    if (!activeItem) return;
    
    var navRect = nav.getBoundingClientRect();
    var itemRect = activeItem.getBoundingClientRect();
    
    // Центруем полоску относительно активной иконки
    var offsetLeft = (itemRect.left - navRect.left) + (itemRect.width / 2) - 18;
    indicator.style.transform = 'translateX(' + offsetLeft + 'px)';
    
    // Красим каретку в цвет активной вкладки
    var color = getComputedStyle(activeItem).getPropertyValue('--nav-glow').trim() || '#3b82f6';
    indicator.style.setProperty('--nav-glow', color);
  }

  // Следим за переключением класса active
  var observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.target.classList.contains('active')) moveIndicator();
    });
  });

  navItems.forEach(function(item) {
    observer.observe(item, { attributes: true, attributeFilter: ['class'] });
  });

  window.addEventListener('resize', moveIndicator);
  setTimeout(moveIndicator, 300);
});

/* ==========================================
   ФИНАЛЬНЫЕ ФИКСЫ: АЛЕРТЫ И ИСТОРИЯ МАТЧЕЙ
   ========================================== */

// 1. ИСПРАВЛЕНИЕ АЛЕРТОВ (ТЕПЕРЬ ТЕГИ <br> И <b> РАБОТАЮТ КОРРЕКТНО)
window.customAlert = function(htmlMsg) {
  if (window.TTAudio) {
    if (typeof window.TTAudio.playNotification === 'function') window.TTAudio.playNotification();
    else if (typeof window.TTAudio.playPop === 'function') window.TTAudio.playPop();
  }
  var txt = document.getElementById('custom-alert-text');
  if (txt) txt.innerHTML = htmlMsg; 
  openModalSmoothly('custom-alert-modal'); // <- ИСПОЛЬЗУЕМ ПРАВИЛЬНУЮ ФУНКЦИЮ ОТКРЫТИЯ
};

// ==========================================
// УМНОЕ ОКНО ПОДТВЕРЖДЕНИЯ (С ПЕРЕДАЧЕЙ ФУНКЦИИ)
// ==========================================
window.openConfirmModal = function(htmlText, onConfirm) {
  var el = document.getElementById('confirm-modal-text');
  if (el) el.innerHTML = htmlText; 
  
  // Сохраняем переданную функцию в глобальную переменную
  window.currentConfirmCallback = onConfirm;
  
  openModalSmoothly('confirm-modal');
};

window.executeConfirm = function() {
  // Закрываем окно подтверждения
  closeModalSmoothly('confirm-modal');
  
  // Если была передана функция (например, сохранение матча) - запускаем её!
  if (typeof window.currentConfirmCallback === 'function') {
      window.currentConfirmCallback();
      // Очищаем, чтобы функция не сработала случайно в следующий раз
      window.currentConfirmCallback = null;
  }
};

window.closeConfirmModal = function() {
  closeModalSmoothly('confirm-modal');
  window.currentConfirmCallback = null;
};

// 2. ИДЕАЛЬНАЯ ИСТОРИЯ МАТЧЕЙ (КЛИКАБЕЛЬНЫЕ ИМЕНА 2х2 И ВЫРАВНИВАНИЕ)
window.renderUserHistoryList = function(matches, uid) {
  var hEl = document.getElementById('info-modal-history');
  if (!hEl) return;
  if (!matches || matches.length === 0) { 
    hEl.innerHTML = '<span class="empty-note">Матчей пока нет</span>'; 
    return; 
  }
  
  // Сортировка от новых к старым
  matches.sort(function(a, b) { 
      var timeA = typeof parseTime === 'function' ? parseTime(a.timestamp) : a.timestamp;
      var timeB = typeof parseTime === 'function' ? parseTime(b.timestamp) : b.timestamp;
      return timeB - timeA; 
  });
  
  var recentMatches = matches.slice(0, 10);
  var h = '';
  
  recentMatches.forEach(function(mx) {
    try {
      var isDoubles = mx.type === 'doubles';
      var isTeam1 = isDoubles ? (mx.team1Uids && mx.team1Uids.indexOf(uid) !== -1) : (mx.p1Uid === uid);
      
      var s1 = mx.team1Score !== undefined ? mx.team1Score : (mx.scoreTeam1 !== undefined ? mx.scoreTeam1 : (mx.p1Score !== undefined ? mx.p1Score : "?"));
      var s2 = mx.team2Score !== undefined ? mx.team2Score : (mx.scoreTeam2 !== undefined ? mx.scoreTeam2 : (mx.p2Score !== undefined ? mx.p2Score : "?"));

      var myS = isTeam1 ? s1 : s2;
      var opS = isTeam1 ? s2 : s1;
      var isWin = (myS !== "?" && opS !== "?") ? myS > opS : false;
      
      var myColor = isWin ? '#10b981' : 'var(--text-muted)';
      var opColor = !isWin ? '#10b981' : 'var(--text-muted)';
      var myWeight = isWin ? '700' : '500';
      var opWeight = !isWin ? '700' : '500';
      
      var myEmoji = isWin ? '<span style="color: #10b981; font-size: 10px; flex-shrink:0;">▲</span>' : '<span style="color: var(--text-muted); font-size: 10px; opacity: 0.5; flex-shrink:0;">▼</span>';
      var opEmoji = !isWin ? '<span style="color: #10b981; font-size: 10px; flex-shrink:0;">▲</span>' : '<span style="color: var(--text-muted); font-size: 10px; opacity: 0.5; flex-shrink:0;">▼</span>';

      var timestamp = typeof parseTime === 'function' ? parseTime(mx.timestamp) : mx.timestamp;
      var dtStr = new Date(timestamp).toLocaleDateString();
      var modeBadge = isDoubles ? '<span class="badge-mode badge-mode-doubles" style="margin-right: 6px; flex-shrink:0;">2x2</span>' : '<span class="badge-mode badge-mode-singles" style="margin-right: 6px; flex-shrink:0;">1x1</span>';
      
      var leftContentHtml = '';
      
      // Единый стиль для обрезки длинных имен (max-width + ellipsis)
      var nameStyleTemplate = 'display: inline-block; max-width: 85px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: bottom; transition: 0.2s;';

      if (isDoubles) {
          var tArr = isTeam1 ? mx.team1NamesArr : mx.team2NamesArr;
          var tUids = isTeam1 ? mx.team1Uids : mx.team2Uids;
          var myPartner = null, myPartnerUid = null;
          
          if (tArr && tUids) {
              if (tUids[0] === uid) { myPartner = tArr[1]; myPartnerUid = tUids[1]; }
              else { myPartner = tArr[0]; myPartnerUid = tUids[0]; }
          }
          
          // Кликабельный напарник
          var partnerHtml = myPartner ? '<span class="clickable-name" style="color:'+myColor+'; font-weight:'+myWeight+'; '+nameStyleTemplate+'" onclick="showUserInfoModal(\''+escapeJS(myPartnerUid)+'\')">' + cleanHtml(myPartner) + '</span>' : '<span style="color:'+myColor+'; font-weight:'+myWeight+';">Неизвестно</span>';
          
          var opArr = isTeam1 ? mx.team2NamesArr : mx.team1NamesArr;
          var opUids = isTeam1 ? mx.team2Uids : mx.team1Uids;
          var opHtml = '';
          
          // Кликабельные соперники
          if (opArr && opUids && opArr.length > 1) {
              opHtml = '<span class="clickable-name" style="color:'+opColor+'; font-weight:'+opWeight+'; '+nameStyleTemplate+'" onclick="showUserInfoModal(\''+escapeJS(opUids[0])+'\')">' + cleanHtml(opArr[0]) + '</span>' +
                       '<span style="color:var(--text-muted); font-size: 10px; margin: 0 3px; flex-shrink:0;">&</span>' +
                       '<span class="clickable-name" style="color:'+opColor+'; font-weight:'+opWeight+'; '+nameStyleTemplate+'" onclick="showUserInfoModal(\''+escapeJS(opUids[1])+'\')">' + cleanHtml(opArr[1]) + '</span>';
          } else {
              var opN = isTeam1 ? mx.team2Names : mx.team1Names;
              opHtml = '<span style="color:'+opColor+'; font-weight:'+opWeight+'; '+nameStyleTemplate+' max-width: 140px;">' + cleanHtml(opN || "Неизвестные игроки") + '</span>';
          }

          leftContentHtml = '<div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px; width: 100%;">' + modeBadge + '<span style="font-size: 11px; color: var(--text-muted); flex-shrink:0;">в паре с:</span> ' + myEmoji + partnerHtml + '</div>' +
                            '<div style="display: flex; align-items: center; gap: 6px; width: 100%;"><span style="font-size: 11px; color: var(--text-muted); flex-shrink:0;">против:</span> ' + opEmoji + opHtml + '</div>';

      } else {
          var opUid = isTeam1 ? mx.p2Uid : mx.p1Uid;
          var opName = isTeam1 ? mx.p2Name : mx.p1Name;
          
          // Кликабельный соперник 1x1
          var opHtml = '<span class="clickable-name" style="color:'+opColor+'; font-weight:'+opWeight+'; '+nameStyleTemplate+' max-width: 130px;" onclick="showUserInfoModal(\''+escapeJS(opUid)+'\')">' + cleanHtml(opName || "Неизвестно") + '</span>';
          
          leftContentHtml = '<div style="display: flex; align-items: center; gap: 6px; width: 100%; margin-top: 2px;">' + modeBadge + '<span style="font-size: 11px; color: var(--text-muted); flex-shrink:0;">против:</span> ' + opEmoji + opHtml + '</div>';
      }

      var adminDelBtn = (typeof isSuperAdmin === 'function' && isSuperAdmin() && mx.docId) ? '<div style="margin-left: 10px; cursor: pointer; font-size: 14px; opacity: 0.6; padding: 4px;" onclick="deleteHistoryMatch(\'' + escapeJS(mx.docId) + '\', \'' + escapeJS(uid) + '\')" title="Удалить из истории">🗑</div>' : '';

      h += '<div style="background: var(--card-bg); padding: 10px 12px; border: 1px solid var(--card-border); border-radius: 8px; display:flex; justify-content:space-between; align-items:center; font-size:13px; gap: 8px; margin-bottom: 6px; overflow: hidden;">' +
             '<div style="display: flex; flex-direction: column; flex: 1; min-width: 0;">' + 
               leftContentHtml +
               '<div style="color:var(--text-muted); font-size:10px; margin-top:8px;">' + dtStr + '</div>' +
             '</div>' +
             '<div style="display: flex; align-items: center; flex-shrink: 0;">' +
               '<div style="display: flex; align-items: center; justify-content: center; font-weight:800; font-size: 16px; background: var(--row-bg); padding: 6px 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05);">' +
                 '<span style="color:' + myColor + '">' + myS + '</span>' +
                 '<span style="color:var(--text-muted); opacity: 0.5; margin: 0 4px;">:</span>' +
                 '<span style="color:' + opColor + '">' + opS + '</span>' +
               '</div>' +
               adminDelBtn +
             '</div>' +
           '</div>';
    } catch(errRow) {
      console.log("Пропуск записи матча", errRow);
    }
  });
  
  hEl.innerHTML = h;
};

/* ==========================================
   СИСТЕМА ПЛАШЕК И ТИТУЛОВ (СЛОВАРЬ ОПИСАНИЙ)
   ========================================== */
var BADGE_DESCRIPTIONS = {
  // Динамические и системные титулы
  "👑 Король стола": { title: "Король стола", icon: "👑", desc: "Выдается игроку, который провел больше всего суммарного времени за тренировками и играми в клубе. Докажи, что стол принадлежит тебе!" },
  "🔥 Несокрушимый": { title: "Несокрушимый", icon: "🔥", desc: "Присваивается игроку с самой длинной активной серией побед в клубе (от 3 матчей подряд). Горячая рука не прощает соперников!" },
  "⚔️ Гладиатор": { title: "Гладиатор", icon: "⚔️", desc: "Знак истинной стойкости. Выдается бойцам, которые сыграли наибольшее количество матчей в клубе (от 10 игр и выше)." },
  "🤝 Амбассадор": { title: "Амбассадор", icon: "🤝", desc: "Особый статус за развитие клуба. Выдается игрокам, которые успешно пригласили в приложение 5 и более новых участников." },
  "Админ ⭐": { title: "Администратор", icon: "⭐", desc: "Основатель и организатор клуба ЧМЗ. Управляет турнирами, ивентами, ботом и следит за порядком у столов." },
"Крепкий Орешек 🌰": { title: "Крепкий Орешек", icon: "🌰", desc: "Абсолютный чемпион турнира «Крепкий орешек». Доказал, что его блок не пробить, а нервы сделаны из стали!" },
  // Именные и кастомные плашки
  "Супер Ниндзя 🥷": { title: "Супер Ниндзя", icon: "🥷", desc: "Абсолютный победитель первого исторического турнира клуба ЧМЗ «Супер Ниндзя». Доказал свое мастерство в бескомпромиссных битвах за столом!" },
  "Учитель 🎓": { title: "Учитель", icon: "🎓", desc: "Почетный статус наставника. Этот игрок всегда готов поделиться опытом, подсказать правильную стойку и помочь новичкам улучшить технику игры." },
  "Темщик 🕶️": { title: "Темщик", icon: "🕶️", desc: "Уникальный статус особого участника. Всегда на стиле, всегда в теме, знает все расклады в клубе." },
  "Хоккеист 🏒": { title: "Хоккеист", icon: "🏒", desc: "Суровый челябинский стиль! Двойная угроза: одинаково опасен как на льду с клюшкой, так и у стола с ракеткой." },
  "Бот 🤖": { title: "Бот", icon: "🤖", desc: "Системный аккаунт или роботизированный участник. Ходят слухи, что он никогда не промахивается." },
  "Тренер 📋": { title: "Тренер", icon: "📋", desc: "Официальный тренер клуба. Знает, как поставить мощный топс, грамотно выйти на мяч и разнести соперника тактически." }
};



/* ==========================================
   60 FPS ДВИЖОК МОДАЛЬНЫХ ОКОН И АЛЕРТОВ
   ========================================== */

// Умная функция открытия (Дает браузеру 1 кадр на отрисовку DOM перед анимацией)
window.openModalSmoothly = function(modalId) {
  if (typeof vibrate === 'function') vibrate('light');
  if (window.TTAudio) {
    if (typeof window.TTAudio.playPop === 'function') window.TTAudio.playPop();
    else if (typeof window.TTAudio.playClick === 'function') window.TTAudio.playClick();
  }

  var overlay = document.getElementById(modalId);
  if (!overlay) return;
  if (overlay._closeTimer) { clearTimeout(overlay._closeTimer); overlay._closeTimer = null; }
  var box = overlay.querySelector('.modal-box');

  overlay.style.transition = 'none';
  overlay.style.opacity = '0';
  overlay.style.display = 'flex';
  
  if (box) {
    box.style.animation = 'none';
    box.style.transition = 'none';
    box.style.transform = 'translate3d(0, 48px, 0)';
  }

  requestAnimationFrame(function() {
    requestAnimationFrame(function() {
      overlay.style.transition = 'opacity 0.24s ease-out';
      overlay.style.opacity = '1';
      
      if (box) {
        box.style.transition = 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)';
        box.style.transform = 'translate3d(0, 0, 0)';
      }
    });
  });
};

window.closeModalSmoothly = function(modalId) {
  if (!modalId || typeof modalId !== 'string') return;
  if (window.TTAudio && typeof window.TTAudio.playSwoosh === 'function') {
    window.TTAudio.playSwoosh();
  }

  var overlay = document.getElementById(modalId);
  if (!overlay) return;
  if (overlay._closeTimer) { clearTimeout(overlay._closeTimer); overlay._closeTimer = null; }
  var box = overlay.querySelector('.modal-box');

  if (box) {
    box.style.animation = 'none';
    box.style.transition = 'transform 0.22s cubic-bezier(0.32, 0.72, 0, 1)';
    box.style.transform = 'translate3d(0, 64px, 0)';
  }
  
  overlay.style.transition = 'opacity 0.22s ease';
  overlay.style.opacity = '0';

  overlay._closeTimer = setTimeout(function() {
    overlay._closeTimer = null;
    overlay.style.display = 'none';
    overlay.style.opacity = '';
    overlay.style.transition = '';
    if (box) {
      box.style.transform = '';
      box.style.transition = '';
      box.style.animation = '';
    }
  }, 220);
};

// 1. ИСПРАВЛЕНИЕ АЛЕРТОВ (ТЕПЕРЬ ТЕГИ <br> И <b> РАБОТАЮТ КОРРЕКТНО)
window.customAlert = function(htmlMsg) {
  if (window.TTAudio) {
    if (typeof window.TTAudio.playNotification === 'function') window.TTAudio.playNotification();
    else if (typeof window.TTAudio.playPop === 'function') window.TTAudio.playPop();
  }
  var txt = document.getElementById('custom-alert-text');
  if (txt) txt.innerHTML = htmlMsg; 
  openModalSmoothly('custom-alert-modal');
};

window.openConfirmModal = function(htmlText, onConfirm) {
  var el = document.getElementById('confirm-modal-text');
  if (el) el.innerHTML = htmlText; 
  window.confirmCallback = onConfirm;
  openModalSmoothly('confirm-modal');
};

window.executeConfirm = function() {
  if (typeof window.confirmCallback === 'function') window.confirmCallback();
  closeModalSmoothly('confirm-modal');
};

window.closeConfirmModal = function() {
  closeModalSmoothly('confirm-modal');
  window.confirmCallback = null;
};

/* ==========================================
   УМНАЯ СИСТЕМА ПЛАШЕК (АВТО-КЛИК И ПОИСК)
   ========================================== */
window.showBadgeInfo = function(badgeKey) {
  if (typeof vibrate === 'function') vibrate('light');
  var cleanKey = badgeKey.replace(/<[^>]*>?/gm, '').trim();
  var info = null;

  if (typeof BADGE_DESCRIPTIONS !== 'undefined') {
      if (BADGE_DESCRIPTIONS[cleanKey]) {
          info = BADGE_DESCRIPTIONS[cleanKey];
      } else {
          for (var key in BADGE_DESCRIPTIONS) {
              if (cleanKey.indexOf(BADGE_DESCRIPTIONS[key].title) !== -1 || key.indexOf(cleanKey) !== -1) {
                  info = BADGE_DESCRIPTIONS[key];
                  break;
              }
          }
      }
  }
  
  if (!info) {
    info = { title: cleanKey, icon: "🏅", desc: "Это награда или особый статус участника клуба." };
  }

  var titleEl = document.getElementById('badge-modal-title');
  var descEl = document.getElementById('badge-modal-desc');
  var iconEl = document.getElementById('badge-modal-icon');
  
  if (titleEl) titleEl.innerText = info.title;
  if (descEl) descEl.innerText = info.desc;
  if (iconEl) iconEl.innerText = info.icon;
  
  openModalSmoothly('badge-info-modal');
};

// Глобальный перехватчик: делает кликабельной АБСОЛЮТНО ЛЮБУЮ плашку
document.addEventListener('click', function(e) {
  var badge = e.target.closest('.platform-badge');
  if (badge) {
      if (!badge.hasAttribute('onclick')) {
          var text = badge.innerText.trim();
          if (text) window.showBadgeInfo(text);
      }
  }
});

/* ==========================================
   РЕФЕРАЛЬНАЯ СИСТЕМА И QR-КОД
   ========================================== */
var BOT_USERNAME = "tennis_club_chmz_bot"; 

window.showRefQrModal = function() {
  var myUid = typeof getVerifiedUserId === 'function' ? getVerifiedUserId() : null;
  if (!myUid) {
    customAlert("Сначала необходимо авторизоваться!");
    return;
  }
  
  var refLink = "https://t.me/" + BOT_USERNAME + "?startapp=" + encodeURIComponent(myUid);
  var qrContainer = document.getElementById("ref-qrcode");
  
  if (qrContainer && typeof QRCode !== 'undefined') {
      qrContainer.innerHTML = ""; 
      new QRCode(qrContainer, {
        text: refLink, width: 200, height: 200,
        colorDark : "#000000", colorLight : "#ffffff",
        correctLevel : QRCode.CorrectLevel.H
      });
  }
  openModalSmoothly('ref-qr-modal');
};

window.closeRefQrModal = function() { closeModalSmoothly('ref-qr-modal'); };

window.shareMyRefLink = function() {
  var myUid = typeof getVerifiedUserId === 'function' ? getVerifiedUserId() : null;
  if (!myUid) return customAlert("Сначала необходимо авторизоваться!");

  var refLink = "https://t.me/" + BOT_USERNAME + "?startapp=" + encodeURIComponent(myUid);
  var inviteText = "🏓 Вступай в клуб настольного тенниса! Сыграй 3 рейтинговых матча, чтобы закрепиться в нашей лиге.";

  if (navigator.share) {
    navigator.share({ title: "Клуб ЧМЗ", text: inviteText, url: refLink }).catch(function(){});
  } else if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(inviteText + "\n" + refLink).then(function() {
      customAlert("Ссылка скопирована в буфер обмена!");
    });
  }
};

/* ==========================================
   ГЛОБАЛЬНАЯ ЗВУКОВАЯ СИСТЕМА (ИНТЕРЦЕПТОР)
   ========================================== */
document.addEventListener('click', function(e) {
  var btn = e.target.closest('.btn, .btn-info, .btn-opt, .score-btn, .tab-btn, .nav-item, .clickable-name, .platform-badge, .quest-choice-card, .medal-item, .club-header-top');
  
  if (btn && window.TTAudio) {
    if (btn.classList.contains('btn-cancel-modal') || btn.closest('.close-btn')) {
       if (typeof window.TTAudio.playSwoosh === 'function') window.TTAudio.playSwoosh();
    } 
    else if (btn.classList.contains('btn-join') || btn.innerText.includes('Сохранить')) {
       if (typeof window.TTAudio.playSuccess === 'function') window.TTAudio.playSuccess();
       else if (typeof window.TTAudio.playClick === 'function') window.TTAudio.playClick();
    }
    else {
       if (typeof window.TTAudio.playClick === 'function') window.TTAudio.playClick();
    }
  }
});

/* ==========================================
   ГЕНЕРАТОР ПИКСЕЛЬНЫХ NFT-АВАТАРОВ (CryptoPunks Style)
   ========================================== */
window.currentPreviewAvatarSvg = "";

window.generateRandomAvatar = function() {
    if (typeof vibrate === 'function') vibrate('light');
    if (window.TTAudio && typeof window.TTAudio.playPop === 'function') window.TTAudio.playPop();
    
    const bgColors = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981', '#06b6d4', '#3b82f6', '#1e293b', '#94a3b8', '#14b8a6'];
    const skinColors = ['#fcd34d', '#fde047', '#ffedd5', '#fed7aa', '#fdba74', '#fca5a5', '#d97706', '#b45309', '#78350f', '#451a03', '#86efac', '#cbd5e1'];
    const hairColors = ['#0f172a', '#334155', '#713f12', '#a16207', '#ca8a04', '#fef08a', '#dc2626', '#db2777', '#9333ea', '#2563eb', '#ffffff', '#10b981'];
    const clothColors = ['#0f172a', '#1d4ed8', '#047857', '#b91c1c', '#a21caf', '#be185d', '#eab308', '#f8fafc', '#64748b', '#000000'];

    const bg = bgColors[Math.floor(Math.random() * bgColors.length)];
    const skin = skinColors[Math.floor(Math.random() * skinColors.length)];
    const hairC = hairColors[Math.floor(Math.random() * hairColors.length)];
    const cloth1 = clothColors[Math.floor(Math.random() * clothColors.length)];
    const cloth2 = clothColors[Math.floor(Math.random() * clothColors.length)];

    const isFemale = Math.random() > 0.5;

    let svg = `<svg width="100%" height="100%" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style="image-rendering: pixelated; background: ${bg};">`;

    svg += `<rect x="10" y="17" width="4" height="2" fill="${skin}"/>`;
    
    const clothes = [
        `<rect x="5" y="19" width="14" height="5" fill="${cloth1}"/><rect x="6" y="18" width="12" height="1" fill="${cloth1}"/>`,
        `<rect x="4" y="18" width="16" height="6" fill="${cloth1}"/><rect x="11" y="19" width="2" height="5" fill="${cloth2}"/><rect x="5" y="18" width="1" height="6" fill="${cloth2}"/><rect x="18" y="18" width="1" height="6" fill="${cloth2}"/>`,
        `<rect x="6" y="19" width="3" height="5" fill="${cloth1}"/><rect x="15" y="19" width="3" height="5" fill="${cloth1}"/><rect x="6" y="22" width="12" height="2" fill="${cloth1}"/>`,
        `<rect x="4" y="19" width="16" height="5" fill="#0f172a"/><rect x="6" y="18" width="12" height="1" fill="#0f172a"/><rect x="10" y="19" width="4" height="5" fill="#fff"/><rect x="11" y="20" width="2" height="4" fill="#dc2626"/>`,
        `<rect x="5" y="19" width="14" height="5" fill="${cloth1}"/><rect x="6" y="18" width="12" height="1" fill="${cloth1}"/><rect x="5" y="21" width="14" height="1" fill="${cloth2}"/>`
    ];
    svg += clothes[Math.floor(Math.random() * clothes.length)];

    if (Math.random() > 0.8) {
        svg += `<rect x="9" y="19" width="1" height="1" fill="#fbbf24"/><rect x="14" y="19" width="1" height="1" fill="#fbbf24"/><rect x="10" y="20" width="1" height="1" fill="#fbbf24"/><rect x="13" y="20" width="1" height="1" fill="#fbbf24"/><rect x="11" y="21" width="2" height="1" fill="#fbbf24"/>`;
    }

    svg += `<rect x="8" y="9" width="8" height="8" fill="${skin}"/>`; 
    svg += `<rect x="9" y="17" width="6" height="1" fill="${skin}"/>`; 
    svg += `<rect x="7" y="11" width="1" height="4" fill="${skin}"/>`; 
    svg += `<rect x="16" y="11" width="1" height="4" fill="${skin}"/>`; 

    if (isFemale) {
        const lipColor = ['#ef4444', '#db2777', '#9333ea', '#78350f'][Math.floor(Math.random() * 4)];
        const eyeColor = ['#000', '#1e3a8a', '#064e3b'][Math.floor(Math.random() * 3)];
        svg += `<rect x="9" y="12" width="2" height="1" fill="${eyeColor}"/><rect x="13" y="12" width="2" height="1" fill="${eyeColor}"/>`; 
        svg += `<rect x="8" y="11" width="1" height="1" fill="${eyeColor}"/><rect x="15" y="11" width="1" height="1" fill="${eyeColor}"/>`; 
        svg += `<rect x="11" y="16" width="3" height="1" fill="${lipColor}"/>`; 
    } else {
        svg += `<rect x="9" y="12" width="2" height="1" fill="#000"/><rect x="13" y="12" width="2" height="1" fill="#000"/>`; 
        svg += `<rect x="11" y="16" width="3" height="1" fill="#444"/>`; 
    }

    if (!isFemale && Math.random() > 0.4) {
        const beards = [
            `<rect x="11" y="17" width="3" height="1" fill="${hairC}"/><rect x="12" y="18" width="1" height="1" fill="${hairC}"/>`,
            `<rect x="10" y="15" width="5" height="1" fill="${hairC}"/>`,
            `<rect x="8" y="14" width="1" height="4" fill="${hairC}"/><rect x="15" y="14" width="1" height="4" fill="${hairC}"/><rect x="9" y="16" width="6" height="3" fill="${hairC}"/>`,
            `<rect x="8" y="15" width="1" height="3" fill="#000" opacity="0.2"/><rect x="15" y="15" width="1" height="3" fill="#000" opacity="0.2"/><rect x="9" y="16" width="6" height="2" fill="#000" opacity="0.2"/>`
        ];
        svg += beards[Math.floor(Math.random() * beards.length)];
    }

    const hairstyles = [];
    if (isFemale) {
        hairstyles.push(
            `<rect x="7" y="7" width="10" height="2" fill="${hairC}"/><rect x="6" y="8" width="1" height="9" fill="${hairC}"/><rect x="17" y="8" width="1" height="9" fill="${hairC}"/><rect x="5" y="10" width="1" height="8" fill="${hairC}"/><rect x="18" y="10" width="1" height="8" fill="${hairC}"/>`,
            `<rect x="7" y="7" width="10" height="2" fill="${hairC}"/><rect x="6" y="8" width="2" height="6" fill="${hairC}"/><rect x="16" y="8" width="2" height="6" fill="${hairC}"/>`,
            `<rect x="7" y="7" width="10" height="2" fill="${hairC}"/><rect x="4" y="9" width="3" height="3" fill="${hairC}"/><rect x="17" y="9" width="3" height="3" fill="${hairC}"/>`,
            `<rect x="7" y="7" width="10" height="2" fill="${hairC}"/><rect x="9" y="4" width="6" height="3" fill="${hairC}"/><rect x="10" y="3" width="4" height="1" fill="${hairC}"/>`
        );
    } else {
        hairstyles.push(
            ``,
            `<rect x="7" y="7" width="10" height="2" fill="${hairC}"/><rect x="8" y="6" width="8" height="1" fill="${hairC}"/>`,
            `<rect x="7" y="7" width="10" height="2" fill="${hairC}"/><rect x="7" y="6" width="1" height="1" fill="${hairC}"/><rect x="9" y="5" width="2" height="2" fill="${hairC}"/><rect x="12" y="4" width="2" height="3" fill="${hairC}"/><rect x="15" y="6" width="1" height="1" fill="${hairC}"/>`,
            `<rect x="11" y="4" width="2" height="5" fill="${hairC}"/><rect x="10" y="5" width="1" height="4" fill="${hairC}"/>`
        );
    }
    
    if (Math.random() > 0.65) {
        const hats = [
            `<rect x="7" y="7" width="10" height="2" fill="${cloth2}"/><rect x="8" y="6" width="8" height="1" fill="${cloth2}"/><rect x="7" y="9" width="14" height="1" fill="${cloth2}"/>`,
            `<rect x="7" y="7" width="10" height="2" fill="${cloth2}"/><rect x="8" y="6" width="8" height="1" fill="${cloth2}"/><rect x="3" y="8" width="4" height="1" fill="${cloth2}"/>`,
            `<rect x="7" y="6" width="10" height="3" fill="${cloth2}"/><rect x="8" y="5" width="8" height="1" fill="${cloth2}"/><rect x="7" y="8" width="10" height="1" fill="${cloth1}"/>`,
            `<rect x="7" y="8" width="10" height="1" fill="${cloth2}"/><rect x="6" y="8" width="1" height="2" fill="${cloth2}"/><rect x="17" y="8" width="1" height="2" fill="${cloth2}"/>`,
            `<rect x="4" y="8" width="16" height="1" fill="#92400e"/><rect x="7" y="5" width="10" height="3" fill="#92400e"/><rect x="7" y="7" width="10" height="1" fill="#451a03"/>`
        ];
        svg += hats[Math.floor(Math.random() * hats.length)];
    } else {
        svg += hairstyles[Math.floor(Math.random() * hairstyles.length)];
    }

    if (Math.random() > 0.5) {
        const accs = [
            `<rect x="8" y="11" width="3" height="2" fill="#ef4444"/><rect x="13" y="11" width="3" height="2" fill="#3b82f6"/><rect x="11" y="11" width="2" height="1" fill="#fff"/><rect x="7" y="11" width="1" height="1" fill="#fff"/><rect x="16" y="11" width="1" height="1" fill="#fff"/>`,
            `<rect x="8" y="11" width="8" height="2" fill="#0f172a"/><rect x="7" y="11" width="1" height="1" fill="#0f172a"/><rect x="16" y="11" width="1" height="1" fill="#0f172a"/><rect x="9" y="11" width="2" height="1" fill="#475569"/><rect x="14" y="11" width="2" height="1" fill="#475569"/>`,
            `<rect x="12" y="11" width="4" height="3" fill="#0f172a"/><rect x="7" y="10" width="9" height="1" fill="#0f172a"/>`,
            `<rect x="13" y="16" width="3" height="1" fill="#fff"/><rect x="16" y="16" width="1" height="1" fill="#ef4444"/><rect x="17" y="15" width="1" height="1" fill="#94a3b8" opacity="0.6"/>`,
            `<circle cx="12" cy="16" r="2.5" fill="#f472b6" opacity="0.9"/>`,
            `<rect x="6" y="13" width="1" height="1" fill="#fbbf24"/>`
        ];
        svg += accs[Math.floor(Math.random() * accs.length)];
    }

    svg += `</svg>`;
    window.currentPreviewAvatarSvg = svg;

    var container = document.getElementById('avatar-preview-container');
    if (container) container.innerHTML = svg;
};
/* ==========================================
   АВТО-ПОДГОНКА РАЗМЕРА ЭКРАНА АРКАДЫ
   ========================================== */
function autoFitCyberPong() {
    var arcadeView = document.getElementById('view-arcade');
    if (!arcadeView || arcadeView.style.display === 'none') return;
    
    var navElement = document.querySelector('.bottom-nav');
    var bottomNavHeight = navElement ? navElement.offsetHeight : 65; 
    
    var topOffset = arcadeView.getBoundingClientRect().top;
    var perfectHeight = window.innerHeight - topOffset - bottomNavHeight;
    
    if (perfectHeight > 0) {
        arcadeView.style.height = perfectHeight + 'px';
    }
}

window.addEventListener('resize', autoFitCyberPong);
window.addEventListener('orientationchange', function() {
    setTimeout(autoFitCyberPong, 150);
});

document.addEventListener('DOMContentLoaded', function() {
    var arcadeView = document.getElementById('view-arcade');
    if (arcadeView) {
        var observer = new MutationObserver(function() {
            if (arcadeView.style.display !== 'none') {
                setTimeout(autoFitCyberPong, 50); 
            }
        });
        observer.observe(arcadeView, { attributes: true, attributeFilter: ['style'] });
    }
});

// ==========================================
// СОХРАНЕНИЕ ИНФОГРАФИКИ КАК КАРТИНКИ
// ==========================================
window.downloadTournamentPoster = function(tourId, tourTitle) {
    if (typeof vibrate === 'function') vibrate('medium');
    
    // ИСПРАВЛЕНО: используем правильную переменную tourId
    var targetBlock = document.getElementById('archive-details-' + tourId);
    
    if (!targetBlock || targetBlock.style.display === 'none') {
        if (typeof customAlert === 'function') customAlert("Сначала разверните историю турнира!");
        return;
    }

    if (typeof window.setAppProgress === 'function') {
        window.setAppProgress(10, 'Создаем картинку...');
    }

    // Временно делаем фон блока непрозрачным, чтобы картинка получилась красивой
    var originalBg = targetBlock.style.background;
    var originalBorder = targetBlock.style.border;
    var originalPadding = targetBlock.style.padding;
    var originalRadius = targetBlock.style.borderRadius;

    targetBlock.style.background = '#0b1120'; // Цвет фона приложения
    targetBlock.style.border = '2px solid var(--accent-amber)';
    targetBlock.style.padding = '20px';
    targetBlock.style.borderRadius = '16px';

    // Запускаем html2canvas
    html2canvas(targetBlock, {
        backgroundColor: '#0b1120',
        scale: 2, // Двойное качество для четкости
        useCORS: true, // Позволяет грузить внешние ресурсы
        logging: false
    }).then(function(canvas) {
        // Возвращаем стили обратно
        targetBlock.style.background = originalBg;
        targetBlock.style.border = originalBorder;
        targetBlock.style.padding = originalPadding;
        targetBlock.style.borderRadius = originalRadius;

        if (typeof window.setAppProgress === 'function') {
            window.setAppProgress(100, 'Готово!');
        }

        // Превращаем canvas в картинку и скачиваем
        var image = canvas.toDataURL("image/png");
        var link = document.createElement('a');
        
        // Формируем красивое имя файла
        var safeTitle = (tourTitle || 'Турнир').replace(/[^a-zа-яё0-9]/gi, '_');
        link.download = "Клуб_ЧМЗ_" + safeTitle + ".png";
        
        link.href = image;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        if (window.TTAudio && typeof window.TTAudio.playSuccess === 'function') {
             window.TTAudio.playSuccess();
        }
        
    }).catch(function(err) {
        // Возвращаем стили обратно в случае ошибки
        targetBlock.style.background = originalBg;
        targetBlock.style.border = originalBorder;
        targetBlock.style.padding = originalPadding;
        targetBlock.style.borderRadius = originalRadius;
        
        if (typeof customAlert === 'function') {
             customAlert("Ошибка сохранения: " + err.message);
        }
    });
};

// ==========================================
// СОХРАНЕНИЕ ИНФОГРАФИКИ КАК МНОГОСТРАНИЧНЫЙ PDF
// ==========================================
window.downloadTournamentPDF = function(tourId, tourTitle) {
    if (typeof vibrate === 'function') vibrate('medium');
    
    var targetBlock = document.getElementById('archive-details-' + tourId);
    
    if (!targetBlock || targetBlock.style.display === 'none') {
        if (typeof customAlert === 'function') customAlert("Сначала разверните историю турнира!");
        return;
    }

    if (typeof window.setAppProgress === 'function') {
        window.setAppProgress(10, 'Формируем PDF...');
    }

    var originalBg = targetBlock.style.background;
    var originalBorder = targetBlock.style.border;
    var originalPadding = targetBlock.style.padding;
    var originalRadius = targetBlock.style.borderRadius;

    targetBlock.style.background = '#0b1120';
    targetBlock.style.border = '2px solid var(--accent-amber)';
    targetBlock.style.padding = '20px';
    targetBlock.style.borderRadius = '16px';

    html2canvas(targetBlock, {
        backgroundColor: '#0b1120',
        scale: 2, 
        useCORS: true,
        logging: false
    }).then(function(canvas) {
        targetBlock.style.background = originalBg;
        targetBlock.style.border = originalBorder;
        targetBlock.style.padding = originalPadding;
        targetBlock.style.borderRadius = originalRadius;

        if (typeof window.setAppProgress === 'function') {
            window.setAppProgress(100, 'Готово!');
        }

        var imgData = canvas.toDataURL('image/png');
        var jsPDF = window.jspdf.jsPDF;
        
        var pdf = new jsPDF('p', 'mm', 'a4');
        var pdfWidth = pdf.internal.pageSize.getWidth();     // Ширина А4 (210 мм)
        var pdfHeight = pdf.internal.pageSize.getHeight();   // Высота А4 (297 мм)
        
        var imgHeight = (canvas.height * pdfWidth) / canvas.width;
        var heightLeft = imgHeight;
        var position = 0;

        // Документ автоматически разбивается на страницы А4, обеспечивая нормальную прокрутку на телефонах
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
        heightLeft -= pdfHeight;

        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
            heightLeft -= pdfHeight;
        }

        var safeTitle = (tourTitle || 'Турнир').replace(/[^a-zа-яё0-9]/gi, '_');
        pdf.save("Клуб_ЧМЗ_" + safeTitle + ".pdf");
        
        if (window.TTAudio && typeof window.TTAudio.playSuccess === 'function') {
             window.TTAudio.playSuccess();
        }
        
    }).catch(function(err) {
        targetBlock.style.background = originalBg;
        targetBlock.style.border = originalBorder;
        targetBlock.style.padding = originalPadding;
        targetBlock.style.borderRadius = originalRadius;
        if (typeof customAlert === 'function') customAlert("Ошибка PDF: " + err.message);
    });
};

/* ==========================================
   УНИВЕРСАЛЬНЫЙ ЗАКРЫВАТЕЛЬ ОКОН (АБСОЛЮТНЫЙ ПЕРЕХВАТ)
   ========================================== */
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal-overlay')) {
        closeModalSmoothly(e.target.id);
        return;
    }
    
    var clickedBtn = e.target.closest('button, .close-btn, .btn-cancel-modal, [data-close], .btn-info, .btn-plan');
    if (clickedBtn) {
        var isCloseBtn = clickedBtn.hasAttribute('data-close') || 
                         clickedBtn.classList.contains('close-btn') || 
                         clickedBtn.classList.contains('btn-cancel-modal');
        
        var btnText = clickedBtn.innerText.trim().toLowerCase();
        if (btnText === 'понятно' || btnText === 'закрыть' || btnText === 'ok' || btnText === 'ок') {
            isCloseBtn = true;
        }

        if (isCloseBtn) {
            var modalOverlay = clickedBtn.closest('.modal-overlay');
            if (modalOverlay) {
                closeModalSmoothly(modalOverlay.id);
            }
        }
    }
});

// Функция для генерации парного турнира "Слепой жребий"
async function generateBlindDoubles(participantUids) {
    if (!isSuperAdmin()) return;
    
    console.log("🎲 Запускаем слепой жребий...");
    let players = [];
    
    // 1. Получаем актуальный рейтинг всех участников из базы
    for (let uid of participantUids) {
        let doc = await db.collection('users').doc(uid).get();
        if (doc.exists) {
            let data = doc.data();
            players.push({
                uid: uid,
                name: data.name,
                rating: data.rating || 1000
            });
        }
    }

    // 2. Сортируем игроков по рейтингу (от сильных к слабым)
    players.sort((a, b) => b.rating - a.rating);

    // 3. Делим пополам на "Профи" и "Любителей"
    let half = Math.ceil(players.length / 2);
    let pros = players.slice(0, half);
    let amateurs = players.slice(half);

    // 4. Перемешиваем корзину "Любителей" (тот самый слепой жребий)
    amateurs.sort(() => Math.random() - 0.5);

    // 5. Формируем команды
    let pairs = [];
    for (let i = 0; i < pros.length; i++) {
        let p1 = pros[i];
        let p2 = amateurs[i];
        
        if (p2) {
            let teamRating = Math.round((p1.rating + p2.rating) / 2);
            pairs.push({
                teamName: `${p1.name} и ${p2.name}`,
                p1: p1,
                p2: p2,
                teamRating: teamRating
            });
        } else {
            // Если нечетное количество игроков, последний профи остается без пары
            pairs.push({
                teamName: `${p1.name} (Без пары - автопроход)`,
                p1: p1,
                p2: null,
                teamRating: p1.rating
            });
        }
    }

    // 6. Красиво выводим результат в консоль и на экран
    let resultText = "🏆 ПАРЫ НА ТУРНИР СГЕНЕРИРОВАНЫ:\n\n";
    pairs.forEach((p, idx) => {
        resultText += `Команда ${idx + 1}: ${p.teamName} (Ср. Эло: ${p.teamRating})\n`;
    });
    
    console.log(resultText);
    if(typeof customAlert === 'function') {
        customAlert(`<div style="text-align:left; font-size:14px; white-space: pre-wrap;">${resultText}</div>`);
    } else {
        alert(resultText);
    }
    
    return pairs;
}


// ==========================================
// ЭТАП 4: АНАЛИТИКА ПРОФИЛЯ (SPARKLINE + RADAR), ДЕРЕВО СЕТКИ И SHARE-КАРТОЧКА
// ==========================================
window.buildEloSparklineSvg = function(matches, currentElo, uid) {
  var elo = parseInt(currentElo, 10) || 1000;
  var pts = [elo];
  var list = (matches || []).slice(0, 15);
  var cur = elo;
  for (var i = 0; i < list.length; i++) {
    var m = list[i];
    var isDoubles = m.type === 'doubles';
    var isWin = false;
    if (isDoubles) {
      var inT1 = (m.team1Uids && m.team1Uids.indexOf(uid) !== -1) || (m.p1Uid === uid);
      var s1 = m.team1Score !== undefined ? m.team1Score : (m.p1Score || 0);
      var s2 = m.team2Score !== undefined ? m.team2Score : (m.p2Score || 0);
      isWin = inT1 ? (s1 > s2) : (s2 > s1);
    } else {
      isWin = (m.p1Uid === uid) ? ((m.p1Score || 0) > (m.p2Score || 0)) : ((m.p2Score || 0) > (m.p1Score || 0));
    }
    var step = parseInt(m.eloDelta, 10) || 14;
    cur = Math.max(100, cur + (isWin ? -step : step));
    pts.unshift(cur);
  }
  if (pts.length < 2) pts = [elo - 12, elo];
  var minV = Math.min.apply(null, pts) - 10;
  var maxV = Math.max.apply(null, pts) + 10;
  var span = Math.max(20, maxV - minV);
  var W = 140, H = 54, pad = 5;
  var coords = pts.map(function(v, idx) {
    var x = pad + (idx / (pts.length - 1)) * (W - pad * 2);
    var y = (H - pad) - ((v - minV) / span) * (H - pad * 2);
    return x.toFixed(1) + ',' + y.toFixed(1);
  });
  var linePts = coords.join(' ');
  var areaPts = pad + ',' + (H - pad) + ' ' + linePts + ' ' + (W - pad) + ',' + (H - pad);
  var trendUp = pts[pts.length - 1] >= pts[0];
  var stroke = trendUp ? '#10b981' : '#f43f5e';
  var gid = 'sp_' + Math.floor(Math.random() * 100000);
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%; height:56px; overflow:visible;">' +
    '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0%" stop-color="' + stroke + '" stop-opacity="0.35"/><stop offset="100%" stop-color="' + stroke + '" stop-opacity="0"/>' +
    '</linearGradient></defs>' +
    '<polygon points="' + areaPts + '" fill="url(#' + gid + ')"/>' +
    '<polyline fill="none" stroke="' + stroke + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="' + linePts + '"/>' +
    '<circle cx="' + coords[coords.length - 1].split(',')[0] + '" cy="' + coords[coords.length - 1].split(',')[1] + '" r="3.5" fill="' + stroke + '"/>' +
    '</svg>';
};

window.buildRadarChartSvg = function(u, mins) {
  var matches = parseInt(u.matches, 10) || 0;
  var wins = parseInt(u.wins, 10) || 0;
  var winrate = matches > 0 ? Math.min(1, wins / matches) : 0.25;
  var activity = Math.min(1, Math.max(0.15, (matches / 30) * 0.6 + ((mins || 0) / 600) * 0.4));
  var streak = Math.min(1, Math.max(0.15, (parseInt(u.winStreak, 10) || 0) / 5));
  var tours = Math.min(1, Math.max(0.15, (parseInt(u.tournamentsPlayed, 10) || 0) / 5));
  var vals = [winrate, activity, streak, tours];
  var labels = ['Винрейт', 'Актив', 'Серия', 'Турниры'];
  var cx = 60, cy = 46, R = 28;
  var dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  var poly = vals.map(function(v, i) {
    return (cx + dirs[i][0] * R * v).toFixed(1) + ',' + (cy + dirs[i][1] * R * v).toFixed(1);
  }).join(' ');
  var grid1 = dirs.map(function(d) { return (cx + d[0] * R).toFixed(1) + ',' + (cy + d[1] * R).toFixed(1); }).join(' ');
  var grid2 = dirs.map(function(d) { return (cx + d[0] * R * 0.5).toFixed(1) + ',' + (cy + d[1] * R * 0.5).toFixed(1); }).join(' ');
  return '<svg viewBox="0 0 120 92" style="width:100%; max-width:130px; height:84px;">' +
    '<polygon points="' + grid1 + '" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="1"/>' +
    '<polygon points="' + grid2 + '" fill="none" stroke="rgba(148,163,184,0.15)" stroke-width="1"/>' +
    '<line x1="' + cx + '" y1="' + (cy - R) + '" x2="' + cx + '" y2="' + (cy + R) + '" stroke="rgba(148,163,184,0.18)" stroke-width="1"/>' +
    '<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="rgba(148,163,184,0.18)" stroke-width="1"/>' +
    '<polygon points="' + poly + '" fill="rgba(124,58,237,0.32)" stroke="#a78bfa" stroke-width="2"/>' +
    '<text x="' + cx + '" y="10" text-anchor="middle" fill="#94a3b8" font-size="8" font-weight="700">' + labels[0] + '</text>' +
    '<text x="' + (cx + R + 4) + '" y="' + (cy + 3) + '" text-anchor="start" fill="#94a3b8" font-size="8" font-weight="700">' + labels[1] + '</text>' +
    '<text x="' + cx + '" y="' + (cy + R + 12) + '" text-anchor="middle" fill="#94a3b8" font-size="8" font-weight="700">' + labels[2] + '</text>' +
    '<text x="' + (cx - R - 4) + '" y="' + (cy + 3) + '" text-anchor="end" fill="#94a3b8" font-size="8" font-weight="700">' + labels[3] + '</text>' +
    '</svg>';
};

window.renderProfileAnalytics = function(containerId, u, matches, uid, mins) {
  var el = document.getElementById(containerId);
  if (!el || !u) return;
  var elo = u.elo !== undefined ? u.elo : 1000;
  var totalM = parseInt(u.matches, 10) || 0;
  var wins = parseInt(u.wins, 10) || 0;
  var losses = parseInt(u.losses, 10) || 0;
  var wr = totalM > 0 ? Math.round((wins / totalM) * 100) : 0;
  var streak = parseInt(u.winStreak, 10) || 0;
  var tours = parseInt(u.tournamentsPlayed, 10) || 0;
  var hoursStr = ((mins || 0) / 60).toFixed(1);
  var lastDelta = parseInt(u.lastEloDelta, 10) || 0;
  var deltaStr = lastDelta > 0 ? ('+' + lastDelta) : (lastDelta < 0 ? String(lastDelta) : '0');

  var recentCount = Math.min(15, (matches || []).length);
  var trendText = recentCount > 0 ? ('По последним ' + recentCount + ' играм') : 'Нет сыгранных игр';

  el.innerHTML =
    '<div class="analytics-unified-card" onclick="this.classList.toggle(\'expanded\'); if(typeof vibrate===\'function\') vibrate(\'light\');">' +
      '<div class="analytics-unified-head">' +
        '<span class="analytics-unified-title">Аналитика формы и стиля</span>' +
        '<span class="analytics-unified-toggle">Подробнее <span class="analytics-chevron">▾</span></span>' +
      '</div>' +
      '<div class="analytics-charts-row">' +
        '<div class="analytics-mini-box"><div class="analytics-title">Форма (Эло)</div>' + buildEloSparklineSvg(matches, elo, uid) + '</div>' +
        '<div class="analytics-mini-box"><div class="analytics-title">Профиль игры</div>' + buildRadarChartSvg(u, mins) + '</div>' +
      '</div>' +
      '<div class="analytics-details-collapse">' +
        '<div class="analytics-details-inner">' +
          '<div class="analytics-details-content">' +
            '<div class="analytics-stat-row"><span>Сыграно матчей:</span><b>' + totalM + ' (' + wins + 'В – ' + losses + 'П)</b></div>' +
            '<div class="analytics-stat-row"><span>Процент побед:</span><b>' + wr + '%</b></div>' +
            '<div class="analytics-stat-row"><span>Серия побед:</span><b>' + streak + ' подряд</b></div>' +
            '<div class="analytics-stat-row"><span>График формы:</span><b>' + trendText + '</b></div>' +
            '<div style="font-size:11px; opacity:0.8; margin-top:2px;">Радар оценивает баланс между винрейтом, часами у стола, серией побед и участием в турнирах.</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
};

window.renderOlympicBracketTree = function(matches) {
  if (!matches || matches.length === 0) return '';
  var roundsMap = {};
  var roundKeys = [];
  for (var i = 0; i < matches.length; i++) {
    var m = matches[i];
    if (m.stage === 'group') continue;
    var rKey = m.olympicRound ? ('R' + m.olympicRound) : (m.stage === 'quarter' ? '1/4' : (m.stage === 'semi' ? '1/2' : 'Финал'));
    if (!roundsMap[rKey]) { roundsMap[rKey] = []; roundKeys.push(rKey); }
    roundsMap[rKey].push(m);
  }
  if (roundKeys.length === 0) return '';
  var colsHtml = '';
  for (var k = 0; k < roundKeys.length; k++) {
    var rk = roundKeys[k];
    var rMatches = roundsMap[rk];
    var nodesHtml = '';
    for (var j = 0; j < rMatches.length; j++) {
      var pm = rMatches[j];
      var p1Win = pm.score1 !== null && pm.score1 > pm.score2;
      var p2Win = pm.score1 !== null && pm.score2 > pm.score1;
      nodesHtml += '<div class="bracket-match-node ' + (pm.id === 'first' ? 'is-final' : '') + '">' +
        '<div style="font-size:9px; color:var(--text-muted); font-weight:700;">' + cleanHtml(pm.title || '') + '</div>' +
        '<div class="bracket-player-row ' + (p1Win ? 'winner' : '') + '"><span class="bracket-player-name">' + cleanHtml(pm.p1Name) + '</span><span class="bracket-score-pill">' + (pm.score1 !== null ? pm.score1 : '-') + '</span></div>' +
        '<div class="bracket-player-row ' + (p2Win ? 'winner' : '') + '"><span class="bracket-player-name">' + cleanHtml(pm.p2Name) + '</span><span class="bracket-score-pill">' + (pm.score2 !== null ? pm.score2 : '-') + '</span></div>' +
        '</div>';
    }
    colsHtml += '<div class="bracket-round-col"><div class="bracket-round-label">' + (rk.indexOf('R') === 0 ? ('Раунд ' + rk.slice(1)) : rk) + '</div>' + nodesHtml + '</div>';
  }
  return '<div class="bracket-scroll"><div class="bracket-tree">' + colsHtml + '</div></div>';
};

window.openShareCardModal = function() {
  if (typeof currentUserProfile === 'undefined' || !currentUserProfile) return;
  var u = currentUserProfile;
  var elo = u.elo !== undefined ? u.elo : 1000;
  var wins = parseInt(u.wins, 10) || 0;
  var matches = parseInt(u.matches, 10) || 0;
  var wr = matches > 0 ? Math.round((wins / matches) * 100) : 0;
  var avEl = document.getElementById('share-card-avatar');
  if (avEl) avEl.innerHTML = u.avatarSvg || '<svg class="tt-icon" style="width:36px;height:36px;"><use href="#icon-nav-profile"></use></svg>';
  document.getElementById('share-card-name').innerText = u.name || 'Игрок';
  document.getElementById('share-card-rank').innerText = typeof getPlayerStatus === 'function' ? getPlayerStatus(elo) : 'Игрок';
  document.getElementById('share-card-elo').innerText = elo;
  document.getElementById('share-card-stats').innerHTML = '<div><b>' + matches + '</b><br><span style="font-size:10px;color:#94a3b8;">Матчей</span></div><div><b>' + wins + '</b><br><span style="font-size:10px;color:#94a3b8;">Побед</span></div><div><b>' + wr + '%</b><br><span style="font-size:10px;color:#94a3b8;">Винрейт</span></div>';
  document.getElementById('share-card-sparkline').innerHTML = buildEloSparklineSvg(window._lastProfileMatches || [], elo, u.uid);
  openModalSmoothly('share-card-modal');
};

window.downloadShareStoryCard = function() {
  var node = document.getElementById('share-story-capture');
  if (!node || typeof html2canvas !== 'function') {
    if (typeof customAlert === 'function') customAlert('Генератор картинок ещё загружается, попробуйте через секунду.');
    return;
  }
  html2canvas(node, { backgroundColor: '#090d1a', scale: 2 }).then(function(canvas) {
    var link = document.createElement('a');
    link.download = 'tt-chelyabinsk-card.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });
};
