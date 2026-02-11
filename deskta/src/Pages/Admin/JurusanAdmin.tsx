// JurusanAdmin.tsx - Halaman admin untuk mengelola data konsentrasi keahlian (jurusan)
import React, { useState, useEffect } from "react";
import AdminLayout from "../../component/Admin/AdminLayout";
import { Button } from "../../component/Shared/Button";
import { SearchBox } from "../../component/Shared/Search";
import { Table } from "../../component/Shared/Table";
import AWANKIRI from "../../assets/Icon/AWANKIRI.png";
import AwanBawahkanan from "../../assets/Icon/AwanBawahkanan.png";
import { MoreVertical, Edit, Trash2, X } from "lucide-react";
import { majorsAPI } from "../../services/api";

/* ===================== INTERFACE ===================== */
interface User {
  role: string;
  name: string;
}

interface KonsentrasiKeahlian {
  id: string;
  kode: string;
  nama: string;
}

interface KonsentrasiKeahlianAdminProps {
  user: User;
  onLogout: () => void;
  currentPage: string;
  onMenuClick: (page: string) => void;
}

/* ===================== DUMMY DATA - DISABLED ===================== */
// const dummyData: KonsentrasiKeahlian[] = [...]; // Now using API

/* ===================== COMPONENT ===================== */
export default function KonsentrasiKeahlianAdmin({
  user,
  onLogout,
  currentPage,
  onMenuClick,
}: KonsentrasiKeahlianAdminProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [konsentrasiKeahlianList, setKonsentrasiKeahlianList] = useState<KonsentrasiKeahlian[]>([]);
  const [editingKonsentrasiKeahlian, setEditingKonsentrasiKeahlian] = useState<KonsentrasiKeahlian | null>(null);
  const [openActionId, setOpenActionId] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({ namaJurusan: "", kodeJurusan: "" });
  const [errorMessage, setErrorMessage] = useState("");
  
  // State untuk delete all
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);
  const [deleteAllStep, setDeleteAllStep] = useState(1);
  const [deleteAllInput, setDeleteAllInput] = useState('');
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  // Fetch data from API
  useEffect(() => {
    fetchMajors();
  }, []);

  const fetchMajors = async () => {
    try {
      const response = await majorsAPI.getAll({ per_page: -1 });
      const majors = Array.isArray(response.data) ? response.data : [];
      const transformed = majors.map((m: any) => ({
        id: m.id.toString(),
        kode: m.code || '',
        nama: m.name || '',
      }));
      setKonsentrasiKeahlianList(transformed);
    } catch (error) {
      console.error('Error fetching majors:', error);
      setKonsentrasiKeahlianList([]);
    }
  };

  /* ===================== FILTER ===================== */
  const filteredData = konsentrasiKeahlianList.filter(
    (k) =>
      k.kode.toLowerCase().includes(searchValue.toLowerCase()) ||
      k.nama.toLowerCase().includes(searchValue.toLowerCase())
  );

  /* ===================== VALIDASI UNIK ===================== */
  const checkDuplicate = (kode: string, nama: string, excludeId?: string) => {
    return konsentrasiKeahlianList.some(
      (k) =>
        (k.kode.toLowerCase() === kode.toLowerCase() || 
         k.nama.toLowerCase() === nama.toLowerCase()) &&
        k.id !== excludeId
    );
  };

  /* ===================== HANDLER FUNCTIONS ===================== */
  const handleDelete = async (row: KonsentrasiKeahlian) => {
    if (confirm(`Hapus "${row.nama}"?`)) {
      try {
        await majorsAPI.delete(row.id);
        await fetchMajors();
        setOpenActionId(null);
      } catch (error) {
        console.error('Error deleting major:', error);
        alert('Gagal menghapus jurusan!');
      }
    }
  };

  const handleDeleteAllMajors = async () => {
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
      const total = konsentrasiKeahlianList.length;
      let deleted = 0;
      let failed = 0;

      for (const major of konsentrasiKeahlianList) {
        try {
          await majorsAPI.delete(major.id);
          deleted++;
        } catch (error) {
          console.error(`Failed to delete major ${major.id}:`, error);
          failed++;
        }
      }

      alert(
        `✓ Proses selesai!\n\n` +
        `Total: ${total} jurusan\n` +
        `Berhasil dihapus: ${deleted}\n` +
        `Gagal: ${failed}\n\n` +
        `⚠️ Data yang dihapus tidak dapat dikembalikan!`
      );

      await fetchMajors();
      setShowDeleteAllConfirm(false);
      setDeleteAllStep(1);
      setDeleteAllInput('');
    } catch (error: any) {
      console.error('Error deleting all majors:', error);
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

  const handleEditKonsentrasi = (konsentrasi: KonsentrasiKeahlian) => {
    setEditingKonsentrasiKeahlian(konsentrasi);
    setIsEditMode(true);
    setFormData({
      namaJurusan: konsentrasi.nama,
      kodeJurusan: konsentrasi.kode
    });
    setShowPopup(true);
    setErrorMessage("");
    setOpenActionId(null);
  };

  const handleTambahKonsentrasi = () => {
    setEditingKonsentrasiKeahlian(null);
    setIsEditMode(false);
    setFormData({ namaJurusan: "", kodeJurusan: "" });
    setShowPopup(true);
    setErrorMessage("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validasi input
    if (!formData.namaJurusan.trim() || !formData.kodeJurusan.trim()) {
      setErrorMessage("Nama dan kode konsentrasi keahlian harus diisi");
      return;
    }

    // Validasi format kode (huruf dan angka saja, maks 10 karakter)
    const kodeRegex = /^[a-zA-Z0-9]{1,10}$/;
    if (!kodeRegex.test(formData.kodeJurusan)) {
      setErrorMessage("Kode hanya boleh berisi huruf dan angka, maksimal 10 karakter");
      return;
    }

    // Validasi duplikasi
    const isDuplicate = checkDuplicate(
      formData.kodeJurusan, 
      formData.namaJurusan, 
      editingKonsentrasiKeahlian?.id
    );

    if (isDuplicate) {
      setErrorMessage("Kode atau nama konsentrasi keahlian sudah ada. Harap gunakan yang berbeda.");
      return;
    }

    if (isEditMode && editingKonsentrasiKeahlian) {
      // Mode edit
      setKonsentrasiKeahlianList((prev) =>
        prev.map((k) =>
          k.id === editingKonsentrasiKeahlian.id
            ? { ...k, nama: formData.namaJurusan, kode: formData.kodeJurusan }
            : k
        )
      );
      alert(`Konsentrasi keahlian "${formData.namaJurusan}" berhasil diperbarui!`);
    } else {
      // Mode tambah
      setKonsentrasiKeahlianList((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          nama: formData.namaJurusan,
          kode: formData.kodeJurusan,
        },
      ]);
      alert(`Konsentrasi keahlian "${formData.namaJurusan}" berhasil ditambahkan!`);
    }
    
    handleClosePopup();
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    setEditingKonsentrasiKeahlian(null);
    setIsEditMode(false);
    setFormData({ namaJurusan: "", kodeJurusan: "" });
    setErrorMessage("");
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error message when user starts typing
    if (errorMessage) {
      setErrorMessage("");
    }
  };

  useEffect(() => {
    if (editingKonsentrasiKeahlian && isEditMode) {
      setFormData({
        namaJurusan: editingKonsentrasiKeahlian.nama,
        kodeJurusan: editingKonsentrasiKeahlian.kode
      });
    }
  }, [editingKonsentrasiKeahlian, isEditMode]);

  /* ===================== TABLE ===================== */
  const columns = [
    { key: "kode", label: "Kode Konsentrasi Keahlian" },
    { key: "nama", label: "Konsentrasi Keahlian" },
    {
      key: "aksi",
      label: "Aksi",
      render: (_: any, row: KonsentrasiKeahlian) => (
        <div style={{ position: "relative" }}>
          <button
            onClick={() =>
              setOpenActionId(openActionId === row.id ? null : row.id)
            }
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              padding: "4px 8px",
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#F3F4F6";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            <MoreVertical size={22} strokeWidth={1.5} />
          </button>

          {openActionId === row.id && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                right: 0,
                marginTop: 6,
                background: "#FFFFFF",
                borderRadius: 8,
                boxShadow: "0 10px 15px rgba(0,0,0,0.1)",
                minWidth: 180,
                zIndex: 10,
                overflow: "hidden",
                border: "1px solid #E2E8F0",
              }}
            >
              <button
                onClick={() => handleEditKonsentrasi(row)}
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
      pageTitle="Data Konsentrasi Keahlian"
      currentPage={currentPage}
      onMenuClick={onMenuClick}
      user={user}
      onLogout={onLogout}
      hideBackground
    >
      {/* Background images */}
      <img src={AWANKIRI} style={bgLeft} alt="Background awan kiri" />
      <img src={AwanBawahkanan} style={bgRight} alt="Background awan kanan bawah" />

      {/* Container utama untuk konten */}
      <div
        style={{
          background: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(6px)",
          borderRadius: 16,
          padding: 24,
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
        {/* HEADER dengan search dan tombol tambah */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ width: 300 }}>
            <SearchBox
              placeholder="Cari Konsentrasi Keahlian.."
              value={searchValue}
              onChange={setSearchValue}
            />
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button label="Tambahkan" onClick={handleTambahKonsentrasi} />
            <button
              onClick={() => setShowDeleteAllConfirm(true)}
              style={{
                padding: '10px 20px',
                backgroundColor: '#EF4444',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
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

        {/* TABLE WRAPPER */}
        <div
          style={{
            borderRadius: 12,
            overflow: "hidden",
            boxShadow: "0 0 0 1px #E5E7EB",
            flex: 1,
          }}
        >
          <Table columns={columns} data={filteredData} keyField="id" />
        </div>
      </div>

      {/* POPUP FORM - Header dengan warna #1e293b */}
      {showPopup && (
        <div style={popupOverlayStyle}>
          <div style={popupStyle}>
            {/* Header popup dengan background #1e293b */}
            <div style={popupHeaderStyle}>
              <div style={headerContentStyle}>
                <h2 style={popupTitleStyle}>
                  {isEditMode ? "Edit Konsentrasi Keahlian" : "Tambah Konsentrasi Keahlian"}
                </h2>
              </div>
              <button
                onClick={handleClosePopup}
                style={closeButtonStyle}
              >
                <X size={20} color="#FFFFFF" />
              </button>
            </div>

            {/* Form content */}
            <form onSubmit={handleSubmit}>
              <div style={popupContentStyle}>
                {/* Nama Konsentrasi Keahlian */}
                <div style={formGroupStyle}>
                  <label style={labelStyle}>
                    Nama Konsentrasi Keahlian<span style={requiredStarStyle}>*</span>
                  </label>
                  <input
                    type="text"
                    name="namaJurusan"
                    value={formData.namaJurusan}
                    onChange={handleFormChange}
                    placeholder="Masukan nama konsentrasi keahlian"
                    style={inputStyle}
                    autoFocus
                  />
                </div>

                {/* Kode Konsentrasi Keahlian */}
                <div style={formGroupStyle}>
                  <label style={labelStyle}>
                    Kode Konsentrasi Keahlian<span style={requiredStarStyle}>*</span>
                  </label>
                  <input
                    type="text"
                    name="kodeJurusan"
                    value={formData.kodeJurusan}
                    onChange={handleFormChange}
                    placeholder="Masukan kode konsentrasi keahlian"
                    style={inputStyle}
                    maxLength={10}
                  />
                  <div style={characterInfoStyle}>
                    <span style={characterHintStyle}>Huruf dan angka saja, maks. 10 karakter</span>
                    <span style={characterCounterStyle}>
                      {formData.kodeJurusan.length}/10
                    </span>
                  </div>
                </div>

                {/* Error message */}
                {errorMessage && (
                  <div style={errorStyle}>
                    {errorMessage}
                  </div>
                )}
              </div>

              {/* Footer popup */}
              <div style={popupFooterStyle}>
                <button
                  type="button"
                  onClick={handleClosePopup}
                  style={cancelButtonStyle}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  style={submitButtonStyle}
                >
                  {isEditMode ? "Perbarui" : "Tambahkan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                {deleteAllStep === 1 ? 'Hapus Semua Data Jurusan?' : 'Konfirmasi Penghapusan'}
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
                    Anda akan menghapus <strong>SEMUA {konsentrasiKeahlianList.length} data jurusan</strong> dari database!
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
                    onClick={handleDeleteAllMajors}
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
                    onClick={handleDeleteAllMajors}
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

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        input:focus {
          outline: none;
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }

        ${closeButtonStyle}:hover {
          background-color: rgba(255, 255, 255, 0.1);
        }

        ${cancelButtonStyle}:hover {
          background-color: #f3f4f6;
          border-color: #9ca3af;
        }

        ${submitButtonStyle}:hover {
          background-color: #1d4ed8;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
        }
      `}</style>
    </AdminLayout>
  );
}

/* ===================== STYLE ===================== */
const actionItemStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 16px",
  border: "none",
  background: "none",
  textAlign: "left",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: 10,
  color: "#0F172A",
  fontSize: 14,
  fontWeight: 500,
  transition: "all 0.2s ease",
  borderBottom: "1px solid #F1F5F9",
};

const bgLeft: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: 220,
  zIndex: 0,
  pointerEvents: "none",
};

const bgRight: React.CSSProperties = {
  position: "fixed",
  bottom: 0,
  right: 0,
  width: 220,
  zIndex: 0,
  pointerEvents: "none",
};

/* ===================== POPUP STYLE ===================== */
const popupOverlayStyle: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0, 0, 0, 0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
  backdropFilter: "blur(2px)",
};

const popupStyle: React.CSSProperties = {
  backgroundColor: "#FFFFFF",
  borderRadius: "12px",
  width: "500px",
  maxWidth: "90%",
  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.25)",
  overflow: "hidden",
  animation: "fadeIn 0.2s ease-out",
  border: "1px solid #e5e7eb",
};

const popupHeaderStyle: React.CSSProperties = {
  padding: "24px 32px",
  backgroundColor: "#1e293b", // Warna diubah dari #1e40af ke #1e293b
  color: "#FFFFFF",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  position: "relative",
};

const headerContentStyle: React.CSSProperties = {
  flex: 1,
};

const popupTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: "20px",
  fontWeight: "600",
  color: "#FFFFFF",
  letterSpacing: "0.5px",
};

const closeButtonStyle: React.CSSProperties = {
  background: "transparent",
  border: "none",
  cursor: "pointer",
  padding: "6px",
  borderRadius: "6px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "all 0.2s ease",
  marginLeft: "16px",
};

const popupContentStyle: React.CSSProperties = {
  padding: "32px",
  backgroundColor: "#FFFFFF",
};

const formGroupStyle: React.CSSProperties = {
  marginBottom: "28px",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  marginBottom: "10px",
  fontWeight: "600",
  fontSize: "14px",
  color: "#374151",
  fontFamily: "'Inter', sans-serif",
};

const requiredStarStyle: React.CSSProperties = {
  color: "#ef4444",
  marginLeft: "4px",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "14px 16px",
  border: "2px solid #d1d5db",
  borderRadius: "8px",
  fontSize: "15px",
  color: "#1f2937",
  boxSizing: "border-box",
  transition: "all 0.2s ease",
  backgroundColor: "#FFFFFF",
  fontFamily: "'Inter', sans-serif",
};

const characterInfoStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginTop: "8px",
  fontSize: "13px",
  color: "#6b7280",
  fontFamily: "'Inter', sans-serif",
};

const characterHintStyle: React.CSSProperties = {
  color: "#6b7280",
};

const characterCounterStyle: React.CSSProperties = {
  color: "#6b7280",
  fontWeight: "500",
};

const errorStyle: React.CSSProperties = {
  backgroundColor: "#fef2f2",
  color: "#dc2626",
  padding: "12px 16px",
  borderRadius: "8px",
  fontSize: "14px",
  marginTop: "16px",
  border: "1px solid #fecaca",
  fontFamily: "'Inter', sans-serif",
};

const popupFooterStyle: React.CSSProperties = {
  padding: "24px 32px",
  backgroundColor: "#FFFFFF",
  borderTop: "1px solid #e5e7eb",
  display: "flex",
  justifyContent: "flex-end",
  gap: "16px",
};

const cancelButtonStyle: React.CSSProperties = {
  padding: "12px 28px",
  backgroundColor: "#FFFFFF",
  color: "#374151",
  border: "2px solid #d1d5db",
  borderRadius: "8px",
  fontSize: "15px",
  fontWeight: "600",
  cursor: "pointer",
  transition: "all 0.2s ease",
  fontFamily: "'Inter', sans-serif",
  minWidth: "100px",
};

const submitButtonStyle: React.CSSProperties = {
  padding: "12px 28px",
  backgroundColor: "#2563eb", // Blue matching the header
  color: "#FFFFFF",
  border: "none",
  borderRadius: "8px",
  fontSize: "15px",
  fontWeight: "600",
  cursor: "pointer",
  transition: "all 0.2s ease",
  fontFamily: "'Inter', sans-serif",
  minWidth: "120px",
  boxShadow: "0 2px 4px rgba(37, 99, 235, 0.2)",
};