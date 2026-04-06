const fs = require("node:fs")
const path = require("node:path")

const DATASET_URL = "https://raw.githubusercontent.com/rfordatascience/tidytuesday/main/data/2024/2024-12-10/parfumo_data_clean.csv"
const TARGET_COUNT = 100

const preferredBrands = [
  "Chanel",
  "Dior",
  "Guerlain",
  "Creed",
  "Tom Ford",
  "Jo Malone London",
  "Le Labo",
  "Byredo",
  "Maison Francis Kurkdjian",
  "Gucci",
  "Versace",
  "Givenchy",
  "Yves Saint Laurent",
  "Giorgio Armani",
  "Prada",
  "Lancôme",
  "Hermès",
  "Dolce & Gabbana",
  "Bvlgari",
  "Burberry",
  "Calvin Klein",
  "Marc Jacobs",
  "Narciso Rodriguez",
  "Chloé",
  "Valentino",
  "Tiffany & Co.",
  "Ralph Lauren",
  "Issey Miyake",
  "Kenzo",
  "Diptyque",
  "Serge Lutens",
  "L'Artisan Parfumeur",
  "Penhaligon's",
  "Acqua di Parma",
  "Maison Margiela Replica",
  "By Kilian",
  "Juliette Has a Gun",
  "Tiziana Terenzi",
  "Miller Harris",
  "Atelier Cologne",
  "Clean",
  "Goutal Paris",
  "Le Couvent Maison de Parfum",
  "4711",
  "Roger & Gallet",
  "Santa Maria Novella",
  "To Summer",
  "Documents",
  "aesop"
]

const salonBrands = new Set([
  "Acqua di Parma",
  "Jo Malone London",
  "Jo Malone",
  "Byredo",
  "Kilian",
  "Creed",
  "Parfums de Marly",
  "Penhaligon's",
  "Initio",
  "Nishane",
  "Xerjoff",
  "Frederic Malle",
  "BDK Parfums",
  "Ex Nihilo",
  "Matiere Premiere",
  "Maison Crivelli",
  "Ormonde Jayne",
  "Amouage",
  "Mancera",
  "Montale",
  "Memo Paris",
  "Serge Lutens",
  "L'Artisan Parfumeur",
  "Tom Ford"
])

const familyMap = {
  fresh: "柑橘调",
  citrus: "柑橘调",
  aquatic: "水生调",
  green: "绿叶调",
  woody: "木质调",
  ambery: "东方调",
  oriental: "东方调",
  spicy: "东方调",
  floral: "花香调",
  fruity: "花香调",
  gourmand: "美食调",
  sweet: "美食调",
  powdery: "花香调",
  leathery: "皮革调",
  smoky: "木质调",
  resinous: "东方调",
  creamy: "花香调",
  earthy: "木质调",
  aromatic: "馥奇调",
  herbal: "绿叶调",
  mossy: "甘苔调",
  chypre: "甘苔调",
  fougere: "馥奇调"
}

function normalizeBrand(value) {
  const normalized = String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "")

  const aliases = {
    maisonmargielareplica: "maisonmargiela",
    bykilian: "kilian",
    dolceandgabbana: "dolcegabbana",
    dolcegabbana: "dolcegabbana",
    aesop: "aesop",
    jomalonelondon: "jomalonelondon",
    juliettehasagun: "juliettehasagun",
    tiffanyco: "tiffanyandco",
    goutalparis: "goutal",
    lecouventmaisondeparfum: "lecouvent",
    tosummer: "tosummer",
    documents: "documents",
    maisonsfranciskurkdjian: "maisonfranciskurkdjian"
  }

  return aliases[normalized] || normalized
}

const preferredBrandSet = new Set(preferredBrands.map(normalizeBrand))

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function parseCsv(text) {
  const rows = []
  let field = ""
  let row = []
  let inQuotes = false

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    const next = text[index + 1]

    if (char === "\"") {
      if (inQuotes && next === "\"") {
        field += "\""
        index += 1
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === "," && !inQuotes) {
      row.push(field)
      field = ""
      continue
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") {
        index += 1
      }
      row.push(field)
      field = ""
      if (row.some((item) => item !== "")) {
        rows.push(row)
      }
      row = []
      continue
    }

    field += char
  }

  if (field || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  const [header, ...dataRows] = rows
  return dataRows.map((cells) => {
    const record = {}
    header.forEach((key, index) => {
      record[key] = cells[index] || ""
    })
    return record
  })
}

function splitNotes(value) {
  if (!value || value === "N/A" || value === "NA") {
    return []
  }

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item) => !["NA", "N/A"].includes(item.toUpperCase()))
}

function parseAccords(value) {
  if (!value || value === "N/A" || value === "NA") {
    return []
  }

  return value
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
}

function inferFamily(accords) {
  for (const accord of accords) {
    for (const key of Object.keys(familyMap)) {
      if (accord.includes(key)) {
        return familyMap[key]
      }
    }
  }

  return "花香调"
}

function isQualityName(name) {
  const value = String(name || "")
  const lower = value.toLowerCase()

  if (!value.trim()) {
    return false
  }

  if (
    lower.includes("(untitled)") ||
    lower.includes("after shave") ||
    lower.includes("body fragrance") ||
    lower.includes("deodorant") ||
    lower.includes("hair mist") ||
    lower.includes("shower gel") ||
    lower.includes("body lotion")
  ) {
    return false
  }

  if (value.startsWith(",") || value.length > 55) {
    return false
  }

  return true
}

async function fetchDataset() {
  const response = await fetch(DATASET_URL)
  if (!response.ok) {
    throw new Error(`下载数据集失败: ${response.status}`)
  }

  return response.text()
}

async function refineAddedPerfumes() {
  const templatePath = path.join(process.cwd(), "data", "perfume-import-template.json")
  const allRecords = JSON.parse(fs.readFileSync(templatePath, "utf8"))
  const baseRecords = allRecords.slice(0, 100)
  const existingKeys = new Set(
    baseRecords.map((item) => `${item.brand.trim().toLowerCase()}::${item.name.trim().toLowerCase()}`)
  )

  const datasetText = await fetchDataset()
  const rows = parseCsv(datasetText)
    .map((row) => ({
      ...row,
      ratingCount: Number(row.Rating_Count || 0),
      ratingValue: Number(row.Rating_Value || 0),
      releaseYear: Number(row.Release_Year || 0)
    }))
    .filter((row) => preferredBrandSet.has(normalizeBrand(row.Brand)))
    .filter((row) => isQualityName(row.Name))
    .filter((row) => row.Name && row.Brand && row.URL)
    .sort((a, b) =>
      b.ratingCount - a.ratingCount ||
      b.ratingValue - a.ratingValue ||
      b.releaseYear - a.releaseYear
    )

  const refinedRecords = []

  for (const row of rows) {
    if (refinedRecords.length >= TARGET_COUNT) {
      break
    }

    const key = `${row.Brand.trim().toLowerCase()}::${row.Name.trim().toLowerCase()}`
    if (existingKeys.has(key)) {
      continue
    }

    const topNotes = splitNotes(row.Top_Notes)
    const middleNotes = splitNotes(row.Middle_Notes)
    const baseNotes = splitNotes(row.Base_Notes)

    if (topNotes.length + middleNotes.length + baseNotes.length === 0) {
      continue
    }

    const accords = parseAccords(row.Main_Accords)
    const family = inferFamily(accords)
    const perfumer = ["NA", "N/A"].includes(String(row.Perfumers || "").trim().toUpperCase())
      ? ""
      : String(row.Perfumers || "").trim()

    refinedRecords.push({
      id: `${slugify(row.Brand)}-${slugify(row.Name)}`,
      brand: row.Brand,
      name: row.Name,
      aliases: [],
      perfumer,
      releaseYear: row.releaseYear || 2000,
      family,
      marketType: salonBrands.has(row.Brand) ? "沙龙香" : "商业香",
      notes: {
        top: topNotes,
        middle: middleNotes,
        base: baseNotes
      },
      derived: {
        reviewTags: [],
        scenes: [],
        seasons: []
      },
      description: "公开资料整理，待进一步补充细节。",
      source: {
        primaryName: "Parfumo 数据页（待官网复核）",
        primaryUrl: row.URL,
        secondarySources: [
          {
            name: "TidyTuesday",
            url: "https://github.com/rfordatascience/tidytuesday/tree/main/data/2024/2024-12-10"
          }
        ]
      },
      quality: {
        confidence: "medium",
        reviewed: false
      }
    })

    existingKeys.add(key)
  }

  if (refinedRecords.length < TARGET_COUNT) {
    throw new Error(`高价值候选不足，仅生成 ${refinedRecords.length} 条`)
  }

  const nextRecords = [...baseRecords, ...refinedRecords]
  fs.writeFileSync(templatePath, `${JSON.stringify(nextRecords, null, 2)}\n`)

  return {
    count: nextRecords.length,
    refinedCount: refinedRecords.length,
    templatePath
  }
}

if (require.main === module) {
  refineAddedPerfumes()
    .then((result) => {
      console.log(`已精修替换新增批次 ${result.refinedCount} 条，当前总数 ${result.count}`)
      console.log(`文件路径: ${result.templatePath}`)
    })
    .catch((error) => {
      console.error(error.message)
      process.exit(1)
    })
}

module.exports = {
  refineAddedPerfumes
}
