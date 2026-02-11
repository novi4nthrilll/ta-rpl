#!/usr/bin/env python3
import re

# Baca file
with open('deskta/src/Pages/Admin/SiswaAdmin.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fungsi yang benar dengan proper escaping
new_function = '''  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
  };'''

# Replace fungsi lama - cari pattern yang lebih spesifik
pattern = r'const handleFileSelect = async \(e: React\.ChangeEvent<HTMLInputElement>\) => \{.*?^\s*\};'
content = re.sub(pattern, new_function, content, flags=re.DOTALL | re.MULTILINE)

# Write back
with open('deskta/src/Pages/Admin/SiswaAdmin.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("✓ Fixed handleFileSelect with proper string escaping")
