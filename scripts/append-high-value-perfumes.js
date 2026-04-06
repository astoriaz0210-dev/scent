const fs = require("node:fs")
const path = require("node:path")

const DATASET_URL = "https://raw.githubusercontent.com/rfordatascience/tidytuesday/main/data/2024/2024-12-10/parfumo_data_clean.csv"
const TARGET_APPEND_COUNT = 100

const salonBrands = new Set([
  "Diptyque",
  "Le Labo",
  "Jo Malone",
  "Maison Francis Kurkdjian",
  "Aesop",
  "Byredo",
  "Kilian",
  "Creed",
  "Parfums de Marly",
  "Initio",
  "Nishane",
  "Xerjoff",
  "Frederic Malle",
  "Penhaligon's",
  "Amouage",
  "Mancera",
  "Montale",
  "Memo Paris",
  "Acqua di Parma",
  "Serge Lutens",
  "L'Artisan Parfumeur",
  "Maison Crivelli",
  "BDK Parfums",
  "Ex Nihilo",
  "Matiere Premiere",
  "Roja",
  "Ormonde Jayne",
  "Nasomatto",
  "Vilhelm Parfumerie"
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
  if (!value || value === "N/A") {
    return []
  }

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
}

function parseAccords(value) {
  if (!value || value === "N/A") {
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

function normalizeKey(brand, name) {
  return `${String(brand || "").trim().toLowerCase()}::${String(name || "").trim().toLowerCase()}`
}

async function fetchDataset() {
  const response = await fetch(DATASET_URL)
  if (!response.ok) {
    throw new Error(`下载数据集失败: ${response.status}`)
  }
  return response.text()
}

async function appendHighValuePerfumes() {
  const targetPath = path.join(process.cwd(), "data", "perfume-import-template.json")
  const records = JSON.parse(fs.readFileSync(targetPath, "utf8"))
  const existingKeys = new Set(records.map((item) => normalizeKey(item.brand, item.name)))

  const csvText = await fetchDataset()
  const rows = parseCsv(csvText)
    .map((row) => ({
      ...row,
      Rating_Count_Number: Number(row.Rating_Count || 0),
      Rating_Value_Number: Number(row.Rating_Value || 0),
      Release_Year_Number: Number(row.Release_Year || 0)
    }))
    .filter((row) => row.Brand && row.Name && row.URL)
    .sort((a, b) =>
      b.Rating_Count_Number - a.Rating_Count_Number ||
      b.Rating_Value_Number - a.Rating_Value_Number ||
      b.Release_Year_Number - a.Release_Year_Number
    )

  let appendedCount = 0

  for (const row of rows) {
    if (appendedCount >= TARGET_APPEND_COUNT) {
      break
    }

    const key = normalizeKey(row.Brand, row.Name)
    if (existingKeys.has(key)) {
      continue
    }

    const top = splitNotes(row.Top_Notes)
    const middle = splitNotes(row.Middle_Notes)
    const base = splitNotes(row.Base_Notes)

    if (top.length + middle.length + base.length === 0) {
      continue
    }

    const accords = parseAccords(row.Main_Accords)
    const family = inferFamily(accords)
    const perfumer = row.Perfumers === "N/A" ? "" : row.Perfumers

    records.push({
      id: `${slugify(row.Brand)}-${slugify(row.Name)}`,
      brand: row.Brand,
      name: row.Name,
      aliases: [],
      perfumer,
      releaseYear: row.Release_Year_Number || 2000,
      family,
      marketType: salonBrands.has(row.Brand) ? "沙龙香" : "商业香",
      notes: {
        top,
        middle,
        base
      },
      derived: {
        reviewTags: [],
        scenes: [],
        seasons: []
      },
      description: "公开资料整理，待进一步补充细节。",
      source: {
        primaryName: "Parfumo TidyTuesday 数据集（待官网复核）",
        primaryUrl: row.URL,
        secondarySources: [
          {
            name: "TidyTuesday",
            url: "https://github.com/rfordatascience/tidytuesday/tree/main/data/2024/2024-12-10"
          }
        ]
      },
      quality: {
        confidence: perfumer ? "medium" : "low",
        reviewed: false
      }
    })

    existingKeys.add(key)
    appendedCount += 1
  }

  fs.writeFileSync(targetPath, `${JSON.stringify(records, null, 2)}\n`)

  return {
    total: records.length,
    appendedCount,
    targetPath
  }
}

if (require.main === module) {
  appendHighValuePerfumes()
    .then((result) => {
      console.log(`已追加 ${result.appendedCount} 条高价值香水，当前总数 ${result.total}`)
      console.log(`文件路径: ${result.targetPath}`)
    })
    .catch((error) => {
      console.error(error.message)
      process.exit(1)
    })
}

module.exports = {
  appendHighValuePerfumes
}
