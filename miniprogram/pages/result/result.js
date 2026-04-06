const app = getApp()

function findChineseAlias(aliases) {
  return (aliases || []).find((alias) => /[\u4e00-\u9fff]/.test(alias)) || ""
}

function translatePerfumeNameToZh(englishName) {
  const source = String(englishName || "").trim()
  if (!source) {
    return ""
  }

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

  let working = source
  const used = []

  phraseMap
    .sort((a, b) => b[0].length - a[0].length)
    .forEach(([needle, replacement]) => {
      const pattern = new RegExp(`\\b${needle.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}\\b`, "gi")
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

  if (used.length === 0) {
    return ""
  }

  const joined = used
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\s*青柠\s*古龙水\s*/g, "青柠 古龙水")

  return joined
}

function joinNotes(values) {
  const list = Array.isArray(values) ? values.filter(Boolean) : []
  return list.length ? list.join(" · ") : "—"
}

Page({
  data: {
    preference: null,
    recommendations: []
  },

  onShow() {
    const result = app.globalData.latestResult

    if (!result) {
      wx.navigateBack({
        delta: 1
      })
      return
    }

    const recommendations = (result.recommendations || []).map((perfume) => {
      const cnAlias = findChineseAlias(perfume.aliases)
      const translated = translatePerfumeNameToZh(perfume.name)
      const chineseName = cnAlias || translated
      return {
        ...perfume,
        englishName: perfume.name,
        chineseName,
        displayFamilies: Array.isArray(perfume.families) && perfume.families.length > 0 ? perfume.families : [perfume.family].filter(Boolean),
        topNotesText: joinNotes(perfume.topNotes),
        middleNotesText: joinNotes(perfume.middleNotes),
        baseNotesText: joinNotes(perfume.baseNotes)
      }
    })

    this.setData({
      preference: result.preference,
      recommendations
    })
  }
})
