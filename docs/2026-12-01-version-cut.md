# 2026-12-01 23:50 封版说明

这是 2026-12-01 23:50（Asia/Shanghai）的版本切割说明。  
这不是与原站一致的 studio 交付，也不附最终截图包。

## 这版包含什么

- 11 个 Awwwards 学习复刻，外加索引。主题名仍是 Twill、Bruma Yard、Field Week、Helical、Cinder Club、Brae House、Wren、Clay Ward、Count In、Vellum、Ply。
- 静态页 Record Wall（`/record-wall/`）和 KV（`/kv-freight/`）。保持单页 HTML、普通 CSS 和原生 JS，没有改写成 React。
- 7 个 MotionSites 官方提示词静态页。拷入方式与 Record Wall、KV 相同。主题名和文案保持项目里的原样。官方图片和视频仍走 Higgs / CloudFront 地址。没有改写成 React。
- 本说明。

没有加入 cookie-tin，也没有加入其余 12 个未拷贝的 MotionSites 提示词。  
Quad 和 Reglet 仍不挂到索引和路由。  
没有合并，没有推 main。

## 七个 MotionSites 的路由和拷贝来源

封版前重新核对了 `/workspace/projects/<slug>` 的 HEAD。工作区是干净的。其中 4 个比 22:29 的冻结提交更新，这是预期中的：Big Head 在 22:29 之后继续打磨。

| 路由 | 显示名 | 拷入文件 | 拷贝时 HEAD |
| --- | --- | --- | --- |
| `/art-toys/` | Gloop Studio | `index.html` | `979a38b41f31bfcd523665eb10f7dd509c7d5b22`（比 22:29 更新） |
| `/archviz-studio/` | LITHO | `index.html` | `de710e9dbe71443bb4607c9a20a81859cbd0be15`（与 22:29 相同） |
| `/oasis-retreat/` | Qasr | `index.html` | `188e32c019f5a73075f80ca004fe2cf34a3aa1d8`（与 22:29 相同） |
| `/safari-lodge/` | Savarra | `index.html` 和 `assets/fonts/` 下 3 个 woff2 | `5ee561ccfda1990b22689fde3ea6b6ac9261d571`（与 22:29 相同） |
| `/infinity-zoom/` | AERIS Sky Homes | `index.html`、`app.js`、`pictures.js`、`styles.css` | `17f8148f4003754e6d97048a9345c3e4b328780d`（比 22:29 更新） |
| `/box-set/` | Fable — Five Rooms | `index.html` | `55a351e1ffa6889f4fe6074327be97bcb08459c5`（比 22:29 更新） |
| `/ceramics-shop/` | Halden | `index.html` | `1ab7cda7e75351071fdd2de0ae70cab3118cda37`（比 22:29 更新） |

没有拷贝 `evidence/`、`serve.sh`、`serve.py` 或 `.gitignore`。  
本地资源路径是相对路径，可以挂在 `/<slug>/` 下。

这 7 页都还没有到 studio 品质。

## 七个 MotionSites 能演示到哪，以及实际缺口

缺口来自各项目封版时的说明，不是新的判断。

### Gloop Studio（`/art-toys/`）

可以演示默认站姿、切换变体、购买飞入购物车、拖拽和减弱动效。  
22:29 之后补了购物车缩放和入场闪动修复。

还差：

- TOYS 的 CSS 盒子仍约 571.5 px，清单要求约 555 px。绘制墨宽约 559–561 px。没有改官方字距去凑 555。
- 购物袋仍是自绘几何，不是官方路径。
- `window.__gloop` 是验证钩子，不在官方提示词里。

### LITHO（`/archviz-studio/`）

可以演示英雄页、工艺与公会区块、光标光晕和粒子。

还差：

- 仍需要 `body { isolation: isolate }`，否则 `z-index: -1` 的画布会被不透明背景挡住。
- 离子柱头的涡卷和卵箭饰更清楚了，但仍不是线稿级别的准确。
- 光标光晕刻意偏软，有些静帧里 16 px 差比光晕更容易看出来。
- 粒子数量和几何在加载时选定，不会在 768 px 断点重建。

### Qasr（`/oasis-retreat/`）

可以演示灯笼揭示、导航压在檐口线上、池边的 Q。

还差：

- 静止画面不是全局近黑。灯笼按官方要求停在雕像胸口，中心已经是全彩揭示。不要为了追 16:9 预览图把滤镜压暗。
- 官方预览是 1280×720 且压缩重，和这里的 1440×900 构图会有差别。这仍是草稿，不是像素级对齐。
- 哈希链接没有对应区块。提示词是单屏、不滚动。

### Savarra（`/safari-lodge/`）

可以演示山丘接近、小屋、Why 树和缓慢推镜。字体是本地 3 个 woff2。

还差：

- 手机上官方小屋槽位仍然偏小，容易看漏。桌面小屋是清楚的。
- 390 px 宽时标志和 CONSULTATION 的间距很紧，约 2.3 px。文案、标志尺寸和单行导航都按原样保留。
- 推镜 JPEG 缓存冷启动时仍可能在前几秒补帧。最近帧或底板回退仍在。

### AERIS Sky Homes（`/infinity-zoom/`）

可以演示多层递归缩放、滚动/拖拽/键盘，以及寻道后先出 1024、再补 4096。  
22:29 之后补了寻道时先显示在屏 1024 的修复。

还差：

- 在这台机器的 SwiftShader 上，120 fps 仍未验证。
- 水面波动已经做了，但静帧里几乎看不出来，要在实况里看。
- 导航没有目标页。官方提示词没有指定目标页，仍是单页深入。
- 长距离寻道后，相邻 1024/4096 仍可能有短暂滞后。

### Fable — Five Rooms（`/box-set/`）

可以演示收起和打开的盒套、五个房间，以及停靠在霓虹条里的盒子。  
22:29 之后补了停靠盒的可读厚度。

还差：

- 盒子仍是搭出来的替代物。闭合正面看时，仍有一点像带框的盖子。打开的视角更强。
- WebGL 透射无法折射画布后面的 HTML。这是平台限制。
- 字母 F 是 21 个点的轮廓，不是字体文件里的完整曲线。
- SwiftShader 会压扁透明塑料和盘面金属。

### Halden（`/ceramics-shop/`）

可以演示一排器物的拖拽、轻弹和点击后的 360° 旋转。  
22:29 之后补了转盘重试，并等待寻道帧。

还差：

- 官方缓存是桌面 640、手机 420，旋转中的帧仍比静帧软。
- 深度视差仍只跟鼠标，这是提示词规定。
- 在 1440×900、滚动为 0 时，看不到下一圈的瓶子探出，这也是提示词规定。
- 如果片源一直出不了帧，60 秒等待仍可能跳过旋转。

## 十一项加索引：能演示到哪，以及实际缺口

十一项加索引也都还没有到 studio 品质。本封版没有再改它们。最新已推送的增量是 Field Week 的标题区对比度和标题窗散点。

还差：

- Field Week 的马赛克更接近了，但左下暗区是椭圆，不是原站更方的留白。泡沫和散点仍未对齐。滚动波不会逐帧对齐。
- Clay Ward 仍是二维照片，不是接近原站的三维世界。
- Ply 的 “now” 仍是英雄照片里的静帧。
- Vellum 的照片残影是分张生成带来的固有问题。
- Cinder 和 Brae 室内仍偏排版，不是完整空间演出。
- Wren 仍是静帧服务员上的对话面板。对话卡片锁定，不再改。
- Bruma 罐子切换仍会跳类。罐子锁定，不再改。
- Count In 没有 Listen 黑胶，也没有新的封面装饰。封面装饰锁定，不再改。

## 锁定约束（这版没有碰）

- 不改 Bruma 罐子。
- 不给 Count In 加新的封面装饰。
- 不重做已经判定为重做或自造装饰的项，包括 Field Week 的 video-recap / “scroll more” / 奖章、Wren 对话卡模型、新的 Twill 标志开场、Helical 五盘扇改成三盘加边角、Clay Ward 的奶油色描边地图改成满出血、Brae 公寓热点。
- 不发明 cookie-tin 或其余 12 个未拷贝的 MotionSites 提示词。
- 不把 Record Wall、KV 或这 7 页改写成 React。
- 不合并，不推 main。

## 下一步

1. 继续把 11 个学习复刻和索引做到 studio 品质。结构、交互、运动、排版节奏和完成度都要对齐原站。完成后再交一份 studio 级截图包。
2. 按上面的缺口继续打磨 7 个 MotionSites 静态页。不要改写成 React，不要另起提示词。
3. 午夜（2026-12-02 00:00 Asia/Shanghai）仍会错过。11 项加索引都还不能称为 studio。剩余工作按“一天以上的运动和完成度”估计，不是剩下这几小时。不要降低品质标准。

预览方式：在仓库根目录运行 `npm run build && npm run preview`，然后打开索引上的 “Also in this repository”，或直接打开上表里的路由。
