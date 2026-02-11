import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../Modal';
import Webcam from 'react-webcam';
import { BrowserMultiFormatReader } from '@zxing/library';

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
  onPilihManual,
  onSubmitDispensasi,
}: MetodeGuruProps) {
  const navigate = useNavigate();
  const [showDispensasi, setShowDispensasi] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [countdown, setCountdown] = useState(10);
  const webcamRef = useRef<Webcam>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);
  const timerRef = useRef<number | null>(null);
  const countdownRef = useRef<number | null>(null);

  // Dispensasi inputs
  const [dispAlasan, setDispAlasan] = useState("");
  const [dispTanggal, setDispTanggal] = useState<string>("");
  const [dispMulai, setDispMulai] = useState<string>("");
  const [dispSelesai, setDispSelesai] = useState<string>("");
  const [dispKeterangan, setDispKeterangan] = useState("");
  const [dispBukti, setDispBukti] = useState<File | null>(null);

  // Scan barcode from webcam
  const scanBarcode = useCallback(async () => {
    if (!webcamRef.current || !scanning) return;

    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) {
      setTimeout(scanBarcode, 100);
      return;
    }

    try {
      if (!codeReaderRef.current) {
        codeReaderRef.current = new BrowserMultiFormatReader();
      }

      const result = await codeReaderRef.current.decodeFromImageUrl(imageSrc);
      if (result) {
        console.log("✅ Barcode detected:", result.getText());
        clearTimers();
        setScanning(false);
        setShowScanner(false);
        onClose();
        // Call onPilihManual to go to input-manual page
        onPilihManual();
        return;
      }
    } catch (err) {
      // No barcode found, continue scanning
    }

    // Continue scanning
    if (scanning) {
      setTimeout(scanBarcode, 100);
    }
  }, [scanning, navigate, onClose]);

  const handleStartScan = () => {
    setShowScanner(true);
    setScanning(true);
    setCountdown(10);
    
    // Start countdown
    countdownRef.current = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Time's up! Redirect
          handleAutoRedirect();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    // Auto redirect after 10 seconds
    timerRef.current = window.setTimeout(() => {
      handleAutoRedirect();
    }, 10000);
    
    setTimeout(scanBarcode, 500);
  };

  const handleAutoRedirect = () => {
    console.log("⏰ Auto-redirect to input-manual page");
    clearTimers();
    setScanning(false);
    setShowScanner(false);
    onClose();
    // Call onPilihManual to go to input-manual page
    onPilihManual();
  };

  const clearTimers = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (countdownRef.current) {
      window.clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  };

  const handleStopScan = () => {
    clearTimers();
    setScanning(false);
    setShowScanner(false);
    setCountdown(10);
  };



  const handleClose = () => {
    clearTimers();
    setScanning(false);
    setShowScanner(false);
    setCountdown(10);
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
    handleStartScan();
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
            style={{
              border: "2px solid #2563EB",
              borderRadius: 24,
              overflow: "hidden",
              marginBottom: 24,
              minHeight: 300,
              backgroundColor: "#000000",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            {!showScanner ? (
              <button
                onClick={handleScan}
                style={{
                  background: "#2563EB",
                  color: "#FFFFFF",
                  border: "none",
                  padding: "16px 32px",
                  borderRadius: 12,
                  fontSize: 16,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                📷 Buka Kamera Scanner
              </button>
            ) : (
              <div style={{ width: "100%", height: 300, position: "relative" }}>
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  videoConstraints={{
                    facingMode: "environment",
                    width: 640,
                    height: 480,
                  }}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: 250,
                    height: 250,
                    border: "3px solid #22C55E",
                    borderRadius: 12,
                    pointerEvents: "none",
                  }}
                />
                <button
                  onClick={handleStopScan}
                  style={{
                    position: "absolute",
                    bottom: 16,
                    left: "50%",
                    transform: "translateX(-50%)",
                    background: "#EF4444",
                    color: "#FFFFFF",
                    border: "none",
                    padding: "12px 24px",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Stop Scanner
                </button>
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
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
