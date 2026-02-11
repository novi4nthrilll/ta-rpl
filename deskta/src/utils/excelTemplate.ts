import * as ExcelJS from 'exceljs';

export async function generateStudentTemplate() {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Template Import Siswa');

  // Define columns
  worksheet.columns = [
    { header: 'Nama', key: 'nama', width: 30 },
    { header: 'NISN', key: 'nisn', width: 15 },
    { header: 'NIS', key: 'nis', width: 15 },
    { header: 'Kelas', key: 'kelas', width: 15 },
    { header: 'Username', key: 'username', width: 20 },
    { header: 'Jenis Kelamin', key: 'jenis_kelamin', width: 15 },
    { header: 'Alamat', key: 'alamat', width: 40 },
    { header: 'No HP', key: 'no_hp', width: 15 },
    { header: 'No HP Orang Tua', key: 'no_hp_ortu', width: 15 },
    { header: 'Pengurus Kelas', key: 'pengurus', width: 15 },
  ];

  // Style header
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF2563EB' },
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  headerRow.height = 25;

  // Add example data
  worksheet.addRow({
    nama: 'Ahmad Rizki',
    nisn: '1234567890',
    nis: '12345',
    kelas: 'X RPL 1',
    username: 'siswa1234567890',
    jenis_kelamin: 'L',
    alamat: 'Jl. Contoh No. 123',
    no_hp: '081234567890',
    no_hp_ortu: '081234567891',
    pengurus: 'Tidak',
  });

  worksheet.addRow({
    nama: 'Siti Nurhaliza',
    nisn: '0987654321',
    nis: '54321',
    kelas: 'XI TKJ 2',
    username: 'siswa0987654321',
    jenis_kelamin: 'P',
    alamat: 'Jl. Contoh No. 456',
    no_hp: '082345678901',
    no_hp_ortu: '082345678902',
    pengurus: 'Ya',
  });

  // Add instructions sheet
  const instructionsSheet = workbook.addWorksheet('Petunjuk');
  instructionsSheet.getColumn(1).width = 80;
  
  instructionsSheet.addRow(['PETUNJUK PENGGUNAAN TEMPLATE IMPORT DATA SISWA']);
  instructionsSheet.addRow([]);
  instructionsSheet.addRow(['1. Isi data siswa pada sheet "Template Import Siswa"']);
  instructionsSheet.addRow(['2. Kolom yang WAJIB diisi: Nama, NISN, NIS, Kelas']);
  instructionsSheet.addRow(['3. Format Kelas: "X RPL 1", "XI TKJ 2", "XII DKV 1", dst']);
  instructionsSheet.addRow(['4. Jenis Kelamin: "L" untuk Laki-laki, "P" untuk Perempuan']);
  instructionsSheet.addRow(['5. Username: Jika kosong, akan otomatis "siswa" + NISN']);
  instructionsSheet.addRow(['6. Pengurus Kelas: "Ya" atau "Tidak"']);
  instructionsSheet.addRow(['7. Hapus baris contoh sebelum import']);
  instructionsSheet.addRow(['8. Simpan file dan upload melalui tombol "Impor"']);
  
  instructionsSheet.getRow(1).font = { bold: true, size: 14 };
  instructionsSheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFFEF3C7' },
  };

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
}

export async function downloadStudentTemplate() {
  const buffer = await generateStudentTemplate();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Template_Import_Data_Siswa.xlsx';
  link.click();
  window.URL.revokeObjectURL(url);
}
