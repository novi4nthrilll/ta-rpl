import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../Modal';
import { Html5Qrcode } from 'html5-qrcode';

interface MetodeGuruProps {
  isOpen: boolean;
  onClose: () => void;
  onPilihQR: () => void;
  onPilihManual: () => void;
  onTidakBisaMengajar?: () => void;
  onSubmitDispensasi?: (data: { alasan: string; tanggal?: string; jamMulai?: string; jamSelesai?: string; keterangan?: string; bukti?: File; }) => void;
}

export function MetodeGuru({
  isOpen,
  onClose,
  onPilihQR,
  onPilihManual,
  onSubmitDispensasi,
}: MetodeGuruProps) {
  const navigate = useNavigate();
  const [showDispensasi, setShowDispensasi] = useState(false);
  const [liveMode, setLiveMode] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const qrReaderRef = useRef<HTMLDivElement>(null);

  // Dispensasi inputs
  const [dispAlasan, setDispAlasan] = useState("");
  const [dispTanggal, setDispTanggal] = useState<string>("");
  const [dispMulai, setDispMulai] = useState<string>("");
  const [dispSelesai, setDispSelesai] = useState<string>("");
  const [dispKeterangan, setDispKeterangan] = useState("");
  const [dispBukti, setDispBukti] = useState<File | null>(null);

  // Start camera scanner when modal opens
  useEffect(() => {
    if (isOpen && !isScanning) {
      startScanner();
    }
    
    return () => {
      stopScanner();
    };
  }, [isOpen]);

  const startScanner = async () => {
    try {
      if (scannerRef.current) {
        await stopScanner();
      }

      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" }, // Use back camera
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          // Barcode detected! Redirect to dashboard
          console.log("Barcode detected:", decodedText);
          stopScanner();
          navigate('/guru/dashboard');
        },
        (errorMessage) => {
          // Scanning error (ignore, this fires constantly)
        }
      );

      setIsScanning(true);
    } catch (err) {
      console.error("Error starting scanner:", err);
      alert("Gagal membuka kamera. Pastikan izin kamera sudah diberikan.");
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (err) {
        console.error("Error stopping scanner:", err);
      }
    }
    scannerRef.current = null;
    setIsScanning(false);
  };



  const handleClose = () => {
    stopScanner();
    onClose();
  };

  const closeDispensasi = () => setShowDispensasi(false);

  const handleDispBuktiChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) setDispBukti(e.target.files[0]);
  };

  const handleSubmitDispensasi = () => {
    if (!dispAlasan) { alert("Isi alasan terlebih dahulu"); return; }
    const payload = { alasan: dispAlasan, tanggal: dispTanggal, jamMulai: dispMulai, jamSelesai: dispSelesai, keterangan: dispKeterangan, bukti: dispBukti || undefined };
    if (onSubmitDispensasi) onSubmitDispensasi(payload); else alert("Pengajuan dispensasi dikirim ke Waka/Pengurus Kelas untuk validasi.");
    setDispAlasan(""); setDispTanggal(""); setDispMulai(""); setDispSelesai(""); setDispKeterangan(""); setDispBukti(null);
    closeDispensasi();
  };

  // const simpleScanMode = true; // Removed as per new structure

  const handleScan = () => {
    onPilihQR();
  };

  const handleManual = () => {
    onPilihManual();
    handleClose();
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={handleClose}>
        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 24,
            padding: 28,
            maxWidth: 420,
            width: "100%",
            margin: "0 auto",
            boxShadow:
              "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 24,
            }}
          >
            <h2
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: "#111827",
                margin: 0,
                textAlign: "center"
              }}
            >
              PRESENTASI PEMBELAJARAN DIGITAL
            </h2>
            <p style={{ fontSize: 14, color: "#6B7280", marginTop: 4, textTransform: 'uppercase', fontWeight: 600 }}>
              KODE QR UNTUK PRESENSI
            </p>
          </div>

          <div
            id="qr-reader"
            style={{
              border: "2px solid #2563EB",
              borderRadius: 24,
              overflow: "hidden",
              marginBottom: 24,
              minHeight: 300,
              backgroundColor: "#000000",
            }}
          />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button
                type="button"
                onClick={handleManual}
                style={{
                  border: "1px solid #D1D5DB",
                  background: "#FFFFFF",
                  color: "#1F2937",
                  padding: "10px 16px",
                  borderRadius: 10,
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: "pointer",
                  width: '100%'
                }}
              >
                Manual
              </button>
              <button
                type="button"
                onClick={() => setLiveMode(!liveMode)}
                style={{
                  border: "1px solid #D1D5DB",
                  background: "#FFFFFF",
                  color: "#1F2937",
                  padding: "10px 16px",
                  borderRadius: 10,
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: "pointer",
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8
                }}
              >
                {liveMode ? "Mode: Live" : "Mode: Statics"}
              </button>
            </div>

            <button
              type="button"
              onClick={handleClose}
              style={{
                border: "none",
                background: "#EF4444",
                color: "white",
                padding: "12px",
                borderRadius: 12,
                fontWeight: 700,
                fontSize: 14,
                cursor: "pointer",
                width: "100%",
              }}
            >
              Tutup
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showDispensasi} onClose={closeDispensasi}>
        <div style={{
          backgroundColor: '#F3F4F6',
          borderRadius: '24px',
          padding: '28px',
          maxWidth: '420px',
          width: '100%',
          textAlign: 'center',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          margin: '0 auto',
          border: '1px solid #E5E7EB',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Decorative Background Blob */}
          <div style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '150px',
            height: '150px',
            backgroundColor: '#DBEAFE',
            borderRadius: '50%',
            opacity: 0.5,
            zIndex: 0
          }} />

          <div style={{ position: 'relative', zIndex: 1 }}>
            {/* Header Title */}
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{
                fontSize: '24px',
                fontWeight: '800',
                color: '#1F2937',
                margin: '0 0 8px 0',
                textShadow: '0 1px 2px rgba(0,0,0,0.1)'
              }}>
                Pengajuan Dispensasi
              </h2>
              <p style={{ fontSize: '14px', color: '#6B7280', margin: 0 }}>
                Isi form untuk mengajukan dispensasi ke Waka/Pengurus Kelas.
              </p>
            </div>

            <div style={{
              backgroundColor: 'white',
              borderRadius: '20px',
              padding: '24px',
              marginBottom: '24px',
              boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
              border: '2px solid #E5E7EB',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <input
                value={dispAlasan}
                onChange={(e) => setDispAlasan(e.target.value)}
                placeholder="Alasan"
                style={{ padding: '12px', borderRadius: '12px', border: '1px solid #D1D5DB', width: '100%', boxSizing: 'border-box' }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px' }}>
                <input
                  type="date"
                  value={dispTanggal}
                  onChange={(e) => setDispTanggal(e.target.value)}
                  style={{ padding: '12px', borderRadius: '12px', border: '1px solid #D1D5DB', width: '100%', boxSizing: 'border-box' }}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <input
                    type="time"
                    value={dispMulai}
                    onChange={(e) => setDispMulai(e.target.value)}
                    style={{ padding: '12px', borderRadius: '12px', border: '1px solid #D1D5DB', width: '100%', boxSizing: 'border-box' }}
                  />
                  <input
                    type="time"
                    value={dispSelesai}
                    onChange={(e) => setDispSelesai(e.target.value)}
                    style={{ padding: '12px', borderRadius: '12px', border: '1px solid #D1D5DB', width: '100%', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <textarea
                value={dispKeterangan}
                onChange={(e) => setDispKeterangan(e.target.value)}
                placeholder="Keterangan (opsional)"
                rows={3}
                style={{ padding: '12px', borderRadius: '12px', border: '1px solid #D1D5DB', width: '100%', boxSizing: 'border-box', resize: 'none' }}
              />
              <div style={{ textAlign: 'left' }}>
                <label style={{ fontSize: '12px', color: '#4B5563', marginBottom: '4px', display: 'block' }}>Bukti Pendukung (Opsional)</label>
                <input type="file" onChange={handleDispBuktiChange} style={{ fontSize: '12px' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={handleSubmitDispensasi} className="btn-3d" style={{
                flex: 1,
                padding: '14px',
                backgroundColor: '#2563EB',
                color: 'white',
                border: 'none',
                borderRadius: '14px',
                fontWeight: '700',
                fontSize: '14px',
                cursor: 'pointer',
                boxShadow: '0 5px 0 #1D4ED8'
              }}>
                Kirim
              </button>
              <button onClick={closeDispensasi} className="btn-3d" style={{
                flex: 1,
                padding: '14px',
                backgroundColor: '#9CA3AF',
                color: 'white',
                border: 'none',
                borderRadius: '14px',
                fontWeight: '700',
                fontSize: '14px',
                cursor: 'pointer',
                boxShadow: '0 5px 0 #6B7280'
              }}>
                Batal
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
