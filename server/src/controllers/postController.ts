import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Post, { IPost } from '../models/Post';
import User, { IUser } from '../models/User';

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
const createPost = asyncHandler(async (req: Request, res: Response) => {
  const { title, content, category, imageUrl } = req.body;

  if (!title || !content) {
    res.status(400);
    throw new Error('Please provide title and content');
  }

  // The user object is attached by the auth middleware
  const post = await Post.create({
    title,
    content,
    category: category || 'Other',
    imageUrl: imageUrl || '',
    author: req.user?._id,
  });

  res.status(201).json(post);
});

// @desc    Get all posts
// @route   GET /api/posts
// @access  Public
const getPosts = asyncHandler(async (req: Request, res: Response) => {
  const category = req.query.category as string;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;

  const filter: Record<string, unknown> = {};
  if (category && category !== 'All') {
    filter.category = category;
  }

  const count = await Post.countDocuments(filter);
  const totalPages = Math.ceil(count / limit);
  const skip = (page - 1) * limit;

  const posts = await Post.find(filter)
    .populate({
      path: 'author',
      select: 'username profilePicture',
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.json({
    posts,
    pagination: {
      total: count,
      pages: totalPages,
      current: page,
      limit,
    },
  });
});

// @desc    Get single post by ID
// @route   GET /api/posts/:id
// @access  Public
const getPostById = asyncHandler(async (req: Request, res: Response) => {
  const post = await Post.findById(req.params.id).populate({
    path: 'author',
    select: 'username profilePicture bio',
  });

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  res.json(post);
});

// @desc    Update a post
// @route   PUT /api/posts/:id
// @access  Private
const updatePost = asyncHandler(async (req: Request, res: Response) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  // Check if user is the author of the post
  if (post.author.toString() !== req.user?._id?.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this post');
  }

  const { title, content, category } = req.body;
  post.title = title || post.title;
  post.content = content || post.content;
  post.category = category || post.category;

  const updatedPost = await post.save();
  res.json(updatedPost);
});

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = asyncHandler(async (req: Request, res: Response) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  // Check if user is the author of the post or an admin
  if (post.author.toString() !== req.user?._id?.toString() && req.user?.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this post');
  }

  await Post.deleteOne({ _id: post._id });
  res.json({ message: 'Post removed' });
});

// @desc    Get posts by user
// @route   GET /api/posts/user/:username
// @access  Public
const getPostsByUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findOne({ username: req.params.username });

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const posts = await Post.find({ author: user._id })
    .sort({ createdAt: -1 })
    .populate({
      path: 'author',
      select: 'username profilePicture',
    });

  res.json(posts);
});

// @desc    Get posts by the logged-in user
// @route   GET /api/posts/myPosts
// @access  Private
const getMyPosts = asyncHandler(async (req: Request, res: Response) => {
  const count = await Post.countDocuments({ author: req.user?._id });
  const totalPages = Math.ceil(count / 10);

  // Get posts by the logged-in user
  const posts = await Post.find({ author: req.user?._id })
    .sort({ createdAt: -1 })
    .populate({
      path: 'author',
      select: 'username profilePicture',
    });

  res.json({
    posts,
    pagination: {
      total: count,
      pages: totalPages,
    },
  });
});

// @desc    Get available post categories
// @route   GET /api/posts/categories
// @access  Public
const getCategories = asyncHandler(async (req: Request, res: Response) => {
  const categories = ['Tech', 'Lifestyle', 'Business', 'Health', 'Travel', 'Other'];
  res.json(categories);
});

// @desc    Like a post
// @route   PUT /api/posts/:id/like
// @access  Public
const likePost = asyncHandler(async (req: Request, res: Response) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }
  
  post.likes += 1;
  const updatedPost = await post.save();
  res.status(200).json(updatedPost);
});

// @desc    Add a comment to a post
// @route   POST /api/posts/:id/comments
// @access  Private
const addComment = asyncHandler(async (req: Request, res: Response) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }
  
  const { content } = req.body;
  
  if (!content) {
    res.status(400);
    throw new Error('Comment content is required');
  }
  
  // Create comment with author reference from authenticated user
  post.comments.push({
    content: content,
    author: req.user?.username || 'Anonymous',
    createdAt: new Date()
  });
  
  await post.save();
  
  res.status(201).json(post);
});

export {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  getPostsByUser,
  getMyPosts,
  getCategories,
  likePost,
  addComment
}; 