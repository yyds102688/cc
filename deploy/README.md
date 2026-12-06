# VPS 部署手册

澜启流体官网是纯静态站点（`astro build` → `dist/`），VPS 上只需要一个 **Caddy** 做静态文件服务。
Node.js 只在本机构建时使用，服务器不安装 Node，也没有进程守护、反向代理或数据库。

## 0. 架构

```text
本地 macOS                           VPS（Ubuntu / Debian）
┌──────────────────────┐            ┌──────────────────────────────┐
│ npm run build        │            │ Caddy :80 / :443             │
│   SITE_URL=https://  │  rsync     │   root /var/www/lanqi        │
│   domain             │ ─────────► │   ├── index.html             │
│ dist/                │  dist/     │   ├── _astro/...             │
└──────────────────────┘            │   ├── sitemap-index.xml      │
                                    │   └── ...                    │
                                    │ /var/www/lanqi.prev（上一版）│
                                    └──────────────────────────────┘
                                         ▲
                                    自动 HTTPS（Let's Encrypt）
```

- 部署方式：**本地构建 + rsync 上传**。服务器不跑构建，回滚只需换回上一版目录。
- HTTPS：Caddy 首次收到 HTTPS 请求时自动申请并续期证书，无需 certbot。
- 静态文件没有服务端逻辑，`rsync --delete` 会清掉服务器上多余文件。

> **无域名（IP 模式）**：`deploy.env` 的 `DOMAIN` 直接填 VPS IP，脚本会自动只监听 HTTP 80，公网地址为 `http://<IP>`（无证书）。
> 之后拿到域名并解析到 VPS，把 `DOMAIN` 改成域名，重跑 `setup-vps.sh` + `deploy.sh` 即切换 HTTPS，其他不用改。

## 1. 前置条件

| 项 | 要求 |
|---|---|
| VPS | Ubuntu 22.04/24.04 或 Debian 12，1C1G 足够 |
| 权限 | SSH 可登录；`root` 或带 sudo 的账号 |
| 网络 | 云安全组 / 防火墙放行 **80 和 443** 入站（22 保持开放） |
| 域名（可选） | 有域名就配 A 记录指向 VPS；没有可先用 IP 上线（HTTP，无证书） |
| 本机 | Node.js 按 `.nvmrc`（22.23.5，最低 22.22.1）、rsync、ssh、curl；macOS 自带 openrsync 已验证可用 |

DNS 检查（本机执行，应返回 VPS 的 IP）：

```bash
dig +short your-domain.com
```

> 域名用 Cloudflare 时注意：橙色云朵（代理开启）会让 Caddy 的 HTTP-01 证书验证失败。首次签发请先关成灰色云朵（DNS only），证书签发后再决定是否开代理；开代理时 Caddy 侧可用 DNS challenge，或直接让 Cloudflare 终止 TLS。

## 2. 一次性初始化 VPS

```bash
cd lanqi-fluid

# 2.1 填写配置（deploy.env 已被 .gitignore 忽略）
cp deploy/deploy.env.example deploy/deploy.env
$EDITOR deploy/deploy.env
# 必填：DOMAIN / VPS_HOST / VPS_USER / VPS_PORT / SSH_KEY（可选）

# 2.2 先演练，确认命令无误
DRY_RUN=1 bash deploy/setup-vps.sh

# 2.3 正式初始化（会安装 Caddy，需要 sudo 密码）
bash deploy/setup-vps.sh
```

初始化脚本做的事：

1. `apt-get` 安装 `rsync`、`ca-certificates`、`curl` 等依赖；
2. 添加 Caddy 官方 APT 源并安装（已装则跳过）；
3. 创建 `/var/www/lanqi`，目录所有者设为登录用户；
4. 用 `deploy/Caddyfile` 模板写入 `/etc/caddy/Caddyfile`，先 `caddy validate` 再切换，失败不影响线上；
5. `systemctl enable --now caddy`；
6. 如 ufw / firewalld 已启用，放行 80/443。

## 3. 日常发布

```bash
cd lanqi-fluid

DRY_RUN=1 bash deploy/deploy.sh   # 可选：演练
bash deploy/deploy.sh             # 构建 → 上传 → 线上校验
```

脚本流程：

1. 校验 `deploy/deploy.env` 和 SSH 连通性；
2. `SITE_URL=https://<DOMAIN> npm run build`，并断言 canonical / sitemap 里是真实域名；
3. 服务器上把当前版本复制为 `/var/www/lanqi.prev`（回滚用）；
4. `rsync -az --delete` 上传 `dist/`；
5. 从 `dist/` 自动发现所有页面路由，逐一 `curl` 校验 200，并检查 404 与 HTTP→HTTPS 跳转。

上线后可直接验证：

```bash
curl -I https://your-domain.com/
dig +short your-domain.com
```

## 4. 首次上线验收清单

- [ ] `https://<DOMAIN>/` 返回 200，证书有效（浏览器无警告）；IP 模式则为 `http://<IP>/` 返回 200（无证书）
- [ ] `http://` 自动 301/308 到 `https://`（仅域名模式）
- [ ] 所有页面路由 200（脚本自动发现，当前阶段只有 `/`）
- [ ] 未知路径返回真实 404（页面完成后应有 `/404.html` 与 noindex）
- [ ] `/sitemap-index.xml`、`/robots.txt`、`/llms.txt` 可访问（页面/SEO 完成后生成）
- [ ] canonical、`og:url`、sitemap 中的域名 = 线上域名（脚本已断言）
- [ ] 手机端无横向滚动，菜单可用
- [ ] 页脚演示声明仍在（真实客户上线前）

## 5. 回滚

部署脚本把上一版留在服务器 `/var/www/lanqi.prev`：

```bash
ssh -p <PORT> <USER>@<HOST> \
  "rsync -a --delete /var/www/lanqi.prev/ /var/www/lanqi/ && systemctl reload caddy"
```

或修复代码后重新执行 `bash deploy/deploy.sh`（历史版本在 Git 中）。

## 6. 常见问题

| 现象 | 原因 / 处理 |
|---|---|
| 访问超时 | 云安全组未放行 80/443；或 DNS 未生效。`dig +short` 确认 |
| 浏览器证书报错 / `curl` 报 SSL 错误 | 证书签发中（首次需几十秒）；看 `journalctl -u caddy -n 50 --no-pager` |
| Caddy 申请证书失败 | 80 被占用/未放行；域名解析未指向本机；Cloudflare 代理开启（见第 1 节） |
| `rsync` 报 Permission denied | `/var/www/lanqi` 所有者不是登录用户，重跑 `bash deploy/setup-vps.sh` 修正 |
| 访问返回 403 | 目录权限不是 755 / 文件不可读，检查 `--chmod=D755,F644` 是否生效 |
| 页面 404 但文件存在 | `deploy.env` 的 `REMOTE_DIR` 与 Caddyfile 的 `root` 不一致，重跑 `setup-vps.sh` |
| 中文域名/自定义端口 | `DOMAIN` 只填主机名（不含协议与路径）；端口默认 22 |
| 用旧 IP 访问 | 域名模式下会 308 跳转到 `https://<域名>{uri}`；仅当 `VPS_HOST` 是 IP 时自动追加该跳转 |
| 裸域和 `www` 都要能访问 | 两个域名都要有 A/CNAME 记录指向 VPS，再把 Caddyfile 站点块写成 `example.com, www.example.com { ... }`；只配一个就写两个域名会导致另一个签发证书失败 |
| 服务器装 Caddy 慢 | 国内 VPS 访问 cloudsmith 可能慢；可改用系统源 `apt-get install -y caddy` |

查看服务与日志：

```bash
ssh -p <PORT> <USER>@<HOST>
sudo systemctl status caddy
sudo journalctl -u caddy -n 50 --no-pager
sudo caddy validate --config /etc/caddy/Caddyfile
```

## 7. 安全约定

- `deploy/deploy.env` 含服务器地址与密钥路径，**已被 .gitignore 忽略，不要提交**。
- 私钥只放本机 `~/.ssh/`，不要写进脚本、文档或聊天记录。
- 建议为部署单独生成密钥：`ssh-keygen -t ed25519 -f ~/.ssh/lanqi_vps`，公钥写入服务器 `~/.ssh/authorized_keys`。
- 长期不建议用 root 登录；可建 `deploy` 用户 + sudo，把 `deploy.env` 的 `VPS_USER` 改为该用户。

## 8. 与云托管的取舍

| 方案 | 优点 | 代价 |
|---|---|---|
| VPS + Caddy | 完全可控、成本低、无平台锁定 | 需自己管系统更新、证书、安全组 |
| Cloudflare Pages / Netlify | 免运维、全球 CDN、自动回滚 | 依赖平台账号；国内访问质量不稳定 |

本站是纯静态、流量不大，两种都够用；已按 VPS 方案准备脚本。
