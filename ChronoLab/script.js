// Elemen DOM
const clockPanel = document.getElementById('clock-panel');
const stopwatchPanel = document.getElementById('stopwatch-panel');
const alarmPanel = document.getElementById('alarm-panel');
const tabs = document.querySelectorAll('.tab');

const hoursElement = document.getElementById('hours');
const minutesElement = document.getElementById('minutes');
const secondsElement = document.getElementById('seconds');
const dateDisplay = document.getElementById('date-display');

const swMinutesElement = document.getElementById('sw-minutes');
const swSecondsElement = document.getElementById('sw-seconds');
const swMillisecondsElement = document.getElementById('sw-milliseconds');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');

const alarmHoursElement = document.getElementById('alarm-hours');
const alarmMinutesElement = document.getElementById('alarm-minutes');
const alarmHourSelect = document.getElementById('alarm-hour-select');
const alarmMinuteSelect = document.getElementById('alarm-minute-select');
const setAlarmBtn = document.getElementById('set-alarm-btn');
const clearAlarmBtn = document.getElementById('clear-alarm-btn');
const alarmStatus = document.getElementById('alarm-status');

const container = document.querySelector('.container');

// Variabel global
let stopwatchInterval;
let stopwatchRunning = false;
let stopwatchTime = 0;

let alarmTime = null;
let alarmActive = false;

// Fungsi untuk membuat suara alarm
function createAlarmSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'sine';
    oscillator.frequency.value = 800;
    gainNode.gain.value = 0.5;
    
    oscillator.start();
    
    // Mengatur pola bip
    let time = audioContext.currentTime;
    gainNode.gain.setValueAtTime(0.5, time);
    
    // Pola bip: 0.2 detik bunyi, 0.2 detik diam, diulang
    for (let i = 0; i < 10; i++) {
        gainNode.gain.setValueAtTime(0.5, time + i * 0.4);
        gainNode.gain.setValueAtTime(0, time + i * 0.4 + 0.2);
    }
    
    // Hentikan setelah 4 detik
    oscillator.stop(time + 4);
    
    return oscillator;
}

// Fungsi untuk mengisi opsi jam dan menit pada alarm
function populateTimeOptions() {
    // Isi opsi jam (00-23)
    for (let i = 0; i < 24; i++) {
        const option = document.createElement('option');
        option.value = i < 10 ? '0' + i : i;
        option.textContent = i < 10 ? '0' + i : i;
        alarmHourSelect.appendChild(option);
    }
    
    // Isi opsi menit (00-59)
    for (let i = 0; i < 60; i++) {
        const option = document.createElement('option');
        option.value = i < 10 ? '0' + i : i;
        option.textContent = i < 10 ? '0' + i : i;
        alarmMinuteSelect.appendChild(option);
    }
    
    // Set nilai default ke waktu saat ini + 1 menit
    const now = new Date();
    alarmHourSelect.value = now.getHours() < 10 ? '0' + now.getHours() : now.getHours();
    alarmMinuteSelect.value = (now.getMinutes() + 1) % 60 < 10 ? '0' + ((now.getMinutes() + 1) % 60) : (now.getMinutes() + 1) % 60;
    
    updateAlarmDisplay();
}

// Fungsi untuk memperbarui tampilan alarm
function updateAlarmDisplay() {
    alarmHoursElement.textContent = alarmHourSelect.value;
    alarmMinutesElement.textContent = alarmMinuteSelect.value;
}

// Fungsi untuk memperbarui jam digital
function updateClock() {
    const now = new Date();
    
    hoursElement.textContent = now.getHours() < 10 ? '0' + now.getHours() : now.getHours();
    minutesElement.textContent = now.getMinutes() < 10 ? '0' + now.getMinutes() : now.getMinutes();
    secondsElement.textContent = now.getSeconds() < 10 ? '0' + now.getSeconds() : now.getSeconds();
    
    // Format tanggal
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateDisplay.textContent = now.toLocaleDateString('id-ID', options);
    
    // Cek alarm
    if (alarmActive && alarmTime) {
        const currentTime = now.getHours() * 60 + now.getMinutes();
        const alarmTimeMinutes = parseInt(alarmTime.hours) * 60 + parseInt(alarmTime.minutes);
        
        if (currentTime === alarmTimeMinutes && now.getSeconds() === 0) {
            triggerAlarm();
        }
    }
}

// Fungsi untuk memulai stopwatch
function startStopwatch() {
    if (!stopwatchRunning) {
        stopwatchRunning = true;
        const startTime = Date.now() - stopwatchTime;
        
        stopwatchInterval = setInterval(() => {
            stopwatchTime = Date.now() - startTime;
            updateStopwatchDisplay();
        }, 10);
    }
}

// Fungsi untuk menghentikan stopwatch
function pauseStopwatch() {
    stopwatchRunning = false;
    clearInterval(stopwatchInterval);
}

// Fungsi untuk mereset stopwatch
function resetStopwatch() {
    stopwatchRunning = false;
    clearInterval(stopwatchInterval);
    stopwatchTime = 0;
    updateStopwatchDisplay();
}

// Fungsi untuk memperbarui tampilan stopwatch
function updateStopwatchDisplay() {
    const minutes = Math.floor(stopwatchTime / 60000);
    const seconds = Math.floor((stopwatchTime % 60000) / 1000);
    const milliseconds = Math.floor((stopwatchTime % 1000) / 10);
    
    swMinutesElement.textContent = minutes < 10 ? '0' + minutes : minutes;
    swSecondsElement.textContent = seconds < 10 ? '0' + seconds : seconds;
    swMillisecondsElement.textContent = milliseconds < 10 ? '0' + milliseconds : milliseconds;
}

// Fungsi untuk mengatur alarm
function setAlarm() {
    alarmTime = {
        hours: alarmHourSelect.value,
        minutes: alarmMinuteSelect.value
    };
    
    alarmActive = true;
    alarmStatus.textContent = `Alarm diatur untuk ${alarmTime.hours}:${alarmTime.minutes}`;
    alarmStatus.classList.add('alarm-active');
}

// Fungsi untuk menghapus alarm
function clearAlarm() {
    alarmActive = false;
    alarmTime = null;
    alarmStatus.textContent = '';
    alarmStatus.classList.remove('alarm-active');
    container.classList.remove('alarm-flash');
}

// Fungsi untuk memicu alarm
function triggerAlarm() {
    // Buat suara alarm
    createAlarmSound();
    
    // Tambahkan efek visual
    container.classList.add('alarm-flash');
    
    // Tampilkan pesan
    alarmStatus.textContent = 'ALARM BERBUNYI!';
    alarmStatus.classList.add('alarm-active');
    
    // Hentikan alarm setelah 4 detik
    setTimeout(() => {
        container.classList.remove('alarm-flash');
        alarmActive = false;
        alarmStatus.textContent = 'Alarm telah berhenti';
    }, 4000);
}

// Event Listeners
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Hapus kelas active dari semua tab dan panel
        tabs.forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.panel').forEach(panel => panel.classList.remove('active'));
        
        // Tambahkan kelas active ke tab yang diklik
        tab.classList.add('active');
        
        // Tampilkan panel yang sesuai
        const tabId = tab.getAttribute('data-tab');
        document.getElementById(`${tabId}-panel`).classList.add('active');
    });
});

startBtn.addEventListener('click', startStopwatch);
pauseBtn.addEventListener('click', pauseStopwatch);
resetBtn.addEventListener('click', resetStopwatch);

alarmHourSelect.addEventListener('change', updateAlarmDisplay);
alarmMinuteSelect.addEventListener('change', updateAlarmDisplay);
setAlarmBtn.addEventListener('click', setAlarm);
clearAlarmBtn.addEventListener('click', clearAlarm);

// Inisialisasi
populateTimeOptions();
updateClock();
setInterval(updateClock, 1000);

// Tambahkan efek suara untuk tombol
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function() {
        // Efek suara klik sederhana
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.value = 300;
        gainNode.gain.value = 0.1;
        
        oscillator.start();
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.1);
        oscillator.stop(audioContext.currentTime + 0.1);
    });
});