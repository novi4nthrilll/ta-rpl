import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import bgLogin from "../assets/Background/bgLogin.png";
import LogoSchool from "../assets/Icon/logo smk.png";

// Tipe data buat props
interface LoginPageProps {
  role: string | null; // Role yang dipilih di landing page
  onLogin: (role: string, identifier: string, phone: string) => void; // Fungsi buat login
  onBack: () => void; // Fungsi buat balik ke landing page
}

// Komponen halaman login
export default function LoginPage({ role, onLogin, onBack }: LoginPageProps) {
  // Buat navigasi ke halaman lain
  const navigate = useNavigate();
  
  // State-state yang dipake
  const [isLoading, setIsLoading] = useState(false); // Buat nunjukkin loading
  const [error, setError] = useState(""); // Buat nampung pesan error
  const [hasRedirected, setHasRedirected] = useState(false); // Buat ngecek udah redirect belum
  const [showPassword, setShowPassword] = useState(false); // Buat nunjukkin/sembunyikan password

  // State buat form
  const [form, setForm] = useState({
    identifier: "", // Username/NISN/Kode Guru
    password: "", // Password
    phone: "", // Nomor HP (kalo butuh)
  });

  // Efek yang jalan pertama kali komponen dimuat
  useEffect(() => {
    // Kalo ga ada role dan belum pernah redirect
    if (!role && !hasRedirected) {
      setHasRedirected(true); // Tandain udah redirect
      onBack(); // Panggil fungsi balik
      navigate("/", { replace: true }); // Pindah ke halaman utama
    }
  }, [role, hasRedirected, navigate, onBack]);

  // Fungsi yang jalan pas form disubmit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Biar halaman ga reload
    setError(""); // Reset error dulu

    // Validasi: kalo ada field yang kosong
    if (!form.identifier.trim() || !form.password.trim()) {
      setError("Semua field harus diisi");
      return;
    }

    setIsLoading(true); // Nunjukkin loading

    try {
      // Import authAPI
      const { authAPI } = await import('../services/api');
      
      // Call API login
      const response = await authAPI.login({
        login: form.identifier.trim(),
        password: form.password.trim(),
      });

      // Save token and user data
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      // Kalo ada role, panggil fungsi login
      if (role) {
        onLogin(role, user.name || form.identifier.trim(), form.phone.trim());
      }
    } catch (err: any) {
      // Handle error
      const errorMessage = err.response?.data?.message || 'Login gagal. Periksa username dan password Anda.';
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  // Fungsi buat dapetin label input berdasarkan role
  const getIdentifierLabel = () => {
    switch (role) {
      case "admin":
      case "waka":
        return "Nama Pengguna"; // Admin dan Waka pake username
      case "guru":
      case "wakel":
        return "Kode Guru"; // Guru pake kode guru
      case "siswa":
      case "pengurus_kelas":
        return "NISN"; // Siswa pake NISN
      default:
        return "Identitas"; // Default
    }
  };

  // Fungsi buat dapetin placeholder berdasarkan role
  const getPlaceholder = () => {
    switch (role) {
      case "admin":
      case "waka":
        return "Masukkan nama pengguna";
      case "guru":
      case "wakel":
        return "Masukkan kode guru";
      case "siswa":
      case "pengurus_kelas":
        return "Masukkan NISN";
      default:
        return "Masukkan identitas";
    }
  };

  // Fungsi buat toggle tampil/sembunyi password
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Style buat semua input (biar putih terus)
  const inputStyle: React.CSSProperties = {
    width: "100%", // Lebar penuh
    padding: "12px 14px", // Jarak dalam
    border: "2px solid #1E3A8A", // Border biru
    borderRadius: 12, // Sudut melengkung
    fontSize: 16, // Ukuran font
    boxSizing: "border-box", // Biar padding ga nambah lebar
    backgroundColor: "#FFFFFF", // Warna putih
    color: "#111827", // Warna teks gelap
    outline: "none", // Ga ada outline default
    transition: "border-color 0.2s", // Animasi pas border berubah
  };

  // Fungsi yang jalan pas logo diklik (buat balik ke landing)
  const handleLogoClick = () => {
    onBack();
    navigate("/");
  };

  return (
    <>
      {/* CSS yang ditambahin langsung di komponen */}
      <style>
        {`
          /* Paksa semua input backgroundnya putih */
          input,
          input:focus,
          input:not(:focus),
          input:placeholder-shown,
          input:not(:placeholder-shown) {
            background-color: #ffffff !important;
          }

          /* Perbaikan buat autofill Chrome */
          input:-webkit-autofill,
          input:-webkit-autofill:hover,
          input:-webkit-autofill:focus {
            -webkit-box-shadow: 0 0 0 1000px #ffffff inset !important;
            -webkit-text-fill-color: #111827 !important;
            transition: background-color 5000s ease-in-out 0s;
          }
          
          /* Efek pas input difokusin */
          input:focus {
            border-color: #3B82F6 !important;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
          }

          /* Container buat input password */
          .password-container {
            position: relative;
            display: flex;
            align-items: center;
          }

          /* Tombol buat toggle password */
          .password-toggle {
            position: absolute;
            right: 12px;
            background: none;
            border: none;
            cursor: pointer;
            padding: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #6B7280;
            transition: color 0.2s;
          }

          /* Efek hover di tombol toggle */
          .password-toggle:hover {
            color: #4B5563;
          }

          /* Efek kalo tombol toggle disabled */
          .password-toggle:disabled {
            cursor: not-allowed;
            color: #9CA3AF;
          }

          /* Ukuran icon mata */
          .eye-icon {
            width: 20px;
            height: 20px;
          }
        `}
      </style>

      {/* Background gambar login */}
      <div
        style={{
          position: "fixed", // Nempel di tempat
          inset: 0, // Ambil seluruh layar
          backgroundImage: `url(${bgLogin})`, // Gambar background
          backgroundSize: "cover", // Nutupin seluruh area
          backgroundPosition: "center", // Di tengah
          backgroundRepeat: "no-repeat", // Jangan diulang
          zIndex: 0, // Lapisan paling belakang
        }}
      />

      {/* Konten utama */}
      <div
        style={{
          position: "relative", // Relatif biar bisa pake z-index
          zIndex: 1, // Di atas background
          minHeight: "100vh", // Tinggi minimal seukuran layar
          width: "100vw", // Lebar seukuran layar
          display: "flex", // Pake flexbox
          alignItems: "center", // Rata tengah vertikal
          justifyContent: "center", // Rata tengah horizontal
          padding: "20px", // Jarak dari pinggir
        }}
      >
        {/* Tombol logo (buat balik ke landing) */}
        <button
          onClick={handleLogoClick}
          style={{
            position: "absolute", // Posisi absolut
            top: 20, // 20px dari atas
            right: 40, // 40px dari kanan
            background: "none", // Ga ada background
            border: "none", // Ga ada border
            cursor: "pointer", // Kursor jadi tangan
            padding: 0, // Ga ada padding
            zIndex: 2, // Di atas konten lain
          }}
          aria-label="Kembali ke halaman utama" // Buat screen reader
        >
          <img
            src={LogoSchool}
            alt="Logo SMK"
            style={{
              width: 90, // Lebar 90px
              height: "auto", // Tinggi otomatis
              transition: "transform 0.2s", // Animasi pas dihover
            }}
            // Efek hover: logo membesar dikit
            onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
            // Efek mouse keluar: balik ke ukuran normal
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          />
        </button>

        {/* Container buat form login */}
        <div
          style={{
            width: "100%", // Lebar penuh
            maxWidth: 420, // Maksimal 420px
            padding: "40px 20px", // Jarak dalam
            textAlign: "center", // Teks di tengah
          }}
        >
          {/* Bagian judul */}
          <div
            style={{
              color: "#ffffff", // Warna putih
              marginBottom: 36, // Jarak bawah
              textShadow: "0 3px 8px rgba(0,0,0,0.35)", // Bayangan biar keliatan
            }}
          >
            <h1 style={{ fontSize: 40, fontWeight: 700, margin: 0 }}>
              Selamat Datang
            </h1>
            <h2 style={{ fontSize: 34, fontWeight: 700, margin: "6px 0 0 0" }}>
              di Presensi Pembelajaran Digital
            </h2>
          </div>

          {/* Kartu form login (warna abu-abu transparan) */}
          <div
            style={{
              backgroundColor: "rgba(229,231,235,0.95)", // Abu-abu agak transparan
              borderRadius: 16, // Sudut melengkung
              padding: 32, // Jarak dalam
              boxShadow: "0 10px 25px rgba(0,0,0,0.1)", // Bayangan
            }}
          >
            {/* Tampilin error kalo ada */}
            {error && (
              <div
                style={{
                  marginBottom: 16, // Jarak bawah
                  padding: "12px 16px", // Jarak dalam
                  backgroundColor: "#FEE2E2", // Background merah muda
                  color: "#DC2626", // Tulisan merah
                  borderRadius: 8, // Sudut melengkung
                  fontSize: 14, // Ukuran font
                  fontWeight: 500, // Agak tebal
                }}
              >
                ⚠️ {error} {/* Icon dan pesan error */}
              </div>
            )}

            {/* Pesan kalo ga ada role */}
            {!role && (
              <div
                style={{
                  marginBottom: 16, // Jarak bawah
                  padding: "12px 16px", // Jarak dalam
                  backgroundColor: "#FEF3C7", // Background kuning muda
                  color: "#92400E", // Tulisan coklat
                  borderRadius: 8, // Sudut melengkung
                  fontSize: 14, // Ukuran font
                  fontWeight: 500, // Agak tebal
                }}
              >
                ⚠️ Role tidak ditemukan. Kembali ke halaman utama.
              </div>
            )}

            {/* Form login */}
            <form onSubmit={handleSubmit}>
              {/* Input buat identifier (username/NISN/kode) */}
              <div style={{ marginBottom: 20, textAlign: "left" }}>
                <label
                  style={{
                    display: "block", // Biar label jadi block
                    fontWeight: 600, // Agak tebal
                    color: "#0a1944", // Warna biru tua
                    marginBottom: 8, // Jarak bawah
                    fontSize: 14, // Ukuran font
                  }}
                >
                  {getIdentifierLabel()} {/* Label yang sesuai role */}
                </label>
                <input
                  type="text" // Tipe input teks
                  value={form.identifier} // Nilai dari state
                  onChange={(e) =>
                    setForm({ ...form, identifier: e.target.value }) // Update state
                  }
                  placeholder={getPlaceholder()} // Placeholder yang sesuai role
                  style={inputStyle} // Pake style yang udah ditentuin
                  disabled={isLoading || !role} // Disable kalo loading atau ga ada role
                  aria-label={getIdentifierLabel()} // Buat accessibility
                />
              </div>

              {/* Input buat password */}
              <div style={{ marginBottom: 24, textAlign: "left" }}>
                <label
                  style={{
                    display: "block", // Biar label jadi block
                    fontWeight: 600, // Agak tebal
                    color: "#0a1944", // Warna biru tua
                    marginBottom: 8, // Jarak bawah
                    fontSize: 14, // Ukuran font
                  }}
                >
                  Kata Sandi {/* Label statis */}
                </label>
                <div className="password-container">
                  <input
                    type={showPassword ? "text" : "password"} // Ganti tipe kalo showPassword true
                    value={form.password} // Nilai dari state
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value }) // Update state
                    }
                    placeholder="Masukkan Kata Sandi" // Placeholder
                    style={inputStyle} // Pake style yang sama
                    disabled={isLoading || !role} // Disable kalo loading atau ga ada role
                    aria-label="Password" // Buat accessibility
                  />
                  {/* Tombol buat toggle tampil/sembunyi password */}
                  <button
                    type="button" // Tombol biasa, bukan submit
                    className="password-toggle"
                    onClick={togglePasswordVisibility} // Panggil fungsi toggle
                    disabled={isLoading || !role} // Disable kalo loading atau ga ada role
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  >
                    {/* Icon mata (terbuka atau tertutup) */}
                    {showPassword ? (
                      <svg className="eye-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.59 6.59m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="eye-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Tombol submit */}
              <button
                type="submit" // Tombol submit form
                disabled={isLoading || !role} // Disable kalo loading atau ga ada role
                style={{
                  width: "100%", // Lebar penuh
                  padding: 14, // Jarak dalam
                  borderRadius: 12, // Sudut melengkung
                  border: "none", // Ga ada border
                  backgroundColor: isLoading ? "#93C5FD" : "#2563EB", // Biru muda kalo loading, biru tua kalo enggak
                  color: "#fff", // Tulisan putih
                  fontSize: 18, // Ukuran font
                  fontWeight: "bold", // Tebal
                  cursor: isLoading || !role ? "not-allowed" : "pointer", // Kursor biasa atau tanda silang
                  opacity: isLoading || !role ? 0.7 : 1, // Agak transparan kalo disabled
                  transition: "background-color 0.2s, transform 0.1s", // Animasi
                }}
                // Efek pas ditekan
                onMouseDown={(e) => {
                  if (!isLoading && role) {
                    e.currentTarget.style.transform = "scale(0.98)"; // Mengecil dikit
                  }
                }}
                // Efek pas dilepas
                onMouseUp={(e) => {
                  e.currentTarget.style.transform = "scale(1)"; // Balik ke ukuran normal
                }}
                // Efek hover
                onMouseEnter={(e) => {
                  if (!isLoading && role) {
                    e.currentTarget.style.backgroundColor = "#1D4ED8"; // Biru lebih tua
                  }
                }}
                // Efek mouse keluar
                onMouseLeave={(e) => {
                  if (!isLoading && role) {
                    e.currentTarget.style.backgroundColor = "#2563EB"; // Balik ke warna awal
                  }
                }}
              >
                {isLoading ? "Loading..." : "Masuk"} {/* Teks tombol */}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}