// FILE: SiswaAdmin.tsx - Halaman Admin untuk mengelola data siswa
import { useState, useRef, useEffect } from 'react';
import AdminLayout from '../../component/Admin/AdminLayout';
import { Button } from '../../component/Shared/Button';
import { Select } from '../../component/Shared/Select';
import { Table } from '../../component/Shared/Table';
import { 
  MoreVertical,
  Trash2,
  Eye,
  FileDown,
  Upload,
  FileText,
  Download,
  Search,
  X,
} from 'lucide-react';

/* ============ IMPORT GAMBAR AWAN ============ */
import { studentService } from '../../services/studentService';
import AWANKIRI from '../../assets/Icon/AWANKIRI.png';
import AwanBawahkanan from '../../assets/Icon/AwanBawahkanan.png';

/* ===================== INTERFACE DEFINITIONS ===================== */
interface User {
  role: string;
  name: string;
}

interface Siswa {
  id: string;
  kodeSiswa: string;
  namaSiswa: string;
  keterangan: string;
  role: string;
  noTelp?: string;
  waliKelasDari?: string;
  jenisKelamin?: string;
}

interface SiswaAdminProps {
  user: User;
  onLogout: () => void;
  currentPage: string;
  onMenuClick: (page: string) => void;
  onNavigateToDetail?: (siswaId: string) => void;
}

/* ===================== DUMMY DATA - UPDATED dengan format baru ===================== */
const initialSiswaData: Siswa[] = [
  {
    id: '1',
    kodeSiswa: '0918415784',
    namaSiswa: 'Alifah Diantebes Aindra S.pd',
    keterangan: '12 Rekayasa Perangkat Lunak 2',
    role: 'Wali Kelas',
    noTelp: '082183748591',
    waliKelasDari: '12 Rekayasa Perangkat Lunak 2',
    jenisKelamin: 'Perempuan',
  },
  {
    id: '2',
    kodeSiswa: '1348576392',
    namaSiswa: 'Budi Santoso S.pd',
    keterangan: 'Bahasa Inggris',
    role: 'Siswa',
    noTelp: '081234567890',
    waliKelasDari: '',
    jenisKelamin: 'Laki-Laki',
  },
  {
    id: '3',
    kodeSiswa: '0918415785',
    namaSiswa: 'Joko Widodo S.pd',
    keterangan: '11 Teknik Komputer dan Jaringan 1',
    role: 'Wali Kelas',
    noTelp: '082345678901',
    waliKelasDari: '11 Teknik Komputer dan Jaringan 1',
    jenisKelamin: 'Laki-Laki',
  },
  {
    id: '4',
    kodeSiswa: '1348576393',
    namaSiswa: 'Siti Nurhaliza S.pd',
    keterangan: 'Tata Usaha',
    role: 'Staff',
    noTelp: '083456789012',
    waliKelasDari: '',
    jenisKelamin: 'Perempuan',
  },
];

/* ===================== KELAS OPTIONS ===================== */
const kelasOptions = [
  '10 Rekayasa Perangkat Lunak 1',
  '10 Rekayasa Perangkat Lunak 2',
  '10 Teknik Komputer dan Jaringan 1',
  '11 Rekayasa Perangkat Lunak 1',
  '11 Teknik Komputer dan Jaringan 1',
  '12 Rekayasa Perangkat Lunak 1',
  '12 Rekayasa Perangkat Lunak 2',
  '12 Teknik Komputer dan Jaringan 1',
];

/* ===================== MAIN COMPONENT ===================== */
export default function SiswaAdmin({
  user,
  onLogout,
  currentPage,
  onMenuClick,
  onNavigateToDetail,
}: SiswaAdminProps) {
  // ==================== STATE MANAGEMENT ====================
  const [searchValue, setSearchValue] = useState('');
  const [selectedKeterangan, setSelectedKeterangan] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [isEksporDropdownOpen, setIsEksporDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [siswaList, setSiswaList] = useState<Siswa[]>(initialSiswaData); // Using dummy data
  const [openActionId, setOpenActionId] = useState<string | null>(null);
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);
  const [duplicateWarningMessage, setDuplicateWarningMessage] = useState('');
  
  // State untuk delete all confirmation
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);
  const [deleteAllStep, setDeleteAllStep] = useState(1); // 1 = first confirm, 2 = type confirm
  const [deleteAllInput, setDeleteAllInput] = useState('');
  const [isDeletingAll, setIsDeletingAll] = useState(false);
  
  // State untuk form tambah siswa
  const [formData, setFormData] = useState({
    namaSiswa: '',
    kodeSiswa: '',
    jenisKelamin: 'Laki-Laki',
    role: '',
    keterangan: '',
    noTelp: '',
    waliKelasDari: '',
  });
  
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  // State untuk data dari API
  const [classList, setClassList] = useState<any[]>([]);
  const [majorList, setMajorList] = useState<any[]>([]);

  // Fetch data dari API
  const fetchDataFromAPI = async () => {
    try {
      // Fetch students
      try {
        const studentsData = await studentService.fetchStudents({ per_page: -1 });
        console.log('✓ Fetched students:', studentsData?.data?.length || 0);
        if (studentsData?.data) {
          // Convert API data to local format
          const convertedStudents = studentsData.data.map((s: any) => ({
            id: s.id?.toString() || '',
            namaSiswa: s.name || '',
            nisn: s.nisn || '',
            jenisKelamin: s.gender === 'L' ? 'Laki-Laki' : 'Perempuan',
            noTelp: s.phone || '',
            jurusan: s.class?.major?.name || '',
            jurusanId: s.class?.major?.code || '',
            tahunAngkatan: '2023 - 2026',
            kelas: s.class?.grade?.toString() || '',
            kelasId: s.class_id?.toString() || '',
            password: '******',
          }));
          setSiswaList(convertedStudents);
        }
      } catch (error) {
        console.error('✗ Error fetching students:', error);
      }

      // Fetch classes
      try {
        const classesData = await studentService.fetchClasses();
        console.log('✓ Fetched classes:', classesData?.data?.length || 0);
        if (classesData?.data) {
          setClassList(classesData.data);
        }
      } catch (error) {
        console.error('✗ Error fetching classes:', error);
      }

      // Fetch majors
      try {
        const majorsData = await studentService.fetchMajors();
        console.log('✓ Fetched majors:', majorsData?.data?.length || 0);
        if (majorsData?.data) {
          setMajorList(majorsData.data);
        }
      } catch (error) {
        console.error('✗ Error fetching majors:', error);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  // Load data on mount
  useEffect(() => {
    fetchDataFromAPI();
  }, []);


  // Generate opsi keterangan dari data yang ada (untuk filter)
  const keteranganOptions = Array.from(new Set(siswaList.map((g) => g.keterangan)))
    .filter(Boolean)
    .sort()
    .map((m) => ({ value: m, label: m }));

  // Opsi peran
  const roleOptions = [
    { label: 'Siswa', value: 'Siswa' },
    { label: 'Wali Kelas', value: 'Wali Kelas' },
    { label: 'Staff', value: 'Staff' },
  ];

  // Filter kelas yang sudah memiliki wali kelas
  const getAvailableKelasOptions = () => {
    const occupiedKelas = siswaList
      .filter(siswa => siswa.role === 'Wali Kelas' && siswa.waliKelasDari)
      .map(siswa => siswa.waliKelasDari);
    
    return kelasOptions.filter(kelas => !occupiedKelas.includes(kelas));
  };

  // ==================== LISTEN TO UPDATES FROM DETAIL PAGE ====================
  useEffect(() => {
    const handleSiswaUpdate = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail && customEvent.detail.updatedSiswa) {
        const updatedSiswa = customEvent.detail.updatedSiswa;
        setSiswaList(prevList => 
          prevList.map(siswa => 
            siswa.id === updatedSiswa.id ? updatedSiswa : siswa
          )
        );
      }
    };

    const checkLocalStorageUpdate = () => {
      const savedSiswa = localStorage.getItem('selectedSiswa');
      const updateFlag = localStorage.getItem('siswaDataUpdated');
      
      if (savedSiswa && updateFlag === 'true') {
        try {
          const updatedSiswa = JSON.parse(savedSiswa);
          setSiswaList(prevList => 
            prevList.map(siswa => 
              siswa.id === updatedSiswa.id ? updatedSiswa : siswa
            )
          );
          localStorage.removeItem('siswaDataUpdated');
        } catch (error) {
          console.error('Error parsing updated siswa:', error);
        }
      }
    };

    checkLocalStorageUpdate();
    window.addEventListener('siswaUpdated', handleSiswaUpdate as EventListener);
    window.addEventListener('storage', checkLocalStorageUpdate);
    const interval = setInterval(checkLocalStorageUpdate, 500);
    
    return () => {
      window.removeEventListener('siswaUpdated', handleSiswaUpdate as EventListener);
      window.removeEventListener('storage', checkLocalStorageUpdate);
      clearInterval(interval);
    };
  }, []);

  // ==================== FORM VALIDATION ====================
  const validateForm = () => {
    const errors: {[key: string]: string} = {};
    
    // Validasi nama siswa
    if (!formData.namaSiswa.trim()) {
      errors.namaSiswa = 'Nama siswa harus diisi';
    } else if (formData.namaSiswa.trim().length < 3) {
      errors.namaSiswa = 'Nama siswa minimal 3 karakter';
    }
    
    // Validasi kode siswa
    if (!formData.kodeSiswa.trim()) {
      errors.kodeSiswa = 'Kode siswa harus diisi';
    } else if (siswaList.some(g => g.kodeSiswa === formData.kodeSiswa)) {
      errors.kodeSiswa = 'Kode siswa sudah terdaftar';
    }

    // Validasi peran
    if (!formData.role) {
      errors.role = 'Peran harus dipilih';
    }
    
    // Validasi keterangan berdasarkan role
    if (formData.role === 'Siswa' && !formData.keterangan) {
      errors.keterangan = 'Mata pelajaran harus dipilih';
    }
    
    if (formData.role === 'Wali Kelas') {
      if (!formData.waliKelasDari) {
        errors.waliKelasDari = 'Wali kelas dari harus dipilih';
      } else {
        // Cek apakah kelas sudah memiliki wali kelas
        const isKelasOccupied = siswaList.some(
          siswa => siswa.role === 'Wali Kelas' && siswa.waliKelasDari === formData.waliKelasDari
        );
        
        if (isKelasOccupied) {
          const waliKelasExist = siswaList.find(
            siswa => siswa.role === 'Wali Kelas' && siswa.waliKelasDari === formData.waliKelasDari
          );
          errors.waliKelasDari = `Kelas "${formData.waliKelasDari}" sudah memiliki wali kelas (${waliKelasExist?.namaSiswa})`;
        }
      }
    }
    
    if (formData.role === 'Staff' && !formData.keterangan) {
      errors.keterangan = 'Bagian staff harus dipilih';
    }

    // Validasi nomor telepon
    if (formData.noTelp && formData.noTelp.trim()) {
      if (!/^08\d{10,11}$/.test(formData.noTelp)) {
        errors.noTelp = 'Nomor telepon harus 12-13 digit (08xxxxxxxxxx)';
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ==================== FILTERING DATA ====================
  const filteredData = siswaList.filter((item) => {
    const matchSearch = 
      item.kodeSiswa.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.namaSiswa.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.keterangan.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.role.toLowerCase().includes(searchValue.toLowerCase());
    const matchKeterangan = selectedKeterangan ? item.keterangan === selectedKeterangan : true;
    const matchRole = selectedRole ? item.role === selectedRole : true;
    return matchSearch && matchKeterangan && matchRole;
  });

  // ==================== EVENT HANDLERS ====================
  
  const handleNavigateToDetail = (siswaId: string) => {
    const siswa = siswaList.find(g => g.id === siswaId);
    if (siswa) {
      localStorage.setItem('selectedSiswa', JSON.stringify(siswa));
      localStorage.removeItem('siswaDataUpdated');
      if (onNavigateToDetail) {
        onNavigateToDetail(siswaId);
      } else {
        onMenuClick('detail-siswa');
      }
    }
  };

  const handleTambahSiswa = () => {
    setFormData({
      namaSiswa: '',
      kodeSiswa: '',
      jenisKelamin: 'Laki-Laki',
      role: '',
      keterangan: '',
      noTelp: '',
      waliKelasDari: '',
    });
    setFormErrors({});
    setShowDuplicateWarning(false);
    setDuplicateWarningMessage('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({
      namaSiswa: '',
      kodeSiswa: '',
      jenisKelamin: 'Laki-Laki',
      role: '',
      keterangan: '',
      noTelp: '',
      waliKelasDari: '',
    });
    setFormErrors({});
    setShowDuplicateWarning(false);
    setDuplicateWarningMessage('');
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Validasi tambahan untuk wali kelas
    if (formData.role === 'Wali Kelas') {
      const isKelasOccupied = siswaList.some(
        siswa => siswa.role === 'Wali Kelas' && siswa.waliKelasDari === formData.waliKelasDari
      );
      
      if (isKelasOccupied) {
        const waliKelasExist = siswaList.find(
          siswa => siswa.role === 'Wali Kelas' && siswa.waliKelasDari === formData.waliKelasDari
        );
        setDuplicateWarningMessage(`Kelas "${formData.waliKelasDari}" sudah memiliki wali kelas (${waliKelasExist?.namaSiswa}).`);
        setShowDuplicateWarning(true);
        return;
      }
    }

    // Generate keterangan berdasarkan role
    let keteranganFinal = formData.keterangan;
    if (formData.role === 'Siswa') {
      keteranganFinal = formData.keterangan;
    } else if (formData.role === 'Wali Kelas') {
      keteranganFinal = formData.waliKelasDari;
    } else if (formData.role === 'Staff') {
      keteranganFinal = formData.keterangan;
    }
    
    const newSiswa: Siswa = {
      id: String(Math.max(0, ...siswaList.map(g => parseInt(g.id) || 0)) + 1),
      kodeSiswa: formData.kodeSiswa.trim(),
      namaSiswa: formData.namaSiswa.trim(),
      keterangan: keteranganFinal,
      role: formData.role,
      noTelp: formData.noTelp.trim(),
      waliKelasDari: formData.waliKelasDari,
      jenisKelamin: formData.jenisKelamin,
    };

    setSiswaList([...siswaList, newSiswa]);
    alert(`✓ Siswa "${newSiswa.namaSiswa}" berhasil ditambahkan!`);
    handleCloseModal();
  };

  const handleDeleteSiswa = (id: string) => {
    const siswa = siswaList.find(g => g.id === id);
    if (confirm(`Apakah Anda yakin ingin menghapus data siswa "${siswa?.namaSiswa}"?`)) {
      setSiswaList(prevList => prevList.filter(siswa => siswa.id !== id));
      alert('✓ Data siswa berhasil dihapus!');
      setOpenActionId(null);
    }
  };

  // ==================== HANDLE DELETE ALL TEACHERS ====================
  const handleDeleteAllStudents = async () => {
    if (deleteAllStep === 1) {
      // First confirmation
      setDeleteAllStep(2);
      return;
    }

    // Second confirmation - check input
    if (deleteAllInput.toUpperCase() !== 'HAPUS SEMUA') {
      alert('❌ Ketik "HAPUS SEMUA" dengan benar untuk melanjutkan!');
      return;
    }

    setIsDeletingAll(true);
    try {
      const totalTeachers = siswaList.length;

      // Clear the list (dummy data)
      setSiswaList([]);

      alert(
        `✓ Proses selesai!\n\n` +
        `Total: ${totalTeachers} siswa\n` +
        `Berhasil dihapus: ${totalTeachers}\n` +
        `Gagal: 0\n\n` +
        `⚠️ Data yang dihapus tidak dapat dikembalikan!`
      );

      // Close modal
      setShowDeleteAllConfirm(false);
      setDeleteAllStep(1);
      setDeleteAllInput('');
    } catch (error: any) {
      console.error('Error deleting all students:', error);
      alert('❌ Terjadi kesalahan saat menghapus data!');
    } finally {
      setIsDeletingAll(false);
    }
  };

  const handleCancelDeleteAll = () => {
    setShowDeleteAllConfirm(false);
    setDeleteAllStep(1);
    setDeleteAllInput('');
  };

  // ==================== DOWNLOAD FORMAT EXCEL ====================
  const handleDownloadFormatExcel = () => {
    const link = document.createElement('a');
    link.href = '/Template_Import_Data_Siswa.xlsx';
    link.download = 'Template_Import_Data_Siswa.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setTimeout(() => {
      alert(
        'File: Template_Import_Data_Siswa.xlsx\n\n' +
        'Cara Menggunakan:\n' +
        '1. Buka file dengan Microsoft Excel\n' +
        '3. Isi data di sheet "Template Import Siswa"\n' +
        '5. Simpan file\n' +
        '6. Klik tombol "Impor" untuk upload'
      );
    }, 100);
  };

  // ==================== IMPORT ====================
  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    console.log('📁 File selected:', file.name, 'Size:', file.size, 'Type:', file.type);

    // Validasi format file
    const validExtensions = ['.csv', '.xlsx', '.xls'];
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    
    if (!validExtensions.includes(fileExtension)) {
      alert('❌ Format file tidak didukung. Gunakan file .csv, .xlsx, atau .xls');
      e.target.value = '';
      return;
    }

    console.log('✓ File extension valid:', fileExtension);
    console.log('📊 Classes available:', classList.length);

    try {
      console.log('🚀 Starting import...');
      
      // Import menggunakan studentService
      const result = await studentService.importFromExcel(file, classList);
      
      console.log('✓ Import result:', result);
      
      if (result.errors && result.errors.length > 0) {
        const errorMsg = `Import selesai dengan ${result.success} data berhasil dan ${result.errors.length} error: ` + result.errors.slice(0, 5).join(', ');
        console.warn('⚠️ Import with errors:', result.errors);
        alert(errorMsg);
      } else {
        console.log('✓ Import successful:', result.success, 'students');
        alert(`✓ Berhasil import ${result.success} data siswa!`);
      }
      
      // Refresh data
      console.log('🔄 Refreshing data...');
      await fetchDataFromAPI();
      console.log('✓ Data refreshed');
    } catch (error: any) {
      console.error('❌ Import error:', error);
      console.error('Error details:', error.message, error.stack);
      alert(`❌ Error import: ${error.message}`);
    } finally {
      e.target.value = '';
    }
  };

  // ==================== EXPORT ====================
  const handleExportPDF = () => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Data Siswa Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { text-align: center; color: #1E3A8A; }
          .date { text-align: center; color: #666; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { background-color: #2563EB; color: white; padding: 10px; text-align: left; }
          td { padding: 10px; border-bottom: 1px solid #ddd; }
          tr:nth-child(even) { background-color: #f5f7fa; }
          .footer { margin-top: 20px; text-align: right; color: #666; }
        </style>
      </head>
      <body>
        <h1>Laporan Data Siswa</h1>
        <div class="date">Tanggal: ${new Date().toLocaleDateString('id-ID')}</div>
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Kode Siswa</th>
              <th>Nama Siswa</th>
              <th>Peran</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            ${filteredData.map((siswa, index) => `
              <tr>
                <td>${index + 1}</td>
                <td>${siswa.kodeSiswa}</td>
                <td>${siswa.namaSiswa}</td>
                <td>${siswa.role}</td>
                <td>${siswa.keterangan}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="footer">
          <p>Total Siswa: ${filteredData.length}</p>
          <p>Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')} ${new Date().toLocaleTimeString('id-ID')}</p>
        </div>
      </body>
      </html>
    `;

    const newWindow = window.open('', '', 'width=900,height=600');
    if (newWindow) {
      newWindow.document.write(htmlContent);
      newWindow.document.close();
      setTimeout(() => {
        newWindow.print();
      }, 250);
    }
  };

  const handleOpenInExcel = () => {
    const headers = ['Kode Siswa', 'Nama Siswa', 'Peran', 'Keterangan'];
    
    const rows = siswaList.map((siswa) => [
      siswa.kodeSiswa,
      siswa.namaSiswa,
      siswa.role,
      siswa.keterangan,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => {
        if (typeof cell === 'string' && (cell.includes(',') || cell.includes('"'))) {
          return `"${cell.replace(/"/g, '""')}"`;
        }
        return cell;
      }).join(',')),
    ].join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'application/vnd.ms-excel' });
    const url = window.URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `Data_Siswa_${new Date().toLocaleDateString('id-ID').replace(/\//g, '-')}.csv`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 100);

    setTimeout(() => {
      alert('✓ File Excel telah dibuat!');
    }, 200);
  };

  /* ===================== STYLING ===================== */
  const buttonBaseStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '8px 16px',
    borderRadius: '8px',
    fontWeight: 600,
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    height: '40px',
    border: 'none',
  } as const;

  /* ===================== TABLE CONFIGURATION ===================== */
  const columns = [
    { key: 'kodeSiswa', label: 'Kode Siswa' },
    { key: 'namaSiswa', label: 'Nama Siswa' },
    { key: 'role', label: 'Peran' },
    { key: 'keterangan', label: 'Keterangan' },
    {
      key: 'aksi',
      label: 'Aksi',
      render: (_: any, row: Siswa) => (
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setOpenActionId(openActionId === row.id ? null : row.id)}
            style={{ 
              border: 'none', 
              background: 'transparent', 
              cursor: 'pointer' 
            }}
          >
            <MoreVertical size={22} strokeWidth={1.5} />
          </button>

          {openActionId === row.id && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: 6,
                background: '#FFFFFF',
                borderRadius: 8,
                boxShadow: '0 10px 15px rgba(0,0,0,0.1)',
                minWidth: 180,
                zIndex: 10,
                overflow: 'hidden',
                border: '1px solid #E2E8F0',
              }}
            >
              <button
                onClick={() => handleNavigateToDetail(row.id)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: 'none',
                  background: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  color: '#0F172A',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.2s ease',
                  borderBottom: '1px solid #F1F5F9',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#F0F4FF';
                  (e.currentTarget as HTMLButtonElement).style.color = '#2563EB';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#FFFFFF';
                  (e.currentTarget as HTMLButtonElement).style.color = '#0F172A';
                }}
              >
                <Eye size={16} color="#64748B" strokeWidth={2} />
                Lihat Detail
              </button>
              
              <button
                onClick={() => handleDeleteSiswa(row.id)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: 'none',
                  background: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  color: '#0F172A',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#FEF2F2';
                  (e.currentTarget as HTMLButtonElement).style.color = '#DC2626';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#FFFFFF';
                  (e.currentTarget as HTMLButtonElement).style.color = '#0F172A';
                }}
              >
                <Trash2 size={16} color="#64748B" strokeWidth={2} />
                Hapus
              </button>
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      pageTitle="Data Siswa"
      currentPage={currentPage}
      onMenuClick={onMenuClick}
      user={user}
      onLogout={onLogout}
      hideBackground
    >
      {/* BACKGROUND AWAN */}
      <img 
        src={AWANKIRI} 
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: 220,
          zIndex: 0,
          pointerEvents: "none",
        }} 
        alt="Background awan kiri" 
      />
      
      <img 
        src={AwanBawahkanan} 
        style={{
          position: "fixed",
          bottom: 0,
          right: 0,
          width: 220,
          zIndex: 0,
          pointerEvents: "none",
        }} 
        alt="Background awan kanan bawah" 
      />

      {/* KONTEN UTAMA */}
      <div
        style={{
          background: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(6px)",
          borderRadius: 16,
          padding: 'clamp(16px, 3vw, 32px)',
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          border: "1px solid rgba(255,255,255,0.6)",
          display: "flex",
          flexDirection: "column",
          gap: 24,
          position: "relative",
          zIndex: 1,
          minHeight: "70vh",
        }}
      >
        {/* ============ FILTER, SEARCH, & ACTION BUTTONS ============ */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              gap: '16px',
              flex: 1,
              minWidth: 0,
            }}
          >
            <div style={{
              display: 'flex',
              gap: '16px',
              flexWrap: 'nowrap',
              minWidth: 0,
            }}>
              <div style={{ 
                minWidth: '150px', 
                width: '200px',
              }}>
                <Select
                  label="Keterangan"
                  value={selectedKeterangan}
                  onChange={setSelectedKeterangan}
                  options={keteranganOptions}
                  placeholder="Semua"
                />
              </div>

              <div style={{ 
                minWidth: '120px', 
                width: '150px',
              }}>
                <Select
                  label="Peran"
                  value={selectedRole}
                  onChange={setSelectedRole}
                  options={roleOptions}
                  placeholder="Semua"
                />
              </div>
            </div>

            <div style={{
              minWidth: '200px',
              flex: '1 1 200px',
              maxWidth: '300px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              height: '64px'
            }}>
              <label
                style={{
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#252525',
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
                Cari siswa
              </label>
              <div
                style={{
                  position: 'relative',
                  display: 'inline-flex',
                  alignItems: 'center',
                  width: '100%',
                }}
              >
                <Search
                  size={18}
                  color="#9CA3AF"
                  style={{
                    position: 'absolute',
                    left: '12px',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="text"
                  placeholder="Cari siswa"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px 10px 36px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'all 0.2s',
                    backgroundColor: '#D9D9D9',
                    height: '40px',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#3B82F6';
                    e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#D1D5DB';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-end',
              height: '64px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ 
              alignSelf: 'flex-end',
              height: '40px'
            }}>
              <Button
                label="Tambahkan"
                onClick={handleTambahSiswa}
                variant="primary"
              />
            </div>
            
            <div style={{ alignSelf: 'flex-end' }}>
              <button
                onClick={() => setShowDeleteAllConfirm(true)}
                style={{
                  ...buttonBaseStyle,
                  backgroundColor: '#EF4444',
                  color: '#FFFFFF',
                  minWidth: '160px',
                  border: '1px solid #EF4444',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#DC2626';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#EF4444';
                }}
              >
                Hapus Semua Data
              </button>
            </div>
            
            <div style={{ alignSelf: 'flex-end' }}>
              <button
                onClick={handleDownloadFormatExcel}
                style={{
                  ...buttonBaseStyle,
                  backgroundColor: '#10B981',
                  color: '#FFFFFF',
                  minWidth: '140px',
                  border: '1px solid #10B981',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#059669';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#10B981';
                }}
              >
                <Download size={16} color="#FFFFFF" />
                Format Excel
              </button>
            </div>
            
            <div style={{ alignSelf: 'flex-end' }}>
              <button
                onClick={handleImport}
                style={{
                  ...buttonBaseStyle,
                  backgroundColor: '#0B1221',
                  color: '#FFFFFF',
                  minWidth: '100px',
                  border: '1px solid #0B1221',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#1a2332';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#0B1221';
                }}
              >
                <Upload size={16} color="#FFFFFF" />
                Impor
              </button>
            </div>

            <div style={{ position: 'relative', alignSelf: 'flex-end' }}>
              <button
                onClick={() => setIsEksporDropdownOpen(!isEksporDropdownOpen)}
                style={{
                  ...buttonBaseStyle,
                  backgroundColor: '#0B1221',
                  color: '#FFFFFF',
                  minWidth: '100px',
                  border: '1px solid #0B1221',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#1a2332';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#0B1221';
                }}
              >
                <FileDown size={16} color="#FFFFFF" />
                Ekspor
              </button>

              {isEksporDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: 4,
                    backgroundColor: '#FFFFFF',
                    borderRadius: 8,
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)',
                    overflow: 'hidden',
                    zIndex: 20,
                    minWidth: 120,
                    border: '1px solid #E5E7EB',
                  }}
                >
                  <button
                    onClick={() => {
                      setIsEksporDropdownOpen(false);
                      handleExportPDF();
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 16px',
                      border: 'none',
                      background: 'white',
                      cursor: 'pointer',
                      fontSize: 14,
                      color: '#111827',
                      textAlign: 'left',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'white')}
                  >
                    <FileText size={16} />
                    PDF
                  </button>
                  
                  <button
                    onClick={() => {
                      setIsEksporDropdownOpen(false);
                      handleOpenInExcel();
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 16px',
                      border: 'none',
                      background: 'white',
                      cursor: 'pointer',
                      fontSize: 14,
                      color: '#111827',
                      textAlign: 'left',
                      borderTop: '1px solid #F1F5F9',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'white')}
                  >
                    <Download size={16} />
                    Excel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ============ DATA TABLE ============ */}
        <div style={{ 
          borderRadius: 12, 
          overflow: 'hidden', 
          boxShadow: '0 0 0 1px #E5E7EB'
        }}>
          <Table columns={columns} data={filteredData} keyField="id" />
        </div>
      </div>

      {/* ============ HIDDEN FILE INPUT ============ */}
      <input 
        type="file" 
        ref={fileInputRef} 
        style={{ display: 'none' }}
        onChange={handleFileSelect} 
        accept=".csv,.xlsx,.xls"
      />

      {/* ============ MODAL TAMBAH GURU - UPDATED: Lebih compact dan dengan validasi wali kelas ============ */}
      {isModalOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
            overflow: 'auto',
          }}
          onClick={handleCloseModal}
        >
          <div
            style={{
              backgroundColor: '#0B1221',
              borderRadius: '16px',
              padding: '20px',
              maxWidth: '480px',
              width: '100%',
              maxHeight: 'calc(100vh - 40px)',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              /* ============ POP UP YANG DI TURUNKAN ============ 
                 Ini adalah pop up modal yang sudah diturunkan posisinya
                 dari sebelumnya yang mungkin terlalu atas */
              marginTop: '60px', // Ditambahkan untuk menurunkan posisi modal
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '14px',
              flexShrink: 0,
            }}>
              <h2 style={{
                margin: 0,
                fontSize: '18px',
                fontWeight: '700',
                color: '#FFFFFF',
                letterSpacing: '-0.3px',
              }}>
                Tambah Data Siswa
              </h2>
              <button
                onClick={handleCloseModal}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '6px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                }}
              >
                <X size={18} color="#FFFFFF" />
              </button>
            </div>

            {/* Warning tentang duplikasi wali kelas */}
            {showDuplicateWarning && (
              <div style={{
                backgroundColor: '#FEF3C7',
                border: '1px solid #F59E0B',
                borderRadius: '8px',
                padding: '10px 14px',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
              }}>
                <div style={{
                  backgroundColor: '#F59E0B',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '2px',
                }}>
                  <span style={{ color: '#FFFFFF', fontSize: '12px', fontWeight: 'bold' }}>!</span>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{
                    margin: 0,
                    fontSize: '12px',
                    color: '#92400E',
                    fontWeight: '500',
                    lineHeight: '1.4',
                  }}>
                    {duplicateWarningMessage}
                  </p>
                  <p style={{
                    margin: '4px 0 0 0',
                    fontSize: '11px',
                    color: '#92400E',
                    lineHeight: '1.3',
                  }}>
                    Setiap kelas hanya boleh memiliki satu wali kelas. Silakan pilih kelas lain atau edit data wali kelas yang sudah ada.
                  </p>
                </div>
                <button
                  onClick={() => setShowDuplicateWarning(false)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '2px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <X size={14} color="#92400E" />
                </button>
              </div>
            )}

            {/* Scrollable white card container */}
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '10px',
              padding: '16px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              overflowY: 'auto',
              maxHeight: 'calc(100vh - 180px)',
            }}>
              <form onSubmit={handleSubmitForm}>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '1fr', 
                  gap: '12px'
                }}>
                  {/* Nama Siswa */}
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '5px',
                    }}>
                      Nama Siswa <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.namaSiswa}
                      onChange={(e) => setFormData({ ...formData, namaSiswa: e.target.value })}
                      placeholder="Masukkan nama lengkap siswa"
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        border: formErrors.namaSiswa ? '2px solid #EF4444' : '1px solid #D1D5DB',
                        borderRadius: '6px',
                        fontSize: '13px',
                        outline: 'none',
                        boxSizing: 'border-box',
                        backgroundColor: '#FFFFFF',
                      }}
                    />
                    {formErrors.namaSiswa && (
                      <p style={{ color: '#EF4444', fontSize: '10px', marginTop: '3px', marginBottom: 0 }}>
                        {formErrors.namaSiswa}
                      </p>
                    )}
                  </div>

                  {/* Kode Siswa */}
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '5px',
                    }}>
                      Kode Siswa <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.kodeSiswa}
                      onChange={(e) => setFormData({ ...formData, kodeSiswa: e.target.value })}
                      placeholder="Masukkan kode siswa"
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        border: formErrors.kodeSiswa ? '2px solid #EF4444' : '1px solid #D1D5DB',
                        borderRadius: '6px',
                        fontSize: '13px',
                        outline: 'none',
                        boxSizing: 'border-box',
                        backgroundColor: '#FFFFFF',
                      }}
                    />
                    {formErrors.kodeSiswa && (
                      <p style={{ color: '#EF4444', fontSize: '10px', marginTop: '3px', marginBottom: 0 }}>
                        {formErrors.kodeSiswa}
                      </p>
                    )}
                  </div>

                  {/* Jenis Kelamin */}
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '5px',
                    }}>
                      Jenis Kelamin <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <select
                      value={formData.jenisKelamin}
                      onChange={(e) => setFormData({ ...formData, jenisKelamin: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        border: '1px solid #D1D5DB',
                        borderRadius: '6px',
                        fontSize: '13px',
                        outline: 'none',
                        cursor: 'pointer',
                        boxSizing: 'border-box',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <option value="Laki-Laki">Laki-Laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>

                  {/* Peran */}
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '5px',
                    }}>
                      Peran <span style={{ color: '#EF4444' }}>*</span>
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => {
                        setFormData({ 
                          ...formData, 
                          role: e.target.value,
                          keterangan: '',
                          waliKelasDari: ''
                        });
                        setShowDuplicateWarning(false);
                      }}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        border: formErrors.role ? '2px solid #EF4444' : '1px solid #D1D5DB',
                        borderRadius: '6px',
                        fontSize: '13px',
                        outline: 'none',
                        cursor: 'pointer',
                        boxSizing: 'border-box',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <option value="">Pilih Peran</option>
                      <option value="Siswa">Siswa</option>
                      <option value="Wali Kelas">Wali Kelas</option>
                      <option value="Staff">Staff</option>
                    </select>
                    {formErrors.role && (
                      <p style={{ color: '#EF4444', fontSize: '10px', marginTop: '3px', marginBottom: 0 }}>
                        {formErrors.role}
                      </p>
                    )}
                  </div>

                  {/* Konsentrasi Keahlian (untuk Siswa) */}
                  {formData.role === 'Siswa' && (
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: '#374151',
                        marginBottom: '5px',
                      }}>
                        Konsentrasi Keahlian <span style={{ color: '#EF4444' }}>*</span>
                      </label>
                      <select
                        value={formData.keterangan}
                        onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          border: formErrors.keterangan ? '2px solid #EF4444' : '1px solid #D1D5DB',
                          borderRadius: '6px',
                          fontSize: '13px',
                          outline: 'none',
                          cursor: 'pointer',
                          boxSizing: 'border-box',
                          backgroundColor: '#FFFFFF',
                        }}
                      >
                        <option value="">Pilih Konsentrasi Keahlian</option>
                        <option value="Matematika">Matematika</option>
                        <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                        <option value="Bahasa Inggris">Bahasa Inggris</option>
                        <option value="Fisika">Fisika</option>
                        <option value="Kimia">Kimia</option>
                        <option value="Biologi">Biologi</option>
                        <option value="Sejarah">Sejarah</option>
                        <option value="Geografi">Geografi</option>
                      </select>
                      {formErrors.keterangan && (
                        <p style={{ color: '#EF4444', fontSize: '10px', marginTop: '3px', marginBottom: 0 }}>
                          {formErrors.keterangan}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Wali Kelas Dari (untuk Wali Kelas) */}
                  {formData.role === 'Wali Kelas' && (
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: '#374151',
                        marginBottom: '5px',
                      }}>
                        Wali Kelas Dari <span style={{ color: '#EF4444' }}>*</span>
                      </label>
                      <select
                        value={formData.waliKelasDari}
                        onChange={(e) => {
                          setFormData({ ...formData, waliKelasDari: e.target.value });
                          setShowDuplicateWarning(false);
                        }}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          border: formErrors.waliKelasDari ? '2px solid #EF4444' : '1px solid #D1D5DB',
                          borderRadius: '6px',
                          fontSize: '13px',
                          outline: 'none',
                          cursor: 'pointer',
                          boxSizing: 'border-box',
                          backgroundColor: '#FFFFFF',
                        }}
                      >
                        <option value="">Pilih Kelas</option>
                        {getAvailableKelasOptions().map((kelas, index) => (
                          <option key={index} value={kelas}>
                            {kelas} {siswaList.some(g => g.role === 'Wali Kelas' && g.waliKelasDari === kelas) ? '(Sudah ada wali kelas)' : ''}
                          </option>
                        ))}
                      </select>
                      {formErrors.waliKelasDari && (
                        <p style={{ color: '#EF4444', fontSize: '10px', marginTop: '3px', marginBottom: 0 }}>
                          {formErrors.waliKelasDari}
                        </p>
                      )}
                      <div style={{
                        marginTop: '4px',
                        padding: '6px 8px',
                        backgroundColor: '#F3F4F6',
                        borderRadius: '4px',
                        fontSize: '10px',
                        color: '#6B7280',
                        border: '1px solid #E5E7EB',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{ fontWeight: '600' }}>Info:</span>
                          <span>Kelas yang sudah memiliki wali kelas tidak akan ditampilkan</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bagian Staff (untuk Staff) */}
                  {formData.role === 'Staff' && (
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: '#374151',
                        marginBottom: '5px',
                      }}>
                        Bagian Staff <span style={{ color: '#EF4444' }}>*</span>
                      </label>
                      <select
                        value={formData.keterangan}
                        onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          border: formErrors.keterangan ? '2px solid #EF4444' : '1px solid #D1D5DB',
                          borderRadius: '6px',
                          fontSize: '13px',
                          outline: 'none',
                          cursor: 'pointer',
                          boxSizing: 'border-box',
                          backgroundColor: '#FFFFFF',
                        }}
                      >
                        <option value="">Pilih Bagian</option>
                        <option value="Tata Usaha">Tata Usaha</option>
                        <option value="Administrasi">Administrasi</option>
                        <option value="Perpustakaan">Perpustakaan</option>
                        <option value="Laboratorium">Laboratorium</option>
                        <option value="Keuangan">Keuangan</option>
                      </select>
                      {formErrors.keterangan && (
                        <p style={{ color: '#EF4444', fontSize: '10px', marginTop: '3px', marginBottom: 0 }}>
                          {formErrors.keterangan}
                        </p>
                      )}
                    </div>
                  )}

                  {/* No. Telp */}
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '5px',
                    }}>
                      No. Telepon <span style={{ color: '#9CA3AF', fontSize: '10px' }}>(Opsional)</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.noTelp}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 13);
                        setFormData({ ...formData, noTelp: value });
                      }}
                      placeholder="08xxxxxxxxxx (12-13 digit)"
                      maxLength={13}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        border: formErrors.noTelp ? '2px solid #EF4444' : '1px solid #D1D5DB',
                        borderRadius: '6px',
                        fontSize: '13px',
                        outline: 'none',
                        boxSizing: 'border-box',
                        backgroundColor: '#FFFFFF',
                      }}
                    />
                    {formErrors.noTelp && (
                      <p style={{ color: '#EF4444', fontSize: '10px', marginTop: '3px', marginBottom: 0 }}>
                        {formErrors.noTelp}
                      </p>
                    )}
                  </div>
                </div>

                {/* Buttons */}
                <div style={{
                  display: 'flex',
                  gap: '10px',
                  marginTop: '16px',
                }}>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    style={{
                      flex: 1,
                      padding: '9px 18px',
                      backgroundColor: '#F3F4F6',
                      color: '#374151',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#E5E7EB';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#F3F4F6';
                    }}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: '9px 18px',
                      backgroundColor: '#2563EB',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#1D4ED8';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#2563EB';
                    }}
                  >
                    Simpan Data
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      
      {/* ============ MODAL - DELETE ALL CONFIRMATION ============ */}
      {showDeleteAllConfirm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 10003,
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '40px',
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                backgroundColor: '#FEE2E2',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
              }}>
                <Trash2 size={40} color="#DC2626" />
              </div>
              <h2 style={{
                fontSize: '24px',
                fontWeight: 700,
                color: '#DC2626',
                marginBottom: '12px',
              }}>
                {deleteAllStep === 1 ? 'Hapus Semua Data Siswa?' : 'Konfirmasi Penghapusan'}
              </h2>
            </div>

            {deleteAllStep === 1 ? (
              <>
                <div style={{
                  backgroundColor: '#FEF2F2',
                  border: '2px solid #FCA5A5',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '24px',
                }}>
                  <p style={{
                    fontSize: '15px',
                    color: '#991B1B',
                    lineHeight: '1.6',
                    margin: 0,
                    fontWeight: 600,
                  }}>
                    ⚠️ PERINGATAN KERAS!
                  </p>
                  <p style={{
                    fontSize: '14px',
                    color: '#7F1D1D',
                    lineHeight: '1.6',
                    margin: '12px 0 0 0',
                  }}>
                    Anda akan menghapus <strong>SEMUA {siswaList.length} data siswa</strong> dari database!
                    <br /><br />
                    • Data yang dihapus <strong>TIDAK DAPAT DIKEMBALIKAN</strong><br />
                    • Proses ini akan menghapus data secara permanen<br />
                    • Pastikan Anda sudah backup data jika diperlukan
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    onClick={handleCancelDeleteAll}
                    style={{
                      flex: 1,
                      padding: '14px',
                      backgroundColor: '#F3F4F6',
                      color: '#374151',
                      border: 'none',
                      borderRadius: '10px',
                      fontSize: '15px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleDeleteAllStudents}
                    style={{
                      flex: 1,
                      padding: '14px',
                      backgroundColor: '#DC2626',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '10px',
                      fontSize: '15px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Lanjutkan
                  </button>
                </div>
              </>
            ) : (
              <>
                <div style={{
                  backgroundColor: '#FEF2F2',
                  border: '2px solid #FCA5A5',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '20px',
                }}>
                  <p style={{
                    fontSize: '14px',
                    color: '#7F1D1D',
                    lineHeight: '1.6',
                    margin: 0,
                  }}>
                    Untuk melanjutkan, ketik <strong>"HAPUS SEMUA"</strong> (tanpa tanda kutip) di bawah ini:
                  </p>
                </div>

                <input
                  type="text"
                  value={deleteAllInput}
                  onChange={(e) => setDeleteAllInput(e.target.value)}
                  placeholder="Ketik: HAPUS SEMUA"
                  disabled={isDeletingAll}
                  style={{
                    width: '100%',
                    padding: '14px',
                    border: '2px solid #DC2626',
                    borderRadius: '10px',
                    fontSize: '15px',
                    fontWeight: 600,
                    textAlign: 'center',
                    outline: 'none',
                    boxSizing: 'border-box',
                    marginBottom: '20px',
                    textTransform: 'uppercase',
                  }}
                />

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    onClick={handleCancelDeleteAll}
                    disabled={isDeletingAll}
                    style={{
                      flex: 1,
                      padding: '14px',
                      backgroundColor: '#F3F4F6',
                      color: '#374151',
                      border: 'none',
                      borderRadius: '10px',
                      fontSize: '15px',
                      fontWeight: 600,
                      cursor: isDeletingAll ? 'not-allowed' : 'pointer',
                      opacity: isDeletingAll ? 0.5 : 1,
                    }}
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleDeleteAllStudents}
                    disabled={isDeletingAll || deleteAllInput.toUpperCase() !== 'HAPUS SEMUA'}
                    style={{
                      flex: 1,
                      padding: '14px',
                      backgroundColor: '#DC2626',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '10px',
                      fontSize: '15px',
                      fontWeight: 600,
                      cursor: (isDeletingAll || deleteAllInput.toUpperCase() !== 'HAPUS SEMUA') ? 'not-allowed' : 'pointer',
                      opacity: (isDeletingAll || deleteAllInput.toUpperCase() !== 'HAPUS SEMUA') ? 0.5 : 1,
                    }}
                  >
                    {isDeletingAll ? 'Menghapus...' : 'Hapus Sekarang'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}