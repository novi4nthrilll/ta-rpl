import { studentsAPI, classesAPI, majorsAPI } from './api';
import * as ExcelJS from 'exceljs';

export interface StudentData {
  id?: number;
  name: string;
  username: string;
  nisn: string;
  nis: string;
  gender: 'L' | 'P';
  address: string;
  class_id: number;
  phone?: string;
  parent_phone?: string;
  is_class_officer?: boolean;
}

export const studentService = {
  // Fetch all students
  async fetchStudents(params?: any) {
    try {
      const response = await studentsAPI.getAll(params);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching students:', error);
      throw new Error(error.response?.data?.message || 'Gagal mengambil data siswa');
    }
  },

  // Create student
  async createStudent(data: StudentData) {
    try {
      const response = await studentsAPI.create(data);
      return response.data;
    } catch (error: any) {
      console.error('Error creating student:', error);
      throw new Error(error.response?.data?.message || 'Gagal menambah siswa');
    }
  },

  // Update student
  async updateStudent(id: string, data: Partial<StudentData>) {
    try {
      const response = await studentsAPI.update(id, data);
      return response.data;
    } catch (error: any) {
      console.error('Error updating student:', error);
      throw new Error(error.response?.data?.message || 'Gagal mengupdate siswa');
    }
  },

  // Delete student
  async deleteStudent(id: string) {
    try {
      await studentsAPI.delete(id);
    } catch (error: any) {
      console.error('Error deleting student:', error);
      throw new Error(error.response?.data?.message || 'Gagal menghapus siswa');
    }
  },

  // Import from Excel
  async importFromExcel(file: File, classes: any[]) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(arrayBuffer);
      
      const worksheet = workbook.worksheets[0];
      if (!worksheet) {
        throw new Error('File Excel kosong');
      }

      const items: any[] = [];
      const errors: string[] = [];

      console.log('Classes available:', classes);

      // Process data rows (skip header)
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // Skip header

        try {
          // Format template: Nama | NISN | NIS | Kelas | Username | ...
          const nama = row.getCell(1).value?.toString().trim(); // Kolom A
          const nisn = row.getCell(2).value?.toString().trim(); // Kolom B
          const nis = nisn; // Pake NISN sebagai NIS
          const kelasName = row.getCell(4).value?.toString().trim(); // Kolom D (Kelas)

          console.log(`Row ${rowNumber}:`, { nama, nisn, kelasName });

          if (!nama || !nisn) {
            errors.push(`Baris ${rowNumber}: Nama dan NISN harus diisi`);
            return;
          }

          // Cari class - parse format "XI RPL 1" atau "X TKJ 2"
          let classData = null;
          if (kelasName && classes.length > 0) {
            // Parse format: "XI RPL 1" -> grade: XI, major: RPL, label: 1
            const parts = kelasName.trim().split(/\s+/);
            
            if (parts.length >= 2) {
              // Format lengkap: "XI RPL 1" atau "X TKJ 2"
              const gradeRoman = parts[0]; // XI, X, XII
              const majorCode = parts.length === 3 ? parts[1] : null; // RPL, TKJ, DKV
              const label = parts[parts.length - 1]; // 1, 2, 3
              
              // Convert roman to number: X=10, XI=11, XII=12
              const gradeMap: any = { 'X': '10', 'XI': '11', 'XII': '12' };
              const gradeNumber = gradeMap[gradeRoman] || gradeRoman;
              
              console.log(`Parsing "${kelasName}":`, { gradeRoman, gradeNumber, majorCode, label });
              
              // Match dengan database: grade + label (+ major jika ada)
              classData = classes.find((c: any) => {
                const gradeMatch = c.grade?.toString() === gradeNumber;
                const labelMatch = c.label?.toString() === label;
                const majorMatch = !majorCode || c.major?.code?.toUpperCase() === majorCode.toUpperCase();
                
                console.log(`  Checking class ${c.id}:`, { 
                  grade: c.grade, 
                  label: c.label, 
                  majorCode: c.major?.code,
                  gradeMatch, 
                  labelMatch, 
                  majorMatch 
                });
                
                return gradeMatch && labelMatch && majorMatch;
              });
            } else {
              // Format simple: "10" atau "11 1"
              const gradeNumber = parts[0];
              const label = parts[1] || '1';
              
              classData = classes.find((c: any) => 
                c.grade?.toString() === gradeNumber && 
                c.label?.toString() === label
              );
            }
          }

          if (!classData) {
            if (classes.length === 0) {
              errors.push(`Baris ${rowNumber}: Tidak ada data kelas. Silakan login terlebih dahulu.`);
            } else {
              errors.push(`Baris ${rowNumber}: Kelas "${kelasName}" tidak ditemukan`);
            }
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
        } catch (err: any) {
          errors.push(`Baris ${rowNumber}: ${err.message}`);
        }
      });

      console.log('Import result:', { items: items.length, errors: errors.length });

      if (items.length === 0) {
        if (errors.length > 0) {
          throw new Error(`Tidak ada data valid. Errors:\n${errors.slice(0, 3).join('\n')}`);
        }
        throw new Error('Tidak ada data valid untuk diimport');
      }

      // Send to API
      await studentsAPI.import({ items });
      return { success: items.length, errors };
    } catch (error: any) {
      console.error('Import error:', error);
      throw new Error(error.message || 'Gagal import data');
    }
  },

  // Fetch classes for dropdown
  async fetchClasses() {
    try {
      const response = await classesAPI.getAll();
      return response.data;
    } catch (error: any) {
      console.error('Error fetching classes:', error);
      throw new Error('Gagal mengambil data kelas');
    }
  },

  // Fetch majors for dropdown
  async fetchMajors() {
    try {
      const response = await majorsAPI.getAll();
      return response.data;
    } catch (error: any) {
      console.error('Error fetching majors:', error);
      throw new Error('Gagal mengambil data jurusan');
    }
  },
};
