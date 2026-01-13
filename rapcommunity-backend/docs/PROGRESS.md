# RapCommunity 后端开发进度

> 最后更新: 2026-01-12

## 📊 整体进度: 100%

---

## ✅ 已完成模块

### 认证模块 (Auth) - 100%

| 接口 | 方法 | 状态 | 说明 |
|------|------|------|------|
| `/auth/register` | POST | ✅ | 用户注册 |
| `/auth/login` | POST | ✅ | 用户登录 |
| `/auth/logout` | POST | ✅ | 退出登录 |
| `/auth/refresh` | POST | ✅ | 刷新令牌 (Rotation) |
| `/auth/me` | GET | ✅ | 获取当前用户信息 |
| `/auth/change-password` | POST | ✅ | 修改密码 |
| `/auth/forgot-password` | POST | ✅ | 忘记密码 |
| `/auth/reset-password` | POST | ✅ | 重置密码 |
| `/auth/send-code` | POST | ✅ | 发送验证码 |
| `/auth/wechat` | GET | ✅ | 微信登录 |
| `/auth/wechat/callback` | GET | ✅ | 微信登录回调 |
| `/auth/qq` | GET | ✅ | QQ登录 |
| `/auth/qq/callback` | GET | ✅ | QQ登录回调 |
| `/auth/oauth/bindphone` | POST | ✅ | 第三方登录绑定手机 |
| `/auth/bindaccounts` | GET | ✅ | 获取已绑定账号 |
| `/auth/bindaccounts/:provider` | POST | ✅ | 绑定第三方账号 |
| `/auth/bindaccounts/:provider` | DELETE | ✅ | 解绑第三方账号 |
| `/auth/sessions` | GET | ✅ | 获取登录设备列表 |
| `/auth/sessions/:id` | DELETE | ✅ | 踢出指定设备 |
| `/auth/sessions` | DELETE | ✅ | 踢出所有其他设备 |

### 帖子模块 (Posts) - 100% ✅

| 接口 | 方法 | 状态 | 说明 |
|------|------|------|------|
| `/posts` | GET | ✅ | 获取帖子列表 |
| `/posts` | POST | ✅ | 创建帖子 |
| `/posts/:id` | GET | ✅ | 获取帖子详情 |
| `/posts/:id` | PATCH | ✅ | 更新帖子 |
| `/posts/:id` | DELETE | ✅ | 删除帖子 |
| `/posts/:id/like` | POST | ✅ | 点赞帖子 |
| `/posts/:id/like` | DELETE | ✅ | 取消点赞 |
| `/posts/:id/favorite` | POST | ✅ | 收藏帖子 |
| `/posts/:id/favorite` | DELETE | ✅ | 取消收藏 |
| `/posts/:id/comments` | GET | ✅ | 获取帖子评论 |
| `/posts/:id/comments` | POST | ✅ | 发表评论 |

### 评论模块 (Comments) - 100% ✅

| 接口 | 方法 | 状态 | 说明 |
|------|------|------|------|
| `/comments` | POST | ✅ | 发表评论 |
| `/comments/post/:postId` | GET | ✅ | 获取帖子评论 |
| `/comments/:id` | PATCH | ✅ | 编辑评论 |
| `/comments/:id` | DELETE | ✅ | 删除评论 |
| `/comments/:id/like` | POST | ✅ | 点赞评论 |
| `/comments/:id/like` | DELETE | ✅ | 取消点赞 |
| `/comments/:id/reply` | POST | ✅ | 回复评论 |
| `/comments/:id/replies` | GET | ✅ | 获取评论回复列表 |

### 点赞模块 (Likes) - 100% ✅

| 功能 | 状态 | 说明 |
|------|------|------|
| 帖子点赞 | ✅ | 通过 posts 接口 |
| 作品点赞 | ✅ | 通过 tracks 接口 |
| 评论点赞 | ✅ | 通过 comments 接口 |
| 批量查询点赞状态 | ✅ | 列表接口自动附加 |

### 收藏模块 (Favorites) - 100% ✅

| 功能 | 状态 | 说明 |
|------|------|------|
| 帖子收藏 | ✅ | 通过 posts 接口 |
| 作品收藏 | ✅ | 通过 tracks 接口 |
| 批量查询收藏状态 | ✅ | 列表接口自动附加 |

### 分类模块 (Categories) - 100%

| 接口 | 方法 | 状态 | 说明 |
|------|------|------|------|
| `/categories` | GET | ✅ | 获取板块分类列表 |

### 通知服务 (Notification) - 100%

| 服务 | 状态 | 说明 |
|------|------|------|
| EmailService | ✅ | 邮件发送 (SMTP) |
| SmsService | ✅ | 短信发送 (阿里云) |
| NotificationService | ✅ | 统一通知接口 |

---

## 🟡 部分完成模块

### 作品模块 (Tracks) - 100% ✅

| 接口 | 方法 | 状态 | 说明 |
|------|------|------|------|
| `/tracks` | GET | ✅ | 获取作品列表 (支持排序/标签/搜索) |
| `/tracks` | POST | ✅ | 上传作品 |
| `/tracks/recommended` | GET | ✅ | 获取推荐作品 |
| `/tracks/user/:userId` | GET | ✅ | 获取用户作品 |
| `/tracks/:id` | GET | ✅ | 获取作品详情 |
| `/tracks/:id` | PATCH | ✅ | 更新作品 |
| `/tracks/:id` | DELETE | ✅ | 删除作品 |
| `/tracks/:id/play` | POST | ✅ | 记录播放 (同步更新用户总播放量) |
| `/tracks/:id/like` | POST | ✅ | 点赞作品 |
| `/tracks/:id/like` | DELETE | ✅ | 取消点赞 |
| `/tracks/:id/favorite` | POST | ✅ | 收藏作品 |
| `/tracks/:id/favorite` | DELETE | ✅ | 取消收藏 |
| `/tracks/:id/comments` | GET | ✅ | 获取作品评论 |
| `/tracks/:id/comments` | POST | ✅ | 发表评论 |

### 用户模块 (Users) - 100% ✅

| 接口 | 方法 | 状态 | 说明 |
|------|------|------|------|
| `/users` | GET | ✅ | 用户列表/搜索 |
| `/users/me` | GET | ✅ | 获取当前用户 |
| `/users/me` | PATCH | ✅ | 更新用户信息 |
| `/users/me/identities` | PATCH | ✅ | 更新身份标签 |
| `/users/me/preferences` | GET | ✅ | 获取偏好设置 |
| `/users/me/preferences` | PATCH | ✅ | 更新偏好设置 |
| `/users/me/blocks` | GET | ✅ | 获取屏蔽列表 |
| `/users/:id` | GET | ✅ | 获取用户详情 |
| `/users/:id/posts` | GET | ✅ | 用户帖子列表 |
| `/users/:id/tracks` | GET | ✅ | 用户作品列表 |
| `/users/:id/favorites` | GET | ✅ | 用户收藏列表 |
| `/users/:id/followers` | GET | ✅ | 粉丝列表 |
| `/users/:id/following` | GET | ✅ | 关注列表 |
| `/users/:id/follow` | POST | ✅ | 关注用户 |
| `/users/:id/follow` | DELETE | ✅ | 取消关注 |
| `/users/:id/block` | POST | ✅ | 屏蔽用户 |
| `/users/:id/block` | DELETE | ✅ | 取消屏蔽 |

### 关注模块 (Follows) - 100% ✅

| 功能 | 状态 | 说明 |
|------|------|------|
| 关注/取消关注 | ✅ | 自动更新计数 |
| 粉丝列表 | ✅ | 分页支持 |
| 关注列表 | ✅ | 分页支持 |
| 互相关注查询 | ✅ | 好友列表 |
| 批量关注状态 | ✅ | 列表自动附加 |

### 屏蔽模块 (Blocks) - 100% ✅

| 功能 | 状态 | 说明 |
|------|------|------|
| 屏蔽/取消屏蔽 | ✅ | - |
| 屏蔽列表 | ✅ | 分页支持 |
| 屏蔽状态检查 | ✅ | - |

---

## ❌ 未实现模块

### 私信模块 (Messages) - 100% ✅

| 接口 | 方法 | 状态 | 说明 |
|------|------|------|------|
| `/conversations` | GET | ✅ | 获取会话列表 |
| `/conversations` | POST | ✅ | 创建/获取会话 |
| `/conversations/unread` | GET | ✅ | 获取未读消息数 |
| `/conversations/:id` | GET | ✅ | 获取会话详情 |
| `/conversations/:id` | DELETE | ✅ | 删除会话 (仅自己侧) |
| `/conversations/:id/messages` | GET | ✅ | 获取历史消息 (游标分页) |
| `/conversations/:id/messages` | POST | ✅ | 发送消息 (REST备用) |
| `/conversations/:id/read` | PATCH | ✅ | 标记已读 |
| `/conversations/:id/messages/:msgId/recall` | POST | ✅ | 撤回消息 |
| WebSocket `/chat` | - | ✅ | 实时消息推送 |

**WebSocket 事件:**
- `join` - 加入会话房间
- `leave` - 离开会话房间
- `message` - 发送消息
- `typing` - 正在输入
- `read` - 标记已读
- `message:sent` - 消息发送确认
- `message:recalled` - 消息撤回通知
- `online/offline` - 在线状态
- `unread_count` - 未读数更新

### 通知模块 (Notifications) - 100% ✅

| 接口 | 方法 | 状态 | 说明 |
|------|------|------|------|
| `/notifications` | GET | ✅ | 获取通知列表 (支持类型/已读筛选) |
| `/notifications/unread-count` | GET | ✅ | 获取未读数量 (总数+分类) |
| `/notifications/:id/read` | PATCH | ✅ | 标记单条已读 |
| `/notifications/read-all` | PATCH | ✅ | 全部标记已读 (支持按类型) |
| `/notifications/:id` | DELETE | ✅ | 删除通知 |
| `/notifications` | DELETE | ✅ | 清空所有通知 (支持按类型) |

**通知类型:**
- `like` - 点赞通知
- `comment` - 评论通知
- `follow` - 关注通知
- `mention` - @提及通知
- `system` - 系统通知

**便捷方法 (供其他模块调用):**
- `notifyLike()` - 发送点赞通知
- `notifyComment()` - 发送评论通知
- `notifyFollow()` - 发送关注通知
- `notifyMention()` - 发送@提及通知
- `notifySystem()` - 发送系统通知
- `broadcastSystem()` - 批量发送系统通知

### 举报模块 (Reports) - 100% ✅

| 接口 | 方法 | 状态 | 说明 |
|------|------|------|------|
| `/reports` | POST | ✅ | 提交举报 |
| `/reports/reasons` | GET | ✅ | 获取举报原因列表 |

**举报目标类型:** user, post, track, comment

**举报原因:**
- `spam` - 垃圾广告
- `porn` - 色情低俗
- `violence` - 暴力血腥
- `politics` - 政治敏感
- `fraud` - 欺诈骗钱
- `infringement` - 侵权抄袭
- `abuse` - 人身攻击
- `misinformation` - 虚假信息
- `other` - 其他

### 文件上传模块 (Upload) - 100% ✅

| 接口 | 方法 | 状态 | 说明 |
|------|------|------|------|
| `/upload/image` | POST | ✅ | 上传图片 (≤10MB) |
| `/upload/audio` | POST | ✅ | 上传音频 (≤50MB) |
| `/upload/video` | POST | ✅ | 上传视频 (≤100MB) |
| `/upload/presign` | GET | ✅ | 获取预签名URL (大文件直传OSS) |

**支持格式:**
- 图片: JPEG, PNG, GIF, WebP
- 音频: MP3, WAV, OGG, M4A
- 视频: MP4, WebM, MOV

**存储方式:**
- 本地存储 (默认)
- 阿里云 OSS (配置后可用)

### 发现/搜索模块 (Discovery) - 100% ✅

| 接口 | 方法 | 状态 | 说明 |
|------|------|------|------|
| `/discovery/trending-artists` | GET | ✅ | 热门音乐人 |
| `/discovery/trending-tracks` | GET | ✅ | 热门作品 |
| `/discovery/latest` | GET | ✅ | 最新内容 (支持类型筛选) |
| `/discovery/recommended` | GET | ✅ | 推荐内容 |
| `/search` | GET | ✅ | 全局搜索 (用户/作品/帖子) |
| `/search/suggestions` | GET | ✅ | 搜索建议 |
| `/search/hot` | GET | ✅ | 热门搜索词 |

### 管理后台模块 (Admin) - 100% ✅

| 接口 | 方法 | 状态 | 说明 |
|------|------|------|------|
| `/admin/dashboard/stats` | GET | ✅ | 统计概览 |
| `/admin/users` | GET | ✅ | 用户列表 |
| `/admin/users/:id/role` | PATCH | ✅ | 修改用户角色 |
| `/admin/users/:id/ban` | POST | ✅ | 封禁用户 |
| `/admin/users/:id/unban` | POST | ✅ | 解封用户 |
| `/admin/users/:id/verify` | PATCH | ✅ | 设置官方认证 |
| `/admin/posts` | GET | ✅ | 帖子列表 |
| `/admin/posts/:id/status` | PATCH | ✅ | 修改帖子状态 |
| `/admin/posts/:id/pin` | PATCH | ✅ | 置顶/取消置顶 |
| `/admin/posts/:id/feature` | PATCH | ✅ | 设为精华 |
| `/admin/posts/:id` | DELETE | ✅ | 删除帖子 |
| `/admin/tracks` | GET | ✅ | 作品列表 |
| `/admin/tracks/:id/recommend` | PATCH | ✅ | 推荐/取消推荐 |
| `/admin/tracks/:id` | DELETE | ✅ | 删除作品 |
| `/admin/comments` | GET | ✅ | 评论列表 |
| `/admin/comments/:id` | DELETE | ✅ | 删除评论 |
| `/admin/reports` | GET | ✅ | 举报列表 |
| `/admin/reports/:id` | PATCH | ✅ | 处理举报 |
| `/admin/reports/:id/ignore` | PATCH | ✅ | 忽略举报 |

**权限控制:**
- AdminGuard: 需要 admin 或 moderator 角色
- @Roles(UserRole.ADMIN): 仅 admin 可操作

---

## 📁 项目结构

```
src/
├── main.ts
├── app.module.ts
├── common/
│   ├── decorators/
│   ├── entities/
│   ├── filters/
│   └── interceptors/
└── modules/
    ├── auth/              ✅ 完整
    │   ├── dto/
    │   ├── entities/
    │   ├── guards/
    │   ├── services/
    │   └── strategies/
    ├── users/             ✅ 完整
    ├── posts/             ✅ 完整
    ├── tracks/            ✅ 完整
    ├── comments/          ✅ 完整
    ├── categories/        ✅ 完整
    ├── notification/      ✅ 完整
    ├── likes/             ✅ 完整
    ├── favorites/         ✅ 完整
    ├── follows/           ✅ 完整
    ├── blocks/            ✅ 完整
    ├── messages/          ✅ 完整
    ├── notifications/     ✅ 完整
    ├── reports/           ✅ 完整
    ├── upload/            ✅ 完整
    ├── discovery/         ✅ 完整
    └── admin/             ✅ 完整
```

---

## 🎯 开发优先级

### 高优先级 🔴
1. 点赞/收藏功能 - 社交核心
2. 关注系统 - 用户关系
3. 文件上传 - 作品发布依赖

### 中优先级 🟡
4. 私信系统 - 用户互动
5. 通知系统 - 用户体验
6. 举报功能 - 内容安全

### 低优先级 🟢
7. 发现/搜索 - 内容分发
8. 管理后台 - 运营管理

---

## 📝 更新日志

### 2026-01-12 (第十一次更新)
- ✅ 完成数据库模板兼容性检查和修复
- ✅ 修复实体字段名与数据库列名映射:
  - User: `displayName` → `display_name`, `avatar` → `avatar_url`, `followersCount` → `followers_count`
  - Post/Track/Comment: `userId` → `user_id` (替代 `authorId`)
  - 添加兼容性 getter (nickname, followerCount, isBanned, authorId, author)
- ✅ 修复服务层关系名称: `author` → `user`
- ✅ 修复 SQL 语句字段名: `follower_count` → `followers_count`
- ✅ 修复搜索条件: `isBanned` → `status`, `nickname` → `displayName`
- ✅ 修复 Track 状态值: `ready` → `published`
- ✅ 所有模块构建通过

### 2026-01-12 (第十次更新)
- ✅ 完成管理后台模块
- ✅ 仪表盘统计
- ✅ 用户管理 (封禁/解封/角色/认证)
- ✅ 帖子管理 (状态/置顶/精华/删除)
- ✅ 作品管理 (推荐/删除)
- ✅ 评论管理 (删除)
- ✅ 举报管理 (处理/忽略)
- ✅ AdminGuard 权限守卫
- 🎉 后端开发完成！

### 2026-01-12 (第九次更新)
- ✅ 完成发现/搜索模块
- ✅ 热门音乐人/作品排行
- ✅ 最新内容/推荐内容
- ✅ 全局搜索 (用户/作品/帖子)
- ✅ 搜索建议/热门搜索词

### 2026-01-12 (第八次更新)
- ✅ 完成文件上传模块
- ✅ 支持图片/音频/视频上传
- ✅ 文件类型和大小验证
- ✅ 本地存储 + OSS预签名URL
- ✅ 安装 @types/multer

### 2026-01-12 (第七次更新)
- ✅ 完成举报模块
- ✅ 支持4种举报目标 (用户/帖子/作品/评论)
- ✅ 9种举报原因
- ✅ 防止重复举报
- ✅ 支持证据截图

### 2026-01-12 (第六次更新)
- ✅ 完成通知模块全部功能
- ✅ 支持5种通知类型 (点赞/评论/关注/@提及/系统)
- ✅ 未读数统计 (总数+分类)
- ✅ 标记已读/全部已读
- ✅ 删除/清空通知
- ✅ 提供便捷方法供其他模块调用

### 2026-01-12 (第五次更新)
- ✅ 完成私信模块全部功能
- ✅ 实现会话管理 (创建/删除/列表)
- ✅ 实现消息发送/撤回
- ✅ 实现游标分页获取历史消息
- ✅ 实现 WebSocket 实时通信
- ✅ 支持在线状态/正在输入/已读回执
- ✅ 安装 Socket.IO 依赖

### 2026-01-12 (第四次更新)
- ✅ 完成用户模块全部功能
- ✅ 实现关注/粉丝系统
- ✅ 实现用户屏蔽功能
- ✅ 实现用户偏好设置
- ✅ 用户列表支持搜索/身份筛选/排序
- ✅ 用户详情自动附加关注/屏蔽状态

### 2026-01-12 (第三次更新)
- ✅ 完成作品模块全部功能
- ✅ 作品支持点赞/收藏/评论
- ✅ 作品列表支持排序/标签/搜索
- ✅ 新增推荐作品接口
- ✅ 播放记录同步更新用户总播放量
- ✅ 作品支持可见性设置 (公开/粉丝/私密)

### 2026-01-12 (第二次更新)
- ✅ 完成帖子模块全部功能 (点赞/收藏/评论)
- ✅ 完成评论模块全部功能 (编辑/点赞/回复)
- ✅ 实现点赞模块 (帖子/作品/评论)
- ✅ 实现收藏模块 (帖子/作品)
- ✅ 添加可选认证守卫 (OptionalAuthGuard)
- ✅ 列表接口自动附加点赞/收藏状态

### 2026-01-12
- ✅ 完成认证模块全部功能
- ✅ 实现第三方登录 (微信/QQ)
- ✅ 实现邮件/短信通知服务
- ✅ 实现验证码功能
- ✅ 实现设备管理功能
