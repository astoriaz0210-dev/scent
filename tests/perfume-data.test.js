const test = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")

const {
  normalizePerfumeRecord,
  toMiniProgramPerfume,
  validatePerfumeFile
} = require("../scripts/perfume-data")

test("模板文件可以通过校验并转换为小程序结构", () => {
  const result = validatePerfumeFile(
    path.join(__dirname, "..", "data", "perfume-import-template.json")
  )
  const abstractNotes = new Set([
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
    "肌肤香调",
    "木质",
    "海风",
    "香辛料",
    "树脂",
    "水果",
    "乳",
    "白木质",
    "浅色木质"
  ])

  assert.ok(result.count > 0)
  assert.equal(result.transformed[0].brand, "Diptyque")
  assert.equal(result.transformed[0].marketType, "沙龙香")
  assert.equal(result.transformed[0].intensity, null)
  assert.ok(Array.isArray(result.transformed[0].families))
  assert.ok(result.transformed[0].families.length >= 1 && result.transformed[0].families.length <= 2)
  assert.deepEqual(result.transformed[1].topNotes, ["柠檬", "香橙", "雪松"])
  assert.deepEqual(result.transformed[7].season, ["春季", "秋季"])
  assert.equal(
    result.transformed.find((perfume) => perfume.name === "724 Eau de Parfum")?.name,
    "724 Eau de Parfum"
  )
  assert.equal(
    result.transformed.find((perfume) => perfume.name === "Acqua di Giò Profondo Eau de Parfum (2024)")?.name,
    "Acqua di Giò Profondo Eau de Parfum (2024)"
  )
  assert.deepEqual(
    result.transformed.find((perfume) => perfume.id === "diptyque-do-son")?.aliases,
    ["杜桑"]
  )
  assert.ok(
    result.transformed.find((perfume) => perfume.id === "maison-francis-kurkdjian-maison-francis-kurkdjian-2022-eau-de-parfum")?.aliases.includes("724")
  )
  assert.equal(
    result.transformed.every((perfume) =>
      [...perfume.topNotes, ...perfume.middleNotes, ...perfume.baseNotes]
        .every((note) => !/[A-Za-z]/.test(note) && !abstractNotes.has(note))
    ),
    true
  )
})

test("单条香水记录会被标准化并保留扩展字段", () => {
  const record = toMiniProgramPerfume({
    brand: "Aesop",
    name: "Marrakech Intense",
    aliases: ["Aesop 马拉喀什"],
    perfumer: "Barnabé Fillion",
    releaseYear: 2014,
    family: "木质调",
    marketType: "沙龙香",
    intensity: 3,
    notes: {
      top: ["佛手柑", "粉红胡椒"],
      middle: ["玫瑰", "茉莉"],
      base: ["檀香", "雪松"]
    },
    derived: {
      reviewTags: ["木质沉稳", "异域辛香"],
      scenes: ["旅行", "展览"],
      seasons: ["秋季", "冬季"]
    },
    description: "辛香木质和花香并存，适合想找独特又耐闻香气的人。",
    source: {
      primaryName: "Aesop 官方产品页",
      primaryUrl: "https://www.aesop.com/",
      secondarySources: []
    },
    quality: {
      confidence: "high",
      reviewed: true
    }
  })

  assert.equal(record.perfumer, "Barnabé Fillion")
  assert.equal(record.releaseYear, 2014)
  assert.equal(record.marketType, "沙龙香")
  assert.equal(record.intensity, 3)
  assert.deepEqual(record.families, ["木质调"])
  assert.deepEqual(record.reviewTags, ["木质沉稳", "异域辛香"])
})

test("缺少必填字段时会抛出错误", () => {
  assert.throws(() => {
    normalizePerfumeRecord({
      brand: "Test Brand",
      releaseYear: 2024,
      family: "花香调",
      marketType: "商业香",
      notes: {
        top: ["梨"],
        middle: [],
        base: []
      },
      description: "test",
      source: {
        primaryName: "Test",
        primaryUrl: "https://example.com/"
      },
      quality: {
        confidence: "medium",
        reviewed: false
      }
    })
  }, /name 为必填项/)
})

test("非法香水分类会抛出错误", () => {
  assert.throws(() => {
    normalizePerfumeRecord({
      brand: "Test Brand",
      name: "Test Perfume",
      releaseYear: 2024,
      family: "花香调",
      marketType: "小众香",
      notes: {
        top: ["梨"],
        middle: ["茉莉"],
        base: ["麝香"]
      },
      description: "test",
      source: {
        primaryName: "Test",
        primaryUrl: "https://example.com/"
      },
      quality: {
        confidence: "medium",
        reviewed: false
      }
    })
  }, /marketType 仅支持 商业香 \/ 沙龙香/)
})

test("非法 intensity 会抛出错误", () => {
  assert.throws(() => {
    normalizePerfumeRecord({
      brand: "Test Brand",
      name: "Test Perfume",
      releaseYear: 2024,
      family: "花香调",
      marketType: "商业香",
      intensity: 6,
      notes: {
        top: ["梨"],
        middle: ["茉莉"],
        base: ["麝香"]
      },
      description: "test",
      source: {
        primaryName: "Test",
        primaryUrl: "https://example.com/"
      },
      quality: {
        confidence: "medium",
        reviewed: false
      }
    })
  }, /intensity 仅支持 1 \/ 2 \/ 3 \/ 4 \/ 5/)
})
