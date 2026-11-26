# 类型缺陷报告（实现侧）

这个目录是 **Coding Agent 与 Type Workshop 之间的反馈通道**。

## 规则

1. **不要修改 `packages/contracts/`**。契约已用 sha256 锁定，
   `npm run check:contracts` 会发现任何改动并失败。
2. 发现类型问题就在这里新建一份报告：`YYYYMMDD-<slug>.md`。
3. 报告写完后不要自行改类型；由 Workshop triage 后统一升版本。
4. 严重度为 `blocker` 时，可在报告里申请临时版本。

## 命名示例

```
reports/20261203-sale-coupon-field.md
reports/20261210-fresh-shelf-life-nullable.md
```

## 模板

见 [`TEMPLATE.md`](./TEMPLATE.md)。

## 你会收到的回信

Workshop 会在报告的「Workshop 回填」区写下结论
（accepted / rejected / deferred）、类型版本与迁移方式。
