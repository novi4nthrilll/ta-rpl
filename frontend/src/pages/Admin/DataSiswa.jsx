import React, { useState, useRef, useEffect } from 'react';
import { 
  FaUserGraduate, 
  FaSearch, 
  FaPlus, 
  FaFileExport, 
  FaFileImport, 
  FaDownload, 
  FaEdit, 
  FaTrashAlt,
  FaChevronDown,
  FaFilter
} from 'react-icons/fa';
import ExcelJS from 'exceljs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import TambahSiswa from '../../components/Admin/TambahSiswa';
import PageWrapper from '../../components/ui/PageWrapper';
import { studentsAPI, classesAPI } from '../../services/api';

function DataSiswa() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [editData, setEditData] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterJurusan, setFilterJurusan] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [importResult, setImportResult] = useState({ show: false, success: 0, errors: [] });
  const [isLoading, setIsLoading] = useState(true);
  
  const fileInputRef = useRef(null);
  const exportButtonRef = useRef(null);

  // Fetch data from API on mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [studentsRes, classesRes] = await Promise.all([
        studentsAPI.getAll({ per_page: -1 }), // Get all data without pagination
        classesAPI.getAll({ per_page: -1 }),
      ]);
      
      // Response bisa langsung array atau wrapped
      const studentsData = Array.isArray(studentsRes.data) ? studentsRes.data : [];
      const classesData = Array.isArray(classesRes.data) ? classesRes.data : [];
      
      console.log('Students data:', studentsData);
      console.log('Classes data:', classesData);
      
      // Transform data dari API
      const transformedStudents = studentsData.map(s => ({
        id: s.id,
        nama: s.user?.name || '',
        nisn: s.nisn || '',
        jurusan: s.classRoom?.major?.code || 'RPL',
        kelas: s.classRoom?.grade || 'X',
      }));
      
      setStudents(transformedStudents);
      setClasses(classesData);
    } catch (error) {
      console.error('Error fetching data:', error);
      // Jangan pake dummy data, biarkan kosong aja
      setStudents([]);
      setClasses([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddOrUpdate = async (formData) => {
    try {
      if (editData) {
        // Update existing student
        await studentsAPI.update(editData.id, {
          name: formData.namaSiswa,
          nisn: formData.nisn,
          // Add other fields as needed
        });
      } else {
        // Create new student
        await studentsAPI.create({
          name: formData.namaSiswa,
          username: `siswa${formData.nisn}`,
          nisn: formData.nisn,
          nis: formData.nisn,
          gender: formData.jenisKelamin || 'L',
          address: formData.alamat || 'Belum diisi',
          class_id: formData.class_id || (classes[0]?.id || 1),
          phone: formData.noTelp || null,
          parent_phone: null,
          is_class_officer: false,
        });
      }
      
      // Refresh data
      await fetchData();
      setIsModalOpen(false);
      setEditData(null);
    } catch (error) {
      console.error('Error saving student:', error);
      alert('Gagal menyimpan data: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteStudent = async (id) => {
    if (window.confirm('Hapus data siswa ini?')) {
      try {
        await studentsAPI.delete(id);
        await fetchData(); // Refresh data
      } catch (error) {
        console.error('Error deleting student:', error);
        alert('Gagal menghapus data: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleExportToPDF = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(18);
    doc.text('Laporan Data Siswa', 14, 20);
    
    // Date
    doc.setFontSize(10);
    doc.text(`Tanggal: ${new Date().toLocaleDateString('id-ID')}`, 14, 28);
    
    // Table
    autoTable(doc, {
      startY: 35,
      head: [['No', 'Nama', 'NISN', 'Jurusan', 'Kelas']],
      body: students.map((s, i) => [i + 1, s.nama, s.nisn, s.jurusan, s.kelas]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [37, 99, 235] },
    });
    
    doc.save('Data_Siswa.pdf');
    setShowExportMenu(false);
  };

  const handleDownloadTemplate = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Template Import Siswa');
    
    // Add headers dengan format yang BENAR
    worksheet.columns = [
      { header: 'No', key: 'no', width: 10 },
      { header: 'Nama', key: 'nama', width: 30 },
      { header: 'NISN', key: 'nisn', width: 20 },
      { header: 'Jurusan', key: 'jurusan', width: 15 },
      { header: 'Tingkat', key: 'tingkat', width: 10 }
    ];
    
    // Add contoh data
    worksheet.addRow({
      no: 1,
      nama: 'Ahmad Rizki',
      nisn: '1234567890',
      jurusan: 'RPL',
      tingkat: 'X'
    });
    worksheet.addRow({
      no: 2,
      nama: 'Siti Nurhaliza',
      nisn: '0987654321',
      jurusan: 'TKJ',
      tingkat: 'XI'
    });
    
    // Style header
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF2563EB' }
    };
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };
    
    // Add instructions sheet
    const instructionsSheet = workbook.addWorksheet('Petunjuk');
    instructionsSheet.getColumn(1).width = 80;
    instructionsSheet.addRow(['PETUNJUK PENGGUNAAN TEMPLATE IMPORT DATA SISWA']);
    instructionsSheet.addRow([]);
    instructionsSheet.addRow(['1. Isi data siswa pada sheet "Template Import Siswa"']);
    instructionsSheet.addRow(['2. Kolom yang WAJIB diisi: Nama, NISN']);
    instructionsSheet.addRow(['3. Format Tingkat: X, XI, atau XII']);
    instructionsSheet.addRow(['4. Format Jurusan: RPL, TKJ, DKV, MEK, ANI, BC, EI, AV']);
    instructionsSheet.addRow(['5. Hapus baris contoh sebelum import']);
    instructionsSheet.addRow(['6. Simpan file dan upload melalui tombol "Impor"']);
    instructionsSheet.getRow(1).font = { bold: true, size: 14 };
    
    // Generate file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Template_Import_Siswa.xlsx';
    link.click();
    window.URL.revokeObjectURL(url);
    
    setShowExportMenu(false);
  };

  const handleExportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Data Siswa');
    
    // Add headers
    worksheet.columns = [
      { header: 'No', key: 'no', width: 10 },
      { header: 'Nama', key: 'nama', width: 30 },
      { header: 'NISN', key: 'nisn', width: 20 },
      { header: 'Jurusan', key: 'jurusan', width: 15 },
      { header: 'Kelas', key: 'kelas', width: 10 }
    ];
    
    // Add data
    students.forEach((s, i) => {
      worksheet.addRow({
        no: i + 1,
        nama: s.nama,
        nisn: s.nisn,
        jurusan: s.jurusan,
        kelas: s.kelas
      });
    });
    
    // Style header
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF2563EB' }
    };
    worksheet.getRow(1).font = { color: { argb: 'FFFFFFFF' }, bold: true };
    
    // Generate file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Data_Siswa.xlsx';
    link.click();
    window.URL.revokeObjectURL(url);
    
    setShowExportMenu(false);
  };

  const handleFileImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      setImportResult({ show: true, success: 0, errors: ['File harus berformat Excel (.xlsx atau .xls)'] });
      e.target.value = '';
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(arrayBuffer);
      
      const worksheet = workbook.worksheets[0];
      if (!worksheet) {
        setImportResult({ show: true, success: 0, errors: ['File Excel kosong'] });
        return;
      }

      const items = [];
      const errors = [];

      // Skip header row, start from row 2
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // Skip header

        try {
          // Sesuaikan dengan format Excel: No | Nama | NISN | Jurusan | Kelas
          const nama = row.getCell(2).value?.toString().trim(); // Kolom B
          const nisn = row.getCell(3).value?.toString().trim(); // Kolom C
          const nis = nisn; // Pake NISN sebagai NIS juga
          const kelasName = row.getCell(5).value?.toString().trim(); // Kolom E

          if (!nama || !nisn) {
            errors.push(`Baris ${rowNumber}: Nama dan NISN harus diisi`);
            return;
          }

          // Cari class - jika gak ada, skip aja (gak error)
          let classData = null;
          if (kelasName && classes.length > 0) {
            classData = classes.find(c => 
              c.name?.toLowerCase() === kelasName?.toLowerCase() ||
              `${c.grade} ${c.label}`.toLowerCase() === kelasName?.toLowerCase() ||
              c.grade?.toString() === kelasName?.replace(/[^0-9]/g, '')
            );
          }

          // Jika gak ada class, pake default class pertama atau skip
          if (!classData && classes.length > 0) {
            classData = classes[0]; // Default ke class pertama
          }

          if (!classData) {
            errors.push(`Baris ${rowNumber}: Kelas "${kelasName}" tidak ditemukan`);
            return;
          }

          const username = `siswa${nisn}`;
          const gender = 'L'; // Default
          const alamat = 'Belum diisi';

          items.push({
            name: nama,
            username,
            nisn,
            nis,
            gender,
            address: alamat,
            class_id: classData.id,
            phone: null,
            parent_phone: null,
            is_class_officer: false,
          });
        } catch (err) {
          errors.push(`Baris ${rowNumber}: ${err.message}`);
        }
      });

      if (items.length === 0) {
        setImportResult({ show: true, success: 0, errors: ['Tidak ada data valid untuk diimport'] });
        return;
      }

      // Send to API
      try {
        await studentsAPI.import({ items });
        setImportResult({ show: true, success: items.length, errors });
      } catch (apiError) {
        // Handle validation errors dari backend
        if (apiError.response?.status === 422) {
          const validationErrors = apiError.response?.data?.errors || {};
          const errorMessages = Object.values(validationErrors).flat();
          setImportResult({ 
            show: true, 
            success: 0, 
            errors: [
              'Validasi gagal dari server:',
              ...errorMessages.slice(0, 5),
              ...(errorMessages.length > 5 ? [`... dan ${errorMessages.length - 5} error lainnya`] : [])
            ]
          });
        } else {
          setImportResult({ 
            show: true, 
            success: 0, 
            errors: [apiError.response?.data?.message || 'Gagal import ke server'] 
          });
        }
        return;
      }

      // Refresh data dari server
      await fetchData();
    } catch (error) {
      setImportResult({ show: true, success: 0, errors: [error.message || 'Terjadi kesalahan saat import'] });
      console.error('Import error:', error);
    } finally {
      e.target.value = '';
    }
  };

  const filteredStudents = students.filter(s => 
    s.nama.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filterJurusan === '' || s.jurusan === filterJurusan) &&
    (filterKelas === '' || s.kelas === filterKelas)
  );

  return (
    <PageWrapper className="max-w-[1600px] mx-auto p-6 md:p-10 space-y-8 font-sans">
      
      {/* HEADER SECTION */}
      <div className="bg-white/80 backdrop-blur-md rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-white/50 flex flex-col lg:flex-row justify-between items-center gap-8">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-blue-600 text-white rounded-3xl flex items-center justify-center text-2xl shadow-xl shadow-blue-200">
            <FaUserGraduate />
          </div>
          <div>
            <h1 className="text-3xl font-black text-gray-800 tracking-tight leading-tight">Data Siswa</h1>
            <p className="text-gray-500 font-bold text-sm uppercase tracking-widest mt-1">Manajemen Database Peserta Didik</p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 w-full lg:w-auto">
            <button onClick={() => { setEditData(null); setIsModalOpen(true); }} className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-200 transition-all hover:-translate-y-1 active:scale-95 flex items-center gap-3">
                <FaPlus /> TAMBAHKAN
            </button>
            <div className="relative">
                <button onClick={() => setShowExportMenu(!showExportMenu)} className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-100 transition-all hover:-translate-y-1 active:scale-95 flex items-center gap-3">
                    <FaFileExport /> EKSPOR <FaChevronDown size={10} />
                </button>
                {showExportMenu && (
                    <div className="absolute top-full right-0 mt-3 w-56 bg-white rounded-3xl shadow-2xl border border-gray-100 z-50 p-3 animate-in fade-in slide-in-from-top-2 duration-300">
                        <button onClick={handleDownloadTemplate} className="w-full text-left px-6 py-4 hover:bg-gray-50 rounded-2xl transition-colors font-bold text-gray-700 flex items-center gap-3 text-sm">
                            <span className="text-blue-500"><FaDownload /></span> Template Import
                        </button>
                        <button onClick={handleExportToExcel} className="w-full text-left px-6 py-4 hover:bg-gray-50 rounded-2xl transition-colors font-bold text-gray-700 flex items-center gap-3 text-sm border-t border-gray-50">
                            <span className="text-emerald-500"><FaFileExport /></span> Excel (.xlsx)
                        </button>
                        <button onClick={handleExportToPDF} className="w-full text-left px-6 py-4 hover:bg-gray-50 rounded-2xl transition-colors font-bold text-gray-700 flex items-center gap-3 text-sm border-t border-gray-50">
                            <span className="text-red-500"><FaFileExport /></span> PDF (.pdf)
                        </button>
                    </div>
                )}
            </div>
            <button onClick={() => fileInputRef.current?.click()} className="px-8 py-4 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-amber-100 transition-all hover:-translate-y-1 active:scale-95 flex items-center gap-3">
                <FaFileImport /> IMPOR
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx,.xls" onChange={handleFileImport} />
        </div>
      </div>

      {/* FILTER & TABLE SECTION */}
      <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
        
        {/* FILTER BAR */}
        <div className="p-8 border-b border-gray-50 bg-gray-50/30 flex flex-col md:flex-row gap-6">
            <div className="relative flex-1 group">
                <FaSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                <input 
                    type="text" 
                    placeholder="Cari nama atau NISN siswa..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-14 pr-6 py-4 bg-white border border-gray-200 rounded-[1.5rem] focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-gray-700"
                />
            </div>
            <div className="flex gap-4">
                <div className="relative">
                    <select 
                        value={filterJurusan} 
                        onChange={(e) => setFilterJurusan(e.target.value)}
                        className="appearance-none pl-6 pr-12 py-4 bg-white border border-gray-200 rounded-[1.5rem] font-black text-xs uppercase tracking-widest text-gray-600 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all cursor-pointer"
                    >
                        <option value="">Semua Jurusan</option>
                        <option value="RPL">RPL</option>
                        <option value="TKJ">TKJ</option>
                        <option value="DKV">DKV</option>
                    </select>
                    <FaFilter className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" size={10} />
                </div>
                <div className="relative">
                    <select 
                        value={filterKelas} 
                        onChange={(e) => setFilterKelas(e.target.value)}
                        className="appearance-none pl-6 pr-12 py-4 bg-white border border-gray-200 rounded-[1.5rem] font-black text-xs uppercase tracking-widest text-gray-600 outline-none focus:ring-4 focus:ring-blue-500/10 transition-all cursor-pointer"
                    >
                        <option value="">Semua Kelas</option>
                        <option value="X">X</option>
                        <option value="XI">XI</option>
                        <option value="XII">XII</option>
                    </select>
                    <FaChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" size={10} />
                </div>
            </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-white border-b border-gray-100">
                        <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center w-24">No</th>
                        <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Peserta Didik</th>
                        <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Identitas (NISN)</th>
                        <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Konsentrasi Keahlian</th>
                        <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Kelas</th>
                        <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">Aksi</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {filteredStudents.map((s, i) => (
                        <tr key={s.id} className="hover:bg-blue-50/30 transition-all duration-300 group">
                            <td className="px-10 py-6 text-sm font-black text-gray-300 text-center group-hover:text-blue-400 transition-colors">{i + 1}</td>
                            <td className="px-8 py-6">
                                <span className="text-sm font-black text-gray-800 group-hover:text-blue-700 transition-colors uppercase tracking-tight">{s.nama}</span>
                            </td>
                            <td className="px-8 py-6 font-mono text-xs font-bold text-gray-500 tracking-wider bg-gray-50/50 rounded-xl my-2 inline-block border border-gray-100">
                                {s.nisn}
                            </td>
                            <td className="px-8 py-6">
                                <span className="px-4 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                                    {s.jurusan}
                                </span>
                            </td>
                            <td className="px-8 py-6">
                                <span className="text-sm font-black text-gray-700">Tingkat {s.kelas}</span>
                            </td>
                            <td className="px-10 py-6">
                                <div className="flex justify-center gap-3">
                                    <button onClick={() => { setEditData(s); setIsModalOpen(true); }} className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm group/btn active:scale-90">
                                        <FaEdit size={16} />
                                    </button>
                                    <button onClick={() => handleDeleteStudent(s.id)} className="w-11 h-11 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm group/btn active:scale-90">
                                        <FaTrashAlt size={16} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        {/* EMPTY STATE */}
        {filteredStudents.length === 0 && (
            <div className="py-24 text-center">
                <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-gray-200">
                    <FaUserGraduate size={48} />
                </div>
                <p className="text-gray-400 font-black uppercase tracking-widest text-sm italic">Data siswa tidak ditemukan</p>
            </div>
        )}
      </div>

      <TambahSiswa isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditData(null); }} onSubmit={handleAddOrUpdate} editData={editData} />
      
      {/* IMPORT RESULT MODAL */}
      {importResult.show && (
        <div 
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] p-5"
          onClick={() => setImportResult({ show: false, success: 0, errors: [] })}
        >
          <div 
            className="bg-gray-800 rounded-2xl max-w-[480px] w-full p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Icon & Title */}
            <div className="text-center mb-6">
              <div className="text-6xl mb-3">
                {importResult.errors.length > 0 ? '⚠️' : '✓'}
              </div>
              <h2 className="text-2xl font-bold text-white">
                {importResult.errors.length > 0 ? `Import selesai dengan ${importResult.errors.length} error:` : 'Import Berhasil!'}
              </h2>
            </div>

            {/* Message */}
            <div className="bg-white/10 rounded-xl p-5 mb-6 text-center">
              {importResult.errors.length > 0 && (
                <div className="text-red-300 text-sm mb-3 leading-relaxed">
                  {importResult.errors.slice(0, 3).map((error, index) => (
                    <div key={index} className="mb-1">{error}</div>
                  ))}
                  {importResult.errors.length > 3 && (
                    <div className="italic mt-2">... dan {importResult.errors.length - 3} error lainnya</div>
                  )}
                </div>
              )}
              <div className="text-base text-white font-semibold">
                ✓ {importResult.success} data berhasil diimport
              </div>
            </div>

            {/* Button */}
            <button
              onClick={() => setImportResult({ show: false, success: 0, errors: [] })}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-base font-semibold transition-colors"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}

export default DataSiswa;