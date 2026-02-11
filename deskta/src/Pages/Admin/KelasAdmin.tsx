// KelasAdmin.tsx - Halaman admin untuk mengelola data kelas
import React, { useState, useEffect, useMemo } from "react";
import AdminLayout from "../../component/Admin/AdminLayout";
import { Button } from "../../component/Shared/Button";
import { Table } from "../../component/Shared/Table";
import { TambahKelasForm } from "../../component/Shared/Form/KelasForm";
import AWANKIRI from "../../assets/Icon/AWANKIRI.png";
import AwanBawahkanan from "../../assets/Icon/AwanBawahkanan.png";
import { MoreVertical, Edit, Trash2 } from "lucide-react";
import { classesAPI, majorsAPI } from "../../services/api";

/* ===================== INTERFACE ===================== */
interface User {
  role: string;
  name: string;
}

interface Kelas {
  id: string;
  konsentrasiKeahlian: string;
  tingkatKelas: string;
  namaKelas: string;
  waliKelas: string;
}

interface KelasAdminProps {
  user: User;
  onLogout: () => void;
  currentPage: string;
  onMenuClick: (page: string) => void;
}

/* ===================== DUMMY DATA - DISABLED, NOW USING API ===================== */
// Data semua guru yang tersedia - NOW FETCHED FROM API
/*
const semuaGuru = [
  { id: "1", nama: "Budi Santoso S.Pd" },
  { id: "2", nama: "Siti Aminah S.Kom" },
  { id: "3", nama: "Ahmad Rifai S.Pd" },
  { id: "4", nama: "Dewi Lestari S.Pd" },
  { id: "5", nama: "Eko Prasetyo S.Kom" },
  { id: "6", nama: "Fajar Setiawan M.Pd" },
  { id: "7", nama: "Gita Permata S.Kom" },
  { id: "8", nama: "Hendra Wijaya S.Pd" },
  { id: "9", nama: "Indah Puspita M.Kom" },
  { id: "10", nama: "Joko Susanto S.Pd" },
];

// Data kelas yang sudah ada - NOW FETCHED FROM API
const initialKelasData: Kelas[] = [
  { id: "1", konsentrasiKeahlian: "Rekayasa Perangkat Lunak", tingkatKelas: "10", namaKelas: "Rekayasa Perangkat Lunak 1", waliKelas: "Budi Santoso S.Pd" },
  { id: "2", konsentrasiKeahlian: "Teknik Komputer dan Jaringan", tingkatKelas: "11", namaKelas: "Teknik Komputer dan Jaringan 1", waliKelas: "Siti Aminah S.Kom" },
  { id: "3", konsentrasiKeahlian: "Animasi", tingkatKelas: "12", namaKelas: "Animasi 1", waliKelas: "Ahmad Rifai S.Pd" },
];
*/

const konsentrasiKeahlianOptions = [
  "Semua Konsentrasi Keahlian",
  "Rekayasa Perangkat Lunak",
  "Teknik Komputer dan Jaringan",
  "Multimedia",
  "Desain Komunikasi Visual",
  "Teknik Kendaraan Ringan"
];

const tingkatKelasOptions = [
  "Semua Tingkat",
  "10",
  "11",
  "12"
];

// Jurusan list akan di-fetch dari API, bukan hardcoded
// const jurusanList = [...]; // REMOVED - now fetched from API

/* ===================== COMPONENT ===================== */
export default function KelasAdmin({
  user,
  onLogout,
  currentPage,
  onMenuClick,
}: KelasAdminProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [semuaGuru, setSemuaGuru] = useState<Array<{ id: string; nama: string }>>([]);
  const [jurusanList, setJurusanList] = useState<Array<{ id: string; nama: string; code: string }>>([]);
  const [editingKelas, setEditingKelas] = useState<Kelas | null>(null);
  const [openActionId, setOpenActionId] = useState<string | null>(null);
  const [selectedKonsentrasi, setSelectedKonsentrasi] = useState("Semua Konsentrasi Keahlian");
  const [selectedTingkat, setSelectedTingkat] = useState("Semua Tingkat");
  const [validationError, setValidationError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // State untuk modal tambah jurusan
  const [isAddMajorModalOpen, setIsAddMajorModalOpen] = useState(false);
  const [newMajorData, setNewMajorData] = useState({ code: '', name: '' });
  const [majorFormError, setMajorFormError] = useState('');

  // State untuk delete all confirmation
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);
  const [deleteAllStep, setDeleteAllStep] = useState(1);
  const [deleteAllInput, setDeleteAllInput] = useState('');
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  // Dummy data untuk wali kelas (sama dengan GuruAdmin)
  const dummyGuruList = [
    { id: '1', nama: 'Alifah Diantebes Aindra S.pd' },
    { id: '2', nama: 'Budi Santoso S.pd' },
    { id: '3', nama: 'Joko Widodo S.pd' },
    { id: '4', nama: 'Siti Nurhaliza S.pd' },
  ];

  // Helper functions untuk localStorage wali kelas mapping
  const getWaliKelasMapping = (): Record<string, string> => {
    const stored = localStorage.getItem('waliKelasMapping');
    return stored ? JSON.parse(stored) : {};
  };

  const setWaliKelasMapping = (classId: string, waliKelasName: string) => {
    const mapping = getWaliKelasMapping();
    mapping[classId] = waliKelasName;
    localStorage.setItem('waliKelasMapping', JSON.stringify(mapping));
  };

  const removeWaliKelasMapping = (classId: string) => {
    const mapping = getWaliKelasMapping();
    delete mapping[classId];
    localStorage.setItem('waliKelasMapping', JSON.stringify(mapping));
  };

  // ==================== FETCH DATA FROM API ====================
  useEffect(() => {
    fetchDataFromAPI();
  }, []);

  const fetchDataFromAPI = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('No token, clearing data');
        setKelasList([]);
        setSemuaGuru(dummyGuruList); // Use dummy data
        setJurusanList([]);
        return;
      }

      const [classesRes, majorsRes] = await Promise.all([
        classesAPI.getAll({ per_page: -1 }),
        majorsAPI.getAll({ per_page: -1 }),
      ]);

      // Get wali kelas mapping from localStorage
      const waliKelasMapping = getWaliKelasMapping();

      // Transform classes data
      const classes = Array.isArray(classesRes.data) ? classesRes.data : [];
      const transformedClasses = classes.map((c: any) => ({
        id: c.id.toString(),
        konsentrasiKeahlian: c.major?.name || '',
        tingkatKelas: c.grade || '',
        // Generate full nama kelas: "[Nama Jurusan] [Label]"
        namaKelas: c.major?.name && c.label 
          ? `${c.major.name} ${c.label}` 
          : (c.name || `${c.major?.code || ''} ${c.label || ''}`),
        // Get wali kelas from localStorage mapping (dummy data)
        waliKelas: waliKelasMapping[c.id.toString()] || '',
      }));

      // Transform majors data
      const majors = Array.isArray(majorsRes.data) ? majorsRes.data : [];
      const transformedMajors = majors.map((m: any) => ({
        id: m.id.toString(),
        code: m.code || '',
        nama: m.name || '',
      }));

      console.log('Fetched classes:', transformedClasses.length);
      console.log('Fetched majors:', transformedMajors.length);

      setKelasList(transformedClasses);
      setSemuaGuru(dummyGuruList); // Always use dummy data for teachers
      setJurusanList(transformedMajors);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      setKelasList([]);
      setSemuaGuru(dummyGuruList); // Use dummy data on error
      setJurusanList([]);
    }
  };

  /* ===================== GET UNIQUE DATA ===================== */
  // Daftar wali kelas yang sudah digunakan
  const usedWaliKelas = useMemo(() => {
    const waliKelasSet = new Set<string>();
    kelasList.forEach(kelas => {
      waliKelasSet.add(kelas.waliKelas);
    });
    return Array.from(waliKelasSet);
  }, [kelasList]);

  // Daftar kombinasi jurusan+tingkat+nama yang sudah digunakan
  const usedKelasCombinations = useMemo(() => {
    const combinations = new Set<string>();
    kelasList.forEach(kelas => {
      const key = `${kelas.konsentrasiKeahlian}|${kelas.tingkatKelas}|${kelas.namaKelas.toLowerCase()}`;
      combinations.add(key);
    });
    return combinations;
  }, [kelasList]);

  // Daftar guru yang belum menjadi wali kelas (tersedia) - HANYA YANG BELUM DIPAKAI
  const availableWaliKelas = useMemo(() => {
    return semuaGuru.filter(guru => !usedWaliKelas.includes(guru.nama));
  }, [usedWaliKelas]);

  // Daftar wali kelas yang tersedia untuk modal edit (termasuk yang sedang diedit)
  const availableWaliKelasForEdit = useMemo(() => {
    if (!editingKelas) return availableWaliKelas;
    
    // Saat edit, tambahkan wali kelas yang sedang diedit ke daftar tersedia
    const currentWaliKelas = dummyGuruList.find(guru => guru.nama === editingKelas.waliKelas);
    if (currentWaliKelas) {
      // Check if already in available list
      const alreadyAvailable = availableWaliKelas.some(g => g.id === currentWaliKelas.id);
      if (alreadyAvailable) {
        return availableWaliKelas;
      }
      return [...availableWaliKelas, currentWaliKelas];
    }
    return availableWaliKelas;
  }, [availableWaliKelas, editingKelas]);

  // Statistik untuk ditampilkan
  const stats = useMemo(() => ({
    totalKelas: kelasList.length,
    waliKelasTersedia: availableWaliKelas.length,
    waliKelasDigunakan: usedWaliKelas.length,
  }), [kelasList.length, availableWaliKelas.length, usedWaliKelas.length]);

  /* ===================== VALIDASI DUPLIKAT YANG KUAT ===================== */
  const validateKelasData = (data: any, isEditMode: boolean, excludeId?: string): { isValid: boolean; message: string } => {
    // Reset error
    setValidationError("");

    // 1. Validasi Nama Kelas (unik sepenuhnya)
    const duplicateNamaKelas = kelasList.find((k) => {
      if (isEditMode && k.id === excludeId) return false;
      return k.namaKelas.toLowerCase().trim() === data.namaKelas.toLowerCase().trim();
    });

    if (duplicateNamaKelas) {
      return {
        isValid: false,
        message: `Nama kelas "${data.namaKelas}" sudah digunakan di kelas lain!`
      };
    }

    // 2. Validasi Kombinasi Jurusan + Tingkat + Nama (unik)
    const combinationKey = `${data.jurusanId}|${data.kelasId}|${data.namaKelas.toLowerCase().trim()}`;
    
    const isCombinationUsed = kelasList.some((k) => {
      if (isEditMode && k.id === excludeId) return false;
      const existingKey = `${k.konsentrasiKeahlian}|${k.tingkatKelas}|${k.namaKelas.toLowerCase()}`;
      return existingKey === combinationKey;
    });

    if (isCombinationUsed) {
      return {
        isValid: false,
        message: `Kelas dengan jurusan "${data.jurusanId}", tingkat "${data.kelasId}", dan nama "${data.namaKelas}" sudah ada!`
      };
    }

    // 3. Validasi Wali Kelas (tidak boleh double)
    if (!isEditMode) {
      // Saat tambah baru: wali kelas tidak boleh sudah digunakan
      const duplicateWaliKelas = kelasList.find((k) => {
        return k.waliKelas === data.waliKelasId;
      });

      if (duplicateWaliKelas) {
        return {
          isValid: false,
          message: `Wali kelas "${data.waliKelasId}" sudah mengajar kelas "${duplicateWaliKelas.namaKelas}"!`
        };
      }
    } else {
      // Saat edit: wali kelas tidak boleh digunakan di kelas lain kecuali kelas ini
      const duplicateWaliKelas = kelasList.find((k) => {
        if (k.id === excludeId) return false; // Abaikan kelas yang sedang diedit
        return k.waliKelas === data.waliKelasId;
      });

      if (duplicateWaliKelas) {
        return {
          isValid: false,
          message: `Wali kelas "${data.waliKelasId}" sudah mengajar kelas "${duplicateWaliKelas.namaKelas}"!`
        };
      }
    }

    // 4. Validasi Jurusan + Tingkat (opsional, jika ingin membatasi)
    const duplicateJurusanTingkat = kelasList.find((k) => {
      if (isEditMode && k.id === excludeId) return false;
      return k.konsentrasiKeahlian === data.jurusanId && 
             k.tingkatKelas === data.kelasId &&
             k.namaKelas.toLowerCase().trim() !== data.namaKelas.toLowerCase().trim();
    });

    if (duplicateJurusanTingkat) {
      return {
        isValid: true, // Hanya warning, bukan error
        message: `Perhatian: Sudah ada kelas dengan jurusan "${data.jurusanId}" dan tingkat "${data.kelasId}" (${duplicateJurusanTingkat.namaKelas})`
      };
    }

    return { isValid: true, message: "" };
  };

  /* ===================== FILTER ===================== */
  const filteredData = kelasList.filter((k) => {
    const konsentrasiMatch = 
      selectedKonsentrasi === "Semua Konsentrasi Keahlian" || 
      k.konsentrasiKeahlian === selectedKonsentrasi;
    
    const tingkatMatch = 
      selectedTingkat === "Semua Tingkat" || 
      k.tingkatKelas === selectedTingkat;
    
    return konsentrasiMatch && tingkatMatch;
  });

  /* ===================== HANDLE DELETE ===================== */
  const handleDelete = async (row: Kelas) => {
    if (confirm(`Hapus kelas "${row.namaKelas}"? Wali kelas "${row.waliKelas}" akan tersedia kembali.`)) {
      try {
        // Delete from API
        await classesAPI.delete(row.id);
        
        // Remove wali kelas mapping from localStorage
        removeWaliKelasMapping(row.id);
        
        // Refresh data
        await fetchDataFromAPI();
        
        alert('✓ Kelas berhasil dihapus!');
        setOpenActionId(null);
        setValidationError("");
      } catch (error: any) {
        console.error('Error deleting class:', error);
        alert('❌ Gagal menghapus kelas: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  /* ===================== HANDLE DELETE ALL ===================== */
  const handleDeleteAllClasses = async () => {
    if (deleteAllStep === 1) {
      setDeleteAllStep(2);
      return;
    }

    if (deleteAllInput.toUpperCase() !== 'HAPUS SEMUA') {
      alert('❌ Ketik "HAPUS SEMUA" dengan benar untuk melanjutkan!');
      return;
    }

    setIsDeletingAll(true);
    try {
      const totalClasses = kelasList.length;
      let deleted = 0;
      let failed = 0;

      for (const kelas of kelasList) {
        try {
          await classesAPI.delete(kelas.id);
          // Remove wali kelas mapping from localStorage
          removeWaliKelasMapping(kelas.id);
          deleted++;
        } catch (error) {
          console.error(`Failed to delete class ${kelas.id}:`, error);
          failed++;
        }
      }

      // Clear all remaining mappings (just to be safe)
      localStorage.removeItem('waliKelasMapping');

      alert(
        `✓ Proses selesai!\n\n` +
        `Total: ${totalClasses} kelas\n` +
        `Berhasil dihapus: ${deleted}\n` +
        `Gagal: ${failed}\n\n` +
        `⚠️ Data yang dihapus tidak dapat dikembalikan!`
      );

      await fetchDataFromAPI();
      setShowDeleteAllConfirm(false);
      setDeleteAllStep(1);
      setDeleteAllInput('');
    } catch (error: any) {
      console.error('Error deleting all classes:', error);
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

  /* ===================== HANDLE SUBMIT ===================== */
  const handleSubmit = async (data: any) => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    const isEditMode = !!editingKelas;
    
    // Validasi data
    const validation = validateKelasData(data, isEditMode, editingKelas?.id);
    
    if (!validation.isValid) {
      alert(validation.message);
      setValidationError(validation.message);
      setIsSubmitting(false);
      return;
    }

    // Jika ada warning (bukan error), konfirmasi ke user
    if (validation.message && validation.isValid) {
      const shouldContinue = confirm(`${validation.message}\n\nApakah Anda yakin ingin melanjutkan?`);
      if (!shouldContinue) {
        setIsSubmitting(false);
        return;
      }
    }

    try {
      // Find major_id and teacher_id
      const major = jurusanList.find(j => j.code === data.jurusanId || j.nama === data.jurusanId);
      const teacher = semuaGuru.find(g => g.nama === data.waliKelasId);

      if (!major) {
        alert('❌ Jurusan tidak ditemukan!');
        setIsSubmitting(false);
        return;
      }

      // Extract label (angka) dari namaKelas
      // Format: "Teknik Komputer dan Jaringan 1" -> extract "1"
      const labelMatch = data.namaKelas.trim().match(/\d+$/);
      const label = labelMatch ? labelMatch[0] : '1';

      const classPayload: any = {
        grade: data.kelasId,
        label: label, // FIXED: kirim angka aja, bukan full nama
        major_id: parseInt(major.id),
      };

      if (teacher) {
        classPayload.homeroom_teacher_id = parseInt(teacher.id);
      }

      console.log('Sending class payload:', classPayload); // Debug log

      if (editingKelas) {
        // Mode edit - update via API
        await classesAPI.update(editingKelas.id, classPayload);
        
        // Update wali kelas mapping in localStorage (if wali kelas selected)
        if (data.waliKelasId) {
          setWaliKelasMapping(editingKelas.id, data.waliKelasId);
        } else {
          removeWaliKelasMapping(editingKelas.id);
        }
        
        alert('✓ Kelas berhasil diperbarui!');
      } else {
        // Mode tambah - create via API
        const response = await classesAPI.create(classPayload);
        const newClassId = response.data?.id;
        
        // Save wali kelas mapping to localStorage (if wali kelas selected)
        if (newClassId && data.waliKelasId) {
          setWaliKelasMapping(newClassId.toString(), data.waliKelasId);
        }
        
        alert('✓ Kelas berhasil ditambahkan!');
      }

      // Refresh data from API
      await fetchDataFromAPI();
      
      // Reset state
      setIsModalOpen(false);
      setEditingKelas(null);
      setValidationError("");
    } catch (error: any) {
      console.error('Error saving class:', error);
      console.error('Error response:', error.response?.data); // Debug log
      alert('❌ Gagal menyimpan kelas: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ===================== HANDLE ADD NEW MAJOR ===================== */
  const handleAddNewMajor = async () => {
    // Validate
    if (!newMajorData.code.trim() || !newMajorData.name.trim()) {
      setMajorFormError('Kode dan nama jurusan harus diisi!');
      return;
    }

    // Check duplicate code
    const isDuplicate = jurusanList.some(j => 
      j.code.toLowerCase() === newMajorData.code.trim().toLowerCase()
    );

    if (isDuplicate) {
      setMajorFormError(`Kode jurusan "${newMajorData.code}" sudah digunakan!`);
      return;
    }

    try {
      // Create major via API
      await majorsAPI.create({
        code: newMajorData.code.trim().toUpperCase(),
        name: newMajorData.name.trim(),
      });

      alert(`✓ Jurusan "${newMajorData.name}" berhasil ditambahkan!`);
      
      // Refresh data
      await fetchDataFromAPI();
      
      // Close modal and reset
      setIsAddMajorModalOpen(false);
      setNewMajorData({ code: '', name: '' });
      setMajorFormError('');
    } catch (error: any) {
      console.error('Error creating major:', error);
      setMajorFormError('Gagal menambah jurusan: ' + (error.response?.data?.message || error.message));
    }
  };

  /* ===================== HANDLE OPEN MODAL ===================== */
  const handleOpenModal = () => {
    setValidationError("");
    setIsModalOpen(true);
  };

  /* ===================== TABLE ===================== */
  const columns = [
    { key: "konsentrasiKeahlian", label: "Konsentrasi Keahlian" },
    { key: "tingkatKelas", label: "Tingkat Kelas" },
    { key: "namaKelas", label: "Kelas" },
    { key: "waliKelas", label: "Wali Kelas" },
    {
      key: "aksi",
      label: "Aksi",
      render: (_: any, row: Kelas) => (
        <div style={{ position: "relative" }}>
          <button
            onClick={() =>
              setOpenActionId(openActionId === row.id ? null : row.id)
            }
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: "#666",
            }}
          >
            <MoreVertical size={22} strokeWidth={1.5} />
          </button>

          {openActionId === row.id && (
            <div style={dropdownMenuStyle}>
              <button
                onClick={() => {
                  setOpenActionId(null);
                  setEditingKelas(row);
                  setValidationError("");
                  setIsModalOpen(true);
                }}
                style={actionItemStyle}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#F0F4FF";
                  e.currentTarget.style.color = "#2563EB";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#FFFFFF";
                  e.currentTarget.style.color = "#0F172A";
                }}
              >
                <Edit size={16} strokeWidth={2} />
                Ubah
              </button>

              <button
                onClick={() => handleDelete(row)}
                style={{ ...actionItemStyle, borderBottom: "none" }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#FEF2F2";
                  e.currentTarget.style.color = "#DC2626";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#FFFFFF";
                  e.currentTarget.style.color = "#0F172A";
                }}
              >
                <Trash2 size={16} strokeWidth={2} />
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
      pageTitle="Data Kelas"
      currentPage={currentPage}
      onMenuClick={onMenuClick}
      user={user}
      onLogout={onLogout}
      hideBackground
    >
      <img src={AWANKIRI} style={bgLeft} alt="Background awan kiri" />
      <img src={AwanBawahkanan} style={bgRight} alt="Background awan kanan bawah" />

      <div style={containerStyle}>
        {/* STATISTICS CARDS - WARNA NAVY DENGAN TULISAN PUTIH */}
        <div style={statsContainerStyle}>
          <div style={statCardStyle}>
            {/* Icon dengan background circular */}
            <div style={statIconContainerStyle}>
              <div style={iconCircleStyle}>
                <span style={iconTextStyle}>🏫</span>
              </div>
            </div>
            
            <div style={statContentStyle}>
              <div style={statNumberStyle}>{stats.totalKelas}</div>
              <div style={statLabelStyle}>Total Kelas</div>
            </div>
          </div>

          <div style={statCardStyle}>
            <div style={statIconContainerStyle}>
              <div style={iconCircleStyle}>
                <span style={iconTextStyle}>👨‍🏫</span>
              </div>
            </div>
            
            <div style={statContentStyle}>
              <div style={statNumberStyle}>{stats.waliKelasTersedia}</div>
              <div style={statLabelStyle}>Wali Kelas Tersedia</div>
            </div>
          </div>

          <div style={statCardStyle}>
            <div style={statIconContainerStyle}>
              <div style={iconCircleStyle}>
                <span style={iconTextStyle}>📚</span>
              </div>
            </div>
            
            <div style={statContentStyle}>
              <div style={statNumberStyle}>{stats.waliKelasDigunakan}</div>
              <div style={statLabelStyle}>Wali Kelas Digunakan</div>
            </div>
          </div>
        </div>

        {/* HEADER DENGAN FILTER DAN TOMBOL */}
        <div style={headerStyle}>
          <div style={filterContainerStyle}>
            <div style={{ minWidth: "200px", maxWidth: "250px" }}>
              <select
                value={selectedKonsentrasi}
                onChange={(e) => setSelectedKonsentrasi(e.target.value)}
                style={dropdownStyle}
              >
                {konsentrasiKeahlianOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            
            <div style={{ minWidth: "120px", maxWidth: "150px" }}>
              <select
                value={selectedTingkat}
                onChange={(e) => setSelectedTingkat(e.target.value)}
                style={dropdownStyle}
              >
                {tingkatKelasOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={buttonContainerStyle}>
            <Button 
              label="Tambahkan" 
              onClick={handleOpenModal}
              style={buttonStyle}
            />
            <button
              onClick={() => setShowDeleteAllConfirm(true)}
              style={{
                ...buttonStyle,
                backgroundColor: '#EF4444',
                marginLeft: '12px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#DC2626';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#EF4444';
              }}
            >
              Hapus Semua Data
            </button>
          </div>
        </div>

        {validationError && (
          <div style={errorBannerStyle}>
            ⚠️ {validationError}
          </div>
        )}

        <div style={tableWrapperStyle}>
          <Table columns={columns} data={filteredData} keyField="id" />
        </div>
      </div>

      {/* MODAL OVERLAY - TAMBAH/EDIT KELAS */}
      <div style={{
        ...modalOverlayStyle,
        display: isModalOpen ? "flex" : "none",
      }}>
        <div style={modalContentStyle}>
          <TambahKelasForm
            isOpen={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
              setEditingKelas(null);
              setValidationError("");
              setIsSubmitting(false);
            }}
            isEdit={!!editingKelas}
            isSubmitting={isSubmitting}
            initialData={
              editingKelas
                ? {
                    namaKelas: editingKelas.namaKelas,
                    jurusanId: editingKelas.konsentrasiKeahlian,
                    kelasId: editingKelas.tingkatKelas,
                    waliKelasId: editingKelas.waliKelas,
                  }
                : undefined
            }
            jurusanList={jurusanList}
            waliKelasList={availableWaliKelasForEdit}
            takenWaliKelasIds={editingKelas ? usedWaliKelas.filter(id => id !== editingKelas.waliKelas) : usedWaliKelas}
            takenKelasCombinations={Array.from(usedKelasCombinations)}
            onSubmit={handleSubmit}
            errorMessage={validationError}
            onAddNewMajor={() => setIsAddMajorModalOpen(true)}
          />
        </div>
      </div>

      {/* MODAL OVERLAY - TAMBAH JURUSAN BARU */}
      <div style={{
        ...modalOverlayStyle,
        display: isAddMajorModalOpen ? "flex" : "none",
        zIndex: 10001,
      }}>
        <div style={{
          ...modalContentStyle,
          maxWidth: '500px',
          width: '90%',
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '32px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}>
            <h2 style={{
              fontSize: '24px',
              fontWeight: 700,
              color: '#001F3E',
              marginBottom: '24px',
              textAlign: 'center',
            }}>
              Tambah Jurusan Baru
            </h2>

            {majorFormError && (
              <div style={{
                backgroundColor: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#DC2626',
                padding: '12px 16px',
                borderRadius: '8px',
                fontSize: '14px',
                marginBottom: '20px',
              }}>
                ⚠️ {majorFormError}
              </div>
            )}

            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: 600,
                color: '#374151',
                marginBottom: '8px',
              }}>
                Kode Jurusan <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type="text"
                placeholder="Contoh: RPL, TKJ, DKV"
                value={newMajorData.code}
                onChange={(e) => {
                  setNewMajorData({ ...newMajorData, code: e.target.value.toUpperCase() });
                  setMajorFormError('');
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
                maxLength={10}
              />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: 600,
                color: '#374151',
                marginBottom: '8px',
              }}>
                Nama Jurusan <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type="text"
                placeholder="Contoh: Rekayasa Perangkat Lunak"
                value={newMajorData.name}
                onChange={(e) => {
                  setNewMajorData({ ...newMajorData, name: e.target.value });
                  setMajorFormError('');
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setIsAddMajorModalOpen(false);
                  setNewMajorData({ code: '', name: '' });
                  setMajorFormError('');
                }}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#F3F4F6',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                Batal
              </button>
              <button
                onClick={handleAddNewMajor}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#001F3E',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL - DELETE ALL CONFIRMATION */}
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
                {deleteAllStep === 1 ? 'Hapus Semua Data Kelas?' : 'Konfirmasi Penghapusan'}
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
                    Anda akan menghapus <strong>SEMUA {kelasList.length} data kelas</strong> dari database!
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
                    onClick={handleDeleteAllClasses}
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
                    onClick={handleDeleteAllClasses}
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

/* ===================== STYLES ===================== */
const containerStyle: React.CSSProperties = {
  background: "#FFFFFF",
  borderRadius: 12,
  padding: 20,
  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  display: "flex",
  flexDirection: "column",
  gap: 24,
  position: "relative",
  zIndex: 1,
  minHeight: "calc(100vh - 180px)",
};

/* ========== STATISTICS CARDS STYLES - WARNA NAVY ========== */
const statsContainerStyle: React.CSSProperties = {
  display: "flex",
  gap: 20,
  justifyContent: "space-between",
  marginBottom: 8,
};

const statCardStyle: React.CSSProperties = {
  flex: 1,
  background: "linear-gradient(135deg, #001F3E 0%, #0C4A6E 100%)",
  borderRadius: 16,
  padding: "24px",
  display: "flex",
  alignItems: "center",
  gap: 16,
  boxShadow: "0 4px 12px rgba(30, 58, 138, 0.3)",
  border: "1px solid #1e40af",
  minHeight: "120px",
  transition: "all 0.2s ease",
  cursor: "pointer",
};

const statIconContainerStyle: React.CSSProperties = {
  flexShrink: 0,
};

const iconCircleStyle: React.CSSProperties = {
  width: "64px",
  height: "64px",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "rgba(255, 255, 255, 0.15)",
  border: "2px solid rgba(255, 255, 255, 0.3)",
};

const iconTextStyle: React.CSSProperties = {
  fontSize: "28px",
  lineHeight: 1,
  color: "#FFFFFF",
};

const statContentStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  flex: 1,
  minWidth: 0, // Untuk mencegah overflow
};

const statNumberStyle: React.CSSProperties = {
  color: "#FFFFFF",
  fontSize: "36px",
  fontWeight: 800,
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  lineHeight: 1.2,
  marginBottom: "6px",
  textShadow: "0 1px 3px rgba(0, 0, 0, 0.2)",
};

const statLabelStyle: React.CSSProperties = {
  color: "#dbeafe", // Light blue
  fontSize: "15px",
  fontWeight: 500,
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  letterSpacing: "0.3px",
};

// Hover effects untuk stat cards
const hoverStyles = `
  .stat-card:hover {
    box-shadow: 0 8px 20px rgba(30, 58, 138, 0.4);
    transform: translateY(-3px);
    background-color: #1e40af;
    border-color: #3b82f6;
  }
  
  .stat-card:hover .icon-circle {
    background-color: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.4);
    transform: scale(1.05);
  }
`;

// Inject hover styles
const styleSheet = document.createElement("style");
styleSheet.textContent = hoverStyles;
document.head.appendChild(styleSheet);

/* ========== HEADER STYLES ========== */
const headerStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 20,
  marginTop: 8,
  paddingBottom: 16,
  borderBottom: "1px solid #F3F4F6",
};

const filterContainerStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  flex: 1,
};

const buttonContainerStyle: React.CSSProperties = {
  height: "40px",
  display: "flex",
  alignItems: "center",
};

const buttonStyle: React.CSSProperties = {
  height: "100%",
  padding: "0 20px",
  borderRadius: 8,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#001F3E",
  color: "#FFFFFF",
  fontWeight: 600,
  fontSize: "14px",
  border: "none",
  cursor: "pointer",
  transition: "background-color 0.2s ease",
};

buttonStyle.backgroundColor = "#001F3E";

/* ========== TABLE STYLES ========== */
const tableWrapperStyle: React.CSSProperties = {
  borderRadius: 8,
  overflow: "hidden",
  border: "1px solid #E5E7EB",
  backgroundColor: "#FFFFFF",
  marginTop: 8,
};

/* ========== MODAL STYLES ========== */
const modalOverlayStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0, 0, 0, 0.5)",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 9999,
  backdropFilter: "blur(2px)",
};

const modalContentStyle: React.CSSProperties = {
  position: "relative",
  zIndex: 10000,
  maxWidth: "90vw",
  maxHeight: "90vh",
  overflow: "auto",
  animation: "modalAppear 0.2s ease-out",
};

/* ========== DROPDOWN STYLES ========== */
const dropdownStyle: React.CSSProperties = {
  width: "100%",
  padding: "8px 12px",
  borderRadius: 6,
  border: "1px solid #D1D5DB",
  fontSize: 14,
  backgroundColor: "#FFFFFF",
  color: "#374151",
  outline: "none",
  cursor: "pointer",
  height: "40px",
  boxSizing: "border-box",
  transition: "all 0.2s ease",
};

const dropdownMenuStyle: React.CSSProperties = {
  position: "absolute",
  top: "100%",
  right: 0,
  marginTop: 4,
  background: "#FFFFFF",
  borderRadius: 6,
  boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  minWidth: 140,
  zIndex: 1000,
  overflow: "hidden",
  border: "1px solid #E5E7EB",
};

const actionItemStyle: React.CSSProperties = {
  width: "100%",
  padding: "8px 12px",
  border: "none",
  background: "none",
  textAlign: "left",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: 8,
  color: "#374151",
  fontSize: 14,
  fontWeight: 400,
  transition: "all 0.2s ease",
  borderBottom: "1px solid #F3F4F6",
};

/* ========== ERROR BANNER STYLES ========== */
const errorBannerStyle: React.CSSProperties = {
  backgroundColor: "#FEF2F2",
  border: "1px solid #FECACA",
  color: "#DC2626",
  padding: "12px 16px",
  borderRadius: "6px",
  fontSize: "14px",
  display: "flex",
  alignItems: "center",
  gap: "8px",
  fontWeight: 500,
  margin: "8px 0",
};

/* ========== BACKGROUND IMAGE STYLES ========== */
const bgLeft: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: 200,
  zIndex: 0,
  opacity: 0.9,
};

const bgRight: React.CSSProperties = {
  position: "fixed",
  bottom: 0,
  right: 0,
  width: 220,
  zIndex: 0,
  opacity: 0.9,
};