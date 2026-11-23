import zipfile, xml.etree.ElementTree as ET, json

path = r'c:\laragon\www\Employee\Employee-Management\Rekap Data Pegawai Pihak Ketiga.xlsx'

with zipfile.ZipFile(path) as z:
    names = z.namelist()
    shared_strings = []
    if 'xl/sharedStrings.xml' in names:
        tree = ET.fromstring(z.read('xl/sharedStrings.xml'))
        for si in tree.findall('{http://schemas.openxmlformats.org/spreadsheetml/2006/main}si'):
            text = ''.join(t.text for t in si.findall('.//{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t') if t.text)
            shared_strings.append(text)

    tree = ET.fromstring(z.read('xl/worksheets/sheet1.xml'))
    rows = tree.findall('.//{http://schemas.openxmlformats.org/spreadsheetml/2006/main}row')
    
    excel_data = []
    for r in rows:
        row_idx = int(r.get('r'))
        if row_idx < 5:
            continue
        cells = {}
        for c in r.findall('{http://schemas.openxmlformats.org/spreadsheetml/2006/main}c'):
            c_type = c.get('t')
            v = c.find('{http://schemas.openxmlformats.org/spreadsheetml/2006/main}v')
            v_text = v.text if v is not None else ''
            if c_type == 's' and v_text.isdigit():
                val = shared_strings[int(v_text)]
            elif c_type == 'inlineStr':
                is_el = c.find('{http://schemas.openxmlformats.org/spreadsheetml/2006/main}is')
                val = ''.join(t.text for t in is_el.findall('.//{http://schemas.openxmlformats.org/spreadsheetml/2006/main}t') if t.text) if is_el else ''
            else:
                val = v_text
            col = ''.join(filter(str.isalpha, c.get('r', '')))
            cells[col] = val.strip()
        
        if 'B' in cells and cells['B']:
            excel_data.append({
                'no': cells.get('A', ''),
                'nama': cells.get('B', ''),
                'nik': cells.get('C', ''),
                'tempat_tanggal_lahir': cells.get('D', ''),
                'jenis_kelamin': cells.get('E', ''),
                'alamat': cells.get('F', ''),
                'jabatan': cells.get('G', ''),
                'nama_perusahaan': cells.get('H', '')
            })

print(f'Total parsed: {len(excel_data)}')
with open('c:/laragon/www/Employee/Employee-Management/scratch/outsourcing_excel.json', 'w', encoding='utf-8') as f:
    json.dump(excel_data, f, ensure_ascii=False, indent=2)

for item in excel_data:
    print(item['no'], '|', item['nama'], '|', item['nik'], '|', item['tempat_tanggal_lahir'], '|', item['jenis_kelamin'], '|', item['nama_perusahaan'])
