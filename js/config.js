'use strict';
/* ===== BANK SOAL =====
   Soal dibaca dari file soal.csv di repository yang sama (kolom: Paket, Pertanyaan, A, B, C, D, Kunci).
   Untuk mengganti soal cukup edit soal.csv di GitHub. */
const SOAL_URL="soal.csv";
/* ===== KONFIGURASI FIREBASE (isi oleh pemilik game) =====
   1) console.firebase.google.com -> Buat project -> Build -> Realtime Database -> Create database.
   2) Project settings -> Your apps -> Web (</>) -> salin nilai config ke bawah ini (apiKey, databaseURL, projectId, dst).
   3) Tab Rules database: {"rules":{"leaderboard":{".read":true,".write":true}}}
   Jika dibiarkan kosong, game memakai ranking lokal (localStorage) tanpa error. */
const firebaseConfig={apiKey:"AIzaSyAXNn8kk4R8q0-mVYvD1mpdnciwYaWmlt8",authDomain:"my-project-1748141576105.firebaseapp.com",databaseURL:"https://my-project-1748141576105-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"my-project-1748141576105",storageBucket:"my-project-1748141576105.firebasestorage.app",messagingSenderId:"767658822243",appId:"1:767658822243:web:5aeac7660ba38b33d70656"};
