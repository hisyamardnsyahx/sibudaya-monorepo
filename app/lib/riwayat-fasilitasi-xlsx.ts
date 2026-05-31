export type RiwayatFasilitasiExportRow = {
  id: string;
  kegiatan: string;
  tanggal: string;
  statusLabel: string;
  paket: string;
  amount: number;
  note: string;
};

export type RiwayatFasilitasiExportOptions = {
  categoryLabel: string;
  title: string;
  dateRangeLabel: string;
  totalVisitorsLabel?: string;
};

const PACKAGE_SUMMARY = [
  { label: "Paket Pembinaan", key: "pembinaan" },
  { label: "Paket A", key: "a" },
  { label: "Paket B", key: "b" },
  { label: "Paket C", key: "c" },
  { label: "Paket D", key: "d" },
];

function escapeXml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function columnName(index: number) {
  let result = "";
  let current = index;
  while (current > 0) {
    const mod = (current - 1) % 26;
    result = String.fromCharCode(65 + mod) + result;
    current = Math.floor((current - mod) / 26);
  }
  return result;
}

function stringCell(ref: string, value: string, style = 0) {
  return `<c r="${ref}" s="${style}" t="inlineStr"><is><t>${escapeXml(value)}</t></is></c>`;
}

function numberCell(ref: string, value: number, style = 0) {
  return `<c r="${ref}" s="${style}"><v>${Number.isFinite(value) ? value : 0}</v></c>`;
}

function emptyCell(ref: string, style = 0) {
  return `<c r="${ref}" s="${style}"/>`;
}

function rowXml(rowNumber: number, cells: string[]) {
  return `<row r="${rowNumber}">${cells.join("")}</row>`;
}

function normalizePackage(value: string) {
  return value.trim().toLowerCase().replace(/^paket\s+/, "");
}

function countPackage(rows: RiwayatFasilitasiExportRow[], packageKey: string) {
  return rows.filter((row) => row.statusLabel === "Selesai" && normalizePackage(row.paket) === packageKey).length;
}

function buildWorksheetXml(rows: RiwayatFasilitasiExportRow[], options: RiwayatFasilitasiExportOptions) {
  const approvedRows = rows.filter((row) => row.statusLabel === "Selesai");
  const rejectedRows = rows.filter((row) => row.statusLabel === "Ditolak");
  const totalBudget = approvedRows.reduce((sum, row) => sum + row.amount, 0);
  const sheetRows: string[] = [];

  sheetRows.push(rowXml(1, [stringCell("A1", options.title, 1)]));
  sheetRows.push(rowXml(2, Array.from({ length: 8 }, (_, index) => emptyCell(`${columnName(index + 1)}2`, 2))));
  sheetRows.push(rowXml(3, [stringCell("A3", "Rentang Tanggal", 3), stringCell("B3", options.dateRangeLabel, 4)]));
  sheetRows.push(rowXml(4, [stringCell("A4", "Kategori", 3), stringCell("B4", options.categoryLabel, 4)]));
  sheetRows.push(rowXml(5, [stringCell("A5", "Total Pengajuan", 3), numberCell("B5", rows.length, 5)]));
  sheetRows.push(rowXml(6, [stringCell("A6", "Total Disetujui", 3), numberCell("B6", approvedRows.length, 5)]));
  sheetRows.push(rowXml(7, [stringCell("A7", "Total Ditolak", 3), numberCell("B7", rejectedRows.length, 5)]));
  PACKAGE_SUMMARY.forEach((packageItem, index) => {
    const rowNumber = 8 + index;
    sheetRows.push(rowXml(rowNumber, [stringCell(`A${rowNumber}`, packageItem.label, 3), numberCell(`B${rowNumber}`, countPackage(rows, packageItem.key), 5)]));
  });
  sheetRows.push(rowXml(13, [stringCell("A13", "Total Pengunjung Website", 3), stringCell("B13", options.totalVisitorsLabel ?? "-", 6)]));
  sheetRows.push(rowXml(14, Array.from({ length: 8 }, (_, index) => emptyCell(`${columnName(index + 1)}14`, 2))));
  sheetRows.push(rowXml(15, [
    stringCell("A15", "No", 7),
    stringCell("B15", "ID Pengajuan", 8),
    stringCell("C15", "Nama Kegiatan / Lembaga", 9),
    stringCell("D15", "Tanggal Pengajuan", 8),
    stringCell("E15", "Jenis Paket", 8),
    stringCell("F15", "Alokasi Dana (Rp)", 8),
    stringCell("G15", "Status Validasi", 8),
    stringCell("H15", "Keterangan/Alasan Penolakan", 8),
  ]));

  rows.forEach((row, index) => {
    const rowNumber = 16 + index;
    const statusStyle = row.statusLabel === "Ditolak" ? 11 : row.statusLabel === "Selesai" ? 10 : 8;
    sheetRows.push(rowXml(rowNumber, [
      numberCell(`A${rowNumber}`, index + 1, 12),
      stringCell(`B${rowNumber}`, row.id, 12),
      stringCell(`C${rowNumber}`, row.kegiatan, 13),
      stringCell(`D${rowNumber}`, row.tanggal, 12),
      stringCell(`E${rowNumber}`, row.paket, 13),
      numberCell(`F${rowNumber}`, row.amount, 14),
      stringCell(`G${rowNumber}`, row.statusLabel, statusStyle),
      stringCell(`H${rowNumber}`, row.note || "-", 13),
    ]));
  });

  const totalRow = 16 + rows.length;
  sheetRows.push(rowXml(totalRow, [
    stringCell(`A${totalRow}`, "Total Anggaran Disetujui", 15),
    emptyCell(`B${totalRow}`, 16),
    emptyCell(`C${totalRow}`, 16),
    emptyCell(`D${totalRow}`, 16),
    emptyCell(`E${totalRow}`, 16),
    numberCell(`F${totalRow}`, totalBudget, 17),
    emptyCell(`G${totalRow}`, 18),
    emptyCell(`H${totalRow}`, 18),
  ]));

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheetPr><outlinePr summaryBelow="0" summaryRight="0"/></sheetPr>
  <sheetViews><sheetView workbookViewId="0"/></sheetViews>
  <sheetFormatPr customHeight="1" defaultColWidth="12.63" defaultRowHeight="16"/>
  <cols><col customWidth="1" min="1" max="1" width="8"/><col customWidth="1" min="2" max="2" width="24"/><col customWidth="1" min="3" max="3" width="45"/><col customWidth="1" min="4" max="5" width="20"/><col customWidth="1" min="6" max="6" width="22"/><col customWidth="1" min="7" max="7" width="20"/><col customWidth="1" min="8" max="8" width="58"/></cols>
  <sheetData>${sheetRows.join("")}</sheetData>
  <mergeCells count="2"><mergeCell ref="A1:H1"/><mergeCell ref="A${totalRow}:E${totalRow}"/></mergeCells>
</worksheet>`;
}

const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0"/></numFmts>
  <fonts count="6"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="14"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="10"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts>
  <fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFC23513"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF5F5F7"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF1E4DE"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE6FBD9"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFEBEE"/><bgColor indexed="64"/></patternFill></fill></fills>
  <borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFD9D9E3"/></left><right style="thin"><color rgb="FFD9D9E3"/></right><top style="thin"><color rgb="FFD9D9E3"/></top><bottom style="thin"><color rgb="FFD9D9E3"/></bottom><diagonal/></border><border><left style="thin"><color rgb="FFC23513"/></left><right style="thin"><color rgb="FFC23513"/></right><top style="thin"><color rgb="FFC23513"/></top><bottom style="thin"><color rgb="FFC23513"/></bottom><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="19"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/><xf numFmtId="0" fontId="4" fillId="0" borderId="1" xfId="0" applyBorder="1"/><xf numFmtId="0" fontId="5" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"/><xf numFmtId="0" fontId="4" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment wrapText="1"/></xf><xf numFmtId="0" fontId="3" fillId="2" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf><xf numFmtId="0" fontId="3" fillId="2" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" wrapText="1"/></xf><xf numFmtId="0" fontId="3" fillId="2" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" wrapText="1"/></xf><xf numFmtId="0" fontId="5" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf><xf numFmtId="0" fontId="5" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf><xf numFmtId="0" fontId="4" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf><xf numFmtId="0" fontId="4" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment wrapText="1"/></xf><xf numFmtId="164" fontId="4" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/><xf numFmtId="0" fontId="5" fillId="4" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/><xf numFmtId="0" fontId="5" fillId="4" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/><xf numFmtId="164" fontId="5" fillId="4" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/><xf numFmtId="0" fontId="5" fillId="4" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/></cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`;
const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Riwayat Fasilitasi" sheetId="1" r:id="rId1"/></sheets></workbook>`;
const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;

const crcTable = Array.from({ length: 256 }, (_, index) => {
  let c = index;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(data: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of data) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function u16(value: number) {
  return new Uint8Array([value & 0xff, (value >>> 8) & 0xff]);
}

function u32(value: number) {
  return new Uint8Array([value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff]);
}

function concatBytes(chunks: Uint8Array[]) {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const output = new Uint8Array(total);
  let offset = 0;
  chunks.forEach((chunk) => {
    output.set(chunk, offset);
    offset += chunk.length;
  });
  return output;
}

function createZip(entries: Array<{ name: string; content: string }>) {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  entries.forEach((entry) => {
    const nameBytes = encoder.encode(entry.name);
    const data = encoder.encode(entry.content);
    const crc = crc32(data);
    const localHeader = concatBytes([u32(0x04034b50), u16(20), u16(0), u16(0), u16(0), u16(0), u32(crc), u32(data.length), u32(data.length), u16(nameBytes.length), u16(0), nameBytes]);
    localParts.push(localHeader, data);
    centralParts.push(concatBytes([u32(0x02014b50), u16(20), u16(20), u16(0), u16(0), u16(0), u16(0), u32(crc), u32(data.length), u32(data.length), u16(nameBytes.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset), nameBytes]));
    offset += localHeader.length + data.length;
  });

  const centralDirectory = concatBytes(centralParts);
  const endRecord = concatBytes([u32(0x06054b50), u16(0), u16(0), u16(entries.length), u16(entries.length), u32(centralDirectory.length), u32(offset), u16(0)]);
  return concatBytes([...localParts, centralDirectory, endRecord]);
}

export function createRiwayatFasilitasiWorkbook(rows: RiwayatFasilitasiExportRow[], options: RiwayatFasilitasiExportOptions) {
  return new Blob([
    createZip([
      { name: "[Content_Types].xml", content: contentTypesXml },
      { name: "_rels/.rels", content: relsXml },
      { name: "xl/workbook.xml", content: workbookXml },
      { name: "xl/_rels/workbook.xml.rels", content: workbookRelsXml },
      { name: "xl/styles.xml", content: stylesXml },
      { name: "xl/worksheets/sheet1.xml", content: buildWorksheetXml(rows, options) },
    ]),
  ], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
