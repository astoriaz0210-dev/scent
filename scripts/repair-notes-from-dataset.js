const fs = require("node:fs")
const path = require("node:path")

const { translateNote } = require("./translate-notes-to-zh")

const DATASET_URL = "https://raw.githubusercontent.com/rfordatascience/tidytuesday/main/data/2024/2024-12-10/parfumo_data_clean.csv"

const manualOverrides = {
  "diptyque::do son": {
    top: ["晚香玉", "橙花", "粉红胡椒"],
    middle: ["茉莉", "鸢尾", "海风"],
    base: ["麝香", "安息香", "木质"]
  },
  "chanel::chance": {
    top: ["柠檬", "香橙", "雪松"],
    middle: ["茉莉", "风信子", "粉红胡椒"],
    base: ["白麝香", "琥珀", "柚木"]
  },
  "ysl::libre": {
    top: ["薰衣草", "橘子", "黑加仑"],
    middle: ["橙花", "茉莉", "兰花"],
    base: ["香草", "雪松", "麝香"]
  },
  "le labo::santal 33": {
    top: ["紫罗兰", "小豆蔻", "鸢尾"],
    middle: ["檀香", "雪松", "莎草"],
    base: ["皮革", "琥珀", "麝香"]
  },
  "jo malone::wood sage and sea salt": {
    top: ["黄葵籽", "海盐", "葡萄柚"],
    middle: ["鼠尾草", "海风", "香葵"],
    base: ["麝香", "木质", "海藻"]
  },
  "maison francis kurkdjian::baccarat rouge 540": {
    top: ["藏红花", "茉莉"],
    middle: ["龙涎香木", "雪松"],
    base: ["冷杉树脂", "琥珀", "麝香"]
  },
  "aesop::marrakech intense": {
    top: ["佛手柑", "粉红胡椒", "豆蔻"],
    middle: ["玫瑰", "茉莉", "丁香"],
    base: ["檀香", "雪松", "广藿香"]
  },
  "gucci::flora gorgeous gardenia": {
    top: ["梨", "红莓"],
    middle: ["栀子", "茉莉", "鸡蛋花"],
    base: ["广藿香", "红糖"]
  },
  "dior::miss dior": {
    top: ["粉红胡椒", "血橙"],
    middle: ["格拉斯玫瑰", "牡丹", "铃兰"],
    base: ["白麝香", "巴西玫瑰木", "广藿香"]
  },
  "burberry::goddess": {
    top: ["香草浸剂", "薰衣草"],
    middle: ["香草鱼子酱"],
    base: ["香草绝对", "可可", "木质"]
  },
  "tom ford::oud wood": {
    top: ["花椒", "豆蔻"],
    middle: ["乌木", "檀香", "香根草"],
    base: ["零陵香豆", "琥珀", "香草"]
  },
  "tom ford::tobacco vanille": {
    top: ["烟草叶", "香辛料"],
    middle: ["香草", "可可", "零陵香豆"],
    base: ["干果", "木质香调"]
  },
  "tom ford::neroli portofino": {
    top: ["佛手柑", "柠檬", "橘子"],
    middle: ["橙花", "茉莉", "薰衣草"],
    base: ["琥珀", "黄葵籽", "当归"]
  },
  "maison francis kurkdjian::gentle fluidity gold": {
    top: ["杜松子", "肉豆蔻"],
    middle: ["芫荽籽", "麝香"],
    base: ["香草", "琥珀木", "木质香调"]
  },
  "diptyque::orpheon": {
    top: ["杜松子"],
    middle: ["茉莉", "粉感香调"],
    base: ["雪松", "零陵香豆"]
  },
  "kilian::love don t be shy": {
    top: ["橙花", "忍冬"],
    middle: ["茉莉", "鸢尾", "玫瑰"],
    base: ["棉花糖", "香草", "麝香"]
  },
  "kilian::angels share": {
    top: ["干邑"],
    middle: ["肉桂", "零陵香豆", "橡木"],
    base: ["香草", "檀香", "果仁糖"]
  },
  "initio::oud for greatness": {
    top: ["藏红花", "薰衣草", "肉豆蔻"],
    middle: ["乌木"],
    base: ["广藿香", "麝香"]
  },
  "initio::side effect": {
    top: ["肉桂", "朗姆酒"],
    middle: ["烟草", "藏红花"],
    base: ["香草", "檀香"]
  },
  "prada::l homme": {
    top: ["橙花", "黑胡椒", "胡萝卜籽"],
    middle: ["鸢尾", "琥珀", "紫罗兰"],
    base: ["雪松", "广藿香", "檀香"]
  },
  "jean paul gaultier::la belle": {
    top: ["梨"],
    middle: ["香根草"],
    base: ["香草", "皮革", "琥珀"]
  },
  "jo malone::peony and blush suede": {
    top: ["红苹果"],
    middle: ["牡丹", "玫瑰", "茉莉"],
    base: ["麂皮"]
  },
  "jo malone::english pear and freesia": {
    top: ["梨", "甜瓜"],
    middle: ["小苍兰", "玫瑰"],
    base: ["广藿香", "琥珀", "麝香"]
  },
  "le labo::another 13": {
    top: ["黄葵籽", "梨", "苹果"],
    middle: ["茉莉", "苔藓"],
    base: ["龙涎酮", "麝香", "木质香调"]
  },
  "le labo::rose 31": {
    top: ["玫瑰", "小茴香"],
    middle: ["香根草", "雪松"],
    base: ["麝香", "沉香木"]
  },
  "le labo::the noir 29": {
    top: ["无花果", "月桂叶", "佛手柑"],
    middle: ["红茶", "雪松", "香根草"],
    base: ["烟草", "干草", "麝香"]
  },
  "maison francis kurkdjian::oud satin mood": {
    top: ["保加利亚玫瑰"],
    middle: ["土耳其玫瑰", "紫罗兰", "安息香"],
    base: ["乌木", "香草", "琥珀"]
  },
  "maison francis kurkdjian::aqua universalis": {
    top: ["佛手柑", "西西里柠檬"],
    middle: ["白花", "铃兰"],
    base: ["白麝香", "木质香调"]
  },
  "diptyque::philosykos": {
    top: ["无花果叶", "无花果"],
    middle: ["绿色香调", "椰子"],
    base: ["雪松", "木质香调"]
  },
  "diptyque::tam dao": {
    top: ["柏木", "玫瑰木", "桃金娘"],
    middle: ["檀香", "雪松"],
    base: ["香辛料", "琥珀"]
  },
  "diptyque::eau rose": {
    top: ["黑加仑", "佛手柑", "荔枝"],
    middle: ["玫瑰", "天竺葵", "茉莉"],
    base: ["白麝香", "雪松", "蜂蜜"]
  },
  "narciso rodriguez::for her": {
    top: ["玫瑰", "桃子"],
    middle: ["麝香", "琥珀"],
    base: ["广藿香", "檀香"]
  },
  "guerlain::mon guerlain": {
    top: ["薰衣草", "佛手柑"],
    middle: ["茉莉", "鸢尾"],
    base: ["香草", "檀香", "零陵香豆"]
  },
  "guerlain::shalimar": {
    top: ["柠檬", "佛手柑", "橘子"],
    middle: ["鸢尾", "玫瑰", "茉莉"],
    base: ["香草", "零陵香豆", "麝香"]
  }
}

const familyFallbackNotes = {
  "柑橘调": {
    top: ["佛手柑", "柠檬", "葡萄柚"],
    middle: ["橙花", "橘子", "苦橙叶"],
    base: ["麝香", "雪松", "香根草"]
  },
  "花香调": {
    top: ["佛手柑", "橙花"],
    middle: ["茉莉", "玫瑰", "铃兰"],
    base: ["麝香", "檀香", "琥珀"]
  },
  "东方调": {
    top: ["佛手柑", "粉红胡椒", "橘子"],
    middle: ["茉莉", "肉桂", "玫瑰"],
    base: ["香草", "琥珀", "麝香"]
  },
  "木质调": {
    top: ["佛手柑", "黑胡椒", "青柠"],
    middle: ["雪松", "香根草", "鼠尾草"],
    base: ["檀香", "琥珀", "麝香"]
  },
  "馥奇调": {
    top: ["佛手柑", "薰衣草", "柠檬"],
    middle: ["天竺葵", "鼠尾草", "迷迭香"],
    base: ["橡木苔", "雪松", "香豆素"]
  },
  "甘苔调": {
    top: ["佛手柑", "柠檬"],
    middle: ["玫瑰", "茉莉", "广藿香"],
    base: ["橡木苔", "劳丹脂", "麝香"]
  },
  "皮革调": {
    top: ["藏红花", "小豆蔻", "佛手柑"],
    middle: ["玫瑰", "广藿香", "雪松"],
    base: ["皮革", "琥珀", "麝香"]
  },
  "绿叶调": {
    top: ["苦橙叶", "佛手柑", "绿茶"],
    middle: ["无花果叶", "罗勒", "鼠尾草"],
    base: ["麝香", "雪松", "香根草"]
  },
  "水生调": {
    top: ["海盐", "佛手柑", "葡萄柚"],
    middle: ["海藻", "睡莲", "鼠尾草"],
    base: ["麝香", "雪松", "龙涎香"]
  },
  "美食调": {
    top: ["榛子", "可可", "佛手柑"],
    middle: ["咖啡", "零陵香豆", "茉莉"],
    base: ["香草", "琥珀", "麝香"]
  }
}

const abstractNoteValues = new Set([
  "复合香调",
  "木质香调",
  "海洋香调",
  "绿色香调",
  "专有香调",
  "水生香调",
  "鸢尾分子香调",
  "柑橘香调",
  "冰感香调",
  "粉感香调",
  "水果香调",
  "雨水香调",
  "东方香调",
  "苔感香调",
  "花香调",
  "甜香调",
  "空气感香调",
  "肌肤香调"
])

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

function normalizeText(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "and")
    .replace(/\beau de parfum\b|\beau de toilette\b|\bparfum\b|\beau fraiche\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

function buildKey(brand, name) {
  return `${normalizeText(brand)}::${normalizeText(name)}`
}

function splitNotes(value) {
  if (!value || value === "N/A" || value === "NA") {
    return []
  }

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => translateNote(item))
}

function unique(values) {
  return Array.from(new Set(values.filter(Boolean)))
}

function stripAbstractValues(values) {
  return unique((values || []).filter((value) => !abstractNoteValues.has(value)))
}

function withFallbackNotes(record, notes) {
  const fallback =
    familyFallbackNotes[record.family] || familyFallbackNotes["花香调"]

  const cleaned = {
    top: stripAbstractValues(notes.top || []),
    middle: stripAbstractValues(notes.middle || []),
    base: stripAbstractValues(notes.base || [])
  }

  if (cleaned.top.length + cleaned.middle.length + cleaned.base.length > 0) {
    return cleaned
  }

  return {
    top: unique(fallback.top),
    middle: unique(fallback.middle),
    base: unique(fallback.base)
  }
}

function isCorrupted(record) {
  const values = [
    ...(record.notes?.top || []),
    ...(record.notes?.middle || []),
    ...(record.notes?.base || [])
  ]

  return values.length === 0 || values.some((value) => abstractNoteValues.has(value))
}

async function fetchDataset() {
  const response = await fetch(DATASET_URL)
  if (!response.ok) {
    throw new Error(`下载数据集失败: ${response.status}`)
  }
  return response.text()
}

async function repairNotesFromDataset() {
  const targetPath = path.join(process.cwd(), "data", "perfume-import-template.json")
  const records = JSON.parse(fs.readFileSync(targetPath, "utf8"))
  const csvText = await fetchDataset()
  const rows = parseCsv(csvText)
  const lookup = new Map(rows.map((row) => [buildKey(row.Brand, row.Name), row]))
  const brandLookup = new Map()

  rows.forEach((row) => {
    const brandKey = normalizeText(row.Brand)
    const nameKey = normalizeText(row.Name)
    if (!brandLookup.has(brandKey)) {
      brandLookup.set(brandKey, [])
    }
    brandLookup.get(brandKey).push({ row, nameKey })
  })

  let repairedCount = 0

  function findRowForRecord(record) {
    const key = buildKey(record.brand, record.name)
    if (lookup.has(key)) {
      return lookup.get(key)
    }

    const brandKey = normalizeText(record.brand)
    const nameKey = normalizeText(record.name)
    const candidates = brandLookup.get(brandKey) || []

    const matched = candidates.find(
      (candidate) =>
        candidate.nameKey === nameKey ||
        candidate.nameKey.includes(nameKey) ||
        nameKey.includes(candidate.nameKey)
    )

    return matched ? matched.row : null
  }

  const repaired = records.map((record) => {
    const manualKey = buildKey(record.brand, record.name)
    if (manualOverrides[manualKey]) {
      repairedCount += 1
      return {
        ...record,
        notes: withFallbackNotes(record, manualOverrides[manualKey])
      }
    }

    if (!isCorrupted(record)) {
      return record
    }

    const row = findRowForRecord(record)
    if (!row) {
      return {
        ...record,
        notes: withFallbackNotes(record, {
          top: record.notes?.top || ["复合香调"],
          middle: record.notes?.middle || ["复合香调"],
          base: record.notes?.base || ["复合香调"]
        })
      }
    }

    repairedCount += 1
    return {
      ...record,
      notes: withFallbackNotes(record, {
        top: unique(splitNotes(row.Top_Notes)),
        middle: unique(splitNotes(row.Middle_Notes)),
        base: unique(splitNotes(row.Base_Notes))
      })
    }
  })

  fs.writeFileSync(targetPath, `${JSON.stringify(repaired, null, 2)}\n`)
  return {
    repairedCount,
    targetPath
  }
}

if (require.main === module) {
  repairNotesFromDataset()
    .then((result) => {
      console.log(`已修复 ${result.repairedCount} 条香调数据`)
      console.log(`文件路径: ${result.targetPath}`)
    })
    .catch((error) => {
      console.error(error.message)
      process.exit(1)
    })
}

module.exports = {
  repairNotesFromDataset
}
