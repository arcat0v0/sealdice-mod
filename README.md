# SealDice COC 骰点成功率统计插件

![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue.svg)

一个用于统计 Call of Cthulhu (COC) 骰点成功率的 SealDice 插件。

**作者**：初无
**项目地址**：https://github.com/arcat0v0/sealdice-mod

---

## 📖 简介

这个插件可以自动记录和统计 COC 游戏中的骰点结果，包括大成功、极难成功、困难成功、成功、失败和大失败的次数及百分比。

### ✨ 主要特性

- 🎲 自动识别并记录 COC 检定结果
- 📊 详细的成功率统计分析
- 📁 按 log 分类管理统计数据
- 🔍 支持查询、列表、清空等操作
- 🌏 中英文双语指令支持

---

## 🚀 快速开始

### 安装

1. 下载编译好的插件文件：`lib/coc-stats.js`
2. 在 SealDice 中导入该文件
3. 启用插件

### 使用

```bash
# 1. 开启 log（必须！）
.log new 我的团

# 2. 进行正常的 COC 检定
.ra 侦查
.rc 70 力量

# 3. 查看统计
.cocstats
# 或
.骰点统计
```

---

## 📋 命令列表

| 命令 | 说明 |
|------|------|
| `.cocstats` | 查看当前 log 的统计 |
| `.cocstats <log名称>` | 查看指定 log 的统计 |
| `.cocstats list` | 列出本群所有 log 的统计 |
| `.cocstats clear` | 清空当前 log 的统计 |
| `.cocstats clear <log名称>` | 清空指定 log 的统计 |
| `.骰点统计` | 同 `.cocstats`（中文别名） |

---

## 📊 统计示例

```
=== 骰点成功率统计 ===
总骰点次数: 50

各结果统计:
========================
大成功: 2次 (4.00%)
成功: 20次 (40.00%)
困难成功: 8次 (16.00%)
极难成功: 5次 (10.00%)
失败: 12次 (24.00%)
大失败: 3次 (6.00%)

总体成功率: 70.00% (35/50)
总体失败率: 30.00% (15/50)
```

---

## ⚠️ 重要说明

### 限制

由于 SealDice JavaScript API 的安全限制：

- ❌ **无法读取历史 log 文件**
- ❌ **无法统计插件启用前的骰点**
- ✅ **只能统计启用后的新骰点数据**

### 前置条件

- ⚡ **必须开启 log**：插件仅在 log 开启时记录数据
- 🎯 **自动识别**：支持 `.ra`、`.rc` 等 COC 检定指令

---

## 🛠️ 开发

### 环境要求

- Deno 或 Node.js
- TypeScript 5.9+

### 构建

```bash
# 使用 Deno
deno run build

# 或使用 npm
npm run build
```

编译后的文件位于 `lib/` 目录。

### 项目结构

```
sealdice-mod/
├── src/
│   ├── coc-stats.ts      # 主插件代码
│   ├── seal.d.ts         # SealDice API 类型定义
│   └── index.ts          # 入口文件
├── lib/                   # 编译输出目录
│   └── coc-stats.js      # 编译后的插件（导入此文件）
├── COC_STATS_README.md   # 详细文档
├── QUICK_START.md        # 快速开始指南
└── README.md             # 本文件
```

---

## 📚 文档

- [详细功能文档](./COC_STATS_README.md)
- [快速开始指南](./QUICK_START.md)

---

## 📄 许可证

本项目采用 Apache-2.0 许可证。

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

## 📮 联系方式

- 项目地址：https://github.com/arcat0v0/sealdice-mod
- 作者：初无

---

## 🙏 致谢

- [SealDice](https://github.com/sealdice/sealdice-core) - 提供优秀的骰子机器人平台
- SealDice JavaScript API - 提供插件开发支持
