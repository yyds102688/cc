# 部署方案调研：今天下班前交付一个可访问的公网链接

> 调研时间：2026-12-06 10:45–10:55（CST，Asia/Shanghai）
> 调研环境：macOS 26.5 / Apple Silicon（arm64）/ Node v22.21.1 / npm 10.9.4 / Python 3.9.6 / curl 8.7.1
> 项目：`/Users/caicaihongsheng/Desktop/test/lanqi-fluid`（Astro 静态站，`output: 'static'`，构建产物 `dist/`）
> 调研边界：不改源码、不改 `package.json`、不 git commit；只写本文件；验证用临时目录 `/tmp/lanqi-deploy-test`，验证后进程全部清理。
> 说明：客户规划的域名 `www.lanqi-fluid.example` 中 `.example` 是 RFC 2606 保留后缀，**永远不可真实解析/访问**，因此今天只能交付“平台分配的公网域名”，不能交付客户自有域名。

---

## 0. 结论速览（先看这里）

| 项 | 结论 |
|---|---|
| 今天能否交付公网链接 | **能，已实测打通并验证** |
| 已验证可用的今天方案 | **A. localhost.run SSH 反向隧道**（免账号、免安装，只用系统自带 `ssh`）——已用真实 `dist/` 产物验证 |
| 备选今天方案（同时验证通过） | **B. serveo.net SSH 反向隧道**（免账号、免安装）——已实测通过 |
| 目标首选方案（本机未验证） | **Cloudflare Quick Tunnel**（`cloudflared` + `trycloudflare.com`）：更稳、不依赖 SSH 中转；但本机下载 `cloudflared` 二进制受阻（GitHub 直连超时/极慢），**今天不一定来得及**，见 §3 |
| 长期交付方案（未验证，需账号） | Cloudflare Pages / Netlify / Vercel 免费静态托管 + 客户自有真实域名 + HTTPS；**本机未发现任何相关账号凭据** |
| 已有服务器 SSH | **无可用的公网静态托管目标**：`~/.ssh` 只有通用 `id_rsa`，无 `config`；`known_hosts` 仅有内网/公司主机（`10.236.x`、`g.hz.netease.com`），不可也无权用于客户官网 |
| 最关键的硬限制 | 隧道链接**随机、临时、进程退出即失效**；不能当长期交付物；本机为单机出口，**关机/休眠/断网/换 Wi-Fi 链接立刻挂** |

**今天的推荐执行顺序**：先试 `cloudflared`（`brew install cloudflared`，5 分钟能装上就用 §3 方案，最稳）→ 装不上/下载太慢，**立刻改用 §1 的 localhost.run 方案（已验证，零安装，2 分钟出链接）**。

---

## 1. 已验证 ✅ 方案 A：localhost.run（SSH 反向隧道，零安装，今天首选兜底）

`localhost.run` 提供免登录的 SSH 反向隧道：本机 SSH 到对方服务器建立反向端口转发，对方分配一个 HTTPS 子域名并做 TLS 终止，流量经 SSH 回源到本机静态服务器。**无需注册、无需安装任何软件**，只用 macOS 自带 `/usr/bin/ssh`。

### 1.1 实测记录（2026-12-06 10:49–10:54 CST）

| 项目 | 结果 |
|---|---|
| 状态 | **已验证 ✅** |
| 公网 URL（测试页） | `https://db0f7109617e23.app.lhr.life` |
| 公网 URL（真实 `dist/` 站点） | `https://eb762c1f31e3bc.app.lhr.life` |
| HTTP 状态 | `HTTP/1.0 200 OK`（curl 从公网域名拉取） |
| 内容校验 | 测试页 466 B 内容一致；真实站点返回 **61,836 B**，与 `dist/index.html` 完全一致，`<title>澜启流体｜工业水处理设备研发制造商</title>` |
| TLS | `ssl_verify_result=0`（证书校验通过，HTTPS 可用） |
| 出口验证 | `remote_ip=54.172.225.3`（Cloudflare/AWS 边缘节点），非本机回环，确为公网路径 |
| 回源延迟 | 本地首次 `curl` 约 1.3–9.5 s（冷启动+跨境），稳定后秒级 |
| 是否需要账号 | 否（匿名隧道） |
| 有效期 | 随 SSH 会话存活；会话断开即失效；免费匿名域名会周期性轮换/回收（官方文档：`This domain periodically rotates`） |
| 自定义域名 | 需在 `https://admin.localhost.run/` 注册账号/自定义域名（免费可申请较长域名，属未验证的账号路径） |

### 1.1b 路由级验证记录（2026-12-06 10:56 CST）

同一链路再起一次隧道（URL `https://d2aee97ab44e8e.app.lhr.life`）遍历 `dist/`，结果如下：

| 路径 | 状态 | 说明 |
|---|---|---|
| `/` | **200** ✅ | 完整首页 |
| `/sitemap-index.xml` | **200** ✅ | 可访问（内容指向 `.example`，见下方注意事项） |
| `/products/`、`/products/lq-s/`、`/products/lq-ro/`、`/products/lq-d/`、`/about/`、`/contact/`、`/404/`、`/robots.txt`、`/llms.txt` | 404 | **不是部署问题**：调研时 `dist/` 只构建出了首页（`index.html` + sitemap + 静态资源，无子目录），页面仍在由 Lead 并行构建中 |
| 任意不存在路径 | 404 | Python 内置服务器默认 404 行为，符合预期 |

**上线前必须补做**：完整构建后重新遍历上述路由 + `robots.txt` / `llms.txt` / 404 页，全部通过才算“公网交付完成”（这是 AGENTS.md §12 完成定义的最后一条）。当前 `dist/sitemap-0.xml` 的 `<loc>` 仍是 `https://www.lanqi-fluid.example/`，正式交付前须用真实公网地址重建：`SITE_URL=https://<当天公网地址> npm run build`。

证据文件（本机临时目录，可复核）：`/tmp/lanqi-deploy-test/pub_headers.txt`、`dist_pub_headers.txt`、`dist_pub.html`、`tunnel.log`、`dist_tunnel.log`。

### 1.2 可复现命令（在项目根目录执行）

```bash
cd /Users/caicaihongsheng/Desktop/test/lanqi-fluid

# 1) 构建静态产物（Lead 已完成一次，产物在 dist/）
npm run build                       # 若 npm 缓存权限报错，见 §6 的 --cache 处理

# 2) 起本机静态服务器，只暴露构建产物（不要暴露项目根目录！）
python3 -m http.server 8088 --directory dist

# 3) 另开一个终端，建立公网隧道（-n 禁止 stdin，防止占用终端）
ssh -T -n \
  -o StrictHostKeyChecking=accept-new \
  -o UserKnownHostsFile=/tmp/lanqi-known_hosts \
  -o ServerAliveInterval=30 \
  -o ExitOnForwardFailure=yes \
  -R 80:localhost:8088 \
  nokey@localhost.run

# 4) 终端会打印形如下面的公网地址（每次不同）
#    https://xxxxxxxxxxxx.app.lhr.life tunneled with tls termination

# 5) 自检：必须从“公网域名”拉一次，确认不是本机缓存
curl -sS -L -o /tmp/check.html -w "%{http_code} %{size_download}B tls=%{ssl_verify_result}\n" \
  https://xxxxxxxxxxxx.app.lhr.life/
grep -q "澜启流体" /tmp/check.html && echo "PUBLIC_OK"
```

> 更省事的一行版（脚本逻辑，已在本机跑通对应命令，但未固化成项目脚本——本次约束不改项目文件）：
>
> ```bash
> (python3 -m http.server 8088 --directory dist >/tmp/lanqi-http.log 2>&1 &) ; \
> ssh -T -n -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/tmp/lanqi-known_hosts \
>     -o ServerAliveInterval=30 -R 80:localhost:8088 nokey@localhost.run 2>&1 | tee /tmp/lanqi-tunnel.log
> # URL 在 /tmp/lanqi-tunnel.log 里 grep  https://.*\.app\.lhr\.life
> ```

### 1.3 收尾/清理（必须做）

```bash
# 按 PID 精确清理（不要用 pkill 误杀其他 ssh）
kill "$(cat /tmp/lanqi-http.pid)" 2>/dev/null

# 交互式前台跑 ssh 的，直接 Ctrl+C / 输入 exit 即可断开隧道
# 或用 ssh 的控制连接（如果加了 -o ControlMaster）：
#   ssh -O exit nokey@localhost.run
```

本次调研已验证清理：`pgrep -fl "localhost.run"` → 无残留；端口 `8088`/`8765` 已释放；未留长期后台进程。

---

## 2. 已验证 ✅ 方案 B：serveo.net（SSH 反向隧道，免账号，备用）

机制与 localhost.run 相同，同为中国大陆可达性较好的免登录 SSH 隧道服务。**已实测打通**（2026-12-06 10:52 CST）。

| 项目 | 结果 |
|---|---|
| 状态 | **已验证 ✅**（作为方案 A 的备用） |
| 实测 URL | `https://0c687a94553dcbe7-171-14-43-219.serveousercontent.com` |
| HTTP 状态 | `200`，TLS 校验通过，`remote_ip=37.27.37.254` |
| 内容校验 | 返回 466 B，内容与测试页一致 |
| 限制 | 免费版 URL 随机、随会话失效；免费版浏览器访问可能出现中转提示页（本次 `curl` 直取内容正常，**浏览器真人访问未见提示页——未验证**）；保留固定子域名需注册 SSH key |

```bash
python3 -m http.server 8088 --directory dist
ssh -T -n -o StrictHostKeyChecking=accept-new \
    -o UserKnownHostsFile=/tmp/lanqi-known_hosts \
    -R 80:localhost:8088 serveo.net
# 打印 Forwarding HTTP traffic from https://xxxx.serveousercontent.com
```

清理：Ctrl+C 结束 ssh；随后 `kill $(cat /tmp/lanqi-http.pid)`。

---

## 3. 未验证 ❌（本机受阻）目标首选：Cloudflare Quick Tunnel（`cloudflared` + trycloudflare.com）

这是**方案层面的首选**：免账号、免登录、Cloudflare 官方边缘网络、随机 `*.trycloudflare.com` 域名、自带 HTTPS、不依赖 SSH 中转、长期口碑最稳。但**在本机今天没验证成功**，原因是拿不到 `cloudflared` 二进制。

### 3.1 前置条件探测（已验证 ✅）

| 探测项 | 结果 |
|---|---|
| 隧道出网端口 TCP 7844 | `region1.v2.argotunnel.com:7844` / `region2.v2.argotunnel.com:7844` 均 **OPEN** ✅ |
| UDP 7844（QUIC 可选） | 可连通（nc -u 探测成功，QUIC 可回退 HTTP2，不影响） |
| `trycloudflare.com` / `api.cloudflare.com` 可达 | ✅（HTTP 200 / 301） |
| 已安装 `cloudflared` | ❌ 未安装，PATH 无此命令 |
| `cloudflared` 登录配置 `~/.cloudflared/` | ❌ 不存在（Quick Tunnel 本来也不需要） |

**结论：网络侧条件满足，只要能拿到二进制，Quick Tunnel 很可能一次成功（标记“未验证”是因为没跑通全程）。**

### 3.2 二进制获取受阻记录（本机实测）

- `brew install cloudflared`：Homebrew 可用，但本会话内 `brew` 写 `~/Library/Caches/Homebrew` 被文件沙箱拒绝 → 未完成安装。**在正常用户终端里重试很可能成功**（非本机真实权限问题，属调研沙箱限制）。
- GitHub Release 直连 `https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-arm64.tgz`：`curl` HTTP/2 framing 报错、随后连接超时；实测速度约 **3–18 KB/s**，19.98 MB 的 `darwin-arm64` 包 ~5 分钟只下到 6.1 MB，**今天不可行**。
- 可用兜底：`api.github.com` 可达（200），可通过 Asset API 带 `Accept: application/octet-stream` 下载，但速度同样受限。
- 镜像探测：`ghproxy.net` 返回 206 但极慢（~230 B/s）；`gh-proxy.com`/`ghfast.top` 超时；`registry.npmmirror.com` 无 cloudflared 二进制镜像（404）。

### 3.3 若能拿到二进制，精确命令（待验证 ❌，写出以备另一台网络正常的机器执行）

```bash
# 方式 1：Homebrew（推荐，正常终端）
brew install cloudflared

# 方式 2：官方二进制（Apple Silicon 用 darwin-arm64）
curl -L -o /tmp/cloudflared.tgz \
  https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-arm64.tgz
tar -xzf /tmp/cloudflared.tgz -C /tmp && chmod +x /tmp/cloudflared

# 起静态服务 + Quick Tunnel
cd /Users/caicaihongsheng/Desktop/test/lanqi-fluid
python3 -m http.server 8088 --directory dist &
/tmp/cloudflared tunnel --url http://localhost:8088 --no-autoupdate
# 日志中会出现：https://<随机词>-<随机词>-<随机词>.trycloudflare.com

# 自检
curl -sS -L -o /tmp/check.html -w "%{http_code} %{size_download}B tls=%{ssl_verify_result}\n" \
  https://<随机>.trycloudflare.com/
```

**Quick Tunnel 限制（据 Cloudflare 官方文档，未在本机实测）**：随机子域名、每次重启都变、无 SLA/非生产用途、不支持自定义域名（自定义域名需 Named Tunnel + Cloudflare 账号 + 托管 DNS）、不支持设置访问控制；单连接并发有上限但不影响静态官网演示。

### 3.4 长期首选（账号型，未验证 ❌）

| 平台 | 需要 | 命令（示意，未执行） | 免费额度/限制 |
|---|---|---|---|
| Cloudflare Pages | Cloudflare 账号（本机无凭据） | `npx wrangler pages deploy dist --project-name lanqi-fluid` | 免费、无限带宽（合理使用）、自带 `*.pages.dev` HTTPS；可绑自有域名 |
| Netlify | Netlify 账号（本机无凭据） | `npx netlify deploy --prod --dir=dist` | 免费层 100 GB/月带宽、自带 `*.netlify.app`；可绑自有域名 |
| Vercel | Vercel 账号（本机无凭据） | `npx vercel deploy --prod` | 免费 Hobby 仅个人非商业（**客户商业官网选它要留意条款**）、自带 `*.vercel.app` |

三者均需浏览器 OAuth 或 Token 登录；**本机 `/Users/caicaihongsheng/.cloudflared`、`~/.netlify`、`~/.vercel`、`~/.wrangler`、`~/.config/*` 均不存在，环境变量中也无相关 Token（已只列变量名不打印值）**。要长期交付必须先让客户/负责人提供其中一个账号。

---

## 4. 其他候选路径评估（未验证 ❌）

| 路径 | 免账号？ | 结论 | 说明 |
|---|---|---|---|
| surge.sh | ❌ 需邮箱+密码注册 | 不推荐今天用 | 免安装（`npx surge dist`），域名 `*.surge.sh`，免费但需注册；本机无凭据 |
| localtunnel（`npx localtunnel`） | ✅ 免账号 | 备选，未实测 | 依赖 npm 包 + `*.loca.lt` 域名，首次访问有确认页；可作为第 3 兜底 |
| ngrok | ❌ 需账号+authtoken | 不推荐 | 免费版现在强制登录、域名随机、有连接数限制 |
| Cloudflare Pages 直传（拖拽） | ❌ 需账号 | 不推荐今天用 | 需登录 Dash，且无凭据 |
| 已有服务器 SSH | — | ❌ 不可用 | 无 `~/.ssh/config`；`known_hosts` 只有内网/公司主机（`10.236.133.85`、`g.hz.netease.com:22222` 等），既非客户资产也无权部署；`id_rsa` 存在但未用于任何可确认的公网静态托管目标。**不读取/不输出任何密钥内容** |
| Docker / nginx 自建 | — | ❌ 不可用 | 本机无 docker；无公网 IP 无端口映射，自建无法出公网 |
| GitHub Pages | ❌ 需 GitHub 账号+仓库 | 备选（长期） | 本机有 git 但未探测到 GitHub 登录凭据；需账号，且国内访问 Pages 不稳定 |

---

## 5. 今天交付的 SOP（可直接照做）

```bash
cd /Users/caicaihongsheng/Desktop/test/lanqi-fluid

# 步骤 0：构建（SITE_URL 建议注入当天公网域名，使 canonical/sitemap 与真实 URL 一致；
#        隧道 URL 是随机临时的，可在拿到 URL 后重建，或直接忽略 canonical 差异）
npm run build
ls -lh dist/index.html        # 确认产物存在

# 步骤 1：只服务构建产物，绑定 127.0.0.1（不要绑 0.0.0.0，避免局域网暴露）
python3 -m http.server 8088 --bind 127.0.0.1 --directory dist
# 记录 PID：echo $! > /tmp/lanqi-http.pid

# 步骤 2：新终端起隧道（二选一，A 不行用 B）
ssh -T -n -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/tmp/lanqi-known_hosts \
    -o ServerAliveInterval=30 -R 80:localhost:8088 nokey@localhost.run
# 或
ssh -T -n -o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/tmp/lanqi-known_hosts \
    -o ServerAliveInterval=30 -R 80:localhost:8088 serveo.net

# 步骤 3：复制日志里的 https://... 地址，从公网自检（必须看到 200 + 正确标题）
curl -sS -L -o /tmp/check.html -w "%{http_code} %{size_download}B tls=%{ssl_verify_result}\n" "https://<公网地址>/"
grep -o '<title>[^<]*</title>' /tmp/check.html

# 步骤 4：把链接发给客户（说明是临时演示链接、当天有效、会失效）
# 步骤 5：演示结束收尾
kill "$(cat /tmp/lanqi-http.pid)";   # ssh 终端里 Ctrl+C
```

**保持链路存活的注意事项**：终端/SSH 会话不能被关闭；Mac 不能休眠（演示期间可用 `caffeinate -dims` 包住命令）；避免切换网络/Wi-Fi；建议演示前 10 分钟再开隧道，不要在早上就挂着裸奔。

---

## 6. 本机环境探测明细（供 Lead 复现/排障）

| 项目 | 结果 |
|---|---|
| Node / npm | v22.21.1 / 10.9.4（`.nvmrc`=22，`engines>=22.12.0` 满足） |
| npm 缓存问题 | 默认 `~/.npm` 有权限问题；构建/`npx` 需加 `--cache /Users/caicaihongsheng/Desktop/test/.npm-cache`（本会话未实际跑 `npm run build`，该产物由 Lead 构建；命令来自任务背景） |
| 已装工具 | `ssh` ✅、`python3` ✅、`curl` ✅、`brew` ✅（缓存写入被会话沙箱限制）、`git` ✅ |
| 未安装 | `cloudflared`、`ngrok`、`wrangler`、`netlify`、`vercel`、`surge`、`docker`（均未在 PATH） |
| 凭据文件 | `~/.cloudflared`、`~/.netlify`、`~/.vercel`、`~/.wrangler`、`~/.config/{netlify,cloudflare}` **均不存在**；环境变量无相关 Token（仅按变量名筛查，未打印任何值） |
| SSH | `~/.ssh/id_rsa` + `.pub` 存在（未读取内容）；**无 `~/.ssh/config`**；`known_hosts` 仅内网/公司主机 |
| 外网可达 | `api.cloudflare.com` ✅、`trycloudflare.com` ✅、`registry.npmjs.org` ✅、`api.github.com` ✅、`github.com`（不稳定：偶发超时/HTTP2 framing 错误，release 下载极慢） |
| 出网端口 | TCP/UDP 7844（Cloudflare Tunnel）✅、SSH 22 出网 ✅ |
| 本机对外 IP | 出口 IP 形如 `171.14.x.x`，`x-backend-addr` 记录见证据文件（未外泄其他敏感信息） |

---

## 7. 风险与限制（交付前必须向客户/负责人说明）

1. **临时链接的本质**：`*.app.lhr.life` / `*.serveousercontent.com` / `*.trycloudflare.com` 都是**随机、临时、无 SLA** 的域名，进程结束/机器重启/网络抖动即失效。**只能用于“今天看一眼”的演示交付，不能写进合同、不能印在名片/物料上。**
2. **单点在本机**：链接存活 = 这台 Mac 开机 + 不休眠 + 不换网 + SSH 不断。客户晚点再看可能已挂。演示期建议专人值守，并提前准备本地截图/录屏兜底。
3. **中国大陆访问**：本次验证是本机（国内出口）→ 公网边缘 → 回本机，**证明本机出网路径通**；但不等于客户在其他省份/手机 4G/5G 网络一定可达。Cloudflare `trycloudflare.com` 与 `serveo` 均存在被运营商 QoS/干扰的可能，**未做异地/多网络实测**。正式交付应选国内可备案的托管或已备案的国内 CDN。
4. **域名与合规**：`.example` 是保留域名，不可真实使用；若客户要自有域名 + 中国大陆托管，需真实域名 + **ICP 备案**（约 1–3 周，今天不可能完成）；若托管在境外（Cloudflare Pages/Netlify），无需备案但国内访问速度和稳定性不可控。
5. **暴露面**：隧道一旦开启，公网任何人可访问你本机 8088 上的 `dist/`；因此只暴露 `dist/`、绑 `127.0.0.1`、不要在隧道期间同端口跑开发服务器或含 `.env` 的目录。
6. **HTTPS**：三家中转均自动提供 HTTPS（已验证 TLS 校验通过）；自有域名场景由平台自动签发证书，无需自购证书。
7. **Astro 特性**：纯静态 `output: 'static'`、`trailingSlash: 'always'`、`build.format: 'directory'`，任何静态文件服务器都能托管；`python3 -m http.server` 不支持 gzip/自定义 404 页（本次用 `curl` 验证功能正常，`dist/404.html` 是否存在需构建确认——**未验证**）。长期托管请用 Cloudflare Pages/Netlify，它们原生处理 404 与缓存头。
8. **构建期 `SITE_URL`**：`astro.config.mjs` 支持 `SITE_URL` 环境变量注入真实站点地址（默认回退到不可访问的 `.example`）。临时隧道演示链接与 canonical/sitemap 不一致属正常现象，不影响页面可访问性。

---

## 8. 长期方案建议（今天的链接失效后）

1. 客户提供 **Cloudflare 账号**（首选，免费额度最宽、`pages.dev` HTTPS 自动、后续绑自有域名最顺）：`npx wrangler pages deploy dist --project-name lanqi-fluid`。
2. 或 **Netlify** 账号（对非技术客户最易操作，支持拖拽 `dist/`）：`npx netlify deploy --prod --dir=dist`。
3. 绑定真实域名（客户购买 `.com`/`.cn`），Cloudflare Pages/Netlify 后台加 CNAME + 自动 HTTPS；若主要访客在中国大陆，评估国内对象存储/静态托管 + CDN，并提前完成 ICP 备案。
4. 长期形态建议接 CI（GitHub Actions / Cloudflare Git 集成）：`main` 分支 push 自动 `npm run build` + 部署，避免每次手工操作。

---

## 9. 证据清单（本机临时目录，调研结束未删除，可复核后清理）

```
/tmp/lanqi-deploy-test/
├── site/index.html               # 验证用临时页面
├── pub_headers.txt / pub_body.html      # localhost.run 测试页公网响应证据
├── dist_pub_headers.txt / dist_pub.html # localhost.run 真实 dist 公网响应证据（61836B）
├── tunnel.log / dist_tunnel.log         # SSH 隧道日志（含公网 URL）
├── serveo_headers.txt / serveo_body.html# serveo 公网响应证据
├── release.json                  # cloudflared 最新版本元数据（2026.12.0, 19,979,778 B）
└── cloudflared.tgz               # 仅下到 6.1MB 的不完整二进制（可删除）
```

清理临时目录（确认不再需要证据后执行）：

```bash
rm -rf /tmp/lanqi-deploy-test
```

> 本文件之外未修改任何项目文件；未执行 git commit；未安装需要 sudo 的软件；未读取/输出任何密钥内容。
