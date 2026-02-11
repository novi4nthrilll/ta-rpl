#!/usr/bin/env python3
import re

# Baca file
with open('deskta/src/Pages/Admin/SiswaAdmin.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Tambahkan state untuk API data setelah fileInputRef
state_addition = '''
  // State untuk data dari API
  const [classList, setClassList] = useState<any[]>([]);
  const [majorList, setMajorList] = useState<any[]>([]);

  // Fetch data dari API
  const fetchDataFromAPI = async () => {
    try {
      // Fetch students
      try {
        const studentsData = await studentService.fetchStudents({ per_page: -1 });
        console.log('✓ Fetched students:', studentsData?.data?.length || 0);
        if (studentsData?.data) {
          // Convert API data to local format
          const convertedStudents = studentsData.data.map((s: any) => ({
            id: s.id?.toString() || '',
            namaSiswa: s.name || '',
            nisn: s.nisn || '',
            jenisKelamin: s.gender === 'L' ? 'Laki-Laki' : 'Perempuan',
            noTelp: s.phone || '',
            jurusan: s.class?.major?.name || '',
            jurusanId: s.class?.major?.code || '',
            tahunAngkatan: '2023 - 2026',
            kelas: s.class?.grade?.toString() || '',
            kelasId: s.class_id?.toString() || '',
            password: '******',
          }));
          setSiswaList(convertedStudents);
        }
      } catch (error) {
        console.error('✗ Error fetching students:', error);
      }

      // Fetch classes
      try {
        const classesData = await studentService.fetchClasses();
        console.log('✓ Fetched classes:', classesData?.data?.length || 0);
        if (classesData?.data) {
          setClassList(classesData.data);
        }
      } catch (error) {
        console.error('✗ Error fetching classes:', error);
      }

      // Fetch majors
      try {
        const majorsData = await studentService.fetchMajors();
        console.log('✓ Fetched majors:', majorsData?.data?.length || 0);
        if (majorsData?.data) {
          setMajorList(majorsData.data);
        }
      } catch (error) {
        console.error('✗ Error fetching majors:', error);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  // Load data on mount
  useEffect(() => {
    fetchDataFromAPI();
  }, []);
'''

# Cari posisi setelah fileInputRef
pattern = r'(const fileInputRef = useRef<HTMLInputElement>\(null\);)'
replacement = r'\1' + state_addition

content = re.sub(pattern, replacement, content)

# Write back
with open('deskta/src/Pages/Admin/SiswaAdmin.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("✓ Added fetchDataFromAPI function and API state")
