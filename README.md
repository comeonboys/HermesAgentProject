# Hermes Agent 桌面端使用指南（Qwen/Qwen3-32B）

本项目基于 [Hermes Agent](https://github.com/NousResearch/hermes-agent) 构建，通过自定义 Provider 接入**硅基流动（SiliconFlow）**平台，使用 **Qwen/Qwen3-32B** 模型进行对话。

---

## 效果预览

![Hermes Agent 桌面端对话效果](picture_of_result.png)

> 如图所示，Hermes Agent 桌面端支持完整的对话交互、技能调用（Skills）、跨平台集成（Telegram/Discord/Slack 等）以及自动化任务（Cron/Artifacts）。

---

## 环境要求

| 项目     | 版本/说明                       |
| -------- | ------------------------------- |
| 操作系统 | Windows 10/11（原生，无需 WSL） |
| Node.js  | 20.x 或更高（项目根目录已配置） |
| Python   | 3.11+（后端依赖）               |
| 包管理器 | `pnpm` 或 `npm`                 |

---

## 快速开始

### 1. 安装依赖

在项目根目录执行：

```bash
# 安装前端依赖
pnpm install
# 或
npm install

# 构建 Electron 主进程
node apps/desktop/scripts/bundle-electron-main.mjs --dev
```

### 2. 配置 API 密钥

在 `%LOCALAPPDATA%\hermes\.env` 中配置硅基流动（SiliconFlow）的 API Key：

```env
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
OPENAI_BASE_URL=https://api.siliconflow.cn/v1
SILICONFLOW_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> 密钥可在 [SiliconFlow 控制台](https://cloud.siliconflow.cn/account/ak) 获取。

### 3. 配置模型

在 `%LOCALAPPDATA%\hermes\config.yaml` 中指定模型：

```yaml
active_model:
  provider: custom
  model: Qwen/Qwen3-32B

  # 硅基流动 OpenAI 兼容端点
  base_url: https://api.siliconflow.cn/v1
  reasoning_effort: medium
  api_key: null
```

### 4. 启动桌面端

```bash
cd apps/desktop
npx electron . --no-sandbox
```

应用启动后，左侧导航栏可选择 `New session` 开始对话，底部状态栏会显示当前模型为 **Qwen3-32B**。

---

## 核心功能

- **多平台对话**：支持 CLI、TUI、Electron 桌面端，以及 Telegram/Discord/Slack 等网关接入。
- **技能系统（Skills）**：Agent 自动从经验创建技能，支持跨会话持续学习和优化。
- **终端与文件操作**：内置 `terminal`、`read_file`、`write_file` 等工具，可直接执行系统命令和文件读写。
- **定时任务（Cron）**：通过自然语言配置自动化任务，如每日报告、定时备份等。
- **记忆与检索**：基于 SQLite FTS5 的会话搜索，支持 LLM 摘要，实现跨会话知识召回。

---

## 常见问题

### 401 Invalid token

如果对话时返回 `401 Invalid token`，请检查：

1. `.env` 中是否同时配置了 `SILICONFLOW_API_KEY`（Hermes 的 `custom` Provider 会根据主机名自动推导环境变量名）。
2. 密钥是否已过期，可在 [SiliconFlow 控制台](https://cloud.siliconflow.cn/account/ak) 重新生成。
3. 旧会话可能缓存了错误的模型配置，可清除 `%LOCALAPPDATA%\hermes\state.db` 中的历史会话绑定，或新建会话。

### 模型未切换

若前端显示为 Qwen3-32B 但实际请求仍发往旧模型，请检查 `main.ts` 中的 `localStorage` 清理逻辑，确保启动时清除过期的 `hermes.desktop.composer.model` 和 `hermes.desktop.composer.provider` 缓存。

---

## 项目结构（桌面端）

```
apps/desktop/
├── electron/
│   └── main.ts          # Electron 主进程入口
├── src/
│   ├── app/             # 前端界面（React）
│   ├── store/           # 状态管理（Zustand）
│   └── styles/          # 主题与样式
├── package.json
└── scripts/
    └── bundle-electron-main.mjs
```

---

## 相关资源

- [Hermes Agent 官方文档](https://hermes-agent.nousresearch.com/docs/)
- [Hermes Agent GitHub](https://github.com/NousResearch/hermes-agent)
- [SiliconFlow 硅基流动](https://cloud.siliconflow.cn/)

---

## 许可证

本项目遵循 [MIT License](LICENSE) 开源协议。

>