const test = require("node:test")
const assert = require("node:assert/strict")

const { perfumes } = require("../miniprogram/data/perfumes")
const { recommendPerfumes } = require("../miniprogram/utils/recommend")

test("严格筛选：选择品牌和香型", () => {
  const result = recommendPerfumes({
    families: ["水生调"],
    brands: ["Jo Malone"]
  }, perfumes)

  assert.equal(result.length, 1)
  assert.equal(result[0].id, "jo-malone-wood-sage-sea-salt")
  assert.ok(result[0].reasons.length > 0)
})

test("严格筛选：选择风格和香调", () => {
  const result = recommendPerfumes({
    styles: ["木质沉稳"],
    notes: ["莎草"]
  }, perfumes)

  assert.equal(result[0].id, "le-labo-santal-33")
})

test("严格筛选：未命中任何条件时返回空", () => {
  const result = recommendPerfumes({
    families: ["不存在的香型"]
  }, perfumes)

  assert.equal(result.length, 0)
})

test("兜底筛选：严格筛选无结果时返回满足任意条件的香水", () => {
  const result = recommendPerfumes({
    families: ["花香调"],
    notes: ["香橙"]
  }, perfumes)

  assert.ok(result.length > 0)
  assert.ok(result.some((perfume) => perfume.family === "花香调" || [...perfume.topNotes, ...perfume.middleNotes, ...perfume.baseNotes].includes("香橙")))
})
