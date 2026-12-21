# 首章手机音频
- 故事配乐、旁白、乐队使用浏览器原生媒体播放器，点击启动；旁白或乐队播放时暂停配乐，避免声轨互抢。
- 16 个乐队文件对应四件乐器的不同开关组合，编号为位掩码（瓶1、木2、铃4、铁8）。切换时从新组合开头播放；不是统一播放一段示范。庆典用用户最后的组合，播放一次而不循环。
- `python tools/render_music.py media` 生成原创配乐和组合，工具需要 NumPy 和 FFmpeg，发布的静态页面不依赖这些程序。
- 中文预录旁白由 [Kokoro v1.1 中文模型](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh)（Apache 2.0）离线合成；部署只用生成的音频，不带模型或通过网络请求推理。两个朗读预设由首页切换。预录失败才尝试设备语音。自然度和 iPhone 外放仍要试听确认。
- iPhone 从 Safari 添加到主屏幕后以 standalone 打开；普通网页在浏览器栏占用高度时也应完整操作。系统手势条不由网页控制。

生成旁白：`python tools/render_narration.py <kokoro-multi-lang-v1_1目录> tools/voice-lines.json media/voice`（开发机需要 sherpa-onnx、NumPy、FFmpeg）。提供 A/B 试听；实际听感需负责人选定。GitHub 发布包已包含音频，玩家不下载模型。
