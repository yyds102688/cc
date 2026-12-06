#!/usr/bin/env bash
# 澜启流体官网 · 日常发布脚本（在本地执行）
#
# 流程：读取 deploy/deploy.env → 本地构建（注入 SITE_URL）→ rsync 上传 dist/ → 线上 HTTP 校验
#
# 用法：
#   cp deploy/deploy.env.example deploy/deploy.env   # 首次：填写域名与 SSH 信息
#   bash deploy/deploy.sh                             # 正式部署
#   DRY_RUN=1 bash deploy/deploy.sh                   # 演练：构建 + 打印命令，不连服务器
#
# 依赖（本机）：bash、node/npm、rsync、ssh、curl。
# 服务器端只需要 Caddy（由 deploy/setup-vps.sh 一次性初始化）。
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

# 展开 ~ 开头的私钥路径
if [[ "$SSH_KEY" == '~/'* ]]; then SSH_KEY="$HOME/${SSH_KEY#'~/'}"; fi

SSH_OPTS=(-p "$VPS_PORT" -o ConnectTimeout=10 -o ServerAliveInterval=15 -o StrictHostKeyChecking=accept-new -o BatchMode=yes)
[[ -n "${SSH_KNOWN_HOSTS:-}" ]] && SSH_OPTS+=(-o "UserKnownHostsFile=$SSH_KNOWN_HOSTS")
[[ -n "$SSH_KEY" ]] && SSH_OPTS+=(-i "$SSH_KEY")
SSH_TARGET="$VPS_USER@$VPS_HOST"

remote() { ssh "${SSH_OPTS[@]}" "$SSH_TARGET" "$@"; }

RSYNC_SSH="ssh -p $VPS_PORT -o ConnectTimeout=10 -o StrictHostKeyChecking=accept-new -o BatchMode=yes"
[[ -n "${SSH_KNOWN_HOSTS:-}" ]] && RSYNC_SSH="$RSYNC_SSH -o UserKnownHostsFile=$SSH_KNOWN_HOSTS"
[[ -n "$SSH_KEY" ]] && RSYNC_SSH="$RSYNC_SSH -i $SSH_KEY"
# 注意：macOS 自带的是 openrsync，不支持 --chmod=D755,F644；权限在上传后远端统一修正
RSYNC_ARGS=(-az --delete --delay-updates -e "$RSYNC_SSH")

# 公网访问地址：优先用 deploy.env 的 SITE_URL；否则域名 → https，纯 IP → http
if [[ -z "${SITE_URL:-}" ]]; then
  case "$DOMAIN" in
    *[!0-9.]*) SITE_URL="https://$DOMAIN" ;;
    *) SITE_URL="http://$DOMAIN" ;;
  esac
fi
BASE_URL="${SITE_URL%/}"
case "$BASE_URL" in
  http://*|https://*) ;;
  *) die "SITE_URL 必须以 http:// 或 https:// 开头：$SITE_URL" ;;
esac

DRY_RUN="${DRY_RUN:-0}"

# ── 1) SSH 连通性 ───────────────────────────────────────────────
if [[ "$DRY_RUN" == "1" ]]; then
  warn "DRY_RUN=1：跳过 SSH 连接与上传，只做构建并打印将执行的命令"
else
  log "检查 SSH 连接 $SSH_TARGET:$VPS_PORT"
  remote true || die "无法 SSH 连接 $SSH_TARGET:${VPS_PORT}。检查 deploy.env 的 VPS_HOST / VPS_USER / VPS_PORT / SSH_KEY。"
  ok "SSH 连接正常"
fi

# ── 2) 构建（注入真实公网地址）──────────────────────────────────
log "本地构建（SITE_URL=${BASE_URL}）"
( cd "$REPO_ROOT" && SITE_URL="$BASE_URL" npm run build )
[[ -f "$REPO_ROOT/dist/index.html" ]] || die "构建失败：缺少 dist/index.html"
grep -qF "$BASE_URL" "$REPO_ROOT/dist/index.html" \
  || die "canonical 未使用 ${BASE_URL}，检查 SITE_URL 是否生效"
if [[ -f "$REPO_ROOT/dist/sitemap-0.xml" ]]; then
  grep -qF "$BASE_URL" "$REPO_ROOT/dist/sitemap-0.xml" \
    || die "sitemap 未使用 ${BASE_URL}，检查 SITE_URL 是否生效"
fi
ok "构建完成，公网地址已注入 canonical / sitemap"

# ── 3) 上传 ─────────────────────────────────────────────────────
if [[ "$DRY_RUN" == "1" ]]; then
  log "DRY_RUN：将执行的远端操作"
  printf '  ssh %s "mkdir -p %q"\n' "$SSH_TARGET" "$REMOTE_DIR"
  printf '  rsync %s %q %q\n' "${RSYNC_ARGS[*]}" "$REPO_ROOT/dist/" "$SSH_TARGET:$REMOTE_DIR/"
  exit 0
fi

log "创建远端目录 $REMOTE_DIR"
remote "mkdir -p '$REMOTE_DIR'"

# 保留上一版，便于服务器侧快速回滚。
# .prev 目录由 setup-vps.sh（root）创建并交给部署用户，避免 /var/www 父目录不可写导致失败。
BACKUP_OUT="$(remote "if [ -d '$REMOTE_DIR' ] && [ -n \"\$(ls -A '$REMOTE_DIR' 2>/dev/null)\" ]; then rsync -a --delete '$REMOTE_DIR/' '$REMOTE_DIR.prev/'; echo BACKED_UP; else echo FIRST_DEPLOY; fi" 2>&1)" || true
case "$BACKUP_OUT" in
  *BACKED_UP*)    ok "已备份上一版到 $REMOTE_DIR.prev" ;;
  *FIRST_DEPLOY*) ok "首次部署，暂无上一版可备份" ;;
  *)              warn "备份上一版失败（继续发布）：$BACKUP_OUT" ;;
esac

log "上传 dist/ → $SSH_TARGET:$REMOTE_DIR/"
rsync "${RSYNC_ARGS[@]}" "$REPO_ROOT/dist/" "$SSH_TARGET:$REMOTE_DIR/"
# 远端权限修正：目录 755 / 文件 644，保证 caddy 用户可读
remote "chmod -R u+rwX,go+rX '$REMOTE_DIR'"
ok "上传完成"

# ── 4) 线上校验 ─────────────────────────────────────────────────
# 首次 HTTPS 部署会触发 Let's Encrypt 签发证书，先做一次长超时预热，避免校验误判
if [[ "$BASE_URL" == https://* ]]; then
  log "预热 HTTPS（首次请求会签发证书，最长等待 60s）"
  curl -sS -o /dev/null --max-time 60 "$BASE_URL/" 2>/dev/null || true
fi

log "线上校验 $BASE_URL"
FAIL=0
check_url() {
  local path="$1" want="$2" code="" attempt
  for attempt in 1 2; do
    code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 20 "$BASE_URL$path" 2>/dev/null || true)
    [[ -z "$code" ]] && code="000"
    [[ "$code" == "$want" ]] && break
    [[ "$code" != "000" ]] && break
    sleep 3
  done
  if [[ "$code" == "$want" ]]; then
    ok "$path  → $code"
  else
    warn "$path  → ${code}（期望 ${want}）"
    FAIL=1
  fi
}

# 从 dist 自动发现所有页面路由（build.format: 'directory'）
while IFS= read -r f; do
  rel="${f#"$REPO_ROOT/dist"}"
  check_url "${rel%/index.html}/" 200
done < <(find "$REPO_ROOT/dist" -name index.html | sort)

# 静态文件：存在才校验（当前项目阶段 robots/llms 可能尚未生成）
for p in /sitemap-index.xml /sitemap-0.xml /robots.txt /llms.txt /favicon.svg /og-default.png; do
  if [[ -e "$REPO_ROOT/dist${p}" ]]; then
    check_url "$p" 200
  else
    warn "$p 尚未生成（页面/SEO 补齐后再部署一次）"
  fi
done

# 未知路径应返回真实 404
check_url "/__deploy_check_404__/" 404

# HTTPS 模式额外检查 HTTP → HTTPS 跳转（IP 模式没有 HTTPS，跳过）
if [[ "$BASE_URL" == https://* ]]; then
  HTTP_CODE=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 "http://$DOMAIN/" 2>/dev/null || true)
  case "$HTTP_CODE" in
    301|302|308) ok "HTTP → HTTPS 跳转 $HTTP_CODE" ;;
    *) warn "HTTP → HTTPS 跳转异常：$HTTP_CODE" ;;
  esac
fi

[[ "$FAIL" -eq 0 ]] || die "线上校验未通过，见上方 ✗ 项。可先在服务器上回滚：ssh 登录后执行 rsync -a --delete '$REMOTE_DIR.prev/' '$REMOTE_DIR/'"
log "部署完成：$BASE_URL/"
