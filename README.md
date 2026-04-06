# 香水推荐小程序

这是一个可直接导入微信开发者工具的香水推荐小程序示例，围绕香型、香调、风格、品牌和类似香水做个性化推荐。

## 功能

- 多选香型、香调、风格、品牌与类似香水
- 基于多维筛选输出严格匹配的推荐结果
- 展示前中后调、评论关键词、香型与商业香/沙龙香分类
- 支持真实香水数据的导入模板与校验脚本

## 项目结构

- `miniprogram/pages/index` 偏好选择页
- `miniprogram/pages/result` 推荐结果页
- `miniprogram/data/perfumes.js` 香水数据与可选标签
- `data/perfume-field-dictionary.json` 字段字典
- `data/perfume-import-template.json` 导入模板
- `scripts/perfume-data.js` 数据校验与结构映射脚本
- `scripts/clean-perfume-aliases.js` 香水别名清洗脚本
- `scripts/clean-perfume-names.js` 香水名称清洗脚本
- `scripts/translate-notes-to-zh.js` 香调中文化脚本
- `scripts/clean-perfume-template.js` 数据清洗脚本
- `scripts/append-high-value-perfumes.js` 高价值香水批量补充脚本
- `scripts/refine-added-perfumes.js` 新增批次高价值香水精修脚本
- `scripts/sync-perfumes-data.js` 模板到小程序数据同步脚本
- `docs/perfume-data-cleaning-sop.md` 数据清洗 SOP
- `miniprogram/utils/recommend.js` 推荐算法
- `tests/recommend.test.js` 推荐逻辑测试
- `tests/perfume-data.test.js` 数据模板测试

## 本地验证

```bash
npm test
npm run clean:aliases
npm run clean:names
npm run translate:notes
npm run append:high-value
npm run refine:added
npm run clean:data
npm run sync:data
npm run validate:data
```

## 真实香水数据导入

1. 按 [perfume-field-dictionary.json](file:///Users/didi/Documents/trae_projects/data/perfume-field-dictionary.json) 准备字段
2. 参考 [perfume-import-template.json](file:///Users/didi/Documents/trae_projects/data/perfume-import-template.json) 填充真实香水数据，并补充 `marketType` 字段为“商业香”或“沙龙香”
3. 如需继续批量补充高价值香水，运行 `npm run append:high-value`
4. 如需清洗别名中的品牌重复、脏标题和无效别名，运行 `npm run clean:aliases`
5. 如需清洗名称中的品牌重复、年份和异常后缀，运行 `npm run clean:names`
6. 如需将英文香调统一翻译为中文，运行 `npm run translate:notes`
7. 如需去除 `复合香调`、`木质香调`、`绿色香调` 等抽象占位词并恢复具体中文香材，运行 `npm run repair:notes`
8. 如需重做“新增批次 100 条”的高价值筛选与精修，运行 `npm run refine:added`
9. 如需按统一规则补标签、补描述、补来源状态，运行 `npm run clean:data`
10. 运行 `npm run validate:data` 校验模板
11. 通过后运行 `npm run sync:data` 映射到当前小程序使用的 `miniprogram/data/perfumes.js` 结构

## intensity 标准

- `1`：贴肤很轻，适合近距离闻香、低存在感场景
- `2`：偏轻清爽，适合春夏、办公室、日常通勤
- `3`：中等平衡，闻感清晰但不过分张扬，适合大多数日常场景
- `4`：明显扩散，存在感较强，适合聚会、夜间或秋冬
- `5`：强烈浓郁，留香和扩散都最强，适合晚宴或重口味偏好

## 在微信开发者工具中运行

1. 打开微信开发者工具
2. 选择导入项目
3. 项目目录选择当前仓库根目录
4. AppID 可先使用测试号或游客模式
5. 编译后即可体验推荐流程

## 后续可扩展方向

- 接入真实香水数据库和用户评论
- 引入用户画像与收藏历史
- 增加问答式推荐流程和分享卡片
- 对推荐结果加入协同过滤或向量召回
