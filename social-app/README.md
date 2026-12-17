# Social App - Comments, Replies & Notifications

Stack: Node.js + Express + MongoDB (Mongoose) + TypeScript (no GraphQL / Socket).

## Run
```bash
npm install
cp .env.example .env     # edit MONGO_URI and JWT_SECRET
npm run dev
```
All routes except `/api/auth/*` need the header `Authorization: Bearer <token>`.

## Endpoints

### Auth
| Method | Path | Body |
|---|---|---|
| POST | `/api/auth/signup` | `name, email, password` |
| POST | `/api/auth/login` | `email, password` |

### Posts (needed as the base of comments)
| Method | Path |
|---|---|
| POST | `/api/posts` |
| GET | `/api/posts` |
| GET | `/api/posts/:postId` |
| DELETE | `/api/posts/:postId` (owner only, removes its comments + notifications) |

### 2) Comment & Reply CRUD
| Op | Method | Path | Notes |
|---|---|---|---|
| Create | POST | `/api/posts/:postId/comments` | body: `content`, optional `parent_id` (reply) |
| Read | GET | `/api/posts/:postId/comments?page=&limit=` | main comments (`parent_id = null`) + nested `replies` tree |
| Read | GET | `/api/comments/:commentId/replies` | direct replies |
| Update | PATCH | `/api/comments/:commentId` | owner only |
| Delete | DELETE | `/api/comments/:commentId` | comment owner or post owner, cascades all nested replies |

### 3) Notification schema (`src/models/notification.model.ts`)
`notification_id` (_id), `recipient_id`, `sender_id`, `type` (`comment` / `reply`), `target_id` (comment/reply id), `is_seen`, `created_at` (+ `post_id` for navigation).

### 4) Notification CRUD
| Op | Method | Path | Notes |
|---|---|---|---|
| Create | - | automatic | on comment -> post owner, on reply -> parent comment owner, only if `sender_id != recipient_id` |
| Read | GET | `/api/notifications` | list + `unseen_count` (`is_seen = false`) |
| Update | PATCH | `/api/notifications/:notificationId/seen` | single |
| Update | PATCH | `/api/notifications/seen-all` | all at once |
| Delete | DELETE | `/api/notifications/:notificationId` | manual; also auto-deleted when the original comment is deleted |

## Structure
```
src/
  config/        env + db
  models/        user, post, comment, notification
  middlewares/   auth, validate, error
  modules/       auth, posts, comments, notifications (controller + routes)
  utils/ types/
```
