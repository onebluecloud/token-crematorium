# 🔥 Token 焚化炉 · Token Crematorium

> 把用不完 / 快过期的 AI 额度，**体面地烧光**。
> Burn your leftover AI quota — with dignity, artifacts, and a death certificate.

一个跑在 **Claude Code / Codex** 里的 host-native skill。那些月底一刷新就清零的订阅额度，与其白白过期，不如丢给它「焚烧」。烧完你会拿到：

- 🧾 一张可截图疯传的 **「Token 火化证明」**（亡者：你烧掉的 token；死因：自己挑）
- 📦 一个 **产物包**：一半真东西（bug / 点子 / 重构），一半纯整活（项目做梦 / 塔罗占卜 / 死因报告）

**零配置**：不贴 API key、不接 API，烧的是你当前会话的额度。Claude Code、Codex 里直接跑。

![火化证明](docs/examples/certificate.png)

## 这是什么

不是生产力工具，也不是帮你省 token——正相反，它帮你把**用不完的额度烧得有仪式感、有产物、有炫耀材料**。卖点是「带借口的浪费」：烧完手里既有一张荒诞的证，也有 AI 真炼出来的东西。

## 两档

| 档 | 烧多少 | 产物 |
|---|---|---|
| **体验版**（默认） | 几万 token、几十秒 | 轻量尝鲜 |
| **疯狂版** | 几十万 ～ 烧到 host 限流为止 | 更多、更深、更骚 |

产物永远 **真东西 : 整活 = 1 : 1**。

![产物包](docs/examples/artifacts.png)

## 安装

把本仓库放进你的 skills 目录：

```bash
# Claude Code（用户级）
git clone https://github.com/onebluecloud/token-crematorium ~/.claude/skills/token-crematorium
# 或项目级：放到 <project>/.claude/skills/
```

需要本机装有 **Chrome 或 Edge**（渲染火化证明用，无头截图）+ **Node.js**（跑渲染脚本，零第三方依赖）。

## 用法

在 Claude Code / Codex 里：

```
/token-crematorium 烧 <一个 repo 路径 / 项目 idea / 一句话主题> 体验版
```

会话会撒一队 AI「焚烧」，把产物落进 `outputs/<run>/产物包/`，再渲一张 `火化证明.png`。

手动渲证（已有 cert.json）：

```bash
node render_certificate.cjs --data outputs/<run>/cert.json --out outputs/<run>/火化证明.png
```

## 🎰 稀有彩蛋

每次出证有 **1/42** 概率触发「第 42 号火化证」：亡者恰好 42 tokens，死于「知道了答案，却忘了问题」。抽到算你运气。

![42号彩蛋](docs/examples/certificate-rare-42.png)

## 安全 & 诚实

- **只读不改**：焚烧只读你的 repo，绝不改代码、不提交、不删文件、不碰 secrets。
- **沙盒产出**：只写进本 skill 的 `outputs/`。
- **诚实估算**：不接 API 就读不到精确 token 表，焚化量一律诚实估算、证上标注。
- 纯娱乐整活，**不暗示烧 token 能赚钱，不做金钱赌博**。

## License

MIT © onebluecloud
