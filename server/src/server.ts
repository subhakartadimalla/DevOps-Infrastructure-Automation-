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
// Increase JSON body parser limit for larger payloads (like base64 images)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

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
  imageUrl: string;
}

interface User {
  _id: string;
  username: string;
  email: string;
  password: string;
  role: string;
  bio: string;
  profilePicture: string;
  token: string;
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
    updatedAt: new Date().toISOString(),
    imageUrl: ''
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
    updatedAt: new Date().toISOString(),
    imageUrl: ''
  }
];

// In-memory storage for users
const users: User[] = [
  {
    _id: 'user1',
    username: 'testuser',
    email: 'test@example.com',
    password: 'password',
    role: 'user',
    bio: '',
    profilePicture: '',
    token: 'fake-jwt-token'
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
  
  console.log(`Returning ${filteredPosts.length} posts`);
  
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
  const { title, content, category, imageUrl } = req.body;
  
  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required' });
  }
  
  // Log the imageUrl to see if it's being received
  console.log('Received imageUrl:', imageUrl ? 'Image URL present (length: ' + imageUrl.length + ')' : 'No image URL');
  
  const newPost: Post = {
    _id: String(Date.now()),
    title,
    content,
    category: category || 'Tech',
    imageUrl: imageUrl || '',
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
  console.log(`Created new post with ID: ${newPost._id}, total posts: ${posts.length}`);
  res.status(201).json(newPost);
});

// Update a post
app.put('/api/posts/:id', (req, res) => {
  const { title, content, category, imageUrl } = req.body;
  const postIndex = posts.findIndex(p => p._id === req.params.id);
  
  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }
  
  posts[postIndex] = {
    ...posts[postIndex],
    title: title || posts[postIndex].title,
    content: content || posts[postIndex].content,
    category: category || posts[postIndex].category,
    imageUrl: imageUrl !== undefined ? imageUrl : posts[postIndex].imageUrl,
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

// User authentication routes (improved)
app.post('/api/users/login', (req, res) => {
  const { email, password } = req.body;
  
  // Find user by email
  const user = users.find(u => u.email === email);
  
  // Check if user exists and password matches
  if (user && user.password === password) {
    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      bio: user.bio,
      profilePicture: user.profilePicture,
      token: 'fake-jwt-token-' + Date.now() // Generate a unique token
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
  
  // Check if user already exists
  const userExists = users.some(u => u.email === email || u.username === username);
  if (userExists) {
    return res.status(400).json({ message: 'User already exists with this email or username' });
  }
  
  // Create new user
  const newUser: User = {
    _id: 'user' + (users.length + 1),
    username,
    email,
    password,
    role: 'user',
    bio: '',
    profilePicture: '',
    token: 'fake-jwt-token-' + Date.now()
  };
  
  // Add user to in-memory storage
  users.push(newUser);
  
  // Return user data without password
  const { password: _, ...userWithoutPassword } = newUser;
  res.status(201).json(userWithoutPassword);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
}); 