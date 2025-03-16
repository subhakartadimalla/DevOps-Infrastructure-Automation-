import express from 'express';
import {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  getMyPosts,
  getPostsByUser,
  getCategories,
  likePost,
  addComment
} from '../controllers/postController';
import { protect } from '../middleware/auth';

const router = express.Router();

// Public routes
router.get('/', getPosts);
router.get('/categories', getCategories);
router.get('/user/:username', getPostsByUser);
router.get('/:id', getPostById);
router.put('/:id/like', likePost);

// Protected routes
router.post('/', protect, createPost);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);
router.get('/my', protect, getMyPosts);
router.post('/:id/comments', protect, addComment);

export default router; 