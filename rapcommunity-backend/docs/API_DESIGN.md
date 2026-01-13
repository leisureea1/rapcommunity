# RapCommunity 后端 API 开发文档 v2.0

## 技术栈

- **框架**: NestJS
- **数据库**: PostgreSQL
- **ORM**: TypeORM
- **认证**: JWT + Passport
- **实时通信**: Socket.IO
- **缓存**: Redis
- **API 风格**: RESTful
- **文档**: Swagger/OpenAPI

---

## 数据库设计

### 1. 用户表 (users)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| email | VARCHAR(255) | 邮箱，唯一，可空 |
| phone | VARCHAR(20) | 手机号，唯一，可空 |
| password_hash | VARCHAR(255) | 密码哈希，可空(第三方登录) |
| username | VARCHAR(50) | 用户名，唯一 |
| display_name | VARCHAR(100) | 显示名称 |
| avatar_url | TEXT | 头像URL |
| bio | TEXT | 个人简介 |
| location | VARCHAR(100) | 所在地 |
| role | ENUM | **权限角色**: user, moderator, admin |
| status | ENUM | 状态: active, banned, deleted |
| is_verified | BOOLEAN | 是否官方认证 |
| is_online | BOOLEAN | 是否在线 |
| total_plays | INTEGER | 总播放量，默认0 |
| followers_count | INTEGER | 粉丝数，默认0 |
| following_count | INTEGER | 关注数，默认0 |
| last_login_at | TIMESTAMP | 最后登录时间 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |
| deleted_at | TIMESTAMP | 软删除时间，可空 |

### 2. 用户身份标签表 (user_identities)

> 身份标签与权限角色分离，支持多选

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 用户ID，外键 |
| identity | ENUM | 身份: rapper, producer, dj, listener, photographer, editor |
| is_primary | BOOLEAN | 是否主要身份 |
| created_at | TIMESTAMP | 创建时间 |

**唯一约束**: (user_id, identity)


### 3. 用户风格标签表 (user_style_tags)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 用户ID，外键 |
| tag_name | VARCHAR(50) | 风格标签 (Old School, Trap, Drill等) |

### 4. 第三方账号绑定表 (user_oauth_accounts)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 用户ID，外键 |
| provider | ENUM | 平台: wechat, qq, weibo, apple |
| provider_user_id | VARCHAR(255) | 第三方平台用户ID (openid) |
| provider_unionid | VARCHAR(255) | 微信unionid，可空 |
| nickname | VARCHAR(100) | 第三方昵称 |
| avatar_url | TEXT | 第三方头像 |
| access_token | TEXT | 访问令牌，可空 |
| refresh_token | TEXT | 刷新令牌，可空 |
| token_expires_at | TIMESTAMP | 令牌过期时间，可空 |
| raw_data | JSONB | 原始用户信息 |
| created_at | TIMESTAMP | 绑定时间 |
| updated_at | TIMESTAMP | 更新时间 |

**唯一约束**: (provider, provider_user_id)

### 5. 刷新令牌表 (refresh_tokens)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 用户ID，外键 |
| token_hash | VARCHAR(255) | Token哈希值 |
| device_info | VARCHAR(255) | 设备信息，可空 |
| ip_address | VARCHAR(50) | IP地址 |
| expires_at | TIMESTAMP | 过期时间 |
| revoked_at | TIMESTAMP | 撤销时间，可空 |
| created_at | TIMESTAMP | 创建时间 |

### 6. 密码重置令牌表 (password_reset_tokens)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 用户ID，外键 |
| token_hash | VARCHAR(255) | Token哈希值 |
| expires_at | TIMESTAMP | 过期时间 (15分钟) |
| used_at | TIMESTAMP | 使用时间，可空 |
| ip_address | VARCHAR(50) | 请求IP |
| created_at | TIMESTAMP | 创建时间 |

### 7. 关注关系表 (follows)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| follower_id | UUID | 关注者ID |
| following_id | UUID | 被关注者ID |
| created_at | TIMESTAMP | 关注时间 |

**唯一约束**: (follower_id, following_id)

### 8. 用户屏蔽表 (user_blocks)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 用户ID |
| blocked_user_id | UUID | 被屏蔽用户ID |
| created_at | TIMESTAMP | 屏蔽时间 |

**唯一约束**: (user_id, blocked_user_id)

### 9. 用户偏好设置表 (user_preferences)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 用户ID，唯一 |
| dark_mode | BOOLEAN | 深色模式，默认false |
| notify_like | BOOLEAN | 点赞通知，默认true |
| notify_comment | BOOLEAN | 评论通知，默认true |
| notify_follow | BOOLEAN | 关注通知，默认true |
| notify_mention | BOOLEAN | @提及通知，默认true |
| notify_system | BOOLEAN | 系统通知，默认true |
| updated_at | TIMESTAMP | 更新时间 |


### 10. 板块分类表 (categories)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| name | VARCHAR(50) | 分类名称 |
| slug | VARCHAR(50) | URL标识，唯一 |
| description | TEXT | 分类描述 |
| icon | VARCHAR(50) | 图标名称 |
| sort_order | INTEGER | 排序，默认0 |
| is_active | BOOLEAN | 是否启用，默认true |
| post_count | INTEGER | 帖子数，默认0 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### 11. 帖子表 (posts)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 作者ID，外键 |
| category_id | UUID | 板块ID，外键 |
| title | VARCHAR(200) | 标题 |
| content | TEXT | 正文内容 |
| is_pinned | BOOLEAN | 是否置顶，默认false |
| is_featured | BOOLEAN | 是否精华，默认false |
| is_anonymous | BOOLEAN | 是否匿名，默认false |
| view_count | INTEGER | 浏览量，默认0 |
| like_count | INTEGER | 点赞数，默认0 |
| comment_count | INTEGER | 评论数，默认0 |
| last_activity_at | TIMESTAMP | 最后活跃时间 (回复时更新) |
| hot_score | DECIMAL | 热度分数 (异步计算) |
| status | ENUM | 状态: draft, pending, published, rejected, hidden |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |
| deleted_at | TIMESTAMP | 软删除时间，可空 |
| deleted_by | UUID | 删除人ID，可空 |
| delete_reason | VARCHAR(255) | 删除原因，可空 |

### 12. 帖子附件表 (post_attachments)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| post_id | UUID | 帖子ID，外键 |
| file_url | TEXT | 文件URL |
| file_type | ENUM | 类型: image, audio, video |
| file_size | INTEGER | 文件大小(bytes) |
| sort_order | INTEGER | 排序 |

### 13. 作品表 (tracks)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 作者ID，外键 |
| title | VARCHAR(200) | 作品名称 |
| description | TEXT | 描述 |
| cover_url | TEXT | 封面图URL |
| source_type | ENUM | 来源: upload, external |
| audio_url | TEXT | 音频文件URL (上传) |
| video_url | TEXT | 视频文件URL，可空 |
| external_platform | VARCHAR(50) | 外链平台: bilibili, netease, youtube，可空 |
| external_url | TEXT | 外链地址，可空 |
| lyrics | TEXT | 歌词 |
| duration | INTEGER | 时长(秒) |
| bpm | INTEGER | BPM，可空 |
| play_count | INTEGER | 播放量，默认0 |
| like_count | INTEGER | 点赞数，默认0 |
| comment_count | INTEGER | 评论数，默认0 |
| processing_status | ENUM | 处理状态: pending, processing, ready, failed |
| visibility | ENUM | 可见性: public, followers, private |
| is_recommended | BOOLEAN | 是否推荐，默认false |
| status | ENUM | 状态: draft, pending, published, rejected, hidden |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |
| deleted_at | TIMESTAMP | 软删除时间，可空 |
| deleted_by | UUID | 删除人ID，可空 |
| delete_reason | VARCHAR(255) | 删除原因，可空 |


### 14. 作品标签表 (track_tags)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| track_id | UUID | 作品ID，外键 |
| tag_name | VARCHAR(50) | 标签名 |

### 15. 评论表 (comments)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 评论者ID |
| target_type | ENUM | 目标类型: post, track |
| target_id | UUID | 目标ID |
| parent_id | UUID | 父评论ID，可空 |
| reply_to_user_id | UUID | 回复的用户ID，可空 (楼中楼) |
| content | TEXT | 评论内容 |
| quote_time_ms | INTEGER | 引用时间点(毫秒)，可空 |
| quote_content | TEXT | 引用内容/歌词，可空 |
| like_count | INTEGER | 点赞数，默认0 |
| status | ENUM | 状态: normal, hidden, deleted |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 编辑时间 |
| deleted_at | TIMESTAMP | 软删除时间，可空 |

### 16. 点赞表 (likes)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 用户ID |
| target_type | ENUM | 目标类型: post, track, comment |
| target_id | UUID | 目标ID |
| created_at | TIMESTAMP | 创建时间 |

**唯一约束**: (user_id, target_type, target_id)

### 17. 收藏表 (favorites)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 用户ID |
| target_type | ENUM | 目标类型: post, track |
| target_id | UUID | 目标ID |
| created_at | TIMESTAMP | 创建时间 |

**唯一约束**: (user_id, target_type, target_id)

### 18. 私信会话表 (conversations)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 最后消息时间 |

### 19. 会话参与者表 (conversation_participants)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| conversation_id | UUID | 会话ID |
| user_id | UUID | 用户ID |
| unread_count | INTEGER | 未读消息数，默认0 |
| is_deleted | BOOLEAN | 是否删除会话，默认false |
| last_read_at | TIMESTAMP | 最后阅读时间 |

**唯一约束**: (conversation_id, user_id)

### 20. 私信消息表 (messages)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| conversation_id | UUID | 会话ID |
| sender_id | UUID | 发送者ID |
| content | TEXT | 消息内容 |
| message_type | ENUM | 类型: text, image, audio, emoji, system |
| is_recalled | BOOLEAN | 是否撤回，默认false |
| created_at | TIMESTAMP | 发送时间 |


### 21. 通知表 (notifications)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 接收者ID |
| type | ENUM | 类型: like, comment, follow, mention, system |
| title | VARCHAR(200) | 标题 |
| content | TEXT | 内容 |
| sender_id | UUID | 触发者ID，可空 |
| target_type | VARCHAR(50) | 关联类型 |
| target_id | UUID | 关联ID |
| is_read | BOOLEAN | 是否已读，默认false |
| created_at | TIMESTAMP | 创建时间 |

### 22. 举报表 (reports)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| reporter_id | UUID | 举报人ID |
| target_type | ENUM | 目标类型: user, post, track, comment |
| target_id | UUID | 目标ID |
| reason | ENUM | 举报原因 |
| description | TEXT | 详细描述 |
| evidence_urls | TEXT[] | 证据截图URL数组 |
| status | ENUM | 状态: pending, processing, handled, ignored |
| handler_id | UUID | 处理人ID，可空 |
| handle_action | VARCHAR(50) | 处理动作，可空 |
| handle_note | TEXT | 处理备注，可空 |
| handled_at | TIMESTAMP | 处理时间，可空 |
| created_at | TIMESTAMP | 举报时间 |

### 23. 用户封禁记录表 (user_bans)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 被封禁用户ID |
| admin_id | UUID | 操作管理员ID |
| ban_type | ENUM | 类型: temporary, permanent |
| reason | TEXT | 封禁原因 |
| related_report_id | UUID | 关联举报ID，可空 |
| expires_at | TIMESTAMP | 解封时间，永久封禁为空 |
| unbanned_at | TIMESTAMP | 实际解封时间，可空 |
| unbanned_by | UUID | 解封操作人，可空 |
| unban_reason | TEXT | 解封原因，可空 |
| created_at | TIMESTAMP | 封禁时间 |

### 24. 轮播图表 (banners)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| title | VARCHAR(100) | 标题 |
| image_url | TEXT | 图片URL |
| link_type | ENUM | 链接类型: post, track, user, url, none |
| link_value | VARCHAR(255) | 链接值 |
| position | VARCHAR(50) | 展示位置: home, discovery |
| sort_order | INTEGER | 排序 |
| is_active | BOOLEAN | 是否启用 |
| start_time | TIMESTAMP | 开始时间，可空 |
| end_time | TIMESTAMP | 结束时间，可空 |
| click_count | INTEGER | 点击次数，默认0 |
| created_by | UUID | 创建人ID |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### 25. 敏感词表 (sensitive_words)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| word | VARCHAR(100) | 敏感词，唯一 |
| category | ENUM | 分类: politics, porn, violence, abuse, ad, other |
| action | ENUM | 处理方式: replace, block, review |
| replacement | VARCHAR(10) | 替换字符，默认*** |
| is_active | BOOLEAN | 是否启用，默认true |
| created_at | TIMESTAMP | 创建时间 |


### 26. 系统配置表 (system_configs)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| key | VARCHAR(100) | 配置键，唯一 |
| value | TEXT | 配置值 |
| value_type | ENUM | 值类型: string, number, boolean, json |
| description | VARCHAR(255) | 配置说明 |
| is_public | BOOLEAN | 是否公开给前端，默认false |
| updated_by | UUID | 最后修改人 |
| updated_at | TIMESTAMP | 更新时间 |

### 27. 操作日志表 (admin_logs)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| admin_id | UUID | 操作管理员ID |
| action | VARCHAR(100) | 操作类型 |
| target_type | VARCHAR(50) | 目标类型 |
| target_id | UUID | 目标ID，可空 |
| before_data | JSONB | 操作前数据，可空 |
| after_data | JSONB | 操作后数据，可空 |
| reason | TEXT | 操作原因 |
| ip_address | VARCHAR(50) | IP地址 |
| user_agent | TEXT | 浏览器UA |
| created_at | TIMESTAMP | 操作时间 |

---

## API 接口设计

### 认证模块 (Auth)

```
POST   /api/auth/register          # 用户注册
POST   /api/auth/login             # 用户登录 (邮箱/手机号)
POST   /api/auth/logout            # 退出登录 (撤销refresh token)
POST   /api/auth/refresh           # 刷新Token (rotation机制)
POST   /api/auth/forgot-password   # 忘记密码 (发送重置邮件/短信)
POST   /api/auth/reset-password    # 重置密码 (验证token)
GET    /api/auth/me                # 获取当前用户信息

# 第三方登录
GET    /api/auth/wechat            # 微信登录 (获取授权URL)
GET    /api/auth/wechat/callback   # 微信登录回调
GET    /api/auth/qq                # QQ登录 (获取授权URL)
GET    /api/auth/qq/callback       # QQ登录回调
POST   /api/auth/oauth/bindphone   # 第三方登录后绑定手机号

# 账号绑定管理
GET    /api/auth/bindaccounts      # 获取已绑定的第三方账号
POST   /api/auth/bindaccounts/:provider  # 绑定第三方账号
DELETE /api/auth/bindaccounts/:provider  # 解绑第三方账号

# Token管理
GET    /api/auth/sessions          # 获取登录设备列表
DELETE /api/auth/sessions/:id      # 踢出指定设备
DELETE /api/auth/sessions          # 踢出所有其他设备
```

### 用户模块 (Users)

```
GET    /api/users                  # 获取用户列表 (搜索/发现)
GET    /api/users/:id              # 获取用户详情
PATCH  /api/users/me               # 更新当前用户信息
PATCH  /api/users/me/password      # 修改密码
PATCH  /api/users/me/identities    # 更新身份标签
GET    /api/users/:id/tracks       # 获取用户作品列表
GET    /api/users/:id/posts        # 获取用户帖子列表
GET    /api/users/:id/favorites    # 获取用户收藏列表
GET    /api/users/:id/followers    # 获取粉丝列表
GET    /api/users/:id/following    # 获取关注列表
POST   /api/users/:id/follow       # 关注用户
DELETE /api/users/:id/follow       # 取消关注

# 屏蔽管理
GET    /api/users/me/blocks        # 获取屏蔽列表
POST   /api/users/:id/block        # 屏蔽用户
DELETE /api/users/:id/block        # 取消屏蔽

# 偏好设置
GET    /api/users/me/preferences   # 获取偏好设置
PATCH  /api/users/me/preferences   # 更新偏好设置
```


### 帖子模块 (Posts)

```
GET    /api/posts                  # 获取帖子列表
POST   /api/posts                  # 创建帖子
GET    /api/posts/:id              # 获取帖子详情
PATCH  /api/posts/:id              # 更新帖子
DELETE /api/posts/:id              # 删除帖子 (软删除)
POST   /api/posts/:id/like         # 点赞帖子
DELETE /api/posts/:id/like         # 取消点赞
POST   /api/posts/:id/favorite     # 收藏帖子
DELETE /api/posts/:id/favorite     # 取消收藏
GET    /api/posts/:id/comments     # 获取帖子评论
POST   /api/posts/:id/comments     # 发表评论
```

### 作品模块 (Tracks)

```
GET    /api/tracks                 # 获取作品列表
POST   /api/tracks                 # 上传作品
GET    /api/tracks/:id             # 获取作品详情
PATCH  /api/tracks/:id             # 更新作品
DELETE /api/tracks/:id             # 删除作品 (软删除)
POST   /api/tracks/:id/play        # 记录播放
POST   /api/tracks/:id/like        # 点赞作品
DELETE /api/tracks/:id/like        # 取消点赞
POST   /api/tracks/:id/favorite    # 收藏作品
DELETE /api/tracks/:id/favorite    # 取消收藏
GET    /api/tracks/:id/comments    # 获取作品评论
POST   /api/tracks/:id/comments    # 发表评论
```

### 评论模块 (Comments)

```
PATCH  /api/comments/:id           # 编辑评论
DELETE /api/comments/:id           # 删除评论 (软删除)
POST   /api/comments/:id/like      # 点赞评论
DELETE /api/comments/:id/like      # 取消点赞
POST   /api/comments/:id/reply     # 回复评论
```

### 私信模块 (Messages)

```
# REST API - 会话管理
GET    /api/conversations                    # 获取会话列表
POST   /api/conversations                    # 创建/获取会话
GET    /api/conversations/:id                # 获取会话详情
DELETE /api/conversations/:id                # 删除会话 (仅自己侧)
GET    /api/conversations/:id/messages       # 获取历史消息 (游标分页)
POST   /api/conversations/:id/messages       # 发送消息 (REST备用)
PATCH  /api/conversations/:id/read           # 标记会话已读
POST   /api/conversations/:id/messages/:msgId/recall  # 撤回消息

# WebSocket 事件见下方详细说明
```

### 通知模块 (Notifications)

```
GET    /api/notifications                    # 获取通知列表
GET    /api/notifications/unread-count       # 获取未读数量
PATCH  /api/notifications/:id/read           # 标记单条已读
PATCH  /api/notifications/read-all           # 全部标记已读
DELETE /api/notifications/:id                # 删除通知
```

### 举报模块 (Reports)

```
POST   /api/reports                          # 提交举报
GET    /api/reports/reasons                  # 获取举报原因列表
```

### 分类模块 (Categories)

```
GET    /api/categories                       # 获取板块分类列表
```

### 文件上传 (Upload)

```
POST   /api/upload/image                     # 上传图片
POST   /api/upload/audio                     # 上传音频
POST   /api/upload/video                     # 上传视频
GET    /api/upload/presign                   # 获取预签名上传URL (大文件)
```

### 发现/搜索 (Discovery)

```
GET    /api/discovery/trending-artists       # 热门音乐人
GET    /api/discovery/trending-tracks        # 热门作品
GET    /api/discovery/latest                 # 最新内容
GET    /api/discovery/recommended            # 推荐内容
GET    /api/search                           # 全局搜索
GET    /api/search/suggestions               # 搜索建议
```


---

## 管理后台 API (Admin)

> 所有管理后台接口需要 `admin` 或 `moderator` 角色权限，路径前缀 `/api/admin`

### 仪表盘 (Dashboard)

```
GET    /api/admin/dashboard/stats            # 获取统计概览
GET    /api/admin/dashboard/charts           # 获取图表数据
GET    /api/admin/dashboard/recent-activity  # 最近活动日志
```

### 用户管理 (User Management)

```
GET    /api/admin/users                      # 获取用户列表
GET    /api/admin/users/:id                  # 获取用户详情
PATCH  /api/admin/users/:id                  # 编辑用户信息
PATCH  /api/admin/users/:id/role             # 修改用户权限角色
PATCH  /api/admin/users/:id/verify           # 设置/取消官方认证
DELETE /api/admin/users/:id                  # 删除用户 (软删除)

# 封禁管理
POST   /api/admin/users/:id/ban              # 封禁用户
POST   /api/admin/users/:id/unban            # 解封用户
GET    /api/admin/users/:id/bans             # 获取封禁历史
GET    /api/admin/bans                       # 获取所有封禁记录

# 用户日志
GET    /api/admin/users/:id/logs             # 获取用户操作日志
GET    /api/admin/users/:id/sessions         # 获取用户登录设备
DELETE /api/admin/users/:id/sessions         # 强制下线所有设备
```

### 内容管理 - 帖子 (Post Management)

```
GET    /api/admin/posts                      # 获取帖子列表
GET    /api/admin/posts/:id                  # 获取帖子详情
PATCH  /api/admin/posts/:id                  # 编辑帖子
PATCH  /api/admin/posts/:id/pin              # 置顶/取消置顶
PATCH  /api/admin/posts/:id/feature          # 设为精华/取消精华
PATCH  /api/admin/posts/:id/status           # 修改状态 (审核/下架/恢复)
DELETE /api/admin/posts/:id                  # 删除帖子 (需填reason)
POST   /api/admin/posts/:id/restore          # 恢复已删除帖子
```

### 内容管理 - 作品 (Track Management)

```
GET    /api/admin/tracks                     # 获取作品列表
GET    /api/admin/tracks/:id                 # 获取作品详情
PATCH  /api/admin/tracks/:id                 # 编辑作品
PATCH  /api/admin/tracks/:id/recommend       # 推荐/取消推荐
PATCH  /api/admin/tracks/:id/status          # 修改状态
DELETE /api/admin/tracks/:id                 # 删除作品 (需填reason)
POST   /api/admin/tracks/:id/restore         # 恢复已删除作品
```

### 内容管理 - 评论 (Comment Management)

```
GET    /api/admin/comments                   # 获取评论列表
PATCH  /api/admin/comments/:id/status        # 修改状态 (隐藏/恢复)
DELETE /api/admin/comments/:id               # 删除评论
POST   /api/admin/comments/batch-delete      # 批量删除评论
```

### 举报管理 (Report Management)

```
GET    /api/admin/reports                    # 获取举报列表
GET    /api/admin/reports/:id                # 获取举报详情
PATCH  /api/admin/reports/:id                # 处理举报
GET    /api/admin/reports/stats              # 举报统计
```

### 板块分类管理 (Category Management)

```
GET    /api/admin/categories                 # 获取分类列表
POST   /api/admin/categories                 # 创建分类
PATCH  /api/admin/categories/:id             # 编辑分类
PATCH  /api/admin/categories/reorder         # 批量调整排序
DELETE /api/admin/categories/:id             # 删除分类 (需迁移帖子)
```

### 轮播图管理 (Banner Management)

```
GET    /api/admin/banners                    # 获取Banner列表
POST   /api/admin/banners                    # 创建Banner
PATCH  /api/admin/banners/:id                # 编辑Banner
PATCH  /api/admin/banners/:id/status         # 上架/下架
PATCH  /api/admin/banners/reorder            # 批量调整排序
DELETE /api/admin/banners/:id                # 删除Banner
```

### 系统通知管理 (System Notification)

```
GET    /api/admin/system-notifications       # 获取系统通知列表
POST   /api/admin/system-notifications       # 创建系统通知
PATCH  /api/admin/system-notifications/:id   # 编辑通知
DELETE /api/admin/system-notifications/:id   # 删除通知
POST   /api/admin/system-notifications/:id/push  # 推送通知
```

### 敏感词管理 (Sensitive Words)

```
GET    /api/admin/sensitive-words            # 获取敏感词列表
POST   /api/admin/sensitive-words            # 添加敏感词
PATCH  /api/admin/sensitive-words/:id        # 编辑敏感词
DELETE /api/admin/sensitive-words/:id        # 删除敏感词
POST   /api/admin/sensitive-words/import     # 批量导入
GET    /api/admin/sensitive-words/export     # 导出敏感词
POST   /api/admin/sensitive-words/test       # 测试文本
```

### 系统配置 (System Config)

```
GET    /api/admin/config                     # 获取系统配置
PATCH  /api/admin/config                     # 更新系统配置
GET    /api/admin/config/public              # 获取公开配置 (前端可用)
```

### 操作日志 (Operation Logs)

```
GET    /api/admin/logs                       # 获取操作日志列表
GET    /api/admin/logs/export                # 导出操作日志
```

### 数据统计 (Statistics)

```
GET    /api/admin/stats/overview             # 总览统计
GET    /api/admin/stats/users                # 用户统计 (新增/活跃/留存)
GET    /api/admin/stats/content              # 内容统计
GET    /api/admin/stats/traffic              # 流量统计
GET    /api/admin/stats/export               # 导出统计报表
```


---

## 枚举定义

### 权限角色 (UserRole)

```typescript
enum UserRole {
  USER = 'user',           // 普通用户
  MODERATOR = 'moderator', // 版主/志愿者
  ADMIN = 'admin'          // 管理员
}
```

### 身份标签 (UserIdentity)

```typescript
enum UserIdentity {
  RAPPER = 'rapper',           // 说唱歌手
  PRODUCER = 'producer',       // 制作人/Beatmaker
  DJ = 'dj',                   // DJ
  LISTENER = 'listener',       // 听众/爱好者
  PHOTOGRAPHER = 'photographer', // 摄影师
  EDITOR = 'editor'            // 视频剪辑
}
```

### 用户状态 (UserStatus)

```typescript
enum UserStatus {
  ACTIVE = 'active',     // 正常
  BANNED = 'banned',     // 封禁中
  DELETED = 'deleted'    // 已注销
}
```

### 内容状态 (ContentStatus)

```typescript
enum ContentStatus {
  DRAFT = 'draft',         // 草稿
  PENDING = 'pending',     // 待审核
  PUBLISHED = 'published', // 已发布
  REJECTED = 'rejected',   // 审核拒绝
  HIDDEN = 'hidden'        // 已隐藏/下架
}
```

### 作品来源 (TrackSourceType)

```typescript
enum TrackSourceType {
  UPLOAD = 'upload',     // 本地上传
  EXTERNAL = 'external'  // 外部链接
}
```

### 作品处理状态 (ProcessingStatus)

```typescript
enum ProcessingStatus {
  PENDING = 'pending',       // 等待处理
  PROCESSING = 'processing', // 处理中
  READY = 'ready',           // 处理完成
  FAILED = 'failed'          // 处理失败
}
```

### 可见性 (Visibility)

```typescript
enum Visibility {
  PUBLIC = 'public',       // 公开
  FOLLOWERS = 'followers', // 仅粉丝可见
  PRIVATE = 'private'      // 仅自己可见
}
```

### 举报原因 (ReportReason)

```typescript
enum ReportReason {
  SPAM = 'spam',                 // 垃圾广告
  PORN = 'porn',                 // 色情低俗
  VIOLENCE = 'violence',         // 暴力血腥
  POLITICS = 'politics',         // 政治敏感
  FRAUD = 'fraud',               // 欺诈骗钱
  INFRINGEMENT = 'infringement', // 侵权抄袭
  ABUSE = 'abuse',               // 人身攻击
  MISINFORMATION = 'misinformation', // 虚假信息
  OTHER = 'other'                // 其他
}
```

### 举报状态 (ReportStatus)

```typescript
enum ReportStatus {
  PENDING = 'pending',       // 待处理
  PROCESSING = 'processing', // 处理中
  HANDLED = 'handled',       // 已处理
  IGNORED = 'ignored'        // 已忽略
}
```

### 封禁类型 (BanType)

```typescript
enum BanType {
  TEMPORARY = 'temporary', // 临时封禁
  PERMANENT = 'permanent'  // 永久封禁
}
```

### 第三方平台 (OAuthProvider)

```typescript
enum OAuthProvider {
  WECHAT = 'wechat',
  QQ = 'qq',
  WEIBO = 'weibo',
  APPLE = 'apple'
}
```

### 消息类型 (MessageType)

```typescript
enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  AUDIO = 'audio',
  EMOJI = 'emoji',
  SYSTEM = 'system'
}
```

### 敏感词分类 (SensitiveWordCategory)

```typescript
enum SensitiveWordCategory {
  POLITICS = 'politics',
  PORN = 'porn',
  VIOLENCE = 'violence',
  ABUSE = 'abuse',
  AD = 'ad',
  OTHER = 'other'
}
```

### 敏感词处理方式 (SensitiveWordAction)

```typescript
enum SensitiveWordAction {
  REPLACE = 'replace', // 替换为***
  BLOCK = 'block',     // 阻止发布
  REVIEW = 'review'    // 进入审核
}
```


---

## 认证与安全

### JWT Token 策略

```
Access Token:
- 有效期: 15分钟
- 存储: 前端内存 / localStorage
- 包含: userId, role, iat, exp

Refresh Token:
- 有效期: 30天
- 存储: HttpOnly Cookie (推荐) 或 安全存储
- 机制: Rotation (刷新后旧token立即失效)
- 可撤销: 存储在 refresh_tokens 表，支持主动撤销
```

### 封禁拦截策略

```typescript
// 在 AuthGuard 中统一校验
// 1. 检查 users.status === 'banned'
// 2. 检查 user_bans 表是否有生效中的封禁记录
// 3. 封禁用户的限制:
//    - 无法登录 (返回封禁原因和解封时间)
//    - 无法发帖/评论/私信
//    - 可以浏览内容
//    - 可以查看自己的资料

// Redis 缓存封禁状态 (避免每次查库)
banned:users -> Set<userId>
```

### 密码重置流程

```
1. POST /auth/forgot-password { email/phone }
2. 生成随机 token，存入 password_reset_tokens 表
3. 发送邮件/短信，包含重置链接
4. 用户点击链接，前端获取 token
5. POST /auth/reset-password { token, newPassword }
6. 验证 token 有效性 (未过期、未使用)
7. 更新密码，标记 token 已使用
8. 撤销该用户所有 refresh_tokens (强制重新登录)
```

---

## WebSocket 私信详细设计

### 连接认证

```javascript
// 客户端连接
const socket = io('wss://api.domain.com/chat', {
  auth: { token: 'jwt_access_token' }
});

// 服务端验证
@WebSocketGateway({ namespace: '/chat' })
export class ChatGateway {
  handleConnection(client: Socket) {
    const token = client.handshake.auth.token;
    // 验证 JWT，获取 userId
    // 验证用户未被封禁
    // 加入用户专属房间 `user:${userId}`
  }
}
```

### 事件定义

```typescript
// 客户端 -> 服务端
interface ClientEvents {
  'join': { conversationId: string };
  'leave': { conversationId: string };
  'message': { 
    conversationId: string; 
    content: string; 
    type: MessageType;
    tempId: string;  // 客户端临时ID
  };
  'typing': { conversationId: string };
  'read': { conversationId: string; messageId: string };
}

// 服务端 -> 客户端
interface ServerEvents {
  'message': Message;
  'message:sent': { tempId: string; message: Message };
  'message:recalled': { conversationId: string; messageId: string };
  'typing': { conversationId: string; userId: string };
  'read': { conversationId: string; messageId: string; readAt: string };
  'online': { userId: string };
  'offline': { userId: string };
  'unread_count': { total: number; conversations: Record<string, number> };
  'error': { code: string; message: string };
}
```

### Redis 数据结构

```
# 在线用户 Socket 映射
online:sockets:{userId} -> socketId

# 用户当前所在会话房间
user:active_conv:{userId} -> conversationId

# 未读消息计数
unread:{userId} -> { "convId1": 3, "convId2": 1 }

# 正在输入状态 (TTL 3秒)
typing:{conversationId}:{userId} -> 1
```

---

## 环境变量

```env
# Application
PORT=3000
NODE_ENV=development
API_PREFIX=/api

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_DATABASE=rapcommunity
DB_SYNCHRONIZE=false
DB_LOGGING=true

# JWT
JWT_SECRET=your-jwt-secret-key-min-32-chars
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-refresh-secret-key-min-32-chars
JWT_REFRESH_EXPIRES_IN=30d

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# 微信开放平台
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret

# QQ互联
QQ_APP_ID=your_qq_app_id
QQ_APP_KEY=your_qq_app_key

# OAuth 回调地址
OAUTH_CALLBACK_BASE_URL=https://yourdomain.com

# 短信服务 (阿里云)
SMS_ACCESS_KEY_ID=your_access_key
SMS_ACCESS_KEY_SECRET=your_access_secret
SMS_SIGN_NAME=说唱社区
SMS_TEMPLATE_CODE=SMS_123456789

# 邮件服务
MAIL_HOST=smtp.example.com
MAIL_PORT=465
MAIL_USER=noreply@example.com
MAIL_PASSWORD=your_mail_password
MAIL_FROM="RapCommunity <noreply@example.com>"

# 文件上传 (阿里云 OSS)
OSS_ACCESS_KEY_ID=your_oss_key
OSS_ACCESS_KEY_SECRET=your_oss_secret
OSS_BUCKET=rapcommunity
OSS_REGION=oss-cn-shanghai
OSS_ENDPOINT=https://oss-cn-shanghai.aliyuncs.com

# 上传限制
UPLOAD_MAX_IMAGE_SIZE=10485760
UPLOAD_MAX_AUDIO_SIZE=52428800
UPLOAD_MAX_VIDEO_SIZE=104857600
```


---

## 项目结构

```
rapcommunity-backend/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── common/
│   │   ├── decorators/          # 自定义装饰器 (@CurrentUser, @Roles)
│   │   ├── filters/             # 异常过滤器
│   │   ├── guards/              # 守卫 (JwtGuard, RolesGuard, BanGuard)
│   │   ├── interceptors/        # 拦截器 (响应转换, 日志)
│   │   ├── pipes/               # 管道 (验证)
│   │   └── utils/               # 工具函数
│   ├── config/
│   │   ├── database.config.ts
│   │   ├── jwt.config.ts
│   │   ├── redis.config.ts
│   │   └── oss.config.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── dto/
│   │   │   ├── guards/
│   │   │   └── strategies/      # JWT, Wechat, QQ
│   │   ├── users/
│   │   ├── posts/
│   │   ├── tracks/
│   │   ├── comments/
│   │   ├── messages/
│   │   │   ├── messages.controller.ts
│   │   │   ├── messages.service.ts
│   │   │   ├── messages.gateway.ts  # WebSocket
│   │   │   └── ...
│   │   ├── notifications/
│   │   ├── reports/
│   │   ├── upload/
│   │   ├── discovery/
│   │   ├── categories/
│   │   └── admin/               # 管理后台模块
│   │       ├── admin.module.ts
│   │       ├── dashboard/
│   │       ├── user-management/
│   │       ├── content-management/
│   │       ├── report-management/
│   │       ├── system-config/
│   │       └── ...
│   └── database/
│       ├── entities/            # TypeORM 实体
│       ├── migrations/          # 数据库迁移
│       └── seeds/               # 种子数据
├── test/
├── .env.example
├── docker-compose.yml
├── nest-cli.json
├── package.json
└── tsconfig.json
```

---

## 数据库索引建议

```sql
-- 用户表
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_created_at ON users(created_at);

-- 帖子表
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_category_id ON posts(category_id);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_created_at ON posts(created_at);
CREATE INDEX idx_posts_last_activity_at ON posts(last_activity_at);
CREATE INDEX idx_posts_hot_score ON posts(hot_score DESC);

-- 作品表
CREATE INDEX idx_tracks_user_id ON tracks(user_id);
CREATE INDEX idx_tracks_status ON tracks(status);
CREATE INDEX idx_tracks_created_at ON tracks(created_at);
CREATE INDEX idx_tracks_play_count ON tracks(play_count DESC);

-- 评论表
CREATE INDEX idx_comments_target ON comments(target_type, target_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_comments_parent_id ON comments(parent_id);

-- 点赞表 (唯一约束自带索引)
-- 收藏表 (唯一约束自带索引)
-- 关注表 (唯一约束自带索引)

-- 私信表
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);

-- 通知表
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- 举报表
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_reports_created_at ON reports(created_at);

-- 操作日志表
CREATE INDEX idx_admin_logs_admin_id ON admin_logs(admin_id);
CREATE INDEX idx_admin_logs_target ON admin_logs(target_type, target_id);
CREATE INDEX idx_admin_logs_created_at ON admin_logs(created_at);
```

---

## 修订记录

| 版本 | 日期 | 修改内容 |
|------|------|----------|
| v1.0 | 2026-01-12 | 初始版本 |
| v2.0 | 2026-01-12 | 重构: 分离权限角色与身份标签; 新增 categories 表; 完善 token 管理; 添加唯一约束; 补充封禁/审计/屏蔽等表; 完善 Admin API |
