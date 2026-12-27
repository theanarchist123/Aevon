import mongoose from 'mongoose';

/**
 * Aggregation projection used by every endpoint that returns a post.
 * Sends counts, a small preview and "likedByMe" rather than whole arrays or image bytes.
 */
export function postProjection(viewerId) {
  const viewer = new mongoose.Types.ObjectId(viewerId);
  return {
    author: 1,
    text: 1,
    hasImage: 1,
    likesCount: 1,
    commentsCount: 1,
    createdAt: 1,
    likedByMe: { $in: [viewer, { $ifNull: ['$likes.user', []] }] },
    likedBy: { $slice: [{ $ifNull: ['$likes.username', []] }, -3] },
    latestComments: { $slice: [{ $ifNull: ['$comments', []] }, -2] },
  };
}

export function toPostDto(doc) {
  const { _id, hasImage, author, latestComments = [], ...rest } = doc;
  return {
    ...rest,
    id: String(_id),
    author: { id: String(author.user), username: author.username, name: author.name },
    imagePath: hasImage ? `/api/posts/${_id}/image` : null,
    latestComments: latestComments.map(toCommentDto),
  };
}

export function toCommentDto(comment) {
  return {
    id: String(comment._id),
    username: comment.username,
    name: comment.name,
    text: comment.text,
    createdAt: comment.createdAt,
  };
}
