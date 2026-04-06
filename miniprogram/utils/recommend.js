const { perfumes } = require("../data/perfumes")

function unique(items) {
  return Array.from(new Set(items.filter(Boolean)))
}

function getPerfumeFamilies(perfume) {
  return Array.isArray(perfume.families) && perfume.families.length > 0
    ? perfume.families
    : [perfume.family].filter(Boolean)
}

function recommendPerfumes(preference, sourcePerfumes = perfumes) {
  const selectedFamilies = preference.families || []
  const selectedNotes = preference.notes || []
  const selectedStyles = preference.styles || []
  const selectedBrands = preference.brands || []
  const selectedSimilar = preference.similar || []

  const hasAnyStrictFilter =
    selectedFamilies.length > 0 ||
    selectedBrands.length > 0 ||
    selectedStyles.length > 0 ||
    selectedNotes.length > 0

  function matchesAnyCategory(perfume) {
    if (!hasAnyStrictFilter) {
      return true
    }

    const perfumeFamilies = getPerfumeFamilies(perfume)
    if (selectedFamilies.length > 0 && selectedFamilies.some((family) => perfumeFamilies.includes(family))) {
      return true
    }
    if (selectedBrands.length > 0 && selectedBrands.includes(perfume.brand)) {
      return true
    }
    if (selectedStyles.length > 0) {
      const hasStyle = selectedStyles.some(style => perfume.reviewTags.includes(style))
      if (hasStyle) return true
    }
    if (selectedNotes.length > 0) {
      const allNotes = [...perfume.topNotes, ...perfume.middleNotes, ...perfume.baseNotes]
      const hasNote = selectedNotes.some(note => allNotes.includes(note))
      if (hasNote) return true
    }
    return false
  }

  // Strict Filtering (AND logic between categories, OR logic within category)
  let results = sourcePerfumes.filter((perfume) => {
    const perfumeFamilies = getPerfumeFamilies(perfume)
    if (selectedFamilies.length > 0 && !selectedFamilies.some((family) => perfumeFamilies.includes(family))) {
      return false
    }
    if (selectedBrands.length > 0 && !selectedBrands.includes(perfume.brand)) {
      return false
    }
    if (selectedStyles.length > 0) {
      const hasStyle = selectedStyles.some(style => perfume.reviewTags.includes(style))
      if (!hasStyle) return false
    }
    if (selectedNotes.length > 0) {
      const allNotes = [...perfume.topNotes, ...perfume.middleNotes, ...perfume.baseNotes]
      const hasNote = selectedNotes.some(note => allNotes.includes(note))
      if (!hasNote) return false
    }
    return true
  })

  if (hasAnyStrictFilter && results.length === 0) {
    results = sourcePerfumes.filter(matchesAnyCategory)
  }

  // Scoring & Generating Reasons
  results = results.map((perfume) => {
    let reasons = []
    let score = 0
    const perfumeFamilies = getPerfumeFamilies(perfume)

    const matchedFamilies = selectedFamilies.filter((family) => perfumeFamilies.includes(family))
    if (matchedFamilies.length > 0) {
      reasons.push(`香型吻合 (${matchedFamilies.join("、")})`)
      score += matchedFamilies.length * 10
    }

    if (selectedBrands.includes(perfume.brand)) {
      reasons.push(`品牌吻合 (${perfume.brand})`)
      score += 10
    }

    const matchedStyles = selectedStyles.filter(style => perfume.reviewTags.includes(style))
    if (matchedStyles.length > 0) {
      reasons.push(`风格偏好 (${matchedStyles.join('、')})`)
      score += matchedStyles.length * 5
    }

    const allNotes = [...perfume.topNotes, ...perfume.middleNotes, ...perfume.baseNotes]
    const matchedNotes = selectedNotes.filter(note => allNotes.includes(note))
    if (matchedNotes.length > 0) {
      reasons.push(`香调命中 (${matchedNotes.join('、')})`)
      score += matchedNotes.length * 5
    }

    if (selectedSimilar.length > 0) {
      const similarPerfumesData = sourcePerfumes.filter(p => selectedSimilar.includes(p.name))
      similarPerfumesData.forEach(sim => {
        if (sim.name === perfume.name) return
        const similarFamilies = getPerfumeFamilies(sim)
        const overlappingFamilies = perfumeFamilies.filter((family) => similarFamilies.includes(family))
        if (overlappingFamilies.length > 0) {
          score += 15
          reasons.push(`与 ${sim.name} 同属${overlappingFamilies.join("、")}`)
        }
        const simNotes = [...sim.topNotes, ...sim.middleNotes, ...sim.baseNotes]
        const overlap = allNotes.filter(n => simNotes.includes(n))
        if (overlap.length >= 2) {
          score += overlap.length * 5
          reasons.push(`与 ${sim.name} 气味相似`)
        }
      })
    }

    // Fallback reason if no specific filters were selected
    if (reasons.length === 0 && perfume.reviewTags.length > 0) {
      reasons.push(perfume.reviewTags[0])
    }

    return {
      ...perfume,
      score,
      reasons: unique(reasons).slice(0, 3)
    }
  })

  // Sort by score
  results.sort((a, b) => b.score - a.score || (b.rating || 0) - (a.rating || 0))

  return results.slice(0, 10)
}

module.exports = {
  recommendPerfumes
}
