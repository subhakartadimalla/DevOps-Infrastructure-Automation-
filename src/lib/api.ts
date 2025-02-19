import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface Post {
  _id: string;
  title: string;
  content: string;
  author: string;
  createdAt: string;
  updatedAt: string;
}

export const api = {
  // Get all posts
  getPosts: async (): Promise<Post[]> => {
    const response = await axios.get(`${API_URL}/posts`);
    return response.data;
  },

  // Get a single post by ID
  getPost: async (id: string): Promise<Post> => {
    const response = await axios.get(`${API_URL}/posts/${id}`);
    return response.data;
  },

  // Create a new post
  createPost: async (post: Omit<Post, '_id' | 'createdAt' | 'updatedAt'>): Promise<Post> => {
    const response = await axios.post(`${API_URL}/posts`, post);
    return response.data;
  },

  // Update a post
  updatePost: async (id: string, post: Partial<Post>): Promise<Post> => {
    const response = await axios.put(`${API_URL}/posts/${id}`, post);
    return response.data;
  },

  // Delete a post
  deletePost: async (id: string): Promise<void> => {
    await axios.delete(`${API_URL}/posts/${id}`);
  },
}; 