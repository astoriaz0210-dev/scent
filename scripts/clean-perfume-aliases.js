const fs = require("node:fs")
const path = require("node:path")

const manualAliasOverrides = {
  "diptyque-do-son": ["杜桑"],
  "chanel-chance-eau-fraiche": ["邂逅清新"],
  "ysl-libre": ["自由之水"],
  "le-labo-santal-33": ["檀道33"],
  "jo-malone-wood-sage-sea-salt": ["鼠尾草与海盐"],
  "aesop-marrakech-intense": ["马拉喀什"],
  "gucci-flora-gorgeous-gardenia": ["花悦栀子", "Flora Gorgeous Gardenia"],
  "p009-chanel-no-5": ["香奈儿五号", "N°5"],
  "p010-chanel-coco-mademoiselle": ["可可小姐"],
  "p011-chanel-chance-eau-tendre": ["粉邂逅", "Chance Eau Tendre"],
  "p012-dior-jadore": ["迪奥真我"],
  "p013-dior-miss-dior": ["迪奥小姐"],
  "p014-dior-sauvage": ["旷野"],
  "p015-dior-fahrenheit": ["华氏"],
  "p016-dior-hypnotic-poison": ["红毒"],
  "p017-gucci-bloom": ["古驰绽放"],
  "p020-ysl-black-opium": ["黑鸦片"],
  "p021-ysl-mon-paris": ["反转巴黎"],
  "p022-armani-si": ["阿玛尼挚爱"],
  "p023-armani-my-way": ["阿玛尼自我无界"],
  "p024-armani-acqua-di-gioia": ["寄情水女士"],
  "p025-armani-acqua-di-gio": ["寄情水男士"],
  "p026-armani-acqua-di-gio-profondo": ["寄情水深邃版"],
  "p027-versace-eros-pour-femme": ["范思哲爱神女士"],
  "p028-versace-dylan-blue": ["范思哲狄伦蓝调"],
  "p029-versace-bright-crystal": ["晶钻"],
  "p030-tom-ford-lost-cherry": ["失落樱桃"],
  "maison-francis-kurkdjian-maison-francis-kurkdjian-2022-eau-de-parfum": ["724"],
  "issey-miyake-a-drop-d-issey-issey-miyake-2021-eau-de-parfum": ["A Drop d'Issey"],
  "byredo-inez-vinoodh-byredo-2013-eau-de-parfum": ["Inez & Vinoodh", "1996"],
  "chanel-rue-cambon-chanel-2007-eau-de-toilette": ["31 Rue Cambon"],
  "chanel-chanel-2012-eau-de-toilette": ["1932"],
  "issey-miyake-a-drop-d-issey-issey-miyake-2022-eau-de-parfum-fra-che": ["A Drop d'Issey"],
  "chanel-rue-cambon-chanel-2016-eau-de-parfum": ["31 Rue Cambon"],
  "chanel-chanel-2016-eau-de-parfum": ["1932"],
  "kenzo-40-pm-in-madagascar": ["5:40 PM in Madagascar"],
  "kenzo-10-am-in-sicilia": ["10:10 AM in Sicilia"],
  "kenzo-15-am-in-bali": ["7:15 AM in Bali"],
  "chanel-chanel-2014-parfum": ["1932"],
  "byredo-inez-vinoodh-byredo-hair-perfume": ["Inez & Vinoodh"],
  "4711-x-hanna-artist-edition-2023": ["Hanna Artist Edition"],
  "maison-francis-kurkdjian-la-rose-maison-francis-kurkdjian-2014-eau-de-parfum": ["À la Rose"],
  "kilian-a-taste-of-heaven-absinthe-verte-kilian-2007-perfume": ["A Taste of Heaven Absinthe Verte"],
  "lanc-me-de-lanc-me-lanc-me-1969-eau-de-toilette": ["Ô de Lancôme"],
  "kenzo-by": ["Peace by Kenzo"],
  "kilian-a-taste-of-heaven-absinthe-verte-kilian-solid-perfume": ["A Taste of Heaven Absinthe Verte"],
  "kenzo-a-sent-beau-kenzo-kenzo-1988-eau-de-toilette": ["Ça Sent Beau"],
  "kenzo-a-sent-beau-kenzo-kenzo-1988-eau-de-parfum": ["Ça Sent Beau"],
  "maison-francis-kurkdjian-la-rose-maison-francis-kurkdjian-extrait-de-parfum": ["À la Rose"],
  "maison-francis-kurkdjian-la-rose-maison-francis-kurkdjian-brume-cheveux": ["À la Rose"],
  "lanc-me-de-lanc-me-lanc-me-eau-fra-che": ["Ô de Lancôme"],
  "chanel-go-ste-chanel-1992-cologne-concentr-e": ["Égoïste"],
  "chanel-go-ste-chanel-1990-lotion-apr-s-rasage": ["Égoïste"],
  "chanel-go-ste-chanel-1990-eau-de-toilette": ["Égoïste"],
  "4711-acqua-colonia-pink-pepper-grapefruit-4711-body-spray": ["Acqua Colonia Pink Pepper & Grapefruit"],
  "4711-acqua-colonia-lime-nutmeg-4711-body-spray": ["Acqua Colonia Lime & Nutmeg"],
  "4711-acqua-colonia-lime-nutmeg-4711-eau-de-cologne": ["Acqua Colonia Lime & Nutmeg"],
  "giorgio-armani-acqua-di-gi-profondo-giorgio-armani-2020-eau-de-parfum": ["Acqua di Giò Profondo"],
  "giorgio-armani-acqua-di-gi-parfum": ["Acqua di Giò"],
  "giorgio-armani-acqua-di-gi-profondo-parfum": ["Acqua di Giò Profondo"],
  "giorgio-armani-acqua-di-gi-profumo-giorgio-armani-2015-parfum": ["Acqua di Giò Profumo"],
  "giorgio-armani-acqua-di-gioia-giorgio-armani-2010-eau-de-parfum": ["Acqua di Gioia"],
  "giorgio-armani-acqua-di-gioia-giorgio-armani-2014-eau-de-toilette": ["Acqua di Gioia"],
  "giorgio-armani-acqua-di-gioia-giorgio-armani-2013-eau-fra-che": ["Acqua di Gioia"],
  "giorgio-armani-acqua-di-gi-profondo-giorgio-armani-2024-eau-de-parfum": ["Acqua di Giò Profondo"]
}

const concentrationPattern = /\b(?:eau de parfum fra[iî]che|eau fra[iî]che|eau de parfum|eau de toilette|extrait de parfum|solid perfume|hair perfume|body spray|eau de cologne|cologne concentr[eé]e|lotion apr[eè]s rasage|brume cheveux|parfum|perfume|cologne)\b/gi

function uniqueStrings(values) {
  return Array.from(
    new Set(
      (Array.isArray(values) ? values : [])
        .map((value) => String(value || "").trim())
        .filter(Boolean)
    )
  )
}

function normalizeWhitespace(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .replace(/\s+&\s+/g, " & ")
    .trim()
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function stripBrand(alias, brand) {
  const brandText = String(brand || "").trim()
  if (!brandText) {
    return alias
  }

  let result = alias
  const brandPattern = new RegExp(`\\b${escapeRegExp(brandText)}\\b`, "gi")
  result = result.replace(brandPattern, " ")
  result = result.replace(new RegExp(`\\bby\\s+${escapeRegExp(brandText)}\\b`, "gi"), " ")
  return normalizeWhitespace(result)
}

function stripYear(alias) {
  return normalizeWhitespace(alias.replace(/\b(19|20)\d{2}\b/g, " "))
}

function stripConcentration(alias) {
  return normalizeWhitespace(alias.replace(concentrationPattern, " "))
}

function trimNoise(alias) {
  return normalizeWhitespace(
    alias
      .replace(/^[^\p{L}\p{N}]+/gu, "")
      .replace(/[^\p{L}\p{N})]+$/gu, "")
      .replace(/\(\s*\)/g, "")
  )
}

function shortName(name) {
  return trimNoise(stripConcentration(normalizeWhitespace(name)).replace(/\s*\((19|20)\d{2}\)\s*/g, " "))
}

function cleanAlias(alias, record) {
  let value = normalizeWhitespace(alias)
  if (!value) {
    return null
  }

  const hasChinese = /[\u4e00-\u9fff]/.test(value)

  if (!hasChinese) {
    value = stripBrand(value, record.brand)
    value = stripYear(value)
    value = stripConcentration(value)
  } else {
    const brandPrefix = new RegExp(`^${escapeRegExp(record.brand)}\\s+`, "i")
    value = normalizeWhitespace(value.replace(brandPrefix, ""))
  }

  value = trimNoise(value)

  if (!value || value.length < 2) {
    return null
  }

  if (normalizeWhitespace(value).toLowerCase() === normalizeWhitespace(record.name).toLowerCase()) {
    return null
  }

  if (value.toLowerCase() === shortName(record.name).toLowerCase() && shortName(record.name).toLowerCase() === normalizeWhitespace(record.name).toLowerCase()) {
    return null
  }

  return value
}

function cleanRecord(record) {
  if (manualAliasOverrides[record.id]) {
    return {
      ...record,
      aliases: uniqueStrings(manualAliasOverrides[record.id]).filter(
        (alias) => normalizeWhitespace(alias).toLowerCase() !== normalizeWhitespace(record.name).toLowerCase()
      )
    }
  }

  const cleanedAliases = uniqueStrings(
    (record.aliases || [])
      .map((alias) => cleanAlias(alias, record))
      .filter(Boolean)
  )

  const generatedShortAlias = shortName(record.name)
  const shouldAddShortAlias =
    generatedShortAlias &&
    generatedShortAlias.toLowerCase() !== normalizeWhitespace(record.name).toLowerCase() &&
    /eau de parfum|eau de toilette|parfum|fraîche|fraiche|extrait|cologne|\(\d{4}\)/i.test(record.name)

  const finalAliases = uniqueStrings([
    ...cleanedAliases,
    ...(shouldAddShortAlias ? [generatedShortAlias] : [])
  ]).filter((alias) => normalizeWhitespace(alias).toLowerCase() !== normalizeWhitespace(record.name).toLowerCase())

  return {
    ...record,
    aliases: finalAliases
  }
}

function cleanPerfumeAliases() {
  const targetPath = path.join(process.cwd(), "data", "perfume-import-template.json")
  const records = JSON.parse(fs.readFileSync(targetPath, "utf8"))
  const cleaned = records.map(cleanRecord)

  fs.writeFileSync(targetPath, `${JSON.stringify(cleaned, null, 2)}\n`)
  return {
    count: cleaned.length,
    targetPath
  }
}

if (require.main === module) {
  const result = cleanPerfumeAliases()
  console.log(`已清洗 ${result.count} 条香水别名`)
  console.log(`文件路径: ${result.targetPath}`)
}

module.exports = {
  cleanPerfumeAliases
}
