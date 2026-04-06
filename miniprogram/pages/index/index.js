const app = getApp()
const {
  perfumes,
  familyLibrary,
  allNotesLibrary,
  reviewTagLibrary,
  brandLibrary,
  perfumeNamesLibrary
} = require("../../data/perfumes")
const { recommendPerfumes } = require("../../utils/recommend")

const featuredSimilarNames = [
  "Do Son",
  "Chance Eau Fraîche",
  "Libre",
  "Santal 33",
  "Wood Sage & Sea Salt",
  "Baccarat Rouge 540",
  "Marrakech Intense",
  "Flora Gorgeous Gardenia",
  "No.5 Eau de Parfum",
  "Coco Mademoiselle",
  "Chance Eau Tendre",
  "J'adore",
  "Miss Dior Eau de Parfum",
  "Sauvage",
  "Fahrenheit",
  "Hypnotic Poison",
  "Bloom",
  "Her"
]

function normalizeText(value) {
  return String(value || "").trim().toLowerCase()
}

function buildOptionItems(values) {
  return (values || []).map((value) => ({
    value,
    label: value,
    searchText: normalizeText(value)
  }))
}

function findChineseAlias(aliases) {
  return (aliases || []).find((alias) => /[\u4e00-\u9fff]/.test(alias)) || ""
}

function getPerfumeFamilies(perfume) {
  return Array.isArray(perfume.families) && perfume.families.length > 0
    ? perfume.families
    : [perfume.family].filter(Boolean)
}

const familyItems = buildOptionItems(familyLibrary)
const noteItems = buildOptionItems(allNotesLibrary)
const styleItems = buildOptionItems(reviewTagLibrary)
const brandItems = buildOptionItems(brandLibrary)
const similarItems = (perfumes || []).map((perfume) => {
  const cnAlias = findChineseAlias(perfume.aliases)
  const label = cnAlias ? `${perfume.name} / ${cnAlias}` : perfume.name
  const searchText = normalizeText(`${perfume.name} ${cnAlias} ${(perfume.aliases || []).join(" ")}`)
  return {
    value: perfume.name,
    label,
    searchText
  }
})

function buildCountMap(getValues) {
  const map = new Map()
  ;(perfumes || []).forEach((perfume) => {
    getValues(perfume).forEach((value) => {
      if (!value) return
      map.set(value, (map.get(value) || 0) + 1)
    })
  })
  return map
}

const brandCounts = buildCountMap((perfume) => [perfume.brand])
const familyCounts = buildCountMap((perfume) => getPerfumeFamilies(perfume))
const styleCounts = buildCountMap((perfume) => perfume.reviewTags || [])
const noteCounts = buildCountMap((perfume) => [
  ...(perfume.topNotes || []),
  ...(perfume.middleNotes || []),
  ...(perfume.baseNotes || [])
])

function byCountThenLabel(countMap) {
  return (a, b) => {
    const diff = (countMap.get(b.value) || 0) - (countMap.get(a.value) || 0)
    if (diff !== 0) return diff
    return String(a.label).localeCompare(String(b.label))
  }
}

function getHotOptionsForKey(key, limit) {
  const size = limit || 18
  if (key === "brand") {
    return brandItems.slice().sort(byCountThenLabel(brandCounts)).slice(0, size)
  }
  if (key === "family") {
    return familyItems.slice().sort(byCountThenLabel(familyCounts)).slice(0, size)
  }
  if (key === "style") {
    return styleItems.slice().sort(byCountThenLabel(styleCounts)).slice(0, size)
  }
  if (key === "note") {
    return noteItems.slice().sort(byCountThenLabel(noteCounts)).slice(0, size)
  }
  if (key === "similar") {
    const featured = featuredSimilarNames
      .map((name) => similarItems.find((item) => item.value === name))
      .filter(Boolean)
    return featured.slice(0, size)
  }
  return []
}

function buildOptions(sourceItems, query, limit) {
  const normalizedQuery = normalizeText(query)
  const filtered = normalizedQuery
    ? sourceItems.filter((item) => item.searchText.includes(normalizedQuery))
    : sourceItems

  return filtered.slice(0, limit)
}

function addUnique(list, value) {
  if (!value) {
    return list
  }
  return list.includes(value) ? list : list.concat(value)
}

function toggleValue(list, value) {
  if (list.includes(value)) {
    return list.filter((item) => item !== value)
  }
  return list.concat(value)
}

function toggleSimilarItems(list, picked) {
  const index = list.findIndex((item) => item.value === picked.value)
  if (index >= 0) {
    return list.filter((item) => item.value !== picked.value)
  }
  return list.concat(picked)
}

function removeItem(list, value) {
  return list.filter((item) => item !== value)
}

function getConfig(key) {
  const configs = {
    family: { label: "香型", source: familyItems, selectedField: "selectedFamilies", summaryField: "familySummary" },
    note: { label: "香调", source: noteItems, selectedField: "selectedNotes", summaryField: "noteSummary" },
    style: { label: "风格", source: styleItems, selectedField: "selectedStyles", summaryField: "styleSummary" },
    brand: { label: "品牌", source: brandItems, selectedField: "selectedBrands", summaryField: "brandSummary" },
    similar: { label: "香水", source: similarItems, selectedField: "selectedSimilarItems", summaryField: "similarSummary" }
  }

  return configs[key]
}

function buildSummary(selected) {
  if (!selected || selected.length === 0) {
    return "请选择"
  }

  if (selected.length === 1) {
    return selected[0]
  }

  const head = selected.slice(0, 2).join("、")
  return `${head}等(${selected.length})`
}

function buildHighlightNodes(value, query) {
  const text = String(value || "")
  const normalizedQuery = String(query || "").trim()
  if (!normalizedQuery) {
    return [{ type: "text", text }]
  }

  const index = text.toLowerCase().indexOf(normalizedQuery.toLowerCase())
  if (index === -1) {
    return [{ type: "text", text }]
  }

  const before = text.slice(0, index)
  const hit = text.slice(index, index + normalizedQuery.length)
  const after = text.slice(index + normalizedQuery.length)

  const nodes = []
  if (before) nodes.push({ type: "text", text: before })
  nodes.push({
    name: "span",
    attrs: { style: "color:#ff3b30;" },
    children: [{ type: "text", text: hit }]
  })
  if (after) nodes.push({ type: "text", text: after })

  return nodes
}

Page({
  data: {
    familyLibrary,
    allNotesLibrary,
    reviewTagLibrary,
    brandLibrary,
    perfumeNamesLibrary,

    familySummary: "请选择",
    noteSummary: "请选择",
    styleSummary: "请选择",
    brandSummary: "请选择",
    similarSummary: "请选择",

    selectedFamilies: [],
    selectedNotes: [],
    selectedStyles: [],
    selectedBrands: [],
    selectedSimilarItems: [],

    activePanelKey: "",
    panelQuery: "",
    panelPlaceholder: "输入关键词",
    panelHotOptions: [],
    panelRenderOptions: [],
    panelSelectedValues: []
  },

  openSelector(event) {
    const { key } = event.currentTarget.dataset
    const config = getConfig(key)
    if (!config) {
      return
    }

    const selectedValues = key === "similar"
      ? (this.data.selectedSimilarItems || []).map((item) => item.value)
      : (this.data[config.selectedField] || [])

    const nextKey = this.data.activePanelKey === key ? "" : key
    if (!nextKey) {
      this.setData({
        activePanelKey: "",
        panelQuery: "",
        panelPlaceholder: "输入关键词",
        panelHotOptions: [],
        panelRenderOptions: [],
        panelSelectedValues: []
      })
      return
    }

    this.setData({
      activePanelKey: key,
      panelQuery: "",
      panelPlaceholder: `搜索${config.label}`,
      panelHotOptions: getHotOptionsForKey(key, 18),
      panelRenderOptions: [],
      panelSelectedValues: selectedValues
    })
  },

  closeSelector() {
    this.setData({
      activePanelKey: "",
      panelQuery: "",
      panelPlaceholder: "输入关键词",
      panelHotOptions: [],
      panelRenderOptions: [],
      panelSelectedValues: []
    })
  },

  handleSelectorInput(event) {
    const query = event.detail.value
    const config = getConfig(this.data.activePanelKey)
    if (!config) {
      return
    }

    const selectedValues = this.data.panelSelectedValues || []
    const options = buildOptions(config.source, query, 50)
    const render = options.map((item) => ({
      value: item.value,
      label: item.label,
      nodes: buildHighlightNodes(item.label, query),
      selected: selectedValues.includes(item.value)
    }))

    this.setData({
      panelQuery: query,
      panelRenderOptions: render
    })
  },

  handleSelectorPick(event) {
    const { value, label } = event.currentTarget.dataset
    const config = getConfig(this.data.activePanelKey)
    if (!config) {
      return
    }

    const picked = { value, label }
    const isSimilar = this.data.activePanelKey === "similar"
    const nextSelected = isSimilar
      ? toggleSimilarItems(this.data.selectedSimilarItems || [], picked)
      : toggleValue(this.data[config.selectedField] || [], value)

    const nextValues = isSimilar
      ? nextSelected.map((item) => item.value)
      : nextSelected

    const nextSummary = isSimilar
      ? buildSummary(nextSelected.map((item) => item.label))
      : buildSummary(nextSelected)

    const patch = {
      [config.selectedField]: nextSelected,
      [config.summaryField]: nextSummary,
      panelSelectedValues: nextValues
    }

    if (this.data.panelQuery) {
      patch.panelRenderOptions = (this.data.panelRenderOptions || []).map((entry) => ({
        ...entry,
        selected: nextValues.includes(entry.value)
      }))
    }

    this.setData(patch)
  },

  handleRemoveSelected(event) {
    const { key, item } = event.currentTarget.dataset
    const config = getConfig(key)
    if (!config) {
      return
    }

    if (key === "similar") {
      const nextSelected = (this.data.selectedSimilarItems || []).filter((entry) => entry.value !== item)
      this.setData({
        selectedSimilarItems: nextSelected,
        similarSummary: buildSummary(nextSelected.map((entry) => entry.label)),
        panelSelectedValues: nextSelected.map((entry) => entry.value)
      })
      return
    }

    const nextSelected = removeItem(this.data[config.selectedField], item)
    this.setData({
      [config.selectedField]: nextSelected,
      [config.summaryField]: buildSummary(nextSelected),
      panelSelectedValues: nextSelected
    })
  },

  handleRecommend() {
    const preference = {
      families: this.data.selectedFamilies,
      notes: this.data.selectedNotes,
      styles: this.data.selectedStyles,
      brands: this.data.selectedBrands,
      similar: (this.data.selectedSimilarItems || []).map((item) => item.value)
    }

    const recommendations = recommendPerfumes(preference)

    app.globalData.latestResult = {
      preference,
      recommendations
    }

    wx.navigateTo({
      url: "/pages/result/result"
    })
  }
})
