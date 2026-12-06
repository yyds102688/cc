#!/usr/bin/env bash
# 澜启流体官网 · VPS 一次性初始化（在 VPS 上执行，由 deploy/setup-vps.sh 上传后调用）
#
# 作用：安装 Caddy → 创建站点目录 → 写入 Caddyfile → 启动服务 → 放行防火墙端口
# 环境变量：DOMAIN（必填）、TARGET_DIR（默认 /var/www/lanqi）、DEPLOY_USER（目录所有者，默认调用者）
set -euo pipefail

DOMAIN="${DOMAIN:?需要 DOMAIN 环境变量}"
TARGET_DIR="${TARGET_DIR:-/var/www/lanqi}"
DEPLOY_USER="${DEPLOY_USER:-}"
PUBLIC_IP="${PUBLIC_IP:-}"
SITE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# 纯 IP（只含数字和点）→ 只监听 HTTP :80；域名 → 由 Caddy 自动签发 HTTPS 证书
case "$DOMAIN" in
  *[!0-9.]*) SITE_ADDRESS="$DOMAIN" ;;
  *) SITE_ADDRESS=":80" ;;
esac

log()  { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
ok()   { printf '  \033[1;32m✓\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[!]\033[0m %s\n' "$*"; }
die()  { printf '\033[1;31m[x]\033[0m %s\n' "$*" >&2; exit 1; }

# 以 root 重新执行（会提示 sudo 密码）
if [[ "$(id -u)" -ne 0 ]]; then
  log "需要 root 权限，使用 sudo 重新执行"
  exec sudo --preserve-env=DOMAIN,TARGET_DIR,DEPLOY_USER,PUBLIC_IP bash "$0" "$@"
fi

[[ -f "$SITE_DIR/Caddyfile" ]] || die "缺少 Caddyfile 模板（应与本脚本同目录）"
case "$DOMAIN" in
  *.example) die "DOMAIN 不能是占位域名（.example）" ;;
  */*) die "DOMAIN 不能包含路径" ;;
esac

# shellcheck disable=SC1091
. /etc/os-release 2>/dev/null || true
case "${ID:-}" in
  debian|ubuntu|linuxmint) ;;
  *) die "本脚本只支持 Debian/Ubuntu，当前系统：${PRETTY_NAME:-未知}。请先手动安装 Caddy。" ;;
esac

export DEBIAN_FRONTEND=noninteractive
log "安装基础依赖（apt）"
apt-get update -y
apt-get install -y --no-install-recommends \
  ca-certificates curl gnupg apt-transport-https debian-keyring debian-archive-keyring rsync

if ! command -v caddy >/dev/null 2>&1; then
  log "添加 Caddy 官方 APT 源"
  curl -fsSL 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' \
    | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -fsSL 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' \
    > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -y
  apt-get install -y caddy
else
  ok "Caddy 已安装：$(caddy version | head -1)"
fi

log "创建站点目录 $TARGET_DIR"
mkdir -p "$TARGET_DIR"
chmod 755 "$TARGET_DIR"
# 上一版备份目录：/var/www 父目录通常只有 root 可写，
# 所以由本脚本（root）创建并把所有权交给部署用户。
BACKUP_DIR="${TARGET_DIR}.prev"
mkdir -p "$BACKUP_DIR"
chmod 755 "$BACKUP_DIR"
if [[ -n "$DEPLOY_USER" ]] && id "$DEPLOY_USER" >/dev/null 2>&1; then
  chown -R "$DEPLOY_USER": "$TARGET_DIR" "$BACKUP_DIR"
  ok "目录所有者：$DEPLOY_USER（含备份目录 $BACKUP_DIR）"
else
  warn "未指定有效的 DEPLOY_USER，目录所有者保持 root；rsync 上传时请用匹配的账号"
fi

log "写入 Caddy 配置（站点地址：${SITE_ADDRESS}）"
tmpcfg="$(mktemp)"
trap 'rm -f "$tmpcfg"' EXIT
sed -e "s|__SITE_ADDRESS__|$SITE_ADDRESS|g" -e "s|__TARGET_DIR__|$TARGET_DIR|g" "$SITE_DIR/Caddyfile" > "$tmpcfg"
# 旧 IP 访问 → 正式域名（仅域名模式下追加，避免 HTTP 先 308 到不存在的 https://IP）
if [[ "$SITE_ADDRESS" != ":80" && -n "$PUBLIC_IP" && "$PUBLIC_IP" != "$DOMAIN" ]]; then
  printf '\n# 旧 IP 地址：永久跳转到正式域名\nhttp://%s {\n\tredir https://%s{uri} permanent\n}\n' "$PUBLIC_IP" "$DOMAIN" >> "$tmpcfg"
  ok "已追加 IP 跳转：http://${PUBLIC_IP} → https://${DOMAIN}"
fi
caddy validate --config "$tmpcfg" --adapter caddyfile \
  || die "Caddyfile 校验失败，未改动线上配置（模板：deploy/Caddyfile）"

if [[ -f /etc/caddy/Caddyfile ]]; then
  backup="/etc/caddy/Caddyfile.bak.$(date +%Y%m%d%H%M%S)"
  cp -a /etc/caddy/Caddyfile "$backup"
  ok "已备份原配置：$backup"
fi
install -m 644 "$tmpcfg" /etc/caddy/Caddyfile
systemctl enable caddy >/dev/null 2>&1 || true
systemctl restart caddy
systemctl is-active --quiet caddy || die "Caddy 启动失败：journalctl -u caddy -n 50 --no-pager"
ok "Caddy 已启动并监听 80/443"

log "防火墙检查"
if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -q 'Status: active'; then
  ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null
  ok "ufw 已放行 80/443"
else
  warn "未检测到激活的 ufw。若用云厂商安全组，请在控制台放行 80/443 入站"
fi
if command -v firewall-cmd >/dev/null 2>&1 && firewall-cmd --state 2>/dev/null | grep -q running; then
  firewall-cmd --permanent --add-service=http >/dev/null
  firewall-cmd --permanent --add-service=https >/dev/null
  firewall-cmd --reload >/dev/null
  ok "firewalld 已放行 80/443"
fi

log "初始化完成"
if [[ "$SITE_ADDRESS" == ":80" ]]; then
  ok "当前为 IP 模式：Caddy 监听 HTTP 80 端口，无 HTTPS 证书"
  warn "绑定域名后：把 deploy.env 的 DOMAIN 改成域名，重跑 deploy/setup-vps.sh 即可自动切换 HTTPS + 自动证书"
else
  ok "DNS A 记录指向本机公网 IP 后，Caddy 会在首个 HTTPS 请求时自动签发 Let's Encrypt 证书"
fi
warn "下一步（本地执行）：确认 DNS 解析正确（或直接用 IP），然后 bash deploy/deploy.sh 上传站点"
