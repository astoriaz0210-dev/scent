const fs = require("node:fs")
const path = require("node:path")

const { perfumes } = require(path.join(process.cwd(), "miniprogram", "data", "perfumes"))

const phraseMap = [
  ["Acqua Colonia", "阿库娅科洛尼亚"],
  ["Acqua di Giò", "阿夸·迪·焦"],
  ["Acqua di Gio", "阿夸·迪·焦"],
  ["Profondo", "深邃"],
  ["Hazel", "榛子"],
  ["Tonka", "零陵香豆"],
  ["Pink Pepper", "粉红胡椒"],
  ["Grapefruit", "葡萄柚"],
  ["Lime", "青柠"],
  ["Nutmeg", "肉豆蔻"],
  ["Lychee", "荔枝"],
  ["White Mint", "白薄荷"],
  ["Red Apple", "红苹果"],
  ["Chili", "辣椒"],
  ["Rhubarb", "大黄"],
  ["Clary Sage", "快乐鼠尾草"],
  ["Vetyver", "香根草"],
  ["Bergamot", "佛手柑"],
  ["Eau de Cologne", "古龙水"],
  ["Body Spray", "身体喷雾"],
  ["Eau de Parfum", "香精"],
  ["Eau de Toilette", "淡香水"],
  ["Parfum", "香精"],
  ["Fraîche", "清新版"],
  ["Fraiche", "清新版"]
]

function findChineseAlias(aliases) {
  return (aliases || []).find((alias) => /[\u4e00-\u9fff]/.test(alias)) || ""
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function translatePerfumeNameToZh(englishName) {
  const source = String(englishName || "").trim()
  if (!source) {
    return ""
  }

  let working = source
  const used = []

  phraseMap
    .slice()
    .sort((a, b) => b[0].length - a[0].length)
    .forEach(([needle, replacement]) => {
      const pattern = new RegExp(`\\b${escapeRegExp(needle)}\\b`, "gi")
      if (pattern.test(working)) {
        working = working.replace(pattern, " ")
        used.push(replacement)
      }
    })

  const leftovers = working
    .replace(/[&/()\[\],.]/g, " ")
    .replace(/\s+/g, " ")
    .trim()

  if (leftovers) {
    return ""
  }

  return used.length ? used.join(" ").replace(/\s+/g, " ").trim() : ""
}

function getChineseName(perfume) {
  return findChineseAlias(perfume.aliases) || translatePerfumeNameToZh(perfume.name)
}

function main() {
  const missing = perfumes
    .map((perfume) => ({
      id: perfume.id,
      brand: perfume.brand,
      name: perfume.name,
      chineseName: getChineseName(perfume)
    }))
    .filter((item) => !item.chineseName)
    .sort((a, b) => (a.brand + a.name).localeCompare(b.brand + b.name))

  const report = {
    count: missing.length,
    items: missing
  }

  const outDir = path.join(process.cwd(), "reports")
  fs.mkdirSync(outDir, { recursive: true })
  const outPath = path.join(outDir, "missing-chinese-names.json")
  fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`)
  console.log(`missing_cn_count ${report.count}`)
  console.log(`report ${outPath}`)
}

main()

