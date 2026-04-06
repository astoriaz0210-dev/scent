const fs = require("node:fs")
const path = require("node:path")

const { validatePerfumeFile } = require("./perfume-data")

function unique(items) {
  return Array.from(new Set(items.filter(Boolean)))
}

function formatJsValue(value) {
  return JSON.stringify(value, null, 2)
}

function buildPerfumesModule(perfumes) {
  const noteLibrary = {
    top: unique(perfumes.flatMap((perfume) => perfume.topNotes || [])),
    middle: unique(perfumes.flatMap((perfume) => perfume.middleNotes || [])),
    base: unique(perfumes.flatMap((perfume) => perfume.baseNotes || []))
  }

  const reviewTagLibrary = unique(perfumes.flatMap((perfume) => perfume.reviewTags || []))
  const familyLibrary = unique(perfumes.flatMap((perfume) => perfume.families || [perfume.family]))
  const brandLibrary = unique(perfumes.map((perfume) => perfume.brand))
  const allNotesLibrary = unique([
    ...noteLibrary.top,
    ...noteLibrary.middle,
    ...noteLibrary.base
  ])
  const perfumeNamesLibrary = perfumes.map((perfume) => perfume.name)

  return [
    `const perfumes = ${formatJsValue(perfumes)}`,
    ``,
    `const noteLibrary = ${formatJsValue(noteLibrary)}`,
    ``,
    `const reviewTagLibrary = ${formatJsValue(reviewTagLibrary)}`,
    ``,
    `const familyLibrary = ${formatJsValue(familyLibrary)}`,
    ``,
    `const brandLibrary = ${formatJsValue(brandLibrary)}`,
    ``,
    `const allNotesLibrary = ${formatJsValue(allNotesLibrary)}`,
    ``,
    `const perfumeNamesLibrary = ${formatJsValue(perfumeNamesLibrary)}`,
    ``,
    `module.exports = {`,
    `  perfumes,`,
    `  noteLibrary,`,
    `  reviewTagLibrary,`,
    `  familyLibrary,`,
    `  brandLibrary,`,
    `  allNotesLibrary,`,
    `  perfumeNamesLibrary`,
    `}`,
    ``
  ].join("\n")
}

function syncPerfumesData() {
  const templatePath = path.join(process.cwd(), "data", "perfume-import-template.json")
  const targetPath = path.join(process.cwd(), "miniprogram", "data", "perfumes.js")
  const { transformed } = validatePerfumeFile(templatePath)
  const moduleContent = buildPerfumesModule(transformed)

  fs.writeFileSync(targetPath, moduleContent)
  return {
    count: transformed.length,
    targetPath
  }
}

if (require.main === module) {
  const result = syncPerfumesData()
  console.log(`已同步 ${result.count} 条香水到小程序数据文件`)
  console.log(`文件路径: ${result.targetPath}`)
}

module.exports = {
  syncPerfumesData
}
