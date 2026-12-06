#!/usr/bin/env bash
# 澜启流体官网 · VPS 一次性初始化（在本地执行）
#
# 作用：上传 deploy/bootstrap-vps.sh + deploy/Caddyfile，然后在服务器上执行初始化：
#       安装 Caddy、创建 /var/www/lanqi、写入 Caddyfile、启动服务、放行 80/443。
#
# 用法：
#   cp deploy/deploy.env.example deploy/deploy.env   # 填写域名与 SSH 信息
#   bash deploy/setup-vps.sh
#   DRY_RUN=1 bash deploy/setup-vps.sh               # 演练：只打印命令
#
# 说明：只需执行一次；之后日常发布用 bash deploy/deploy.sh。
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$REPO_ROOT/deploy/deploy.env"

log()  { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
ok()   { printf '  \033[1;32m✓\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[!]\033[0m %s\n' "$*"; }
die()  { printf '\033[1;31m[x]\033[0m %s\n' "$*" >&2; exit 1; }

[[ -f "$ENV_FILE" ]] || die "缺少 ${ENV_FILE}。先执行：cp deploy/deploy.env.example deploy/deploy.env 并填写。"
# shellcheck disable=SC1090
set -a; . "$ENV_FILE"; set +a

: "${VPS_HOST:?deploy.env 缺少 VPS_HOST}"
: "${VPS_USER:=root}"
: "${VPS_PORT:=22}"
: "${DOMAIN:?deploy.env 缺少 DOMAIN}"
: "${REMOTE_DIR:=/var/www/lanqi}"
SSH_KEY="${SSH_KEY:-}"

case "$DOMAIN" in
  *.example) die "DOMAIN 仍是占位域名（.example），请在 deploy.env 填写真实域名" ;;
  */*) die "DOMAIN 不能包含路径：$DOMAIN" ;;
esac

if [[ "$SSH_KEY" == '~/'* ]]; then SSH_KEY="$HOME/${SSH_KEY#'~/'}"; fi

SSH_OPTS=(-p "$VPS_PORT" -o ConnectTimeout=10 -o ServerAliveInterval=15 -o StrictHostKeyChecking=accept-new -o BatchMode=yes)
[[ -n "${SSH_KNOWN_HOSTS:-}" ]] && SSH_OPTS+=(-o "UserKnownHostsFile=$SSH_KNOWN_HOSTS")
[[ -n "$SSH_KEY" ]] && SSH_OPTS+=(-i "$SSH_KEY")
SSH_TARGET="$VPS_USER@$VPS_HOST"

RSYNC_SSH="ssh -p $VPS_PORT -o ConnectTimeout=10 -o StrictHostKeyChecking=accept-new -o BatchMode=yes"
[[ -n "${SSH_KNOWN_HOSTS:-}" ]] && RSYNC_SSH="$RSYNC_SSH -o UserKnownHostsFile=$SSH_KNOWN_HOSTS"
[[ -n "$SSH_KEY" ]] && RSYNC_SSH="$RSYNC_SSH -i $SSH_KEY"
RSYNC_ARGS=(-az -e "$RSYNC_SSH")

DRY_RUN="${DRY_RUN:-0}"

if [[ "$DRY_RUN" == "1" ]]; then
  warn "DRY_RUN=1：只打印命令，不连接服务器"
  printf '  ssh %s "mkdir -p /tmp/lanqi-deploy"\n' "$SSH_TARGET"
  printf '  rsync %s %q %q %q\n' "${RSYNC_ARGS[*]}" \
    "$REPO_ROOT/deploy/bootstrap-vps.sh" "$REPO_ROOT/deploy/Caddyfile" "$SSH_TARGET:/tmp/lanqi-deploy/"
  printf '  ssh -tt %s "DOMAIN=%q TARGET_DIR=%q DEPLOY_USER=%q bash /tmp/lanqi-deploy/bootstrap-vps.sh"\n' \
    "$SSH_TARGET" "$DOMAIN" "$REMOTE_DIR" "$VPS_USER"
  exit 0
fi

log "检查 SSH 连接 $SSH_TARGET:$VPS_PORT"
ssh "${SSH_OPTS[@]}" "$SSH_TARGET" true \
  || die "无法 SSH 连接 $SSH_TARGET:${VPS_PORT}。检查 deploy.env 的 VPS_HOST / VPS_USER / VPS_PORT / SSH_KEY。"

# DNS 预检：域名没有解析到这台 VPS 时，Caddy 无法签发证书；IP 模式跳过
case "$DOMAIN" in
  *[!0-9.]*)
    if command -v dig >/dev/null 2>&1; then
      RESOLVED="$(dig +short "$DOMAIN" A 2>/dev/null | tail -n 1)"
      if [[ -z "$RESOLVED" ]]; then
        warn "域名 ${DOMAIN} 暂无 A 记录；Caddy 签发证书会失败，请先配好 DNS 再执行 deploy.sh"
      elif [[ "$RESOLVED" != "$VPS_HOST" ]]; then
        warn "域名 ${DOMAIN} 解析到 ${RESOLVED}，与 VPS_HOST ${VPS_HOST} 不一致；证书可能签发失败"
      else
        ok "DNS 预检通过：${DOMAIN} → $RESOLVED"
      fi
    fi
    ;;
  *)
    ok "IP 模式（${DOMAIN}）：跳过 DNS 预检，Caddy 将只监听 HTTP 80"
    ;;
esac

log "上传引导脚本到 /tmp/lanqi-deploy/"
ssh "${SSH_OPTS[@]}" "$SSH_TARGET" "mkdir -p /tmp/lanqi-deploy"
rsync "${RSYNC_ARGS[@]}" \
  "$REPO_ROOT/deploy/bootstrap-vps.sh" "$REPO_ROOT/deploy/Caddyfile" \
  "$SSH_TARGET:/tmp/lanqi-deploy/"
ok "上传完成"

# 域名模式下：如果 VPS_HOST 本身是 IP，就在 Caddy 里把它 308 到正式域名
PUBLIC_IP=""
case "$VPS_HOST" in
  *[!0-9.]*) ;;
  *) PUBLIC_IP="$VPS_HOST" ;;
esac

BOOTSTRAP_CMD="env DOMAIN='$DOMAIN' TARGET_DIR='$REMOTE_DIR' DEPLOY_USER='$VPS_USER' PUBLIC_IP='$PUBLIC_IP' bash /tmp/lanqi-deploy/bootstrap-vps.sh"
if [[ -n "${SUDO_PASS:-}" ]]; then
  log "在服务器上执行初始化（sudo -S 非交互，用 SUDO_PASS）"
  printf '%s\n' "$SUDO_PASS" | ssh "${SSH_OPTS[@]}" "$SSH_TARGET" "sudo -S -p '' $BOOTSTRAP_CMD"
else
  log "在服务器上执行初始化（如提示，请输入 sudo 密码）"
  ssh -tt "${SSH_OPTS[@]}" "$SSH_TARGET" "$BOOTSTRAP_CMD"
fi

log "初始化脚本执行结束"
warn "请确认：1) DNS A 记录指向 ${VPS_HOST}；2) 云安全组已放行 80/443；3) 执行 bash deploy/deploy.sh 上传站点"
