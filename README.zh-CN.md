# Movepedia

**2000 多个 3D 健身动作，可免费用于你的应用。** 提供 JSON、CSV 和 SQLite 数据、两行 HTML 即可嵌入的 3D 播放器，以及供 AI 智能体使用的 MCP 服务器。[English](README.md) · [Français](README.fr.md)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/still.en.webp">
  <img src="docs/images/moving.en.webp" alt="六个动作的 3D 演示，红色表示正在发力的肌肉：杠铃硬拉、引体向上、爬楼机、跳箱、下犬式踏步和勾拳">
</picture>

每个动作都包含步骤、发力的肌肉、常见错误，以及更简单和更难的变式，内容为英文和法文。在 **[movepedia.sillageresearch.com](https://movepedia.sillageresearch.com/en/)** 可以直接观看演示：免费、无广告、无需注册。

## 按需取用

| 你想要 | 使用 |
|---|---|
| 全部动作 | [`exercises.json`](https://movepedia.sillageresearch.com/data/v1/exercises.json)（6 MB）、[`exercises.csv`](https://movepedia.sillageresearch.com/data/v1/exercises.csv) 或 [`movepedia.sqlite`](https://movepedia.sillageresearch.com/data/v1/movepedia.sqlite) |
| 在代码中读取单个动作 | [`/data/v1/exercises/push-up.json`](https://movepedia.sillageresearch.com/data/v1/exercises/push-up.json)：无需密钥，任何网页都可以读取 |
| 在网页中加入 3D 播放器 | 下面的两行代码 |
| 视频、GIF 或 3D 文件 | 每个动作页面上的 “Save as a file” 按钮 |
| 为使用 free-exercise-db 的应用配上动画 | [`free-exercise-db-animations`](https://github.com/HediBannour/free-exercise-db-animations)：897 个动作中的 658 个，沿用原有名称，提供 WebP、GIF 和 MP4（英文） |
| 让 AI 智能体检索动作库 | MCP 服务器：`claude mcp add --transport http movepedia https://movepedia.sillageresearch.com/mcp` |
| 3D 文件本身 | [`docs/FORMATS.md`](docs/FORMATS.md)（英文） |

```html
<script type="module" src="https://movepedia.sillageresearch.com/player/v1/movepedia.js"></script>
<movepedia-exercise name="push-up" style="width:360px;height:420px"></movepedia-exercise>
```

在编辑器中一键添加 MCP 服务器：[<img src="https://cursor.com/deeplink/mcp-install-dark.svg" alt="添加到 Cursor" height="28">](https://cursor.com/install-mcp?name=movepedia&config=eyJ1cmwiOiJodHRwczovL21vdmVwZWRpYS5zaWxsYWdlcmVzZWFyY2guY29tL21jcCJ9) [<img src="https://img.shields.io/badge/VS_Code-Install_Server-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white" alt="安装到 VS Code" height="28">](https://vscode.dev/redirect/mcp/install?name=movepedia&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmovepedia.sillageresearch.com%2Fmcp%22%7D)

所有内容均可免费使用，包括用于付费产品。请注明 “Movepedia, CC BY 4.0” 以及 [`data/LICENSE.md`](data/LICENSE.md) 中列出的作者。[“Open data”](https://movepedia.sillageresearch.com/en/open/) 页面列出了所有地址和参数。

## 自由开放的人体动作百科

- **动作**：力量训练、拉伸、瑜伽、普拉提、体操、跑步、武术、办公室活动。大多数动作有 3D 演示，可选男性或女性人体，许多动作还有体型较大或年长的人体。每个页面都有步骤、肌肉、关节角度、呼吸、注意事项，以及更简单和更难的变式。
- **无需账号的工具**：按规则生成的训练计划、训练引导、训练日志、计时器、运动强度区间、最大重量估算、能量需求、灵活性和平衡测试。
- **助手**：根据一句话准备训练计划。它只从动作库中选择，从不编造动作。如果你提到疼痛、受伤或疾病，它会停下来，并建议你咨询专业人士。
- **指南**：每个数字都注明所依据的论文，并附上论文原文。
- **离线使用**：下载一次之后，全部内容都可以离线使用。

## 它不是什么

Movepedia 不提供医疗建议。**目前还没有任何页面经过医疗专业人士审核**，每个页面都会说明这一点。面向可能存在风险的人群（孕妇、体弱者、轮椅使用者、儿童）的动作会一直隐藏，直到有具名的专业人士批准。

3D 动作由关键姿势计算得出，并非真人录制。肌肉的作用是估算的，因此我们不显示百分比。

## 在本地运行

需要 Node 22.13 或更高版本，以及 pnpm。

```sh
pnpm install
pnpm build      # 检查数据，然后在 apps/site/dist 中生成网站
pnpm demo       # 在本机打开完整的网站：页面、账号、助手
pnpm test
```

`pnpm demo` 会启动真实的服务器，并使用独立的数据库；任何数据都不会离开你的电脑。各文件夹的作用见[英文 README](README.md#run-it-on-your-computer)。

## 参与

不会写代码也可以帮忙：改正一句话、翻译、报告错误、在网站上提交新动作；如果你是专业人士，可以审核页面。请先阅读 [`CONTRIBUTING.md`](CONTRIBUTING.md)（英文），或者从一个[适合新手的任务](https://github.com/HediBannour/movepedia/labels/good%20first%20issue)开始。

网站目前有英文和法文。想把它翻译成中文？请看[翻译说明](docs/TRANSLATING.md)（英文）。

## 同一作者的项目

- [Sillage Research](https://github.com/HediBannour/sillage-research)：免费的 React 组件、WebGL 效果和 100 个可直接复制的 SaaS 网站。
- [CloneLab](https://github.com/HediBannour/clonelab)：输入一个 HAR 文件，得到 OpenAPI 规范、带类型的客户端和模拟服务器。
- X 上的最新动态和视频：[@BannourHedi](https://x.com/BannourHedi)。

## 许可证

代码（`apps/`、`packages/`、`tools/` 和 `e2e/` 中的全部内容）：[MIT](LICENSE)。文字和数据（`data/`）：[CC BY 4.0](data/LICENSE.md)，其中一部分沿用其他作者的许可证。Movepedia 建立在他人的工作之上：[TalktoFit 3D](https://github.com/cihataykas/talktofit-3d-exercises) 的动作、[human-muscle-rig](https://github.com/robin38n/human-muscle-rig) 基于 BodyParts3D 制作的人体、[gym3d](https://github.com/devteamdrew/gym3d) 的器械、[Anny](https://github.com/naver/anny) 和 MakeHuman 的体型，以及 [MoveKit](https://github.com/movekit-dev/exercise-database) 的动作名称。谢谢他们。

本页由 AI 协助翻译。如有不妥，欢迎提交修改。
