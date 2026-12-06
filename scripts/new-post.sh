#!/usr/bin/env bash
# 快速创建博客草稿。纯 bash，适合 curl | bash 场景。
# 功能为 npm run new 的子集：不自动登记中文标签映射，需手动编辑 shared/tag-slugs.json。

set -euo pipefail

POSTS_DIR="content/posts"
mkdir -p "$POSTS_DIR"

echo "创建新文章（bash 简化版）"
echo "提示：标题和摘要避免使用双引号与反斜杠"
echo

read -rp "标题：" title
if [[ -z "$title" ]]; then
  echo "标题不能为空" >&2
  exit 1
fi

read -rp "标签（逗号分隔）：" tags_input
read -rp "摘要：" description
read -rp "Slug（留空使用时间戳）：" slug

if [[ -z "$slug" ]]; then
  slug="post-$(date +%Y%m%d)-$(openssl rand -hex 2 2>/dev/null || echo $RANDOM)"
fi

# 简单清洗：小写、空格转连字符、去掉非法字符
slug=$(echo "$slug" | tr '[:upper:]' '[:lower:]' | tr ' ' '-' | sed 's/[^a-z0-9-]//g')

# 冲突检测
base="$slug"
n=2
while [[ -f "$POSTS_DIR/$slug.md" ]]; do
  slug="$base-$n"
  n=$((n + 1))
done

read -rp "立即发布？(y/N)：" publish
draft="true"
if [[ "$publish" =~ ^[Yy]$ ]]; then
  draft="false"
fi

# 转义双引号，防止破坏 YAML
title_escaped=$(echo "$title" | sed 's/"/\\"/g')
description_escaped=$(echo "$description" | sed 's/"/\\"/g')

cat > "$POSTS_DIR/$slug.md" <<EOF
---
title: "$title_escaped"
date: $(date +%Y-%m-%d)
tags: [$tags_input]
description: "$description_escaped"
draft: $draft
---

在这里写正文。
EOF

echo
echo "✓ 已创建 $POSTS_DIR/$slug.md"
if [[ "$draft" == "true" ]]; then
  echo "✓ 草稿模式，发布时把 draft: true 改为 false"
fi
echo "提示：如有中文标签，请手动编辑 shared/tag-slugs.json 登记映射"
