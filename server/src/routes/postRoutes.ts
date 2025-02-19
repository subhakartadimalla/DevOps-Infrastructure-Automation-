import { Router, RequestHandler } from 'express';
import {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
} from '../controllers/postController';

const router = Router();

router.post('/', createPost as RequestHandler);
router.get('/', getAllPosts as RequestHandler);
router.get('/:id', getPostById as RequestHandler);
router.put('/:id', updatePost as RequestHandler);
router.delete('/:id', deletePost as RequestHandler);

export default router; 