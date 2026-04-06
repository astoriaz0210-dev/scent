const fs = require("node:fs")
const path = require("node:path")

const nameOverrides = {
  "p009-chanel-no-5": "No.5 Eau de Parfum",
  "p013-dior-miss-dior": "Miss Dior Eau de Parfum",
  "724": "724 Eau de Parfum",
  "a-drop-d-issey-eau-de-parfum": "A Drop d'Issey Eau de Parfum",
  "1996-inez-vinoodh-eau-de-parfum": "1996 Eau de Parfum",
  "31-rue-cambon": "31 Rue Cambon Eau de Toilette",
  "les-exclusifs-de-chanel-1932-eau-de-toilette": "1932 Eau de Toilette",
  "a-drop-d-issey-eau-de-parfum-frache": "A Drop d'Issey Eau de Parfum Fraîche",
  "les-exclusifs-de-chanel-31-rue-cambon-eau-de-parfum": "31 Rue Cambon Eau de Parfum",
  "les-exclusifs-de-chanel-1932-eau-de-parfum": "1932 Eau de Parfum",
  "540-pm-in-madagascar": "5:40 PM in Madagascar",
  "1010-am-in-sicilia": "10:10 AM in Sicilia",
  "7-15-am-in-bali": "7:15 AM in Bali",
  "1932-parfum": "1932 Parfum",
  "1996-inez-vinoodh-hair-perfume": "1996 Hair Perfume",
  "4711-x-hanna-artist-edition-2023": "Hanna Artist Edition 2023",
  "a-la-rose-eau-de-parfum": "À la Rose Eau de Parfum",
  "a-taste-of-heaven": "A Taste of Heaven",
  "o-de-lancome-eau-de-toilette": "Ô de Lancôme Eau de Toilette",
  "a-taste-of-heaven-solid-perfume": "A Taste of Heaven Solid Perfume",
  "a-sent-beau-kenzo-eau-de-toilette": "Ça Sent Beau Eau de Toilette",
  "a-sent-beau-kenzo-eau-de-parfum": "Ça Sent Beau Eau de Parfum",
  "la-rose-extrait-de-parfum": "À la Rose Extrait de Parfum",
  "a-la-rose-brume-cheveux": "À la Rose Brume Cheveux",
  "o-de-lancome-eau-fraiche": "Ô de Lancôme Eau Fraîche",
  "egoiste-cologne-concentree": "Égoïste Cologne Concentrée",
  "egoiste-lotion-apres-rasage": "Égoïste Lotion Après Rasage",
  "egoiste-eau-de-toilette": "Égoïste Eau de Toilette",
  "acqua-colonia-pink-pepper-grapefruit-body-spray": "Acqua Colonia Pink Pepper & Grapefruit Body Spray",
  "acqua-colonia-lime-nutmeg-body-spray": "Acqua Colonia Lime & Nutmeg Body Spray",
  "acqua-colonia-lime-nutmeg": "Acqua Colonia Lime & Nutmeg Eau de Cologne",
  "acqua-di-gio-profondo-2020-eau-de-parfum": "Acqua di Giò Profondo Eau de Parfum (2020)",
  "acqua-di-gio-profumo": "Acqua di Giò Profumo Parfum",
  "acqua-di-gioia": "Acqua di Gioia Eau de Parfum",
  "acqua-di-gioia-eau-de-toilette": "Acqua di Gioia Eau de Toilette",
  "acqua-di-gioia-eau-fraiche": "Acqua di Gioia Eau Fraîche",
  "acqua-di-gio-profondo-2024-eau-de-parfum": "Acqua di Giò Profondo Eau de Parfum (2024)",
  "peace-by-kenzo": "Peace by Kenzo"
}

function uniqueStrings(values) {
  return Array.from(
    new Set(
      (Array.isArray(values) ? values : [])
        .map((value) => String(value || "").trim())
        .filter(Boolean)
    )
  )
}

function normalizeWhitespace(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .replace(/\s+&\s+/g, " & ")
    .replace(/\s+-\s+/g, " - ")
    .trim()
}

function normalizeSlug(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function getSourceSlug(record) {
  const url = record?.source?.primaryUrl || ""

  try {
    const pathname = new URL(url).pathname
    const segments = pathname.split("/").filter(Boolean)
    const lastSegment = segments[segments.length - 1] || ""
    return normalizeSlug(lastSegment)
  } catch {
    return ""
  }
}

function cleanRecord(record) {
  const originalName = normalizeWhitespace(record.name)
  const sourceSlug = getSourceSlug(record)
  const nextName = nameOverrides[record.id] || nameOverrides[sourceSlug] || originalName

  if (nextName === originalName) {
    return {
      ...record,
      name: originalName,
      aliases: uniqueStrings(record.aliases)
    }
  }

  return {
    ...record,
    name: nextName,
    aliases: uniqueStrings([...(record.aliases || []), originalName])
  }
}

function cleanPerfumeNames() {
  const targetPath = path.join(process.cwd(), "data", "perfume-import-template.json")
  const records = JSON.parse(fs.readFileSync(targetPath, "utf8"))
  const cleaned = records.map(cleanRecord)

  fs.writeFileSync(targetPath, `${JSON.stringify(cleaned, null, 2)}\n`)
  return {
    count: cleaned.length,
    targetPath
  }
}

if (require.main === module) {
  const result = cleanPerfumeNames()
  console.log(`已清洗 ${result.count} 条香水名称`)
  console.log(`文件路径: ${result.targetPath}`)
}

module.exports = {
  cleanPerfumeNames
}
