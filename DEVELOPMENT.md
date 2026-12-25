# 推一下 · DSH 动态推理条 1.1.1 · 开发与隔离验收

参阅[项目首页](./README.md)和[插件手册](./plugin/README.md)。构建、测试和打包都在本地完成，不会安装插件或连接正式会话。

## 目录

| 文件 | 职责 |
| --- | --- |
| `plugin/index.js` | 连接 Cordis 事件、原生目标、请求上下文和本机控制路由 |
| `plugin/lib/runtime.js` | 按具体 Agent 隔离开关、续跑所有权、计时和停止条件 |
| `plugin/lib/budget.js` | 用量合并、价格估算与限额 |
| `plugin/lib/http.js` | 本机本人校验、状态版本校验和变化通知 |
| `plugin/lib/preferences.js` | DSH 原生默认值存储、校验、冲突与损坏保护 |
| `ui/preferences.js` | 插件详情默认参数表单 |
| `ui/connection.js` | 每会话共享订阅和任务计时条 |
| `ui/controls.js`、`ui/picker.js` | 拖动、模型目录、团队确认、持续设置和原生槽位接入 |
| `ui/motion.js`、`ui/style.css` | 流光、白点、持续轨迹和深浅主题适配 |
| `plugin/client.js` | 上述 UI 生成的 DSH 客户端入口。请修改源文件后重建。 |
| `qa/` | 合成消息、受控模型、临时会话存储和浏览器隔离夹具 |
| `scripts/` | 本地构建、封包和校验 |

## 复现方式

在仓库根目录执行。客户端使用 DSH 提供的 React，宿主使用 Node 内置模块。构建需要 Node.js 22.19 或更高版本。制作独立安装包还需 Python 3.10 或更高版本。

```powershell
node scripts/build.mjs
python scripts/stage.py
```

第二条命令会再次构建、检查语法并解包校验。生成的 TGZ 位于 `artifacts/release-*/`，具体文件名与哈希见 `artifacts/stage.json`。只做构建和封包时，无需 DSH、浏览器或测试依赖。

### 隔离回归

验证环境为 Windows、Node 24、Python 3.12 和 DSH 0.3.0-rc.2。DSH 内部接口随版本变化，其他版本需自行核对。

- `DSH_MODULES` 必填，指向 DSH 桌面安装中的 `resources/app/dsh/node_modules/@deepseek-ai` 目录。测试会加载其中的模块和主题样式，需使用可信且完整的安装。
- 浏览器回归需要 `playwright` 和 `sharp`。默认使用 Node 的模块解析路径，也可把 `QA_MODULES` 设为含这两个包的 `node_modules` 目录。
- `CHROME_PATH` 可选，指向支持 CSS `corner-shape` 的 Chrome 或 Edge 可执行文件。未设置时使用 Playwright 的 Chromium。脚本不会下载浏览器或模块。

完成上述打包后运行以下命令。后面三步用于额外的长计时测试、本地交付包和离线预览检查。

```powershell
node qa/regression.mjs
node qa/duration.mjs
python scripts/publish.py
node qa/gallery.mjs
```

- `stage.py` 先重建客户端，再按白名单生成 TGZ，解包校验全部文件。
- `regression.mjs` 仅从临时解包路径加载被测插件，调用本机随附的 DSH 模块。回环服务使用随机端口和一次性测试身份。浏览器临时配置文件与正常使用的浏览器分开，测试页阻止访问外站。
- `duration.mjs` 需要约 7 分钟，按真实时间走到 6 分钟 45 秒，结束后再发一轮并验证归零。其代码哈希必须与解包插件相同。
- `publish.py` 仅在验收结果和文件哈希吻合后输出到仓库内的 `output`，不覆盖已有同名版本。
- `artifacts` 保存本次的合成数据、截图、临时目录和验收记录。它不属于插件，交付包只包含精选截图和去除环境路径的测试结果。

## 重录首页动图

配置好上述测试环境后，运行 `node qa/readme.mjs`。脚本在独立浏览器中拖动推理条，点击闪电和 ∞，检查档位、协作状态及持续模式，全程不发送聊天消息。录制时会显示鼠标指针和点击位置。

在 `artifacts/slider.webp` 预览结果，确认后复制到 `docs/slider.webp`。`docs/max.png` 留给启用了减少动态效果的读者。

## 1.1.1 验证要点

- `qa/host.test.mjs` 跟踪同一任务的手动轮、两轮自动续跑和最终答复。`qa/ui.test.mjs` 检查切换阶段时计时条没有被移除、隐藏或重置，并确认新任务从 0 秒开始。

- `ui/style.css` 的 `corner-shape:round` 针对 DSH 主题 `corner-shape.css` 的通用超椭圆规则。两枚白色圆钮的类名是 `.grip` 和 `.loop > .disc`，右边按钮内部使用 SVG。只改源样式后运行 `node scripts/build.mjs`，保持 `client.js` 与源文件一致。
- `qa/corners.mjs` 对照未修改的宿主测试控件和「推一下」控件的计算曲线。浏览器测试加载本机 DSH 主题样式。浏览器本身需要支持 CSS corner-shape 才能复现旧版问题。
- `qa/rail.test.mjs` 检验进入 Max 时散点的粒数、半径、淡出、触发及收回条件，并在合成手动任务中点持续条，确认停止后续自动轮。
- `qa/settings.test.mjs` 和 `qa/settings-ui.mjs` 使用项目临时目录内的 DSH 原生存储，检查默认值、冷启动、版本冲突、恢复初始值、单会话覆盖、无旧任务接管和插话策略。详情页外框是隔离夹具，使用 DSH 的实际 SlotCore 与包名键控配置插槽。
- 插件首次读取用户设置时使用 DSH 的 `storageDomain`，其余功能无新增第三方依赖。无需设置额外目录或将默认参数写入应用配置文件。

## 1.0.1 回归重点

- 运行 `node --test qa/loader.test.mjs`。测试 35 通过 DSH 客户端网关、团队描述符和真实 Cordis 注入检查，再把传输截在隔离环境内。用 1.0.0 的解包目录作为 `TEST_PLUGIN` 可复现缺少注入的原始错误。测试 36 验证服务恢复后无需重建模型选择器。
- `qa/ui.test.mjs` 检查按钮右边缘、8px 间距、窄窗口内收、父容器位移、输入框增高、计时条和各个子页面。浏览器的团队服务替身同样要求声明注入，避免无效调用在验收中通过。

## 核心行为

DSH 负责模型调用。「推一下」只处理开启 ∞ 后进入本人主会话队列且实际接纳的消息。预处理阶段准备上下文，消息入日志后再创建目标。目标操作遵循 DSH 的原生身份和版本检查。对已存在的其他目标不执行修改。处理条从首条获接纳的请求所在的 `turn/start` 起算。同一目标自动续跑时沿用起点，包括轮次间的等待。目标工具报告完成或受阻后，仍要等收尾答复的 `turn/end`。暂停、取消或失败时清除计时。

隔离测试使用真实的 DSH 目标服务、目标工具、续跑驱动、JSONL 会话后端、模型目录、团队服务、槽位和 React。浏览器外层输入区、会话投影传递和模型适配器是测试替身。测试没有连接用户的进程、账户、聊天记录、插件管理数据库或真实模型。
