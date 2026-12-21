import ForumPost from "../models/ForumPost.js";
import { emitForumCommentCreated, emitForumPostCreated } from "../services/realtimeService.js";
import AppError from "../utils/appError.js";
import { resolveContentVillage } from "./contentController.js";
import { ROLES } from "../utils/roles.js";

const moderatorRoles = [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN];

function isModerator(user) {
  return user.roles.some((role) => moderatorRoles.includes(role));
}

function isDistrictAdmin(user) {
  return user.roles.includes(ROLES.DISTRICT_ADMIN);
}

function referenceId(value) {
  const id = value?._id || value;
  return id?.toString() || "";
}

function canManagePost(user, post) {
  return (
    isDistrictAdmin(user) ||
    (isModerator(user) && referenceId(user.villageId) === referenceId(post.villageId))
  );
}

function serializePost(post, userId) {
  const value = post.toObject ? post.toObject() : post;
  const likes = value.likes || [];
  return {
    ...value,
    id: value._id.toString(),
    comments: (value.comments || []).map((comment) => ({
      ...comment,
      id: comment._id.toString(),
      isAuthor: referenceId(comment.authorId) === userId.toString(),
    })),
    likeCount: likes.length,
    isLiked: likes.some((like) => (like._id || like).toString() === userId.toString()),
  };
}

function populatedPost(query) {
  return query
    .populate("authorId", "name")
    .populate("villageId", "name isSampleData")
    .populate("comments.authorId", "name");
}

async function findVisiblePost(postId, request) {
  const { user } = request;
  const post = await populatedPost(ForumPost.findById(postId));
  if (!post) throw new AppError("Forum post was not found", 404);
  const village = await resolveContentVillage(request, referenceId(post.villageId));
  if (!village || village._id.toString() !== referenceId(post.villageId)) {
    throw new AppError("Forum post was not found", 404);
  }
  const isAuthor = post.authorId?._id?.toString() === user._id.toString();
  const canModerate = canManagePost(user, post);
  if (post.moderationStatus !== "published" && !isAuthor && !canModerate) {
    throw new AppError("Forum post was not found", 404);
  }
  return post;
}

export async function listForumPosts(request, response) {
  const village = await resolveContentVillage(request, request.query.villageId, true);
  const filter = {};
  if (village) filter.villageId = village._id;
  if (!isModerator(request.user)) {
    filter.$or = [
      { moderationStatus: "published" },
      { authorId: request.user._id },
    ];
  }
  if (request.query.category) filter.category = request.query.category;
  if (request.query.search) {
    const safeSearch = request.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").slice(0, 100);
    filter.$and = [
      ...(filter.$and || []),
      { $or: ["title", "body"].map((field) => ({ [field]: new RegExp(safeSearch, "i") })) },
    ];
  }
  const page = request.query.page;
  const limit = request.query.limit;
  const [posts, total] = await Promise.all([
    populatedPost(ForumPost.find(filter))
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    ForumPost.countDocuments(filter),
  ]);
  return response.status(200).json({
    success: true,
    data: {
      posts: posts.map((post) => serializePost(post, request.user._id)),
      pagination: { page, limit, total },
    },
  });
}

export async function getForumPost(request, response) {
  const post = await findVisiblePost(request.params.postId, request);
  return response.status(200).json({
    success: true,
    data: { post: serializePost(post, request.user._id) },
  });
}

export async function createForumPost(request, response) {
  const village = await resolveContentVillage(request, request.body.villageId);
  const post = await ForumPost.create({
    title: request.body.title,
    body: request.body.body,
    category: request.body.category,
    villageId: village._id,
    authorId: request.user._id,
    moderationStatus: "published",
    likes: [],
    isSampleData: false,
  });
  await emitForumPostCreated(post, request.user.name);
  const populated = await populatedPost(ForumPost.findById(post._id));
  return response.status(201).json({
    success: true,
    data: { post: serializePost(populated, request.user._id) },
  });
}

export async function updateForumPost(request, response) {
  const post = await ForumPost.findById(request.params.postId);
  if (!post) throw new AppError("Forum post was not found", 404);
  if (
    post.authorId.toString() !== request.user._id.toString() &&
    !canManagePost(request.user, post)
  ) {
    throw new AppError("You do not have permission to edit this post", 403);
  }
  for (const field of ["title", "body", "category"]) {
    if (request.body[field] !== undefined) post[field] = request.body[field];
  }
  await post.save();
  const populated = await populatedPost(ForumPost.findById(post._id));
  return response.status(200).json({
    success: true,
    data: { post: serializePost(populated, request.user._id) },
  });
}

export async function deleteForumPost(request, response) {
  const post = await ForumPost.findById(request.params.postId);
  if (!post) throw new AppError("Forum post was not found", 404);
  if (
    post.authorId.toString() !== request.user._id.toString() &&
    !canManagePost(request.user, post)
  ) {
    throw new AppError("You do not have permission to delete this post", 403);
  }
  await post.deleteOne();
  return response.status(200).json({ success: true, data: { postId: request.params.postId } });
}

export async function addForumComment(request, response) {
  const post = await ForumPost.findOne({
    _id: request.params.postId,
    moderationStatus: "published",
  });
  if (!post) throw new AppError("Forum post was not found", 404);
  const village = await resolveContentVillage(request, post.villageId.toString());
  if (village._id.toString() !== post.villageId.toString()) {
    throw new AppError("Forum post was not found", 404);
  }
  post.comments.push({ authorId: request.user._id, body: request.body.body });
  await post.save();
  await emitForumCommentCreated(
    post,
    post.comments[post.comments.length - 1],
    request.user,
  );
  const populated = await populatedPost(ForumPost.findById(post._id));
  return response.status(201).json({
    success: true,
    data: { post: serializePost(populated, request.user._id) },
  });
}

export async function updateForumComment(request, response) {
  const post = await findVisiblePost(request.params.postId, request);
  const comment = post.comments.id(request.params.commentId);
  if (!comment) throw new AppError("Forum comment was not found", 404);
  const isAuthor = referenceId(comment.authorId) === request.user._id.toString();
  if (!isAuthor && !canManagePost(request.user, post)) {
    throw new AppError("You do not have permission to edit this comment", 403);
  }
  comment.body = request.body.body;
  await post.save();
  const populated = await populatedPost(ForumPost.findById(post._id));
  return response.status(200).json({
    success: true,
    data: { post: serializePost(populated, request.user._id) },
  });
}

export async function deleteForumComment(request, response) {
  const post = await findVisiblePost(request.params.postId, request);
  const comment = post.comments.id(request.params.commentId);
  if (!comment) throw new AppError("Forum comment was not found", 404);
  const isAuthor = referenceId(comment.authorId) === request.user._id.toString();
  if (!isAuthor && !canManagePost(request.user, post)) {
    throw new AppError("You do not have permission to delete this comment", 403);
  }
  comment.deleteOne();
  await post.save();
  const populated = await populatedPost(ForumPost.findById(post._id));
  return response.status(200).json({
    success: true,
    data: { post: serializePost(populated, request.user._id) },
  });
}

export async function setForumLike(request, response) {
  const post = await ForumPost.findOne({
    _id: request.params.postId,
    moderationStatus: "published",
  });
  if (!post) throw new AppError("Forum post was not found", 404);
  const village = await resolveContentVillage(request, post.villageId.toString());
  if (village._id.toString() !== post.villageId.toString()) {
    throw new AppError("Forum post was not found", 404);
  }

  if (request.method === "POST") {
    await ForumPost.updateOne(
      { _id: post._id },
      { $addToSet: { likes: request.user._id } },
    );
  } else {
    await ForumPost.updateOne(
      { _id: post._id },
      { $pull: { likes: request.user._id } },
    );
  }
  const updated = await populatedPost(ForumPost.findById(post._id));
  return response.status(200).json({
    success: true,
    data: { post: serializePost(updated, request.user._id) },
  });
}

export async function moderateForumPost(request, response) {
  const post = await ForumPost.findById(request.params.postId);
  if (!post) throw new AppError("Forum post was not found", 404);
  if (!canManagePost(request.user, post)) {
    throw new AppError("You do not have permission to moderate this post", 403);
  }
  post.moderationStatus = request.body.moderationStatus;
  await post.save();
  const populated = await populatedPost(ForumPost.findById(post._id));
  return response.status(200).json({
    success: true,
    data: { post: serializePost(populated, request.user._id) },
  });
}
