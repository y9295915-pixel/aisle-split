# Aisle Split

An offline shopping list for English recipe lines. Keep fresh, canned and frozen ingredients separate, merge matching amounts and respect your own aisle assignments. Inspired by [Basketful #149](https://github.com/Milkstraw/Basketful/issues/149). Independent browser app. It does not connect to Basketful, modify its database or require an account.

## Use

Extract the ZIP with all files together and open **index.html** in Edge. No server or installation. Click **Try example** with an empty input, or paste one ingredient per line and choose **Group by aisle**. Use Quick add for an extra item. Hover over a row to see its source lines. Check off items or choose **Print list** to print or save a PDF.

For example, two chopped carrots stay in Produce. One can of carrots and two tins of carrots become three cans. A 14 oz can stays separate. Frozen and canned peas go to different aisles. A can of beer stays in Beverages.

Open **Customize your catalog** to edit the built-in list. Each line is an aisle, a preferred name and optional aliases separated by vertical bars. Use the aisle names shown in the app. For example:

```text
Produce | peaches | peach
Meat & Seafood | prawns | prawn
```

Only Produce, Meat & Seafood and Other can move to Frozen or Canned. Known pantry and beverage locations stay put. Forms are still separated within an aisle. Unknown plain ingredient names go to Other. Only catalog aliases are unified. Use the same name when entering unknown ingredients.

## Limits

- Use English, a leading positive quantity of up to five digits with up to three decimal places, and simple ingredient names. Examples include 1 cup frozen peas, 2 tins of corn and 1 (14 oz) can carrots. Can and tin are treated as equivalent. Unspecified cans are pooled. Enter sizes explicitly if they matter.
- No conversion between units. Unquantified items remain separate. Ambiguous inputs such as jars, slash fractions and mixed forms are flagged for review. This is a small rule set. Check the result before shopping, especially unusual phrasing.
- No persistence. Reloading loses edits. Manually editing the recipe or catalog clears check marks. Print before closing. Delete the extracted directory to uninstall.

## Verification

Run `node --test test.js` with Node 24. Run `python verify.py` with Python 3.11, Playwright and Edge for the browser tests. These are development tools only. Tests cover the published examples, a [size modifier scenario](https://github.com/Milkstraw/Basketful/blob/3c5bb01d5db211face647db42ef5950013ebb1a2/src/lib/ingredients/merge.test.ts), 450 generated inputs, manual review, invalid catalogs, quick add, safe text rendering, 375px width and printing. MIT license. No third-party code or data files bundled.

## 中文说明

这是独立的离线英文购物清单工具。完整解压后用 Edge 打开 **index.html**。点击 Try example 体验示例。也可以每行输入一种英文食材，点击 Group by aisle 按货架分类。Quick add 可快速添加，Print list 可打印或另存 PDF。

鲜品、冷冻品、罐装品分开计量。相同单位和包装规格才会相加。普通罐头和标明重量的罐头分开。Customize your catalog 可自定义货架、名称和别名，用竖线分隔。只有生鲜、肉类海鲜和其他类别可根据形态改分货架，饮料等已有分类会保留。

只解析简单英文，不自动换算单位。未填写数量的条目不合并。玻璃罐、斜杠分数等会进入 Review，请人工核对。页面不保存数据，手动修改原料或目录会清除勾选，关闭前请打印留存。无需安装，删除解压目录即可卸载。
