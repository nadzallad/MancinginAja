-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 16, 2026 at 03:11 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_mancing`
--

-- --------------------------------------------------------

--
-- Table structure for table `alat`
--

CREATE TABLE `alat` (
  `id_alat` int(11) NOT NULL,
  `nama_alat` varchar(255) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `satuan` varchar(255) NOT NULL,
  `harga` decimal(10,2) DEFAULT NULL,
  `lokasi_alat` int(11) NOT NULL,
  `stok` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `alat`
--

INSERT INTO `alat` (`id_alat`, `nama_alat`, `image`, `satuan`, `harga`, `lokasi_alat`, `stok`) VALUES
(5, 'Joran Pancing Shimano', 'shimano.jpeg', 'jam', 40000.00, 3, 5),
(6, 'Joran Pancing Daiwa', 'daiwa.jpeg', 'jam', 45000.00, 2, 8),
(7, 'Kail Pancing', 'kail.jpeg', 'buah', 1000.00, 1, 75),
(8, 'Umpan Ikan Mas', 'umpan.jpeg', 'bungkus', 25000.00, 1, 20),
(9, 'Joran Pancing Okuma', 'okuma.jpeg', 'jam', 50000.00, 2, 10),
(10, 'Topi', 'topi.jpeg', 'buah', 10000.00, 3, 20),
(11, 'Karpet', 'karpet.jpeg', 'buah', 20000.00, 3, 15);

-- --------------------------------------------------------

--
-- Table structure for table `detail_pemesanan`
--

CREATE TABLE `detail_pemesanan` (
  `id_detail` int(11) NOT NULL,
  `id_pemesanan` int(11) NOT NULL,
  `id_alat` int(11) NOT NULL,
  `jumlah` int(11) NOT NULL,
  `harga_satuan` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `detail_pemesanan`
--

INSERT INTO `detail_pemesanan` (`id_detail`, `id_pemesanan`, `id_alat`, `jumlah`, `harga_satuan`, `subtotal`) VALUES
(1, 2, 7, 1, 1000.00, 1000.00),
(2, 4, 7, 2, 1000.00, 2000.00),
(3, 5, 7, 5, 1000.00, 5000.00),
(4, 6, 7, 5, 1000.00, 5000.00),
(5, 8, 7, 5, 1000.00, 5000.00),
(6, 9, 7, 5, 1000.00, 5000.00),
(7, 10, 6, 1, 45000.00, 45000.00),
(8, 11, 7, 5, 1000.00, 5000.00),
(9, 14, 7, 1, 1000.00, 1000.00),
(10, 15, 7, 1, 1000.00, 1000.00),
(11, 20, 6, 1, 45000.00, 45000.00);

-- --------------------------------------------------------

--
-- Table structure for table `hasil_tangkapan`
--

CREATE TABLE `hasil_tangkapan` (
  `id_tangkapan` int(11) NOT NULL,
  `id_user` int(11) NOT NULL,
  `jenis_ikan` varchar(100) NOT NULL,
  `berat` decimal(10,2) NOT NULL,
  `panjang` decimal(10,2) DEFAULT NULL,
  `tanggal_tangkap` date NOT NULL,
  `lokasi` varchar(150) DEFAULT NULL,
  `keterangan` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `komunitas`
--

CREATE TABLE `komunitas` (
  `id` int(11) NOT NULL,
  `nama` varchar(255) DEFAULT NULL,
  `lokasi` varchar(255) DEFAULT NULL,
  `anggota` int(11) DEFAULT NULL,
  `deskripsi` text DEFAULT NULL,
  `gambar` varchar(255) DEFAULT NULL,
  `link_wa` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `komunitas`
--

INSERT INTO `komunitas` (`id`, `nama`, `lokasi`, `anggota`, `deskripsi`, `gambar`, `link_wa`) VALUES
(1, 'Mancing Mania', 'Sukajadi', 30, 'Mancing Mania adalah komunitas pemancingan yang menyatukan para pecinta mancing dari berbagai kalangan. Di sini, kami berbagi hobi, pengalaman, tips, dan spot mancing terbaik, baik air tawar maupun laut. Dengan semangat kebersamaan dan kecintaan terhadap alam, Mancing Mania hadir sebagai wadah untuk mempererat tali silaturahmi antar pemancing dan menjadikan kegiatan mancing lebih seru, aman, dan bermanfaat.', 'kom1.jpg', 'https://wa.me/628123456781?text=Halo%20Mancing%20Mania!'),
(2, 'Juragan Empang', 'Ujung Berung', 12, 'Tempat nongkrong para penguasa empang sejati. Kadang mancing, kadang rebahan di saung sambil dengerin suara air — soalnya di sini, strike bukan tujuan utama, tapi kebahagiaan yang penting.', 'kom2.jpg', 'https://wa.me/628123456782?text=Halo%20Juragan%20Empang!'),
(3, 'Kail Ngabers', 'Cimahi', 17, 'Komunitas pancing paling hits se-Cimahi! Kami mancing bukan buat ikan, tapi buat konten story. Kalau gak dapet ikan, ya minimal dapet foto gaya megang kail sambil senyum tipis, asixx xixixi.', 'kom3.jpg', 'https://wa.me/628123456783?text=Halo%20Kail%20Ngabers!'),
(4, 'Strike Squad', 'Cibiru', 20, 'Strike Squad bukan sembarang komunitas kami dari Cibiru, pasukan pemancing paling solid! Kalau kail kosong bukan karena gak jago, tapi karena kasih kesempatan ikan lain buat hidup damai dulu. STRIKE!', 'kom4.jpg', 'https://wa.me/628123456784?text=Halo%20Strike%20Squad!'),
(9, 'Basecamp', 'Bandung', 4, 'hahahayeyeye', '1793786975225.png', 'whatsapptigajari');

-- --------------------------------------------------------

--
-- Table structure for table `pemancingan`
--

CREATE TABLE `pemancingan` (
  `id_pemancingan` int(11) NOT NULL,
  `nama_pemancingan` varchar(255) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `harga_per_jam` decimal(10,2) DEFAULT NULL,
  `lokasi` varchar(255) NOT NULL,
  `rating` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `pemancingan`
--

INSERT INTO `pemancingan` (`id_pemancingan`, `nama_pemancingan`, `image`, `harga_per_jam`, `lokasi`, `rating`) VALUES
(1, 'Pemancingan Tirta Asri', 'tirtaasri.jpeg', 10000.00, 'Gegerkalong', 5),
(2, 'Pemancingan Sumber Alam', 'sumberalam.jpeg', 15000.00, 'Kopo', 4),
(3, 'Pemancingan Aero', 'aero.jpeg', 12000.00, 'Kiara Condong', 5),
(4, 'Pemancingan Chacujo', 'chacujo.jpeg', 8000.00, 'Cicadas', 3);

-- --------------------------------------------------------

--
-- Table structure for table `pemesanan`
--

CREATE TABLE `pemesanan` (
  `id_pemesanan` int(11) NOT NULL,
  `id_user` int(11) NOT NULL,
  `nama` varchar(255) DEFAULT NULL,
  `id_pemancingan` int(11) DEFAULT NULL,
  `durasi` int(11) DEFAULT NULL,
  `posisi_tempat` varchar(255) DEFAULT NULL,
  `harga_tempat` int(11) DEFAULT NULL,
  `total_harga` decimal(10,2) NOT NULL,
  `metode_bayar` enum('QRIS','Transfer Bank','Cash') DEFAULT NULL,
  `tanggal` datetime DEFAULT current_timestamp(),
  `jadwal_booking` datetime DEFAULT NULL,
  `status_booking` varchar(20) NOT NULL DEFAULT 'aktif'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `pemesanan`
--

INSERT INTO `pemesanan` (`id_pemesanan`, `id_user`, `nama`, `id_pemancingan`, `durasi`, `posisi_tempat`, `harga_tempat`, `total_harga`, `metode_bayar`, `tanggal`, `jadwal_booking`, `status_booking`) VALUES
(1, 4, 'Icis', 1, 2, NULL, 10000, 10000.00, 'QRIS', '2026-01-06 17:48:00', NULL, 'aktif'),
(2, 4, 'iam', 1, 2, 'mama', 20000, 21000.00, 'Transfer Bank', '2026-01-07 00:36:06', NULL, 'aktif'),
(3, 4, 'haha', 1, 2, 'haha', 20000, 20000.00, 'QRIS', '2026-01-07 00:37:37', NULL, 'aktif'),
(4, 4, 'HAI', 1, 2, 'disana', 20000, 22000.00, 'QRIS', '2026-01-07 00:47:45', NULL, 'aktif'),
(5, 5, 'Icis', 1, 1, 'Kolam A - No 10', 10000, 15000.00, 'QRIS', '2026-11-02 20:52:04', NULL, 'aktif'),
(6, 5, 'Icis', 1, 1, 'Kolam A - No 10', 10000, 15000.00, 'Transfer Bank', '2026-11-02 20:52:10', NULL, 'aktif'),
(7, 5, 'Icis', 1, 1, 'Kolam A - No 10', 10000, 10000.00, 'Cash', '2026-11-02 20:54:26', NULL, 'aktif'),
(8, 5, 'Icis', 1, 1, 'Kolam A - No 10', 10000, 15000.00, 'Transfer Bank', '2026-11-02 21:11:23', NULL, 'aktif'),
(9, 5, 'Icis', 1, 1, 'Kolam B', 10000, 15000.00, 'Transfer Bank', '2026-11-02 21:12:29', NULL, 'aktif'),
(10, 5, 'Rizka', 2, 1, 'Kolam C', 15000, 60000.00, 'QRIS', '2026-11-02 21:13:05', NULL, 'aktif'),
(11, 5, 'Icis', 1, 1, 'Kolam A', 10000, 15000.00, 'Transfer Bank', '2026-11-04 16:38:43', NULL, 'aktif'),
(12, 5, 'Icis', 3, 1, 'Kolam A', 12000, 12000.00, 'QRIS', '2026-12-13 19:50:26', '2026-12-13 10:37:40', 'aktif'),
(13, 5, 'Icis', 3, 1, 'Kolam A', 12000, 12000.00, 'QRIS', '2026-12-13 19:50:34', '2026-12-14 03:00:00', 'dibatalkan'),
(14, 5, 'icis', 1, 2, 'A8', 20000, 21000.00, 'QRIS', '2026-12-13 20:12:22', '2026-12-15 03:00:00', 'dibatalkan'),
(15, 5, 'icis', 1, 3, 'A9', 30000, 31000.00, 'Transfer Bank', '2026-12-13 20:13:28', '2026-12-15 04:00:00', 'dibatalkan'),
(16, 5, 'icis', 1, 1, 'A8', 10000, 10000.00, 'Transfer Bank', '2026-12-13 20:31:04', '2026-12-13 14:00:00', 'aktif'),
(17, 5, 'icis', 1, 1, 'A', 10000, 10000.00, 'QRIS', '2026-12-13 20:43:01', '2026-12-13 13:45:00', 'aktif'),
(18, 5, 'icis', 1, 1, 'A9', 10000, 10000.00, 'QRIS', '2026-12-13 20:51:53', '2026-12-13 13:53:00', 'aktif'),
(19, 5, 'lala', 1, 1, 'A - 8', 10000, 10000.00, 'QRIS', '2026-12-13 20:56:57', '2026-12-13 20:59:00', 'aktif'),
(20, 5, 'lapo', 2, 1, 'A - 8', 15000, 60000.00, 'Transfer Bank', '2026-12-13 21:05:08', '2026-12-13 14:59:00', 'aktif'),
(21, 5, 'zaza', 1, 1, 'B - 9', 10000, 10000.00, 'QRIS', '2026-12-13 21:11:15', '2026-12-13 16:12:00', 'dibatalkan');

-- --------------------------------------------------------

--
-- Table structure for table `rating`
--

CREATE TABLE `rating` (
  `id_rating` int(11) NOT NULL,
  `nama_tempat` int(11) NOT NULL,
  `id_user` int(11) NOT NULL,
  `rating` int(11) NOT NULL,
  `komentar` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `ulasan`
--

CREATE TABLE `ulasan` (
  `id` int(11) NOT NULL,
  `tempat` varchar(100) DEFAULT NULL,
  `username` varchar(100) DEFAULT NULL,
  `rating` int(11) DEFAULT NULL,
  `comment` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `ulasan`
--

INSERT INTO `ulasan` (`id`, `tempat`, `username`, `rating`, `comment`) VALUES
(1, 'Pemancingan Tirta Asri', 'Selika_kanajmi', 4, 'Tempatnya bersih dan adem, cocok untuk melepas penat. Hanya saja perlu ditambahkan lampu penerangan kalau mancing di malam hari.'),
(2, 'Pemancingan Tirta Asri', 'Rizkaaulia_', 3, 'Tempatnya lumayan, kolam cukup besar. Tapi fasilitas perlu ditingkatkan, seperti kebersihan toilet dan ketersediaan tempat duduk.'),
(3, 'Pemancingan Tirta Asri', 'Naura Faizah', 5, 'Tempatnya sangat nyaman! Kolamnya luas dan ikannya banyak, recommend banget!'),
(4, 'Pemancingan Sumber Alam', 'Andri', 4, 'Suasananya asri, tapi parkiran agak sempit.'),
(5, 'Pemancingan Sumber Alam', 'Fitri', 5, 'Pelayanannya bagus dan tempatnya bersih, cocok untuk keluarga!'),
(6, 'Pemancingan Aero', 'Eko', 4, 'Murah dan santai, cocok buat pemula.'),
(7, 'Pemancingan Tirta Asri', 'syelika', 1, 'lumayan bagus tempatnya'),
(9, 'Pemancingan Sumber Alam', 'arman', 3, 'bagus cuma kurang nyaman membawa anak'),
(10, 'Pemancingan Aero', 'agus', 5, 'lumayan bagus lelenya banyak'),
(11, 'Pemancingan Aero', 'agus', 5, 'lumayan bagus lelenya banyak'),
(22, 'Pemancingan Tirta Asri', 'mixenla', 5, 'BAGUSSS'),
(23, 'Pemancingan Tirta Asri', 'aresresres', 5, 'BAGUS BANGED MURAH LAGI WORTH IT!'),
(24, 'Pemancingan Tirta Asri', 'naunaunaunau', 3, 'PANAS.');

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `id` int(11) NOT NULL,
  `nama` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `tanggal_lahir` date DEFAULT NULL,
  `jenis_kelamin` enum('L','P') DEFAULT NULL,
  `domisili` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`id`, `nama`, `email`, `password`, `tanggal_lahir`, `jenis_kelamin`, `domisili`) VALUES
(2, 'Rizka', 'rizkauliaa@gmail.com', '$2b$10$OCw8xcCwxPOqf/iFaDCMQ.0DPZuapELZIzk.6SNy7jhdFDBj9NGly', '2005-11-27', 'P', 'Karawang'),
(3, 'Rizka', 'icishalo@gmail.com', '$2b$10$X1DXynXC2k/yQztCqSAsheDRPhPCc47OmaqkNN0UF35gIVoxijwUS', NULL, 'P', 'Karawang'),
(4, 'Icis', 'icisaja@gmail.com', '$2b$10$tfuN3ituZJJsD537V4SPtOp/EiQsZ2bI7QEVrabTxTfWMe1mMvV3.', '2000-01-02', 'P', 'Karawang'),
(5, 'RIZKA AULIA', 'rizkauliaa2715@upi.edu', '$2b$10$vD1mF6ULek3XZ9GMwzZK6eC.w.Hkk1e70aFJsDFZIiYFpz/Kdzmfq', NULL, 'P', 'Karawang');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `alat`
--
ALTER TABLE `alat`
  ADD PRIMARY KEY (`id_alat`),
  ADD KEY `lokasi_alat` (`lokasi_alat`);

--
-- Indexes for table `detail_pemesanan`
--
ALTER TABLE `detail_pemesanan`
  ADD PRIMARY KEY (`id_detail`),
  ADD KEY `id_pemesanan` (`id_pemesanan`),
  ADD KEY `id_alat` (`id_alat`);

--
-- Indexes for table `hasil_tangkapan`
--
ALTER TABLE `hasil_tangkapan`
  ADD PRIMARY KEY (`id_tangkapan`),
  ADD KEY `id_user` (`id_user`);

--
-- Indexes for table `komunitas`
--
ALTER TABLE `komunitas`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `pemancingan`
--
ALTER TABLE `pemancingan`
  ADD PRIMARY KEY (`id_pemancingan`);

--
-- Indexes for table `pemesanan`
--
ALTER TABLE `pemesanan`
  ADD PRIMARY KEY (`id_pemesanan`),
  ADD KEY `id_user` (`id_user`),
  ADD KEY `id_pemancingan` (`id_pemancingan`);

--
-- Indexes for table `rating`
--
ALTER TABLE `rating`
  ADD PRIMARY KEY (`id_rating`),
  ADD KEY `nama_tempat` (`nama_tempat`),
  ADD KEY `id_user` (`id_user`);

--
-- Indexes for table `ulasan`
--
ALTER TABLE `ulasan`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `alat`
--
ALTER TABLE `alat`
  MODIFY `id_alat` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `detail_pemesanan`
--
ALTER TABLE `detail_pemesanan`
  MODIFY `id_detail` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `hasil_tangkapan`
--
ALTER TABLE `hasil_tangkapan`
  MODIFY `id_tangkapan` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `komunitas`
--
ALTER TABLE `komunitas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `pemancingan`
--
ALTER TABLE `pemancingan`
  MODIFY `id_pemancingan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `pemesanan`
--
ALTER TABLE `pemesanan`
  MODIFY `id_pemesanan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `rating`
--
ALTER TABLE `rating`
  MODIFY `id_rating` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `ulasan`
--
ALTER TABLE `ulasan`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `user`
--
ALTER TABLE `user`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `alat`
--
ALTER TABLE `alat`
  ADD CONSTRAINT `alat_ibfk_1` FOREIGN KEY (`lokasi_alat`) REFERENCES `pemancingan` (`id_pemancingan`);

--
-- Constraints for table `detail_pemesanan`
--
ALTER TABLE `detail_pemesanan`
  ADD CONSTRAINT `detail_pemesanan_ibfk_1` FOREIGN KEY (`id_pemesanan`) REFERENCES `pemesanan` (`id_pemesanan`),
  ADD CONSTRAINT `detail_pemesanan_ibfk_2` FOREIGN KEY (`id_alat`) REFERENCES `alat` (`id_alat`);

--
-- Constraints for table `hasil_tangkapan`
--
ALTER TABLE `hasil_tangkapan`
  ADD CONSTRAINT `hasil_tangkapan_ibfk_1` FOREIGN KEY (`id_user`) REFERENCES `user` (`id`);

--
-- Constraints for table `pemesanan`
--
ALTER TABLE `pemesanan`
  ADD CONSTRAINT `pemesanan_ibfk_1` FOREIGN KEY (`id_user`) REFERENCES `user` (`id`),
  ADD CONSTRAINT `pemesanan_ibfk_2` FOREIGN KEY (`id_pemancingan`) REFERENCES `pemancingan` (`id_pemancingan`);

--
-- Constraints for table `rating`
--
ALTER TABLE `rating`
  ADD CONSTRAINT `rating_ibfk_1` FOREIGN KEY (`nama_tempat`) REFERENCES `pemancingan` (`id_pemancingan`),
  ADD CONSTRAINT `rating_ibfk_2` FOREIGN KEY (`id_user`) REFERENCES `user` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
