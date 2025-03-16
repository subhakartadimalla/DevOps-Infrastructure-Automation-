import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3001; // Use a different port

// CORS middleware - allow all origins
app.use(cors());
app.use(express.json());

// Define types for our data
interface Author {
  _id: string;
  username: string;
  profilePicture: string;
}

interface Comment {
  _id: string;
  content: string;
  author: string;
  createdAt: string;
}

interface Post {
  _id: string;
  title: string;
  content: string;
  author: Author;
  category: string;
  likes: number;
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

// In-memory storage for posts
const posts: Post[] = [
  {
    _id: '1',
    title: 'Test Post 1',
    content: 'This is a test post',
    author: {
      _id: 'user1',
      username: 'testuser',
      profilePicture: ''
    },
    category: 'Tech',
    likes: 0,
    comments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    _id: '2',
    title: 'Test Post 2',
    content: 'This is another test post',
    author: {
      _id: 'user1',
      username: 'testuser',
      profilePicture: ''
    },
    category: 'Lifestyle',
    likes: 0,
    comments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

// Simple test route
app.get('/api', (req, res) => {
  res.json({ message: 'API is working!' });
});

// Get all posts
app.get('/api/posts', (req, res) => {
  const category = req.query.category as string;
  
  let filteredPosts = posts;
  if (category && category !== 'All') {
    filteredPosts = posts.filter(post => post.category === category);
  }
  
  res.json({
    posts: filteredPosts,
    pagination: {
      total: filteredPosts.length,
      pages: 1,
      current: 1,
      limit: 10
    }
  });
});

// Get post by ID
app.get('/api/posts/:id', (req, res) => {
  const post = posts.find(p => p._id === req.params.id);
  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }
  res.json(post);
});

// Create a new post
app.post('/api/posts', (req, res) => {
  const { title, content, category } = req.body;
  
  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required' });
  }
  
  const newPost: Post = {
    _id: String(Date.now()),
    title,
    content,
    category: category || 'Tech',
    author: {
      _id: 'user1',
      username: 'testuser',
      profilePicture: ''
    },
    likes: 0,
    comments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  posts.push(newPost);
  res.status(201).json(newPost);
});

// Update a post
app.put('/api/posts/:id', (req, res) => {
  const { title, content, category } = req.body;
  const postIndex = posts.findIndex(p => p._id === req.params.id);
  
  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }
  
  posts[postIndex] = {
    ...posts[postIndex],
    title: title || posts[postIndex].title,
    content: content || posts[postIndex].content,
    category: category || posts[postIndex].category,
    updatedAt: new Date().toISOString()
  };
  
  res.json(posts[postIndex]);
});

// Delete a post
app.delete('/api/posts/:id', (req, res) => {
  const postIndex = posts.findIndex(p => p._id === req.params.id);
  
  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }
  
  posts.splice(postIndex, 1);
  res.json({ message: 'Post deleted' });
});

// Like a post
app.put('/api/posts/:id/like', (req, res) => {
  const postIndex = posts.findIndex(p => p._id === req.params.id);
  
  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }
  
  posts[postIndex].likes += 1;
  res.json(posts[postIndex]);
});

// Add a comment to a post
app.post('/api/posts/:id/comments', (req, res) => {
  const { content } = req.body;
  const postIndex = posts.findIndex(p => p._id === req.params.id);
  
  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }
  
  if (!content) {
    return res.status(400).json({ message: 'Comment content is required' });
  }
  
  const comment: Comment = {
    _id: String(Date.now()),
    content,
    author: 'testuser',
    createdAt: new Date().toISOString()
  };
  
  posts[postIndex].comments.push(comment);
  res.status(201).json(posts[postIndex]);
});

// Get categories
app.get('/api/posts/categories', (req, res) => {
  res.json(['Tech', 'Lifestyle', 'Business', 'Health', 'Travel', 'Other']);
});

// User authentication routes (simplified)
app.post('/api/users/login', (req, res) => {
  const { email, password } = req.body;
  
  // Simple validation
  if (email === 'test@example.com' && password === 'password') {
    res.json({
      _id: 'user1',
      username: 'testuser',
      email: 'test@example.com',
      role: 'user',
      bio: '',
      profilePicture: '',
      token: 'fake-jwt-token'
    });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

app.post('/api/users/register', (req, res) => {
  const { username, email, password } = req.body;
  
  // Simple validation
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  
  res.status(201).json({
    _id: 'user2',
    username,
    email,
    role: 'user',
    bio: '',
    profilePicture: '',
    token: 'fake-jwt-token'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
}); 