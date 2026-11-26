# Sim Supermarket · 类型契约

版本：v0.1.0 ｜ 生成：Type Workshop（round-1）｜ 日期：2026-11-26

> 本文档面向 **Coding Agent**。它说明「如何使用这份类型」，以及「哪些事不能做」。
> 它不是设计文档，是**使用条款**。

**类型项目位置**：`_composer/`（唯一交付物）
**过程记录**：`typeworkshop/`（你看不到，也不需要看）

---

## 0. 一分钟速读（给 Agent 的最小上下文）

- **项目是什么**：单店超市的进销存模拟 —— 进货、销售、库存、毛利、损耗，外加一个由外部新闻驱动的「世界」。
- **这份类型是什么**：纯类型宪法（10 个包、无业务实现），描述两个世界、单向墙、事件溯源与决策契约。
- **你要做什么**：在 `_composer/packages/` 下按类型实现业务逻辑；不要改 `contracts/`。
- **最关键的三条禁令**：
  1. **不许越墙** —— 超市世界不得 import `@sim/dataworld`，只能通过 `BusinessPulse` 接收外部影响。
  2. **不许读审计字段** —— `_provenance` / `_source` / `_trace` 只写不读。
  3. **不许改契约** —— `packages/contracts/` 由 sha256 锁定；发现缺陷写 `reports/`。

---

## 1. 类型结构地图

| 包 | 内容 | 你要不要动 |
|---|---|---|
| `@sim/contracts` | 跨墙契约：ID/单位/时间/`WorldPulse`/`BusinessPulse` | ❌ 只读 |
| `@sim/catalog` | 商品、分类、供应商、门店参数 | ✅ 可实现 |
| `@sim/commerce` | 采购、收货、销售、库存流水、价格、购物车、会员 | ✅ 可实现 |
| `@sim/world` | `WorldState` / `SimEvent` / `Decision` / `SimulationStep` | ⚠️ 按 §2 纪律 |
| `@sim/dataworld` | 新闻、Reading、Resolver、锚点、双模式 | ⚠️ 按 §2 纪律 |
| `@sim/agents` | 顾客/店长/客服 Agent、工具契约 | ✅ 可实现 |
| `@sim/view` / `@sim/vision` | 3D 布局、渲染视图、视觉识别 | ✅ 可实现 |
| `@sim/analytics` | 报表、KPI、查询、购物篮、预测 | ✅ 可实现 |
| `@sim/schemas` | Zod 边界校验 + parity 断言 | ✅ 按现有模式扩展 |
| `tests/type-tests.ts` | 编译期约束测试 | ❌ 不要改 |

---

## 2. 不可协商的纪律

### 2.1 单向墙

- Data World 只通过 `WorldPulse` / `BusinessPulse` 影响超市世界。
- 超市世界的类型中禁止出现 weather / geopolitical / redSea 等外部概念。
- 禁止从 `@sim/dataworld` 越界 import（`SimTime`、`CategoryCode` 也不行）。

反例（编译期就该失败）：

```ts
// ❌ 直接从世界拿新闻做决策
import type { NewsSignal } from '@sim/dataworld';

// ❌ 把带审计字段的原始脉冲传进模拟层
function step(pulse: WorldPulse) { /* ... */ }

// ✅ 唯一正确入口
function step(pulse: BusinessPulse) { /* ... */ }
```

机械校验：`npm run check:walls`（白名单见 `scripts/check-walls.mjs`）。

### 2.2 审计留痕

- 所有 `_` 前缀字段只写不读，禁止进入业务决策或特征集。

反例：

```ts
// ❌ 读模型版本做定价
if (pulse._provenance?.modelVersion === 'v2') raisePrice();

// ❌ 把来源塞进决策证据
const evidence = { kind: 'pulse', source: pulse._source };
```

`BusinessPulse` 在类型上就没有这些字段，所以正确写法不需要额外自觉。

### 2.3 Union 分支

- 禁止预留「当前无产出方」的分支（例如 `Magnitude.composite`）。
- 需要新分支时先写缺陷报告，由 Workshop 决定。
- 每个联合的每个分支都必须有 `kind` 判别字段。

反例：

```ts
// ❌ 预留但没有任何产出方
type Magnitude = ... | { kind: 'composite'; parts: number[] };

// ❌ 缺判别字段，导致无法收窄
type Reading = { kind: 'noise'; ... } | { signalId: string; ... };
```

### 2.4 数值纪律

- `Money` 是整数「分」，`Quantity` 是整数「千分之一单位」，`Grams` 是整数克。
- ID 是 branded 类型，禁止跨实体赋值。

反例：

```ts
const price: Money = 9.99;        // ❌ 浮点金额
const stock: Quantity = price;    // ❌ 量纲混用
const saleId: SaleId = skuId;     // ❌ 跨实体 ID
```

---

## 3. 已知的坑（Workshop 踩过，你别再踩）

| 坑 | 表现 | 正确做法 |
|---|---|---|
| 墙被穿透 | 把含 `_provenance` 的 `WorldPulse` 带进模拟层 | 用 `BusinessPulse` 栅栏 |
| 假预留 | 加了 `composite` 分支却没有产出方 | 不预留，先写报告 |
| 漏滞后 | `WorldPulse` 没有 `onset` | 用 `contracts/time.ts` 的 `Onset` |
| 联合不可辨识 | `signal` 分支漏 `kind: 'signal'` | 每个分支必须有判别字段 |
| 商品持有库存 | 把 `stock` 写回 `Product` | 库存走 `StockLedger`，商品只做主数据 |
| 浮点金额 | `Money` 用 `number` 存元 | 整数分，展示层再除 100 |
| 决策无证据 | 只记录「做了什么」，不记录「为什么」 | 用 `Decision.evidence`，且「不行动」也记录 |

---

## 4. 刻意留白（你可以提案，但不要擅自补）

| 留白 | 现状 | 你该怎么做 |
|---|---|---|
| `lag` 的具体数值与传播函数 | 只有 `Onset { delayMinutes, rampMinutes }` 形状 | 需要具体值 → 写报告 |
| 锚点刻度的版本化方式 | 常量 `strength-v1`，无迁移策略 | 只在 Data World 内部提案 |
| KPI 口径变更流程 | `KpiDefinition.version` 已留位，未定审批 | 按现有字段扩展，不改语义 |
| `rlBased` 店长策略 | 只有接口，无实现计划 | 可实现，但不要改 `Intent` |

**没写不等于随便。** 留白是为了让 Workshop 统一决定，而不是让实现方各补各的。

---

## 5. 交付要求

实现必须同时通过：

```bash
cd _composer
npm run check     # 契约锁 + 墙检查 + tsc
npm run docs      # TypeDoc HTML + Markdown（改了公开类型时）
```

- 不得修改 `packages/contracts/`（`npm run check` 会拦）。
- 不得修改 `tests/type-tests.ts`。
- 发现类型缺陷 → 写报告，见 §6。

---

## 6. 反馈通道（重点）

### 6.1 你不能做什么

- 不能改 `contracts/`
- 不能为了「让代码跑通」而绕过类型（`as any`、`@ts-ignore`）
- 不能自行消解 §4 的留白
- 不能修改 `tests/type-tests.ts` 来消除报错

### 6.2 发现问题怎么办

在 `_composer/reports/` 下写一份**类型缺陷报告**：

```
reports/YYYYMMDD-<slug>.md
```

模板：`reports/TEMPLATE.md`

必填：现象、最小复现、临时处理、建议、影响面、严重度。

### 6.3 Workshop 会怎么回

| 严重度 | 响应 | 结果 |
|---|---|---|
| blocker | 当天 | 可能发 `v0.1.x` 临时版本 |
| major | 本轮 | 修改类型 + 更新锁 + 更新本契约 |
| minor | 下一轮 | 进入草案输入 |

每份报告都会有结论（accepted / rejected / deferred），回填在报告末尾。

---

## 7. 版本

| 类型版本 | 日期 | 说明 |
|---|---|---|
| v0.1.0 | 2026-11-26 | 四份草案融合后的首个可交付类型集 |
