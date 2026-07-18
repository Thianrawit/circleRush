/* ============================================
   History Manager - LocalStorage + Export
   ============================================ */

export class HistoryManager {
  constructor() {
    this.STORAGE_KEY = 'ar_copyright_osu_history';
    this.selectedIds = new Set();
  }

  _genId() { return Date.now().toString(36) + Math.random().toString(36).substr(2, 6); }

  getAll() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch { return []; }
  }

  _saveAll(records) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(records));
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        const trimmed = records.slice(-50);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(trimmed));
      }
    }
  }

  addRecord(gameResult) {
    const record = {
      id: this._genId(),
      playerName: gameResult.playerName,
      date: gameResult.date,
      time: gameResult.time,
      score: gameResult.score,
      rounds: gameResult.rounds,
      taps: gameResult.taps,
      hits: gameResult.hits,
      maxCombo: gameResult.combo,
      timeLimit: gameResult.timeLimit,
      duration: gameResult.duration,
      timestamp: gameResult.timestamp
    };
    const records = this.getAll();
    records.push(record);
    this._saveAll(records);
    return record;
  }

  getGroupedByDate() {
    const records = this.getAll();
    const grouped = {};
    records.sort((a, b) => b.timestamp - a.timestamp);
    for (const r of records) {
      if (!grouped[r.date]) grouped[r.date] = [];
      grouped[r.date].push(r);
    }
    return grouped;
  }

  getByDateRange(startDate, endDate) {
    return this.getAll().filter(r => r.date >= startDate && r.date <= endDate);
  }

  isNewHighScore(record) {
    if (!record || !record.timeLimit || typeof record.score !== 'number') return false;
    const records = this.getAll().filter(r => parseInt(r.timeLimit) === parseInt(record.timeLimit));
    const others = records.filter(r => r.id !== record.id);
    if (others.length === 0 && record.score > 0) return true; // First score is a high score if > 0
    if (others.length === 0) return false;
    const maxScore = Math.max(...others.map(r => r.score));
    return record.score > maxScore;
  }

  toggleSelection(id) {
    if (this.selectedIds.has(id)) this.selectedIds.delete(id);
    else this.selectedIds.add(id);
  }

  selectAll(records = null) {
    (records || this.getAll()).forEach(r => this.selectedIds.add(r.id));
  }

  deselectAll() { this.selectedIds.clear(); }

  deleteSelected() {
    if (this.selectedIds.size === 0) return false;
    const records = this.getAll().filter(r => !this.selectedIds.has(r.id));
    this._saveAll(records);
    this.deselectAll();
    this._toast('ลบข้อมูลสำเร็จ 🗑️');
    return true;
  }

  getSelected() { return this.getAll().filter(r => this.selectedIds.has(r.id)); }

  hasSelection() { return this.selectedIds.size > 0; }

  _recordsToTable(records) {
    return records.map(r => ({
      'ชื่อผู้เล่น': r.playerName,
      'วันที่': r.date,
      'เวลา': r.time,
      'คะแนน': r.score,
      'จำนวนรอบ': r.rounds,
      'แตะทั้งหมด': r.taps,
      'Perfect': r.hits?.perfect || 0,
      'Great': r.hits?.great || 0,
      'Good': r.hits?.good || 0,
      'Trap (-1)': r.hits?.trap || 0,
      'Max Combo': r.maxCombo || 0,
      'เวลาจำกัด (วิ)': r.timeLimit,
      'ระยะเวลา': r.duration,
    }));
  }

  exportCSV(records) {
    if (!records?.length) { this._toast('ไม่มีข้อมูลให้ส่งออก'); return; }
    const table = this._recordsToTable(records);
    const headers = Object.keys(table[0]);
    let csv = '\uFEFF' + headers.join(',') + '\n';
    for (const row of table) {
      csv += headers.map(h => {
        const v = (row[h] || '').toString();
        return v.includes(',') || v.includes('"') ? `"${v.replace(/"/g,'""')}"` : v;
      }).join(',') + '\n';
    }
    this._download(csv, `osu_scores_${this._ds()}.csv`, 'text/csv;charset=utf-8');
    this._toast('ส่งออก CSV สำเร็จ ✅');
  }

  exportExcel(records) {
    if (!records?.length) { this._toast('ไม่มีข้อมูลให้ส่งออก'); return; }
    if (typeof XLSX === 'undefined') { this.exportCSV(records); return; }
    try {
      const table = this._recordsToTable(records);
      const ws = XLSX.utils.json_to_sheet(table);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'คะแนน');
      ws['!cols'] = Object.keys(table[0]).map(k => ({ wch: Math.max(k.length * 2, 12) }));
      XLSX.writeFile(wb, `osu_scores_${this._ds()}.xlsx`);
      this._toast('ส่งออก Excel สำเร็จ ✅');
    } catch { this.exportCSV(records); }
  }

  _download(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
  }

  _ds() { return new Date().toISOString().split('T')[0]; }

  _toast(msg) {
    let t = document.getElementById('app-toast');
    if (!t) { t = document.createElement('div'); t.id = 'app-toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
  }

  _esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  _fmtDate(ds) {
    try {
      return new Date(ds + 'T00:00:00').toLocaleDateString('th-TH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    } catch { return ds; }
  }

  renderHistory(container, timeLimit = 30, sortOrder = 'desc') {
    let records = this.getAll().filter(r => parseInt(r.timeLimit) === parseInt(timeLimit));
    container.innerHTML = '';
    
    if (!records.length) {
      container.innerHTML = '<p class="text-center text-white/25 py-12 text-sm">ยังไม่มีประวัติการเล่น</p>';
      return;
    }

    // Sort descending by score first to calculate absolute ranks
    records.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.timestamp - a.timestamp; // Tie-breaker: newer record wins
    });

    // Assign ranks
    for (let i = 0; i < records.length; i++) {
      records[i]._rank = i + 1;
    }

    // Apply user selected sort order
    if (sortOrder === 'asc') {
      records.reverse();
    }

    const div = document.createElement('div');
    div.className = 'fade-in';
    
    for (const r of records) {
      const el = document.createElement('div');
      el.className = 'history-record' + (this.selectedIds.has(r.id) ? ' selected' : '');
      const cb = document.createElement('div');
      cb.className = 'record-checkbox' + (this.selectedIds.has(r.id) ? ' checked' : '');
      
      const badge = document.createElement('div');
      badge.style.width = '60px';
      badge.style.height = '60px';
      
      if (r._rank === 1) {
        badge.className = 'score-badge medal-1 flex-col !leading-tight';
        badge.innerHTML = '<div style="font-size:24px">🥇</div><div style="font-size:16px;font-weight:bold">' + r.score + '</div>';
      } else if (r._rank === 2) {
        badge.className = 'score-badge medal-2 flex-col !leading-tight';
        badge.innerHTML = '<div style="font-size:24px">🥈</div><div style="font-size:16px;font-weight:bold">' + r.score + '</div>';
      } else if (r._rank === 3) {
        badge.className = 'score-badge medal-3 flex-col !leading-tight';
        badge.innerHTML = '<div style="font-size:24px">🥉</div><div style="font-size:16px;font-weight:bold">' + r.score + '</div>';
      } else {
        badge.className = 'score-badge ' + (r.score >= 30 ? 'high' : r.score >= 15 ? 'mid' : 'low');
        badge.style.fontSize = '22px';
        badge.textContent = r.score;
      }

      const info = document.createElement('div');
      info.style.cssText = 'flex:1;min-width:0;margin-left:8px;';
      info.innerHTML = `
        <div style="font-weight:800;font-size:20px;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.2;">
          <span style="color:#a855f7;font-size:18px;margin-right:8px;font-weight:900;">#${r._rank}</span> 
          ${this._esc(r.playerName)}
        </div>
        <div style="font-size:14px;color:rgba(255,255,255,0.6);margin-top:4px;">
          ${r.date} เวลา ${r.time}
        </div>
      `;
      
      el.appendChild(cb); el.appendChild(badge); el.appendChild(info);
      el.addEventListener('click', () => {
        this.toggleSelection(r.id);
        el.classList.toggle('selected');
        cb.classList.toggle('checked');
      });
      div.appendChild(el);
    }
    container.appendChild(div);
  }
}
