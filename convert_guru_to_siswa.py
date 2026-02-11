#!/usr/bin/env python3
"""
Script untuk convert GuruAdmin.tsx jadi SiswaAdmin.tsx
"""

import re

# Baca file GuruAdmin
with open('deskta/src/Pages/Admin/GuruAdmin.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Mapping untuk replace
replacements = [
    # Component names
    ('GuruAdmin', 'SiswaAdmin'),
    
    # Props and interfaces
    ('GuruAdminProps', 'SiswaAdminProps'),
    ('Guru {', 'Siswa {'),
    ('interface Guru', 'interface Siswa'),
    
    # Variables and state
    ('guruList', 'siswaList'),
    ('setGuruList', 'setSiswaList'),
    ('initialGuruData', 'initialSiswaData'),
    ('editingGuru', 'editingSiswa'),
    ('setEditingGuru', 'setEditingSiswa'),
    
    # Functions
    ('handleDeleteGuru', 'handleDeleteSiswa'),
    ('handleDeleteAllTeachers', 'handleDeleteAllStudents'),
    ('handleTambahGuru', 'handleTambahSiswa'),
    ('handleSubmitGuru', 'handleSubmitSiswa'),
    ('handleNavigateToDetailGuru', 'handleNavigateToDetail'),
    
    # Services
    ('teacherService', 'studentService'),
    
    # Text labels
    ('Data Guru', 'Data Siswa'),
    ('data guru', 'data siswa'),
    ('Guru', 'Siswa'),
    ('guru', 'siswa'),
    ('Tambah Data Guru', 'Tambah Data Siswa'),
    ('Hapus Semua Data Guru', 'Hapus Semua Data Siswa'),
    
    # API related
    ('fetchTeachers', 'fetchStudents'),
    ('deleteTeacher', 'deleteStudent'),
    ('teachers', 'students'),
    ('teacher', 'student'),
    
    # Storage keys
    ('selectedGuru', 'selectedSiswa'),
    ('guruDataUpdated', 'siswaDataUpdated'),
    ('guruUpdated', 'siswaUpdated'),
    
    # Form fields
    ('namaGuru', 'namaSiswa'),
    ('nip', 'nisn'),
    ('NIP', 'NISN'),
    ('Nama Guru', 'Nama Siswa'),
]

# Apply replacements
for old, new in replacements:
    content = content.replace(old, new)

# Special case: Update form fields for siswa
content = content.replace('mataPelajaran', 'jurusan')
content = content.replace('Mata Pelajaran', 'Konsentrasi Keahlian')

# Update page title
content = re.sub(r'pageTitle="Data Guru"', 'pageTitle="Data Siswa"', content)

# Update comment at top
content = re.sub(
    r'// FILE: GuruAdmin\.tsx.*',
    '// FILE: SiswaAdmin.tsx - Halaman Admin untuk mengelola data siswa',
    content
)

# Write to SiswaAdmin
with open('deskta/src/Pages/Admin/SiswaAdmin.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("✓ Successfully converted GuruAdmin.tsx to SiswaAdmin.tsx")
