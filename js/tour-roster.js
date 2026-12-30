// ==========================================
// УПРАВЛЕНИЕ СОСТАВОМ ТУРНИРА: ИГРОКИ КЛУБА (АДМИНКА)
// Подключается ПОСЛЕ js/app.js и переопределяет окно управления составом,
// добавляя возможность выбирать игроков из списка клуба (не только гостей).
// ==========================================

// Открытие окна управления составом (переопределяет версию из app.js):
// + отписка от старого слушателя и подгрузка списка игроков клуба
window.openTourPlayersModal = function(tourId) {
    if (typeof vibrate === 'function') vibrate('light');
    document.getElementById('manage-tour-id').value = tourId;
    openModalSmoothly('tour-players-modal');

    // Отписываемся от предыдущего слушателя, чтобы не плодить дубли при повторном открытии
    if (typeof window.tourPlayersUnsubscribe === 'function') {
        window.tourPlayersUnsubscribe();
        window.tourPlayersUnsubscribe = null;
    }

    // Сбрасываем поле поиска при открытии
    var searchEl = document.getElementById('tour-club-search');
    if (searchEl) searchEl.value = '';
    window.tourCurrentPartsCache = [];

    // Подгружаем список игроков клуба для быстрого добавления в состав
    var sel = document.getElementById('tour-club-player-select');
    if (sel) sel.innerHTML = '<option value="">Загрузка списка игроков...</option>';
    db.collection('users').get().then(function(snap) {
        var clubPlayers = [];
        snap.forEach(function(uDoc) {
            var d = uDoc.data() || {};
            if (uDoc.id.match(/^(tg|google)_/) || d.isVerified) {
                clubPlayers.push({ uid: uDoc.id, name: d.name || 'Игрок', elo: parseInt(d.elo, 10) || 1000 });
            }
        });
        clubPlayers.sort(function(a, b) { return a.name.localeCompare(b.name, 'ru'); });
        window.tourClubPlayersCache = clubPlayers;
        db.collection('tournaments').doc(tourId).get().then(function(doc) {
            renderTourClubSelect(doc.exists ? (doc.data().participants || []) : []);
        });
    }).catch(function(e) {
        if (sel) sel.innerHTML = '<option value="">(Не удалось загрузить список)</option>';
    });

    // Слушаем список участников в реальном времени
    window.tourPlayersUnsubscribe = db.collection('tournaments').doc(tourId).onSnapshot(function(doc) {
        if (!doc.exists) return;
        var parts = doc.data().participants || [];
        window.tourCurrentPartsCache = parts;
        var checkedCnt = parts.filter(function(p) { return !!(p && p.checkedIn); }).length;
        var countEl = document.getElementById('tour-players-count');
        if (countEl) countEl.textContent = '✅ ' + checkedCnt + ' / ' + parts.length;

        var listEl = document.getElementById('tour-players-list');
        if (!listEl) return;

        var html = '';
        parts.forEach(function(p, idx) {
            var isGuest = (p.uid && p.uid.indexOf('guest_') === 0);
            var isConfirmed = !!p.checkedIn;
            html += '<div class="roster-player-row" style="' + (isConfirmed ? 'border-color:rgba(16,185,129,0.45);' : 'opacity:0.82;') + '">' +
                    '<div class="roster-player-info">' +
                      '<span class="roster-player-num">' + (idx + 1) + '.</span>' +
                      '<span class="roster-player-name">' + cleanHtml(p.name) + '</span>' +
                      '<span class="roster-player-elo">' + (parseInt(p.elo, 10) || 1000) + '</span>' +
                      (isGuest ? '<span class="roster-player-guest">Гость</span>' : '') +
                    '</div>' +
                    '<div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">' +
                      '<button type="button" class="roster-checkin-btn' + (isConfirmed ? ' is-confirmed' : '') + '" onclick="togglePlayerCheckIn(\''+escapeJS(tourId)+'\', \''+escapeJS(p.uid)+'\')">' + (isConfirmed ? '✅ На месте' : '⏳ Ждём') + '</button>' +
                      '<button type="button" class="roster-del-btn" onclick="removePlayerFromTour(\''+escapeJS(tourId)+'\', \''+escapeJS(p.uid)+'\')" title="Удалить">✕</button>' +
                    '</div>' +
                    '</div>';
        });
        listEl.innerHTML = html || '<span class="empty-note">Пока никто не записался</span>';

        // Обновляем выпадающий список клуба (исключаем уже добавленных)
        renderTourClubSelect(parts);
    });
};

window.closeTourPlayersModal = function() {
    if (typeof window.tourPlayersUnsubscribe === 'function') {
        window.tourPlayersUnsubscribe();
        window.tourPlayersUnsubscribe = null;
    }
    if(typeof closeModalSmoothly === 'function') closeModalSmoothly('tour-players-modal');
};

// Обновление выпадающего списка игроков клуба (показываем только тех, кого еще нет в составе + фильтр поиска)
function renderTourClubSelect(parts) {
    var sel = document.getElementById('tour-club-player-select');
    if (!sel) return;
    var searchEl = document.getElementById('tour-club-search');
    var query = searchEl ? searchEl.value.trim().toLowerCase() : '';
    var cache = window.tourClubPlayersCache || [];
    var html = '';
    var available = 0;
    cache.forEach(function(p) {
        var alreadyIn = false;
        (parts || []).forEach(function(tp) { if (tp.uid === p.uid) alreadyIn = true; });
        if (alreadyIn) return;
        if (query && (p.name || '').toLowerCase().indexOf(query) === -1) return;
        html += '<option value="' + escapeJS(p.uid) + '">' + cleanHtml(p.name) + ' (' + (parseInt(p.elo, 10) || 1000) + ')</option>';
        available++;
    });
    if (available === 0) {
        sel.innerHTML = '<option value="">' + (query ? '(Никого не найдено)' : '(Все игроки клуба уже в составе)') + '</option>';
    } else {
        var headerOpt = query ? ('-- Найдено: ' + available + ' --') : '-- Выберите игрока клуба --';
        sel.innerHTML = '<option value="">' + headerOpt + '</option>' + html;
    }
}

window.filterTourClubSelect = function() {
    renderTourClubSelect(window.tourCurrentPartsCache || []);
};

// Добавление игрока клуба из выпадающего списка (с настоящим uid и реальным Эло)
window.addClubPlayerToTour = function() {
    if (!isSuperAdmin()) return;
    var tourId = document.getElementById('manage-tour-id').value;
    var sel = document.getElementById('tour-club-player-select');
    var uid = sel ? sel.value : '';
    if (!tourId || !uid) return customAlert("Выберите игрока из списка клуба!");

    var player = null;
    var cache = window.tourClubPlayersCache || [];
    for (var i = 0; i < cache.length; i++) {
        if (cache[i].uid === uid) { player = cache[i]; break; }
    }
    if (!player) return customAlert("Игрок не найден в списке, обновите окно.");

    if (typeof vibrate === 'function') vibrate('light');

    var ref = db.collection('tournaments').doc(tourId);
    db.runTransaction(function(t) {
        return t.get(ref).then(function(doc) {
            if (!doc.exists) return;
            // Состав можно менять только до старта турнира
            if (doc.data().status && doc.data().status !== 'registration') return;
            var parts = doc.data().participants || [];
            for (var j = 0; j < parts.length; j++) {
                if (parts[j].uid === uid) return; // Уже в составе
            }
            parts.push({ uid: player.uid, name: player.name, elo: player.elo, checkedIn: true, checkedInAt: Date.now() });
            t.update(ref, { participants: parts });
        });
    }).catch(function(e) { console.error("Ошибка добавления игрока клуба", e); });
};

window.togglePlayerCheckIn = function(tourId, playerUid) {
    if (!isSuperAdmin() || !tourId || !playerUid) return;
    if (typeof vibrate === 'function') vibrate('light');
    var ref = db.collection('tournaments').doc(tourId);
    db.runTransaction(function(t) {
        return t.get(ref).then(function(doc) {
            if (!doc.exists) return;
            var parts = doc.data().participants || [];
            for (var i = 0; i < parts.length; i++) {
                if (parts[i].uid === playerUid) {
                    parts[i].checkedIn = !parts[i].checkedIn;
                    parts[i].checkedInAt = parts[i].checkedIn ? Date.now() : null;
                    break;
                }
            }
            t.update(ref, { participants: parts });
        });
    }).catch(function(e) { console.error("Ошибка смены статуса подтверждения", e); });
};

window.confirmAllTourPlayers = function() {
    if (!isSuperAdmin()) return;
    var tourId = document.getElementById('manage-tour-id').value;
    if (!tourId) return;
    if (typeof vibrate === 'function') vibrate('light');
    var ref = db.collection('tournaments').doc(tourId);
    db.runTransaction(function(t) {
        return t.get(ref).then(function(doc) {
            if (!doc.exists) return;
            var parts = doc.data().participants || [];
            var now = Date.now();
            for (var i = 0; i < parts.length; i++) {
                if (!parts[i].checkedIn) {
                    parts[i].checkedIn = true;
                    parts[i].checkedInAt = now;
                }
            }
            t.update(ref, { participants: parts });
        });
    }).catch(function(e) { console.error("Ошибка массового подтверждения", e); });
};
