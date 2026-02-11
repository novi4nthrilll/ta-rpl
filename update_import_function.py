#!/usr/bin/env python3
import re

# Baca file
with open('deskta/src/Pages/Admin/SiswaAdmin.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fungsi baru
new_function = '''  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validasi format file
    const validExtensions = ['.csv', '.xlsx', '.xls'];
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    
    if (!validExtensions.includes(fileExtension)) {
      alert('❌ Format file tidak didukung. Gunakan file .csv, .xlsx, atau .xls');
      e.target.value = '';
      return;
    }

    try {
      // Import menggunakan studentService
      const result = await studentService.importFromExcel(file, classList);
      
      if (result.errors && result.errors.length > 0) {
        const errorMsg = `Import selesai dengan ${result.success} data berhasil dan ${result.errors.length} error:\\n${result.errors.slice(0, 5).join('\\n')}`;
        alert(errorMsg);
      } else {
        alert(`✓ Berhasil import ${result.success} data siswa!`);
      }
      
      // Refresh data
      await fetchDataFromAPI();
    } catch (error: any) {
      console.error('Import error:', error);
      alert(`❌ Error import: ${error.message}`);
    } finally {
      e.target.value = '';
    }
  };'''

# Replace fungsi lama
pattern = r'const handleFileSelect = \(e: React\.ChangeEvent<HTMLInputElement>\) => \{[^}]*\};'
content = re.sub(pattern, new_function, content, flags=re.DOTALL)

# Write back
with open('deskta/src/Pages/Admin/SiswaAdmin.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("✓ Updated handleFileSelect function to support Excel import")
