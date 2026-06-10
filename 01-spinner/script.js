const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const nameInput = document.getElementById('nameInput');
const addBtn = document.getElementById('addBtn');
const nameList = document.getElementById('nameList');
const spinBtn = document.getElementById('spinBtn');
const winnerDisplay = document.getElementById('winnerDisplay');
const winnerName = document.getElementById('winnerName');

// Data awal
let names = ['Andi', 'Budi', 'Citra', 'Dewi', 'Eko'];
let currentAngle = 0;
let isSpinning = false;
let spinVelocity = 0;
let animationId = null;

// Inisialisasi
renderNameList();
drawWheel();

// Event Listeners
addBtn.addEventListener('click', addName);
nameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addName();
});
spinBtn.addEventListener('click', startSpin);

// Event delegation untuk tombol Reset Riwayat (agar berfungsi meski dibuat dinamis)
document.addEventListener('click', function(e) {
    if (e.target && e.target.id === 'clearHistoryBtn') {
        if (confirm('Apakah Anda yakin ingin menghapus semua riwayat pemenang?')) {
            const formData = new FormData();
            formData.append('action', 'clear');

            fetch('clear_history.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.status === 'success') {
                    location.reload(); // Reload hanya saat reset total
                } else {
                    alert('Gagal menghapus riwayat.');
                }
            })
            .catch(error => console.error('Error:', error));
        }
    }
});

function addName() {
    const name = nameInput.value.trim();
    if (name && !names.includes(name)) {
        names.push(name);
        nameInput.value = '';
        renderNameList();
        drawWheel();
    } else if (names.includes(name)) {
        alert('Nama sudah ada di daftar!');
    }
}

function removeName(index) {
    if (isSpinning) return;
    names.splice(index, 1);
    renderNameList();
    drawWheel();
}

function renderNameList() {
    nameList.innerHTML = '';
    names.forEach((name, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${escapeHtml(name)}</span>
            <button class="btn btn-delete" onclick="removeName(${index})">Hapus</button>
        `;
        nameList.appendChild(li);
    });
    
    // Disable spin jika nama kurang dari 2
    if (names.length < 2) {
        spinBtn.disabled = true;
        spinBtn.textContent = names.length === 0 ? "Tambahkan Minimal 2 Nama" : "Sisa 1 Nama (Tidak Bisa Spin)";
        spinBtn.style.background = "#64748b";
    } else {
        spinBtn.disabled = false;
        spinBtn.textContent = "PUTAR (SPIN)";
        spinBtn.style.background = ""; // Kembalikan ke warna CSS asli
    }
}

function getRandomColor() {
    const hue = Math.floor(Math.random() * 360);
    return `hsl(${hue}, 75%, 60%)`;
}

function drawWheel() {
    // Handle jika daftar nama kosong
    if (names.length === 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 24px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText('Tambahkan Nama', canvas.width / 2, canvas.height / 2);
        return;
    }

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = canvas.width / 2 - 10;
    const sliceAngle = (2 * Math.PI) / names.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    names.forEach((name, i) => {
        const startAngle = currentAngle + i * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        // Gambar slice
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = getRandomColor();
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Gambar teks
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px Segoe UI';
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 4;
        ctx.fillText(name, radius - 20, 6);
        ctx.restore();
    });

    // Gambar lingkaran tengah (hub)
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.stroke();
}

function startSpin() {
    if (isSpinning || names.length < 2) return;
    
    isSpinning = true;
    spinBtn.disabled = true;
    winnerDisplay.classList.add('hidden');
    
    spinVelocity = Math.random() * 0.3 + 0.4; 
    animate();
}

function animate() {
    if (!isSpinning) return;

    currentAngle += spinVelocity;
    spinVelocity *= 0.985; // Efek gesekan

    drawWheel();

    if (spinVelocity < 0.002) {
        isSpinning = false;
        determineWinner();
    } else {
        animationId = requestAnimationFrame(animate);
    }
}

function determineWinner() {
    const sliceAngle = (2 * Math.PI) / names.length;
    
    let normalizedAngle = (-Math.PI / 2 - currentAngle) % (2 * Math.PI);
    if (normalizedAngle < 0) {
        normalizedAngle += 2 * Math.PI;
    }
    
    const winningIndex = Math.floor(normalizedAngle / sliceAngle);
    const winner = names[winningIndex];
    
    // 1. Tampilkan pemenang di layar
    winnerName.textContent = winner;
    winnerDisplay.classList.remove('hidden');
    
    // 2. Simpan ke database & update tampilan riwayat secara dinamis
    saveWinnerToPHP(winner);

    // 3. FITUR BARU: Hapus nama pemenang dari daftar
    names.splice(winningIndex, 1);
    renderNameList();
    drawWheel();
}

function saveWinnerToPHP(winner) {
    const formData = new FormData();
    formData.append('winner', winner);

    fetch('save_winner.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            console.log('Pemenang berhasil disimpan:', winner);
            // Update tampilan riwayat secara dinamis tanpa reload halaman
            updateHistoryDOM(winner);
        } else {
            console.error('Gagal menyimpan:', data.message);
        }
    })
    .catch(error => console.error('Gagal menyimpan pemenang:', error));
}

// Fungsi untuk menambahkan riwayat baru ke HTML secara dinamis
function updateHistoryDOM(winner) {
    const historyPanel = document.querySelector('.history-panel');
    const emptyHistory = historyPanel.querySelector('.empty-history');
    let historyList = historyPanel.querySelector('.history-list');
    const headerDiv = historyPanel.querySelector('.history-header');

    // 1. Hapus pesan "Belum ada pemenang" jika ada
    if (emptyHistory) {
        emptyHistory.remove();
    }

    // 2. Buat <ul> jika belum ada (kasus riwayat awalnya benar-benar kosong)
    if (!historyList) {
        historyList = document.createElement('ul');
        historyList.className = 'history-list';
        headerDiv.insertAdjacentElement('afterend', historyList);
    }

    // 3. Tambahkan tombol Reset jika belum ada di DOM
    if (!document.getElementById('clearHistoryBtn')) {
        const resetBtn = document.createElement('button');
        resetBtn.id = 'clearHistoryBtn';
        resetBtn.className = 'btn btn-danger';
        resetBtn.textContent = 'Reset Riwayat';
        resetBtn.style.marginLeft = '15px';
        resetBtn.style.fontSize = '0.9rem';
        headerDiv.appendChild(resetBtn);
    }

    // 4. Buat elemen item riwayat baru dengan waktu saat ini
    const now = new Date();
    const timeString = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    const newLi = document.createElement('li');
    newLi.style.animation = 'popIn 0.5s ease';
    newLi.innerHTML = `<strong>${escapeHtml(winner)}</strong> <small>(${timeString})</small>`;
    
    // 5. Masukkan ke paling atas list
    historyList.insertBefore(newLi, historyList.firstChild);

    // 6. Batasi maksimal 10 item di tampilan agar rapi
    while (historyList.children.length > 10) {
        historyList.removeChild(historyList.lastChild);
    }
}

// Fungsi utilitas untuk mencegah XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}