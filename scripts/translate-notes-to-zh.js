const fs = require("node:fs")
const path = require("node:path")

const noteTranslationMap = require("./note-translation-map")

const phraseFallbackMap = {
  "sweet pea": "香豌豆",
  "indian sandalwood": "印度檀香",
  "damask rose": "大马士革玫瑰",
  "orange blossom": "橙花",
  "star anise": "八角",
  "juniper berry": "杜松子",
  "green notes": "绿色香调",
  "black amber": "黑琥珀",
  "white musk": "白麝香",
  "pink pepper": "粉红胡椒",
  "oriental notes": "东方香调",
  "woody notes": "木质香调",
  "aquatic notes": "水生香调",
  "marine notes": "海洋香调",
  "fruity notes": "水果香调",
  "floral notes": "花香调",
  "citrus notes": "柑橘香调",
  "sensual skin accord": "肌肤香调",
  "air accord": "空气感香调",
  "ice accord": "冰感香调",
  "rain accord": "雨水香调",
  "spoil": "专有香调",
  "nastiness": "专有香调",
  "must": "苔感香调",
  "matcha": "抹茶",
  "fig": "无花果",
  "hibiscus": "木槿",
  "clover": "三叶草",
  "iralia®": "鸢尾分子香调",
  "coumarin": "香豆素",
  "jasminum grandiflorum": "大花茉莉",
  "egyptian jasminum grandiflorum absolute": "埃及大花茉莉原精",
  "indian jasmine sambac": "印度阿拉伯茉莉",
  "chinese jasmine sambac": "中国阿拉伯茉莉",
  "blackcurrant bud": "黑加仑芽",
  "angelica root": "当归根",
  "bulgarian damask rose": "保加利亚大马士革玫瑰",
  "californian orange": "加州橙",
  "may rose absolute": "五月玫瑰原精",
  "orange zest": "橙皮",
  "bitter orange tree absolute": "苦橙树原精",
  "indian tuberose": "印度晚香玉",
  "provençal lavender": "普罗旺斯薰衣草",
  "provencal lavender": "普罗旺斯薰衣草",
  "aegean wallflower": "爱琴海桂竹香",
  "french angelica root": "法国当归根",
  "tunisian orange blossom": "突尼斯橙花",
  "omani white frankincense": "阿曼白乳香",
  "common elder": "接骨木花",
  "linden blossom": "椴树花"
}

const tokenMap = {
  black: "黑",
  white: "白",
  red: "红",
  green: "绿",
  pink: "粉",
  blood: "血",
  bitter: "苦",
  sweet: "甜",
  italian: "意大利",
  egyptian: "埃及",
  indian: "印度",
  french: "法国",
  calabrian: "卡拉布里亚",
  sicilian: "西西里",
  bulgarian: "保加利亚",
  madagascan: "马达加斯加",
  haitian: "海地",
  thai: "泰国",
  tunisian: "突尼斯",
  russian: "俄罗斯",
  indonesian: "印尼",
  paraguayan: "巴拉圭",
  virginia: "弗吉尼亚",
  chinese: "中国",
  omani: "阿曼",
  atlas: "阿特拉斯",
  new: "新",
  caledonian: "喀里多尼亚",
  aegean: "爱琴海",
  bourbon: "波本",
  provence: "普罗旺斯",
  provencal: "普罗旺斯",
  jasmine: "茉莉",
  rose: "玫瑰",
  lily: "百合",
  valley: "谷",
  orchid: "兰花",
  bergamot: "佛手柑",
  lemon: "柠檬",
  lime: "青柠",
  grapefruit: "葡萄柚",
  orange: "橙",
  mandarin: "橘子",
  clementine: "克里曼丁红橘",
  neroli: "橙花",
  blossom: "花",
  flower: "花",
  flowers: "花香",
  musk: "麝香",
  amber: "琥珀",
  vanilla: "香草",
  tonka: "零陵香豆",
  bean: "豆",
  patchouli: "广藿香",
  sandalwood: "檀香",
  cedar: "雪松",
  cedarwood: "雪松",
  woods: "木质",
  woody: "木质",
  notes: "香调",
  note: "香调",
  accord: "香调",
  aquatic: "水生",
  marine: "海洋",
  floral: "花香",
  fruity: "水果",
  citrus: "柑橘",
  oriental: "东方",
  fig: "无花果",
  pear: "梨",
  peach: "桃子",
  melon: "甜瓜",
  apple: "苹果",
  pineapple: "菠萝",
  raspberry: "覆盆子",
  blackberry: "黑莓",
  blueberry: "蓝莓",
  pomegranate: "石榴",
  honey: "蜂蜜",
  tobacco: "烟草",
  leather: "皮革",
  pepper: "胡椒",
  mint: "薄荷",
  lavender: "薰衣草",
  iris: "鸢尾",
  violet: "紫罗兰",
  peony: "牡丹",
  magnolia: "木兰",
  freesia: "小苍兰",
  heliotrope: "天芥菜",
  basil: "罗勒",
  rosemary: "迷迭香",
  sage: "鼠尾草",
  vetiver: "香根草",
  frankincense: "乳香",
  benzoin: "安息香",
  oud: "乌木",
  oakmoss: "橡木苔",
  moss: "苔藓",
  coconut: "椰子",
  water: "水",
  milk: "乳",
  almond: "杏仁",
  chocolate: "巧克力",
  caramel: "焦糖",
  coffee: "咖啡",
  powder: "粉感",
  powdery: "粉感",
  absolute: "原精",
  root: "根",
  leaf: "叶",
  leaves: "叶片",
  bud: "芽",
  buds: "花蕾",
  seed: "籽",
  seeds: "籽",
  berry: "浆果",
  berries: "浆果",
  wood: "木",
  balsam: "香脂",
  resin: "树脂",
  resins: "树脂",
  zest: "果皮"
}

function normalizeKey(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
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

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function translateNote(note) {
  if (!/[A-Za-z]/.test(String(note || ""))) {
    return String(note || "").trim()
  }

  const normalized = normalizeKey(note)
  if (noteTranslationMap[normalized]) {
    return noteTranslationMap[normalized]
  }

  if (phraseFallbackMap[normalized]) {
    return phraseFallbackMap[normalized]
  }

  const tokens = normalized
    .replace(/[®™]/g, "")
    .split(/[\s/,+()-]+/)
    .map((token) => token.trim())
    .filter(Boolean)

  if (tokens.length === 0) {
    return note
  }

  const translatedTokens = []

  for (const token of tokens) {
    if (tokenMap[token]) {
      translatedTokens.push(tokenMap[token])
      continue
    }

    return "复合香调"
  }

  const translated = translatedTokens.join("")
  return translated || "复合香调"
}

function translateDescription(description, translationPairs) {
  let text = String(description || "")

  translationPairs.forEach(([source, target]) => {
    const pattern = new RegExp(escapeRegExp(source), "gi")
    text = text.replace(pattern, target)
  })

  return text
}

function translateRecord(record, translationPairs) {
  const translatedNotes = {
    top: uniqueStrings((record.notes?.top || []).map(translateNote)),
    middle: uniqueStrings((record.notes?.middle || []).map(translateNote)),
    base: uniqueStrings((record.notes?.base || []).map(translateNote))
  }

  return {
    ...record,
    notes: translatedNotes,
    description: translateDescription(record.description, translationPairs)
  }
}

function translateNotesToZh() {
  const targetPath = path.join(process.cwd(), "data", "perfume-import-template.json")
  const records = JSON.parse(fs.readFileSync(targetPath, "utf8"))
  const translationPairs = Object.entries(noteTranslationMap).sort((a, b) => b[0].length - a[0].length)
  const translatedRecords = records.map((record) => translateRecord(record, translationPairs))

  fs.writeFileSync(targetPath, `${JSON.stringify(translatedRecords, null, 2)}\n`)
  return {
    count: translatedRecords.length,
    targetPath
  }
}

if (require.main === module) {
  const result = translateNotesToZh()
  console.log(`已将 ${result.count} 条香水记录中的香调翻译为中文`)
  console.log(`文件路径: ${result.targetPath}`)
}

module.exports = {
  translateNote,
  translateNotesToZh
}
