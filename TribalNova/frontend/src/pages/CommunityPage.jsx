import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, MessageSquarePlus, Pencil, ShieldCheck, ThumbsUp, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import Select from "../components/ui/Select";
import Skeleton from "../components/ui/Skeleton";
import { useAuth } from "../context/AuthContext";
import { forumService } from "../services/forumService";
import { villageService } from "../services/villageService";
import { getApiErrorMessage } from "../utils/apiError";
import { ROLES } from "../utils/roles";

const categories = ["general", "agriculture", "education", "health", "services", "safety", "community"];
const statuses = ["published", "hidden", "removed"];
const pageSize = 12;

function authorName(author, fallback) {
  return author?.name || fallback;
}

function ForumPostForm({ initialPost, villages, userVillageId, onClose, onSave, t }) {
  const [form, setForm] = useState({
    villageId: initialPost?.villageId?._id || initialPost?.villageId || userVillageId || "",
    title: initialPost?.title || "",
    body: initialPost?.body || "",
    category: initialPost?.category || "general",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave(form);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("communityPage.saveError")));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={submit}>
      {!userVillageId && !initialPost && (
        <Select
          label={t("communityPage.village")}
          required
          value={form.villageId}
          onChange={(event) => setForm({ ...form, villageId: event.target.value })}
        >
          <option value="">{t("communityPage.selectVillage")}</option>
          {villages.map((village) => <option key={village.id} value={village.id}>{village.name}</option>)}
        </Select>
      )}
      <Input
        label={t("communityPage.postTitle")}
        maxLength={140}
        required
        value={form.title}
        onChange={(event) => setForm({ ...form, title: event.target.value })}
      />
      <Select
        label={t("communityPage.category")}
        value={form.category}
        onChange={(event) => setForm({ ...form, category: event.target.value })}
      >
        {categories.map((category) => <option key={category} value={category}>{t(`communityPage.categories.${category}`)}</option>)}
      </Select>
      <label className="block text-sm font-medium text-slate-700">
        {t("communityPage.postText")}
        <textarea
          className="mt-1.5 min-h-32 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20"
          maxLength={5000}
          required
          value={form.body}
          onChange={(event) => setForm({ ...form, body: event.target.value })}
        />
      </label>
      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onClose}>{t("communityPage.cancel")}</Button>
        <Button type="submit" isLoading={saving}>{t("communityPage.save")}</Button>
      </div>
    </form>
  );
}

function CommentItem({ comment, canModerate, onUpdate, onDelete, t }) {
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(comment.body);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const canEdit = comment.isAuthor || canModerate;

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onUpdate(comment.id, body);
      setEditing(false);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("communityPage.commentError")));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    setError("");
    try {
      await onDelete(comment.id);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("communityPage.commentError")));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-t border-slate-100 py-3 first:border-t-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-slate-700">{authorName(comment.authorId, t("communityPage.unknownAuthor"))}</p>
          {editing ? (
            <form className="mt-2 space-y-2" onSubmit={save}>
              <textarea
                autoFocus
                className="min-h-20 w-full rounded-xl border border-slate-300 p-2 text-sm focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20"
                maxLength={2000}
                required
                value={body}
                onChange={(event) => setBody(event.target.value)}
              />
              <div className="flex gap-2">
                <Button size="sm" type="submit" isLoading={busy}>{t("communityPage.save")}</Button>
                <Button size="sm" type="button" variant="secondary" onClick={() => setEditing(false)}>{t("communityPage.cancel")}</Button>
              </div>
            </form>
          ) : <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{comment.body}</p>}
          {error && <p className="mt-1 text-xs text-red-700" role="alert">{error}</p>}
        </div>
        {canEdit && !editing && (
          <div className="flex shrink-0 gap-1">
            {comment.isAuthor && (
              <button type="button" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600" aria-label={t("communityPage.editComment")} onClick={() => setEditing(true)}>
                <Pencil size={15} aria-hidden="true" />
              </button>
            )}
            <button type="button" disabled={busy} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 disabled:opacity-50" aria-label={t("communityPage.deleteComment")} onClick={remove}>
              <Trash2 size={15} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ForumPostCard({
  post,
  userId,
  canModerate,
  onEdit,
  onDelete,
  onLike,
  onModerate,
  onComment,
  onUpdateComment,
  onDeleteComment,
  t,
}) {
  const [commentBody, setCommentBody] = useState("");
  const [commentError, setCommentError] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);
  const isAuthor = String(post.authorId?._id || post.authorId) === String(userId);
  const canEdit = isAuthor || canModerate;

  const addComment = async (event) => {
    event.preventDefault();
    setCommentBusy(true);
    setCommentError("");
    try {
      await onComment(post.id, commentBody);
      setCommentBody("");
    } catch (requestError) {
      setCommentError(getApiErrorMessage(requestError, t("communityPage.commentError")));
    } finally {
      setCommentBusy(false);
    }
  };

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="green">{t(`communityPage.categories.${post.category}`)}</Badge>
            {post.moderationStatus !== "published" && (
              <Badge variant={post.moderationStatus === "removed" ? "red" : "amber"}>
                {t(`communityPage.statuses.${post.moderationStatus}`)}
              </Badge>
            )}
            {post.isSampleData && <Badge variant="amber">{t("dashboardPage.sampleData")}</Badge>}
          </div>
          <h2 className="mt-2 break-words text-lg font-bold text-forest-900">{post.title}</h2>
          <p className="mt-1 text-xs text-slate-500">
            {authorName(post.authorId, t("communityPage.unknownAuthor"))}
            {post.villageId?.name ? ` · ${post.villageId.name}` : ""}
            {post.createdAt ? ` · ${new Date(post.createdAt).toLocaleDateString()}` : ""}
          </p>
        </div>
        {canEdit && (
          <div className="flex gap-1">
            {isAuthor && (
              <button type="button" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600" aria-label={t("communityPage.editPost")} onClick={() => onEdit(post)}>
                <Pencil size={17} aria-hidden="true" />
              </button>
            )}
            {(isAuthor || canModerate) && (
              <button type="button" className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600" aria-label={t("communityPage.deletePost")} onClick={() => onDelete(post)}>
                <Trash2 size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>
      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">{post.body}</p>
      {canModerate && (
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <ShieldCheck size={16} className="text-forest-700" aria-hidden="true" />
          <span className="mr-1 text-xs font-semibold text-slate-600">{t("communityPage.moderation")}:</span>
          {statuses.map((status) => (
            <Button key={status} size="sm" variant={post.moderationStatus === status ? "primary" : "secondary"} onClick={() => onModerate(post.id, status)}>
              {t(`communityPage.statuses.${status}`)}
            </Button>
          ))}
        </div>
      )}
      <div className="flex items-center gap-3 border-t border-slate-100 pt-3">
        {post.moderationStatus === "published" && (
          <Button size="sm" variant={post.isLiked ? "primary" : "secondary"} onClick={() => onLike(post.id)}>
            <ThumbsUp size={15} aria-hidden="true" />
            {t("communityPage.like")} ({post.likeCount || 0})
          </Button>
        )}
        <span className="inline-flex items-center gap-1 text-sm text-slate-500">
          <MessageCircle size={16} aria-hidden="true" /> {post.comments?.length || 0}
        </span>
      </div>
      <div className="rounded-xl bg-cream-50 px-3 py-2">
        {post.comments?.length ? post.comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            canModerate={canModerate}
            onUpdate={(commentId, body) => onUpdateComment(post.id, commentId, body)}
            onDelete={(commentId) => onDeleteComment(post.id, commentId)}
            t={t}
          />
        )) : <p className="py-2 text-sm text-slate-500">{t("communityPage.noComments")}</p>}
        {post.moderationStatus === "published" && (
          <>
            <form className="mt-2 flex items-end gap-2 border-t border-slate-200 pt-3" onSubmit={addComment}>
              <label className="sr-only" htmlFor={`comment-${post.id}`}>{t("communityPage.writeComment")}</label>
              <textarea
                id={`comment-${post.id}`}
                className="min-h-11 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20"
                maxLength={2000}
                placeholder={t("communityPage.writeComment")}
                required
                value={commentBody}
                onChange={(event) => setCommentBody(event.target.value)}
              />
              <Button size="sm" type="submit" isLoading={commentBusy}>{t("communityPage.reply")}</Button>
            </form>
            {commentError && <p className="mt-2 text-xs text-red-700" role="alert">{commentError}</p>}
          </>
        )}
      </div>
    </Card>
  );
}

export default function CommunityPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const userVillageId = user?.villageId ? String(user.villageId) : "";
  const userId = user?.id || user?._id;
  const roles = user?.roles || [];
  const canModerate = roles.some((role) => [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN].includes(role));
  const isDistrictAdmin = roles.includes(ROLES.DISTRICT_ADMIN);
  const [villages, setVillages] = useState([]);
  const [villageId, setVillageId] = useState(userVillageId);
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formPost, setFormPost] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const requestSequence = useRef(0);

  const loadPosts = useCallback(async () => {
    const requestId = ++requestSequence.current;
    if (!villageId) {
      setPosts([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await forumService.list({
        villageId,
        category: category || undefined,
        search: query.trim() || undefined,
        page,
        limit: pageSize,
      });
      if (requestId !== requestSequence.current) return;
      setPosts(result.posts);
      setTotal(result.pagination.total);
    } catch (requestError) {
      if (requestId !== requestSequence.current) return;
      setError(getApiErrorMessage(requestError, t("communityPage.loadError")));
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }, [villageId, category, query, page, t]);

  useEffect(() => {
    let active = true;
    villageService.list().then((items) => {
      if (active) {
        setVillages(items);
        if (!villageId && items.length === 1) setVillageId(items[0].id);
      }
    }).catch((requestError) => {
      if (active) setError(getApiErrorMessage(requestError, t("communityPage.loadError")));
    });
    return () => { active = false; };
  }, [t, villageId]);

  useEffect(() => { loadPosts(); }, [loadPosts]);

  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  const replacePost = (updatedPost) => {
    setPosts((current) => current.map((post) => post.id === updatedPost.id ? updatedPost : post));
  };

  const savePost = async (form) => {
    const saved = formPost
      ? await forumService.update(formPost.id, form)
      : await forumService.create(form);
    if (!formPost && saved.villageId) setVillageId(saved.villageId._id || saved.villageId);
    setFormOpen(false);
    setFormPost(null);
    await loadPosts();
  };

  const editPost = (post) => {
    setFormPost(post);
    setFormOpen(true);
  };

  const removePost = async (post) => {
    if (!window.confirm(t("communityPage.confirmDeletePost"))) return;
    try {
      await forumService.remove(post.id);
      setPosts((current) => current.filter((item) => item.id !== post.id));
      setTotal((value) => Math.max(0, value - 1));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("communityPage.actionError")));
    }
  };

  const likePost = async (postId) => {
    try {
      const currentPost = posts.find((post) => post.id === postId);
      replacePost(await forumService.setLike(postId, Boolean(currentPost?.isLiked)));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("communityPage.actionError")));
    }
  };

  const moderatePost = async (postId, moderationStatus) => {
    try {
      replacePost(await forumService.moderate(postId, moderationStatus));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("communityPage.actionError")));
    }
  };

  const addComment = async (postId, body) => replacePost(await forumService.comment(postId, body));
  const updateComment = async (postId, commentId, body) => replacePost(await forumService.updateComment(postId, commentId, body));
  const deleteComment = async (postId, commentId) => replacePost(await forumService.removeComment(postId, commentId));

  const changeVillage = (event) => {
    setVillageId(event.target.value);
    setPage(1);
  };

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-forest-900 sm:text-3xl">
            <MessageCircle className="text-forest-700" aria-hidden="true" />
            {t("pages.community")}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{t("communityPage.description")}</p>
        </div>
        <Button onClick={() => { setFormPost(null); setFormOpen(true); }} disabled={!villageId}>
          <MessageSquarePlus size={18} aria-hidden="true" /> {t("communityPage.createPost")}
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(isDistrictAdmin || !userVillageId) && (
          <Select label={t("communityPage.village")} value={villageId} onChange={changeVillage}>
            <option value="">{t("communityPage.selectVillage")}</option>
            {villages.map((village) => <option key={village.id} value={village.id}>{village.name}</option>)}
          </Select>
        )}
        <Input label={t("communityPage.search")} value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select label={t("communityPage.category")} value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}>
          <option value="">{t("communityPage.allCategories")}</option>
          {categories.map((item) => <option key={item} value={item}>{t(`communityPage.categories.${item}`)}</option>)}
        </Select>
      </div>
      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}
      {!villageId && <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{t("communityPage.selectVillageHint")}</p>}
      {loading ? (
        <div className="space-y-4">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-52 rounded-2xl" />)}</div>
      ) : posts.length ? (
        <div className="space-y-4">
          {posts.map((post) => (
            <ForumPostCard
              key={post.id}
              post={post}
              userId={userId}
              canModerate={canModerate}
              onEdit={editPost}
              onDelete={removePost}
              onLike={likePost}
              onModerate={moderatePost}
              onComment={addComment}
              onUpdateComment={updateComment}
              onDeleteComment={deleteComment}
              t={t}
            />
          ))}
        </div>
      ) : villageId ? (
        <EmptyState title={t("communityPage.emptyTitle")} description={t("communityPage.emptyDescription")} />
      ) : null}
      {pageCount > 1 && (
        <div className="flex items-center justify-center gap-4">
          <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>{t("communityPage.previous")}</Button>
          <span className="text-sm text-slate-600">{t("communityPage.pageOf", { page, count: pageCount })}</span>
          <Button size="sm" variant="secondary" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)}>{t("communityPage.next")}</Button>
        </div>
      )}
      <Modal open={formOpen} onClose={() => { setFormOpen(false); setFormPost(null); }} title={formPost ? t("communityPage.editPost") : t("communityPage.createPost")}>
        <ForumPostForm
          initialPost={formPost}
          villages={villages}
          userVillageId={userVillageId}
          onClose={() => { setFormOpen(false); setFormPost(null); }}
          onSave={savePost}
          t={t}
        />
      </Modal>
    </div>
  );
}
