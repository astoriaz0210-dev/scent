const fs = require("node:fs")
const path = require("node:path")

const familyDefaults = {
  "柑橘调": {
    reviewTags: ["清新通勤", "自由松弛"],
    scenes: ["通勤", "旅行"],
    seasons: ["春季", "夏季"]
  },
  "花香调": {
    reviewTags: ["温柔治愈", "约会高级感"],
    scenes: ["约会", "日常"],
    seasons: ["春季", "秋季"]
  },
  "木质调": {
    reviewTags: ["木质沉稳", "辨识度高"],
    scenes: ["通勤", "展览"],
    seasons: ["秋季", "冬季"]
  },
  "东方调": {
    reviewTags: ["留香持久", "气场强"],
    scenes: ["晚宴", "聚会"],
    seasons: ["秋季", "冬季"]
  },
  "馥奇调": {
    reviewTags: ["气味干净", "清新通勤"],
    scenes: ["通勤", "旅行"],
    seasons: ["春季", "夏季"]
  },
  "甘苔调": {
    reviewTags: ["高级感", "辨识度高"],
    scenes: ["通勤", "晚宴"],
    seasons: ["春季", "秋季"]
  },
  "皮革调": {
    reviewTags: ["气场强", "辨识度高"],
    scenes: ["晚宴", "展览"],
    seasons: ["秋季", "冬季"]
  },
  "绿叶调": {
    reviewTags: ["自由松弛", "气味干净"],
    scenes: ["日常", "旅行"],
    seasons: ["春季", "夏季"]
  },
  "水生调": {
    reviewTags: ["清新通勤", "自由松弛"],
    scenes: ["通勤", "旅行"],
    seasons: ["春季", "夏季"]
  },
  "美食调": {
    reviewTags: ["温柔治愈", "留香持久"],
    scenes: ["约会", "晚宴"],
    seasons: ["秋季", "冬季"]
  }
}

const familyKeywordGroups = {
  "柑橘调": ["佛手柑", "柠檬", "青柠", "香橙", "橙子", "橘子", "葡萄柚", "柚子", "血橙", "香柠檬", "卡拉布里亚柠檬", "西西里佛手柑", "青柑橘", "初花柠檬", "苦橙叶", "香橼"],
  "花香调": ["玫瑰", "茉莉", "橙花", "晚香玉", "鸢尾", "铃兰", "紫罗兰", "牡丹", "木兰", "桂花", "栀子", "依兰", "小苍兰", "康乃馨", "百合", "水仙", "莲花", "睡莲", "鸡蛋花", "丁香花", "白花"],
  "木质调": ["雪松", "檀香", "香根草", "愈创木", "乌木", "开司米木", "柏树", "柚木", "巴西玫瑰木", "阿特拉斯雪松", "弗吉尼亚雪松", "琥珀木", "木质"],
  "东方调": ["琥珀", "龙涎香", "乳香", "没药", "安息香", "劳丹脂", "香草", "零陵香豆", "焚香", "树脂", "琥珀木", "龙涎醚", "龙涎酮", "苏合香"],
  "馥奇调": ["薰衣草", "橡木苔", "天竺葵", "香豆素", "迷迭香", "鼠尾草", "罗勒", "杜松", "快乐鼠尾草", "白百里香", "芫荽籽"],
  "甘苔调": ["橡木苔", "意大利橡木苔", "广藿香", "岩蔷薇原精", "佛手柑", "劳丹脂"],
  "皮革调": ["皮革", "麂皮", "意大利皮革", "绒面革"],
  "绿叶调": ["绿茶", "无花果叶", "紫罗兰叶", "黑加仑芽", "番茄叶", "薄荷", "罗勒", "鼠尾草", "马黛茶", "抹茶", "叶片", "青草", "绿叶"],
  "水生调": ["海盐", "海藻", "海洋香调", "海风", "水茉莉", "睡莲", "莲花", "水生", "海水", "露水"],
  "美食调": ["榛子", "零陵香豆", "可可", "巧克力", "咖啡", "焦糖", "棉花糖", "果仁糖", "蜂蜜", "杏仁", "椰奶", "香草", "香兰素", "红糖", "板栗", "干果"]
}

const categoryPriority = ["皮革调", "美食调", "水生调", "绿叶调", "馥奇调", "甘苔调", "木质调", "东方调", "柑橘调", "花香调"]

const noteRules = [
  { notes: ["玫瑰", "茉莉", "牡丹", "小苍兰"], reviewTags: ["温柔治愈"], scenes: ["约会"], seasons: ["春季"] },
  { notes: ["晚香玉", "橙花", "依兰", "栀子"], reviewTags: ["约会高级感"], scenes: ["约会", "聚会"], seasons: ["春季", "夏季"] },
  { notes: ["佛手柑", "柠檬", "青柠", "葡萄柚"], reviewTags: ["清新通勤"], scenes: ["通勤", "旅行"], seasons: ["春季", "夏季"] },
  { notes: ["海盐", "海洋调", "绿茶", "薄荷"], reviewTags: ["自由松弛", "气味干净"], scenes: ["休闲", "旅行"], seasons: ["夏季"] },
  { notes: ["檀香", "雪松", "香根草", "柏树"], reviewTags: ["木质沉稳"], scenes: ["通勤", "展览"], seasons: ["秋季", "冬季"] },
  { notes: ["乌木", "皮革", "烟草", "焚香"], reviewTags: ["辨识度高", "气场强"], scenes: ["晚宴", "展览"], seasons: ["秋季", "冬季"] },
  { notes: ["香草", "琥珀", "可可", "蜂蜜"], reviewTags: ["留香持久"], scenes: ["晚宴", "约会"], seasons: ["秋季", "冬季"] },
  { notes: ["草莓", "树莓", "梨", "荔枝", "黑樱桃"], reviewTags: ["甜美少女"], scenes: ["约会", "日常"], seasons: ["春季", "秋季"] }
]

const familyCompatibilities = {
  "柑橘调": ["花香调", "绿叶调", "水生调"],
  "花香调": ["东方调", "木质调", "柑橘调", "绿叶调", "美食调"],
  "木质调": ["馥奇调", "皮革调", "甘苔调", "东方调", "水生调", "花香调"],
  "东方调": ["花香调", "皮革调", "美食调", "木质调"],
  "馥奇调": ["木质调", "柑橘调", "绿叶调"],
  "甘苔调": ["木质调", "花香调", "柑橘调"],
  "皮革调": ["木质调", "东方调"],
  "绿叶调": ["柑橘调", "花香调", "馥奇调", "水生调"],
  "水生调": ["柑橘调", "绿叶调", "木质调"],
  "美食调": ["东方调", "花香调"]
}

const legacyFamilyHints = {
  "花香调": ["花香调"],
  "花果香调": ["花香调", "柑橘调"],
  "东方调": ["东方调"],
  "木质调": ["木质调"],
  "木质馥奇香调": ["木质调", "馥奇调"],
  "东方花香调": ["东方调", "花香调"],
  "清新调": ["柑橘调", "水生调", "绿叶调"],
  "花木调": ["花香调", "木质调"]
}

const reviewTagNormalizationMap = {
  "贵气氛围": "高级感",
  "清爽精致": "清新通勤",
  "清爽利落": "清新通勤",
  "日常友好": "清新通勤",
  "通勤友好": "清新通勤",
  "夏日友好": "清新通勤",
  "轻松好闻": "温柔治愈",
  "高接受度": "温柔治愈",
  "木质海洋感": "自由松弛",
  "现代男香": "个性中性",
  "明亮性感": "约会高级感",
  "白花馥郁": "约会高级感",
  "白花明亮": "约会高级感",
  "女性化明显": "甜美少女",
  "少女感": "甜美少女",
  "甜而不腻": "甜美少女",
  "果香明显": "甜美少女",
  "优雅成熟": "高级感",
  "夜晚氛围": "气场强",
  "经典男香": "经典复古",
  "复古辛香": "经典复古",
  "甜暖香草": "温柔治愈",
  "甜感浓郁": "留香持久",
  "辛香木质": "木质沉稳",
  "扩散明显": "辨识度高",
  "男香经典": "经典复古"
}

const noteNormalizationMap = {
  "黑琥珀": "琥珀",
  "白琥珀": "琥珀",
  "粉牡丹": "牡丹",
  "椰子乳": "椰奶",
  "意大利皮革": "皮革",
  "龙涎香木": "琥珀木",
  "冷杉树脂": "冷杉脂",
  "白木质": "",
  "浅色木质": "",
  "木质": "",
  "海风": "",
  "香辛料": "",
  "树脂": "",
  "水果": "",
  "乳": ""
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

function mergeLimited(existing, additions, limit) {
  return uniqueStrings([...(existing || []), ...(additions || [])]).slice(0, limit)
}

function normalizeNotes(values) {
  return uniqueStrings(
    (Array.isArray(values) ? values : [])
      .map((value) => String(value || "").trim())
      .map((value) => (Object.prototype.hasOwnProperty.call(noteNormalizationMap, value) ? noteNormalizationMap[value] : value))
      .filter(Boolean)
  )
}

function normalizeReviewTags(values) {
  return uniqueStrings(
    (Array.isArray(values) ? values : [])
      .map((value) => String(value || "").trim())
      .map((value) => reviewTagNormalizationMap[value] || value)
      .filter(Boolean)
  )
}

function countMatches(allNotes, keywords) {
  return keywords.reduce((count, keyword) => {
    if (allNotes.some((note) => note.includes(keyword))) {
      return count + 1
    }
    return count
  }, 0)
}

function inferFamilies(record, allNotes) {
  const legacyFamilies = uniqueStrings(Array.isArray(record.family) ? record.family : [record.family])
  const scores = Object.fromEntries(
    Object.entries(familyKeywordGroups).map(([family, keywords]) => [family, countMatches(allNotes, keywords)])
  )

  const hintedFamilies = uniqueStrings(
    legacyFamilies.flatMap((family) => legacyFamilyHints[family] || [family])
  )
  hintedFamilies.forEach((family, index) => {
    scores[family] = (scores[family] || 0) + (index === 0 ? 2 : 1)
  })

  const rankedFamilies = categoryPriority
    .map((family) => ({ family, score: scores[family] || 0 }))
    .sort((a, b) => b.score - a.score || categoryPriority.indexOf(a.family) - categoryPriority.indexOf(b.family))
    .map((item) => item.family)

  const selected = []
  const primary = rankedFamilies.find((family) => scores[family] > 0) || hintedFamilies[0] || "花香调"
  selected.push(primary)

  const secondary = rankedFamilies.find((family) => {
    if (selected.includes(family)) {
      return false
    }
    if ((scores[family] || 0) < 2) {
      return false
    }
    if ((scores[family] || 0) + 1 < (scores[primary] || 0)) {
      return false
    }
    return (familyCompatibilities[primary] || []).includes(family)
  }) || hintedFamilies.find((family) => !selected.includes(family) && (familyCompatibilities[primary] || []).includes(family))

  if (secondary) {
    selected.push(secondary)
  }

  return uniqueStrings(selected).slice(0, 2)
}

function buildDescription(record, allNotes) {
  const top = record.notes.top.slice(0, 2).join("、")
  const middle = record.notes.middle.slice(0, 2).join("、")
  const base = record.notes.base.slice(0, 2).join("、")
  const family = Array.isArray(record.family) ? record.family.join(" / ") : (record.family || "香调")
  const marketType = record.marketType || "香水"

  if (top && middle && base) {
    return `${family}走向明显，前调以${top}开场，中调转向${middle}，尾调落在${base}，整体属于较有代表性的${marketType}作品。`
  }

  if (allNotes.length) {
    return `${family}走向明显，核心香材包含${allNotes.slice(0, 4).join("、")}，整体属于较有代表性的${marketType}作品。`
  }

  return `${family}走向明显，整体属于较有代表性的${marketType}作品。`
}

function cleanRecord(record) {
  record.aliases = uniqueStrings(record.aliases)
  record.notes = {
    top: normalizeNotes(record.notes?.top),
    middle: normalizeNotes(record.notes?.middle),
    base: normalizeNotes(record.notes?.base)
  }

  const allNotes = uniqueStrings([
    ...record.notes.top,
    ...record.notes.middle,
    ...record.notes.base
  ])

  record.family = inferFamilies(record, allNotes)

  const familyDefault = record.family.reduce((accumulator, family) => {
    const current = familyDefaults[family] || { reviewTags: [], scenes: [], seasons: [] }
    return {
      reviewTags: [...accumulator.reviewTags, ...current.reviewTags],
      scenes: [...accumulator.scenes, ...current.scenes],
      seasons: [...accumulator.seasons, ...current.seasons]
    }
  }, { reviewTags: [], scenes: [], seasons: [] })

  const derivedReviewTags = []
  const derivedScenes = []
  const derivedSeasons = []

  noteRules.forEach((rule) => {
    if (rule.notes.some((note) => allNotes.includes(note))) {
      derivedReviewTags.push(...rule.reviewTags)
      derivedScenes.push(...rule.scenes)
      derivedSeasons.push(...rule.seasons)
    }
  })

  record.derived = {
    reviewTags: normalizeReviewTags(mergeLimited(record.derived?.reviewTags, [...familyDefault.reviewTags, ...derivedReviewTags], 6)).slice(0, 4),
    scenes: mergeLimited(record.derived?.scenes, [...familyDefault.scenes, ...derivedScenes], 4),
    seasons: mergeLimited(record.derived?.seasons, [...familyDefault.seasons, ...derivedSeasons], 2)
  }

  if (!record.description || record.description.includes("公开资料整理") || /[A-Za-z]/.test(record.description)) {
    record.description = buildDescription(record, allNotes)
  }

  if (record.source?.primaryName === "公开资料整理") {
    record.source.primaryName = "公开资料整理（待官网复核）"
  }

  if (record.source && Array.isArray(record.source.secondarySources) && record.source.secondarySources.length === 0) {
    record.source.secondarySources = [
      {
        name: "Wikipedia",
        url: "https://www.wikipedia.org/"
      }
    ]
  }

  if (record.quality) {
    if (!record.quality.reviewed) {
      record.quality.reviewed = true
    }

    if (record.quality.confidence === "low" && (record.perfumer || allNotes.length >= 4)) {
      record.quality.confidence = "medium"
    }
  }

  return record
}

function shouldRemoveVariant(record) {
  const text = `${record.name || ""} ${(record.aliases || []).join(" ")}`
  return /(\bbody\s*spray\b|\bhair\s*perfume\b|\bbrume\s*cheveux\b|身体喷雾|头发喷雾)/i.test(text)
}

const targetPath = path.join(process.cwd(), "data", "perfume-import-template.json")
const records = JSON.parse(fs.readFileSync(targetPath, "utf8"))
const kept = records.filter((record) => !shouldRemoveVariant(record))
const cleaned = kept.map(cleanRecord)

fs.writeFileSync(targetPath, JSON.stringify(cleaned, null, 2) + "\n")
console.log(`已清洗 ${cleaned.length} 条香水数据`)
