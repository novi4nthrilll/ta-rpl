import { useState, useEffect, useRef } from "react";
import { FormModal } from "../FormModal";

interface KelasFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    namaKelas: string;
    jurusanId: string;
    kelasId: string;
    waliKelasId: string;
  }) => void;
  isEdit?: boolean;
  isSubmitting?: boolean; // NEW: untuk disable button saat submit
  initialData?: {
    namaKelas: string;
    jurusanId: string;
    kelasId: string;
    waliKelasId: string;
  };
  jurusanList: { id: string; nama: string; code?: string }[];
  kelasList?: { id: string; nama: string }[];
  waliKelasList?: { id: string; nama: string }[];
  takenWaliKelasIds?: string[];
  takenKelasCombinations?: string[]; // NEW: untuk validasi duplikasi
  errorMessage?: string; // NEW: untuk show error message
  onAddNewMajor?: () => void; // NEW: callback untuk buka modal tambah jurusan
}

export function TambahKelasForm({
  isOpen,
  onClose,
  onSubmit,
  isEdit = false,
  isSubmitting = false, // NEW
  initialData,
  jurusanList,
  kelasList = [],
  waliKelasList = [],
  takenWaliKelasIds = [],
  takenKelasCombinations = [], // NEW
  errorMessage = '', // NEW
  onAddNewMajor, // NEW
}: KelasFormProps) {
  const [jurusanId, setJurusanId] = useState("");
  const [kelasId, setKelasId] = useState("");
  const [namaKelas, setNamaKelas] = useState("");
  const [waliKelasId, setWaliKelasId] = useState("");
  const [kelasLabel, setKelasLabel] = useState("1"); // NEW: untuk angka kelas (1, 2, 3, atau custom)
  const [isCustomLabel, setIsCustomLabel] = useState(false); // NEW: flag untuk custom input
  const [customLabelInput, setCustomLabelInput] = useState(""); // NEW: input custom angka

  const initialized = useRef(false);

  useEffect(() => {
    if (isOpen && initialData && !initialized.current) {
      setJurusanId(initialData.jurusanId);
      setKelasId(initialData.kelasId);
      setNamaKelas(initialData.namaKelas);
      setWaliKelasId(initialData.waliKelasId);
      
      // Parse label dari nama kelas (misal: "Teknik Komputer dan Jaringan 2" -> "2")
      const match = initialData.namaKelas.match(/\d+$/);
      if (match) {
        const label = match[0];
        if (['1', '2', '3'].includes(label)) {
          setKelasLabel(label);
          setIsCustomLabel(false);
        } else {
          setKelasLabel('custom');
          setIsCustomLabel(true);
          setCustomLabelInput(label);
        }
      }
      
      initialized.current = true;
    }

    if (!isOpen) {
      initialized.current = false;
      setJurusanId("");
      setKelasId("");
      setNamaKelas("");
      setWaliKelasId("");
      setKelasLabel("1");
      setIsCustomLabel(false);
      setCustomLabelInput("");
    }
  }, [isOpen, initialData]);

  // Auto-generate nama kelas berdasarkan jurusan + label
  useEffect(() => {
    if (jurusanId && kelasId) {
      const selectedJurusan = jurusanList.find(j => (j.code || j.nama) === jurusanId);
      if (selectedJurusan) {
        let label = kelasLabel;
        if (isCustomLabel && customLabelInput) {
          label = customLabelInput;
        }
        
        // Format: "[Nama Jurusan] [Angka]"
        const generatedName = `${selectedJurusan.nama} ${label}`;
        setNamaKelas(generatedName);
      }
    }
  }, [jurusanId, kelasId, kelasLabel, isCustomLabel, customLabelInput, jurusanList]);

  // Filter guru yang tersedia (belum menjadi wali kelas atau sedang diedit)
  const availableWaliKelas = waliKelasList.filter((guru) =>
    !takenWaliKelasIds.includes(guru.id) || guru.id === initialData?.waliKelasId
  );

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Ubah Kelas" : "Tambah Kelas"}
      titleStyle={{
        textAlign: "center",
        fontSize: "20px",
        fontWeight: 600,
        color: "#FFFFFF", // Judul warna putih
        marginBottom: "8px"
      }}
      submitLabel={isEdit ? "Simpan" : "Tambahkan"}
      onSubmit={() => {
        // Find wali kelas name from id
        const selectedWaliKelas = waliKelasList.find(g => g.id === waliKelasId);
        const waliKelasName = selectedWaliKelas ? selectedWaliKelas.nama : waliKelasId;
        
        onSubmit({
          namaKelas,
          jurusanId,
          kelasId,
          waliKelasId: waliKelasName, // Pass nama, bukan id
        });
      }}
      contentStyle={{
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(8px)",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.08)",
        border: "1px solid rgba(255, 255, 255, 0.6)",
        position: "relative",
        zIndex: 10,
      }}
    >
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: 20,
        marginTop: 8
      }}>
        {/* Konsentrasi Keahlian */}
        <div>
          <label style={{
            fontWeight: 600,
            fontSize: "14px",
            marginBottom: "10px",
            color: "#374151",
            display: "block",
          }}>
            Konsentrasi Keahlian
          </label>
          <select
            value={jurusanId}
            onChange={(e) => setJurusanId(e.target.value)}
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: "10px",
              border: "1px solid #E5E7EB",
              fontSize: "14px",
              backgroundColor: "#FFFFFF",
              color: "#1F2937",
              outline: "none",
              boxSizing: "border-box",
              boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
              transition: "all 0.2s ease",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "#3B82F6";
              e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "#E5E7EB";
              e.currentTarget.style.boxShadow = "0 1px 2px rgba(0, 0, 0, 0.05)";
            }}
          >
            <option value="">Pilih konsentrasi keahlian</option>
            {jurusanList.map((item) => (
              <option key={item.id} value={item.code || item.nama}>
                {item.nama}
              </option>
            ))}
          </select>
          
          {/* Tombol Tambah Jurusan Baru */}
          {onAddNewMajor && (
            <button
              type="button"
              onClick={onAddNewMajor}
              style={{
                marginTop: '10px',
                padding: '10px 16px',
                backgroundColor: '#F3F4F6',
                color: '#374151',
                border: '1px dashed #D1D5DB',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                width: '100%',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#E5E7EB';
                e.currentTarget.style.borderColor = '#9CA3AF';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#F3F4F6';
                e.currentTarget.style.borderColor = '#D1D5DB';
              }}
            >
              + Tambah Jurusan Baru
            </button>
          )}
        </div>

        {/* Tingkat Kelas */}
        <div>
          <label style={{
            fontWeight: 600,
            fontSize: "14px",
            marginBottom: "10px",
            color: "#374151",
            display: "block",
          }}>
            Tingkat Kelas
          </label>
          <select
            value={kelasId}
            onChange={(e) => setKelasId(e.target.value)}
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: "10px",
              border: "1px solid #E5E7EB",
              fontSize: "14px",
              backgroundColor: "#FFFFFF",
              color: "#1F2937",
              outline: "none",
              boxSizing: "border-box",
              boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
              transition: "all 0.2s ease",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "#3B82F6";
              e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "#E5E7EB";
              e.currentTarget.style.boxShadow = "0 1px 2px rgba(0, 0, 0, 0.05)";
            }}
          >
            <option value="">Pilih tingkat kelas</option>
            {(kelasList.length > 0
              ? kelasList
              : [
                { id: "10", nama: "10" },
                { id: "11", nama: "11" },
                { id: "12", nama: "12" },
              ]
            ).map((item) => (
              <option key={item.id} value={item.nama}>
                {item.nama}
              </option>
            ))}
          </select>
        </div>

        {/* Kelas */}
        <div>
          <label style={{
            fontWeight: 600,
            fontSize: "14px",
            marginBottom: "10px",
            color: "#374151",
            display: "block",
          }}>
            Kelas
          </label>
          <select
            value={kelasLabel}
            onChange={(e) => {
              const value = e.target.value;
              setKelasLabel(value);
              if (value === 'custom') {
                setIsCustomLabel(true);
                setCustomLabelInput('');
              } else {
                setIsCustomLabel(false);
                setCustomLabelInput('');
              }
            }}
            disabled={!jurusanId} // Disable jika belum pilih jurusan
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: "10px",
              border: "1px solid #E5E7EB",
              fontSize: "14px",
              backgroundColor: !jurusanId ? "#F3F4F6" : "#FFFFFF",
              color: !jurusanId ? "#9CA3AF" : "#1F2937",
              outline: "none",
              boxSizing: "border-box",
              boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
              transition: "all 0.2s ease",
              cursor: !jurusanId ? "not-allowed" : "pointer",
            }}
            onFocus={(e) => {
              if (jurusanId) {
                e.currentTarget.style.borderColor = "#3B82F6";
                e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
              }
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "#E5E7EB";
              e.currentTarget.style.boxShadow = "0 1px 2px rgba(0, 0, 0, 0.05)";
            }}
          >
            <option value="">Pilih kelas</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="custom">Custom (Angka Lain)</option>
          </select>
          
          {/* Custom Input Field */}
          {isCustomLabel && (
            <div style={{ marginTop: '10px' }}>
              <input
                type="number"
                min="1"
                max="99"
                value={customLabelInput}
                onChange={(e) => setCustomLabelInput(e.target.value)}
                placeholder="Masukkan angka kelas (misal: 4, 5, 6)"
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  borderRadius: "10px",
                  border: "2px solid #3B82F6",
                  fontSize: "14px",
                  backgroundColor: "#FFFFFF",
                  color: "#1F2937",
                  outline: "none",
                  boxSizing: "border-box",
                  boxShadow: "0 0 0 3px rgba(59, 130, 246, 0.1)",
                }}
              />
              <p style={{
                fontSize: '12px',
                color: '#6B7280',
                marginTop: '6px',
                marginBottom: 0,
              }}>
                💡 Masukkan angka untuk membuat kelas custom (contoh: 4 untuk "{jurusanList.find(j => (j.code || j.nama) === jurusanId)?.nama || 'Jurusan'} 4")
              </p>
            </div>
          )}
          
          {/* Preview Nama Kelas */}
          {jurusanId && (kelasLabel || (isCustomLabel && customLabelInput)) && (
            <div style={{
              marginTop: '10px',
              padding: '12px 16px',
              backgroundColor: '#F0F9FF',
              borderRadius: '8px',
              border: '1px solid #BAE6FD',
            }}>
              <p style={{
                fontSize: '12px',
                color: '#0369A1',
                margin: 0,
                fontWeight: 600,
              }}>
                📝 Preview Nama Kelas:
              </p>
              <p style={{
                fontSize: '14px',
                color: '#0C4A6E',
                margin: '4px 0 0 0',
                fontWeight: 700,
              }}>
                {namaKelas || 'Belum lengkap'}
              </p>
            </div>
          )}
          
          {!jurusanId && (
            <p style={{
              fontSize: '12px',
              color: '#9CA3AF',
              marginTop: '6px',
              marginBottom: 0,
            }}>
              ℹ️ Pilih konsentrasi keahlian terlebih dahulu
            </p>
          )}
        </div>

        {/* Wali Kelas - DROPDOWN */}
        <div>
          <label style={{
            fontWeight: 600,
            fontSize: "14px",
            marginBottom: "10px",
            color: "#374151",
            display: "block",
          }}>
            Wali Kelas
          </label>
          <select
            value={waliKelasId}
            onChange={(e) => setWaliKelasId(e.target.value)}
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: "10px",
              border: "1px solid #E5E7EB",
              fontSize: "14px",
              backgroundColor: "#FFFFFF",
              color: "#1F2937",
              outline: "none",
              boxSizing: "border-box",
              boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
              transition: "all 0.2s ease",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "#3B82F6";
              e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "#E5E7EB";
              e.currentTarget.style.boxShadow = "0 1px 2px rgba(0, 0, 0, 0.05)";
            }}
          >
            <option value="">Pilih wali kelas</option>
            {availableWaliKelas.map((guru) => (
              <option key={guru.id} value={guru.id}>
                {guru.nama}
              </option>
            ))}
          </select>

          {availableWaliKelas.length === 0 && (
            <div style={{
              marginTop: "10px",
              padding: "12px 16px",
              backgroundColor: "#FEF2F2",
              borderRadius: "8px",
              border: "1px solid #FECACA",
            }}>
              <p style={{
                fontSize: "13px",
                color: "#DC2626",
                margin: 0,
                fontWeight: 500,
              }}>
                {takenWaliKelasIds.length > 0
                  ? "⚠️ Semua guru sudah menjadi wali kelas. Silakan tambah guru baru terlebih dahulu."
                  : "⚠️ Belum ada data guru. Silakan tambah data guru terlebih dahulu."}
              </p>
            </div>
          )}
        </div>
      </div>
    </FormModal>
  );
}