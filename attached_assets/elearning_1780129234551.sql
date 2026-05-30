-- ============================================
-- SISTEM INFORMASI E-LEARNING
-- Database: elearning
-- ============================================

CREATE DATABASE IF NOT EXISTS elearning CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE elearning;

-- --------------------------------------------
-- 1. TABEL KELAS
-- --------------------------------------------
CREATE TABLE kelas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_kelas VARCHAR(50) NOT NULL,
    jurusan VARCHAR(100) NOT NULL,
    tahun_ajaran VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- --------------------------------------------
-- 2. TABEL USERS
-- --------------------------------------------
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'guru', 'siswa') NOT NULL DEFAULT 'siswa',
    kelas_id INT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- --------------------------------------------
-- 3. TABEL MATA PELAJARAN
-- --------------------------------------------
CREATE TABLE mata_pelajaran (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_mapel VARCHAR(100) NOT NULL,
    deskripsi TEXT NULL,
    guru_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (guru_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- --------------------------------------------
-- 4. TABEL KELAS_MAPEL (relasi many-to-many)
-- --------------------------------------------
CREATE TABLE kelas_mapel (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kelas_id INT NOT NULL,
    mapel_id INT NOT NULL,
    UNIQUE KEY unique_kelas_mapel (kelas_id, mapel_id),
    FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE CASCADE,
    FOREIGN KEY (mapel_id) REFERENCES mata_pelajaran(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------
-- 5. TABEL MATERI
-- --------------------------------------------
CREATE TABLE materi (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mapel_id INT NOT NULL,
    kelas_id INT NOT NULL,
    judul VARCHAR(200) NOT NULL,
    deskripsi TEXT NULL,
    tipe ENUM('file', 'link', 'teks') NOT NULL DEFAULT 'file',
    file_path VARCHAR(255) NULL,
    link_url VARCHAR(500) NULL,
    konten_teks LONGTEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (mapel_id) REFERENCES mata_pelajaran(id) ON DELETE CASCADE,
    FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------
-- 6. TABEL ASSIGNMENTS (TUGAS)
-- --------------------------------------------
CREATE TABLE assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mapel_id INT NOT NULL,
    kelas_id INT NOT NULL,
    judul VARCHAR(200) NOT NULL,
    deskripsi LONGTEXT NULL,
    tipe ENUM('upload_file', 'essay_online') NOT NULL DEFAULT 'upload_file',
    nilai_maks INT NOT NULL DEFAULT 100,
    deadline DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (mapel_id) REFERENCES mata_pelajaran(id) ON DELETE CASCADE,
    FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------
-- 7. TABEL SUBMISSIONS (PENGUMPULAN TUGAS)
-- --------------------------------------------
CREATE TABLE submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    siswa_id INT NOT NULL,
    jawaban LONGTEXT NULL,
    file_path VARCHAR(255) NULL,
    nilai INT NULL,
    feedback TEXT NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    dinilai_at TIMESTAMP NULL,
    UNIQUE KEY unique_submission (assignment_id, siswa_id),
    FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
    FOREIGN KEY (siswa_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------
-- 8. TABEL FORUM_TOPICS
-- --------------------------------------------
CREATE TABLE forum_topics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mapel_id INT NOT NULL,
    kelas_id INT NOT NULL,
    user_id INT NOT NULL,
    judul VARCHAR(200) NOT NULL,
    isi LONGTEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (mapel_id) REFERENCES mata_pelajaran(id) ON DELETE CASCADE,
    FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------
-- 9. TABEL FORUM_REPLIES
-- --------------------------------------------
CREATE TABLE forum_replies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    topic_id INT NOT NULL,
    user_id INT NOT NULL,
    isi LONGTEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (topic_id) REFERENCES forum_topics(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------
-- 10. TABEL NOTIFICATIONS
-- --------------------------------------------
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    pesan VARCHAR(300) NOT NULL,
    link VARCHAR(255) NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- DATA SEED (akun awal untuk testing)
-- password semua akun: password123
-- hash bcrypt dari password_hash('password123', PASSWORD_BCRYPT)
-- ============================================

INSERT INTO kelas (nama_kelas, jurusan, tahun_ajaran) VALUES
('X RPL 1', 'Rekayasa Perangkat Lunak', '2024/2025'),
('XI RPL 1', 'Rekayasa Perangkat Lunak', '2024/2025'),
('XII RPL 1', 'Rekayasa Perangkat Lunak', '2024/2025');

INSERT INTO users (nama, email, password, role, kelas_id) VALUES
('Administrator', 'admin@elearning.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', NULL),
('Budi Santoso', 'guru1@elearning.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'guru', NULL),
('Siti Rahayu', 'guru2@elearning.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'guru', NULL),
('Ahmad Fauzi', 'siswa1@elearning.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'siswa', 1),
('Dewi Lestari', 'siswa2@elearning.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'siswa', 1),
('Rizky Pratama', 'siswa3@elearning.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'siswa', 2);

INSERT INTO mata_pelajaran (nama_mapel, deskripsi, guru_id) VALUES
('Pemrograman Web', 'Mempelajari HTML, CSS, PHP, JavaScript dan MySQL', 2),
('Basis Data', 'Konsep database relasional, SQL, dan normalisasi', 2),
('Pemrograman Berorientasi Objek', 'Konsep OOP dengan PHP dan Java', 3);

INSERT INTO kelas_mapel (kelas_id, mapel_id) VALUES
(1, 1), (1, 2),
(2, 1), (2, 3),
(3, 3);

-- ============================================
-- CATATAN PENTING:
-- 1. Jalankan file ini di phpMyAdmin atau: mysql -u root -p < elearning.sql
-- 2. Hash password di seed adalah bcrypt dari 'password123'
--    Ganti dengan: echo password_hash('password123', PASSWORD_BCRYPT);
-- 3. Folder uploads/ harus writable: chmod 775 uploads/
-- ============================================
