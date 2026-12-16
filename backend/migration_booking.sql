-- Jalankan sekali pada database aplikasi. Jadwal disimpan dalam UTC.
ALTER TABLE pemesanan ADD COLUMN jadwal_booking DATETIME NULL,
 ADD COLUMN status_booking VARCHAR(20) NOT NULL DEFAULT 'aktif';
