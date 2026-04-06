const fs = require("node:fs")
const path = require("node:path")

const allowedConfidenceLevels = ["high", "medium", "low"]
const allowedMarketTypes = ["商业香", "沙龙香"]
const allowedIntensityLevels = [1, 2, 3, 4, 5]
const allowedFamilies = ["柑橘调", "花香调", "木质调", "东方调", "馥奇调", "甘苔调", "皮革调", "绿叶调", "水生调", "美食调"]

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0
}

function normalizeString(value) {
  return isNonEmptyString(value) ? value.trim() : ""
}

function uniqueStrings(values) {
  if (!Array.isArray(values)) {
    return []
  }

  return Array.from(
    new Set(
      values
        .map((value) => normalizeString(value))
        .filter(Boolean)
    )
  )
}

function slugify(value) {
  return normalizeString(value)
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function assertUrl(value, fieldName) {
  try {
    new URL(value)
  } catch {
    throw new Error(`${fieldName} 必须是合法 URL`)
  }
}

function validateRequiredField(record, fieldName) {
  if (!isNonEmptyString(record[fieldName])) {
    throw new Error(`${fieldName} 为必填项`)
  }
}

function normalizeNotes(notes = {}) {
  const top = uniqueStrings(notes.top)
  const middle = uniqueStrings(notes.middle)
  const base = uniqueStrings(notes.base)

  if (top.length + middle.length + base.length === 0) {
    throw new Error("notes.top / notes.middle / notes.base 至少要有一个值")
  }

  return { top, middle, base }
}

function normalizeSource(source = {}) {
  const primaryName = normalizeString(source.primaryName)
  const primaryUrl = normalizeString(source.primaryUrl)
  const secondarySources = Array.isArray(source.secondarySources)
    ? source.secondarySources.map((item) => ({
        name: normalizeString(item.name),
        url: normalizeString(item.url)
      })).filter((item) => item.name && item.url)
    : []

  if (!primaryName) {
    throw new Error("source.primaryName 为必填项")
  }

  if (!primaryUrl) {
    throw new Error("source.primaryUrl 为必填项")
  }

  assertUrl(primaryUrl, "source.primaryUrl")

  secondarySources.forEach((item, index) => {
    assertUrl(item.url, `source.secondarySources[${index}].url`)
  })

  return {
    primaryName,
    primaryUrl,
    secondarySources
  }
}

function normalizeQuality(quality = {}) {
  const confidence = normalizeString(quality.confidence || "medium").toLowerCase()
  const reviewed = Boolean(quality.reviewed)

  if (!allowedConfidenceLevels.includes(confidence)) {
    throw new Error(`quality.confidence 仅支持 ${allowedConfidenceLevels.join(" / ")}`)
  }

  return {
    confidence,
    reviewed
  }
}

function normalizeMarketType(value) {
  const marketType = normalizeString(value)

  if (!allowedMarketTypes.includes(marketType)) {
    throw new Error(`marketType 仅支持 ${allowedMarketTypes.join(" / ")}`)
  }

  return marketType
}

function normalizeIntensity(value) {
  if (value === undefined || value === null || value === "") {
    return null
  }

  const intensity = Number(value)

  if (!Number.isInteger(intensity) || !allowedIntensityLevels.includes(intensity)) {
    throw new Error(`intensity 仅支持 ${allowedIntensityLevels.join(" / ")}`)
  }

  return intensity
}

function normalizeFamilies(value) {
  const rawValues = Array.isArray(value) ? value : [value]
  const families = uniqueStrings(rawValues)

  if (families.length === 0) {
    throw new Error("family 为必填项")
  }

  if (families.length > 2) {
    throw new Error("family 最多支持 2 个香型")
  }

  families.forEach((family) => {
    if (!allowedFamilies.includes(family)) {
      throw new Error(`family 仅支持 ${allowedFamilies.join(" / ")}`)
    }
  })

  return families
}

function normalizePerfumeRecord(record) {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    throw new Error("单条香水数据必须是对象")
  }

  validateRequiredField(record, "brand")
  validateRequiredField(record, "name")
  validateRequiredField(record, "marketType")
  validateRequiredField(record, "description")

  const brand = normalizeString(record.brand)
  const name = normalizeString(record.name)
  const family = normalizeFamilies(record.family)
  const marketType = normalizeMarketType(record.marketType)
  const intensity = normalizeIntensity(record.intensity)
  const description = normalizeString(record.description)
  const perfumer = normalizeString(record.perfumer)
  const aliases = uniqueStrings(record.aliases)
  const reviewTags = uniqueStrings(record.derived?.reviewTags)
  const scenes = uniqueStrings(record.derived?.scenes)
  const seasons = uniqueStrings(record.derived?.seasons)
  const notes = normalizeNotes(record.notes)
  const source = normalizeSource(record.source)
  const quality = normalizeQuality(record.quality)

  const releaseYear = Number(record.releaseYear)
  if (!Number.isInteger(releaseYear) || releaseYear < 1800 || releaseYear > 2100) {
    throw new Error("releaseYear 必须是 1800-2100 之间的整数")
  }

  const id = normalizeString(record.id) || `${slugify(brand)}-${slugify(name)}`

  return {
    id,
    brand,
    name,
    aliases,
    perfumer,
    releaseYear,
    family,
    marketType,
    intensity,
    notes,
    description,
    derived: {
      reviewTags,
      scenes,
      seasons
    },
    source,
    quality
  }
}

function toMiniProgramPerfume(record) {
  const normalized = normalizePerfumeRecord(record)

  return {
    id: normalized.id,
    name: normalized.name,
    brand: normalized.brand,
    family: normalized.family[0],
    families: normalized.family,
    marketType: normalized.marketType,
    intensity: normalized.intensity,
    topNotes: normalized.notes.top,
    middleNotes: normalized.notes.middle,
    baseNotes: normalized.notes.base,
    reviewTags: normalized.derived.reviewTags,
    season: normalized.derived.seasons,
    scenes: normalized.derived.scenes,
    description: normalized.description,
    perfumer: normalized.perfumer,
    releaseYear: normalized.releaseYear,
    aliases: normalized.aliases,
    source: normalized.source,
    confidence: normalized.quality.confidence,
    reviewed: normalized.quality.reviewed
  }
}

function validatePerfumeFile(filePath) {
  const absolutePath = path.resolve(filePath)
  const raw = JSON.parse(fs.readFileSync(absolutePath, "utf8"))

  if (!Array.isArray(raw)) {
    throw new Error("导入文件顶层必须是数组")
  }

  const transformed = raw.map((record) => toMiniProgramPerfume(record))

  return {
    filePath: absolutePath,
    count: transformed.length,
    transformed
  }
}

if (require.main === module) {
  const targetPath = process.argv[2] || path.join(process.cwd(), "data", "perfume-import-template.json")
  const result = validatePerfumeFile(targetPath)
  console.log(`已校验 ${result.count} 条香水数据`)
  console.log(`文件路径: ${result.filePath}`)
}

module.exports = {
  normalizePerfumeRecord,
  toMiniProgramPerfume,
  validatePerfumeFile
}
