import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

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
  likedBy: string[]; // Array of user IDs who have liked the post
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
  role: 'user' | 'admin';
  bio: string;
  profilePicture: string;
  token: string;
  createdAt?: string;
}

// File paths for persistence
const DATA_DIR = path.join(__dirname, '../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');

// Create data directory if it doesn't exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Load data from files or initialize with defaults
function loadData() {
  try {
    if (fs.existsSync(USERS_FILE)) {
      users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
      console.log(`Loaded ${users.length} users from storage`);
    }
    
    if (fs.existsSync(POSTS_FILE)) {
      posts = JSON.parse(fs.readFileSync(POSTS_FILE, 'utf8'));
      console.log(`Loaded ${posts.length} posts from storage`);
    }
  } catch (error) {
    console.error('Error loading data:', error);
  }
}

// Save data to files
function saveData() {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
    fs.writeFileSync(POSTS_FILE, JSON.stringify(posts, null, 2));
    console.log('Data saved to disk');
  } catch (error) {
    console.error('Error saving data:', error);
  }
}

// Save data periodically (every 5 minutes) and on server shutdown
const SAVE_INTERVAL = 5 * 60 * 1000; // 5 minutes
setInterval(saveData, SAVE_INTERVAL);

// Save on process termination
process.on('SIGINT', () => {
  console.log('Server shutting down, saving data...');
  saveData();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Server shutting down, saving data...');
  saveData();
  process.exit(0);
});

// Load data at startup
loadData();

// In-memory storage for development
let posts: Post[] = [
  {
    _id: '1',
    title: 'Getting Started with React',
    content: 'React is a JavaScript library for building user interfaces...',
    author: {
      _id: '1',
      username: 'demo',
      profilePicture: ''
    },
    category: 'Tech',
    likes: 5,
    likedBy: ['1'], // Demo user has liked this post
    comments: [
      {
        _id: '101',
        content: 'Great article!',
        author: 'user1',
        createdAt: new Date().toISOString()
      }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2070&q=80'
  },
  {
    _id: '2',
    title: 'TypeScript Best Practices',
    content: 'TypeScript adds static type definitions to JavaScript...',
    author: {
      _id: '2',
      username: 'admin',
      profilePicture: ''
    },
    category: 'Tech',
    likes: 10,
    likedBy: ['2'], // Admin user has liked this post
    comments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    imageUrl: 'https://images.unsplash.com/photo-1616469829581-73993eb86b02?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2070&q=80'
  }
];

// In-memory storage for users
let users: User[] = [
  {
    _id: '1',
    username: 'demo',
    email: 'demo@example.com',
    password: 'password123',
    role: 'user',
    bio: 'Demo user for testing',
    profilePicture: '',
    token: 'mock-jwt-token-for-demo-user'
  },
  {
    _id: '2',
    username: 'admin',
    email: 'admin@blogit.com',
    password: 'Admin@123!',
    role: 'admin',
    bio: 'Site administrator',
    profilePicture: '',
    token: 'mock-jwt-token-for-admin-user'
  }
];

// Simple test route
app.get('/api', (req, res) => {
  res.json({ message: 'API is working!' });
});

// Get all posts
app.get('/api/posts', (req, res) => {
  const { category } = req.query;
  
  let filteredPosts = posts;
  if (category && category !== 'All') {
    filteredPosts = posts.filter(post => post.category === category);
  }
  
  console.log(`Returning ${filteredPosts.length} posts`);
  
  // Check if the request is coming from the admin dashboard
  const isAdminRequest = req.headers['x-admin-request'] === 'true';
  
  if (isAdminRequest) {
    // Return just the array for admin dashboard
    res.json(filteredPosts);
  } else {
    // Return paginated format for regular frontend
    res.json({
      posts: filteredPosts,
      pagination: {
        total: filteredPosts.length,
        pages: 1,
        current: 1,
        limit: 10
      }
    });
  }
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
  
  // Get authorization header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  
  const token = authHeader.split(' ')[1];
  const user = users.find(u => u.token === token);
  
  if (!user) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
  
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
      _id: user._id,
      username: user.username,
      profilePicture: user.profilePicture
    },
    likes: 0,
    likedBy: [],
    comments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  posts.unshift(newPost); // Add to beginning of array
  console.log(`Created new post by ${user.username} with ID: ${newPost._id}`);
  
  // Save data after post creation
  saveData();
  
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
  
  // Save data after editing post
  saveData();
  
  res.json(posts[postIndex]);
});

// Delete a post
app.delete('/api/posts/:id', (req, res) => {
  const postIndex = posts.findIndex(p => p._id === req.params.id);
  
  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }
  
  posts.splice(postIndex, 1);
  
  // Save data after deleting post
  saveData();
  
  res.json({ message: 'Post deleted' });
});

// Like a post
app.put('/api/posts/:id/like', (req, res) => {
  // Get authorization header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  
  const token = authHeader.split(' ')[1];
  const user = users.find(u => u.token === token);
  
  if (!user) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
  
  const postIndex = posts.findIndex(p => p._id === req.params.id);
  
  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }
  
  const post = posts[postIndex];
  
  // Check if user has already liked this post
  if (post.likedBy.includes(user._id)) {
    return res.status(400).json({ message: 'You have already liked this post' });
  }
  
  // Add like
  post.likes += 1;
  post.likedBy.push(user._id);
  
  // Save data after liking post
  saveData();
  
  console.log(`Post "${post.title}" liked by ${user.username}`);
  res.json({ likes: post.likes, likedBy: post.likedBy });
});

// Add a comment to a post
app.post('/api/posts/:id/comments', (req, res) => {
  const { content } = req.body;
  
  // Get authorization header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  
  const token = authHeader.split(' ')[1];
  const user = users.find(u => u.token === token);
  
  if (!user) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
  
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
    author: user.username,
    createdAt: new Date().toISOString()
  };
  
  posts[postIndex].comments.push(comment);
  
  // Save data after adding comment
  saveData();
  
  console.log(`New comment added by ${user.username} to post ${posts[postIndex].title}`);
  res.status(201).json(posts[postIndex]);
});

// Get categories
app.get('/api/posts/categories', (req, res) => {
  res.json(['Tech', 'Lifestyle', 'Business', 'Health', 'Travel', 'Other']);
});

// User authentication routes (improved)
app.post('/api/users/login', (req, res) => {
  const { email, password } = req.body;
  
  // Validate required fields
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  
  // Find user
  const user = users.find(u => u.email === email);
  
  if (!user || user.password !== password) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  
  // Return user without password
  const { password: _, ...userWithoutPassword } = user;
  console.log(`User logged in: ${user.username} (${user.email})`);
  res.json(userWithoutPassword);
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
  
  // Create new user with a consistent ID format
  const newUserId = String(users.length + 1);
  const newUser: User = {
    _id: newUserId,
    username,
    email,
    password,
    role: 'user',
    bio: '',
    profilePicture: '',
    token: `mock-jwt-token-for-${username.toLowerCase().replace(/\s+/g, '-')}`
  };
  
  // Add user to in-memory storage
  users.push(newUser);
  
  // Save data after user creation
  saveData();
  
  console.log(`New user registered: ${newUser.username} (${newUser.email}) with ID: ${newUser._id}`);
  
  // Return user data without password
  const { password: _, ...userWithoutPassword } = newUser;
  res.status(201).json(userWithoutPassword);
});

// Delete a user (admin only)
app.delete('/api/users/:id', (req, res) => {
  // Get authorization header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  
  const token = authHeader.split(' ')[1];
  const user = users.find(u => u.token === token);
  
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized as admin' });
  }
  
  const userIndex = users.findIndex(u => u._id === req.params.id);
  
  if (userIndex === -1) {
    return res.status(404).json({ message: 'User not found' });
  }
  
  users.splice(userIndex, 1);
  
  // Save data after deleting user
  saveData();
  
  res.json({ message: 'User deleted successfully' });
});

// Make a user an admin (admin only)
app.put('/api/users/:id/make-admin', (req, res) => {
  // Get authorization header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  
  const token = authHeader.split(' ')[1];
  const user = users.find(u => u.token === token);
  
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized as admin' });
  }
  
  const userIndex = users.findIndex(u => u._id === req.params.id);
  
  if (userIndex === -1) {
    return res.status(404).json({ message: 'User not found' });
  }
  
  users[userIndex].role = 'admin';
  
  // Save data after promoting user
  saveData();
  
  // Return user without password
  const { password, ...userWithoutPassword } = users[userIndex];
  
  res.json(userWithoutPassword);
});

// For backward compatibility with the frontend
app.put('/api/users/:id/promote', (req, res) => {
  // Get authorization header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  
  const token = authHeader.split(' ')[1];
  const user = users.find(u => u.token === token);
  
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized as admin' });
  }
  
  // Find user to promote
  const userIndex = users.findIndex(u => u._id === req.params.id);
  
  if (userIndex === -1) {
    return res.status(404).json({ message: 'User not found' });
  }
  
  // Promote user
  users[userIndex].role = 'admin';
  
  // Return user without password
  const { password, ...userWithoutPassword } = users[userIndex];
  
  // Save data after promoting user
  saveData();
  
  res.json(userWithoutPassword);
});

// Edit a post as admin (admin only)
app.put('/api/posts/:id/admin', (req, res) => {
  // Get authorization header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  
  const token = authHeader.split(' ')[1];
  const user = users.find(u => u.token === token);
  
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized as admin' });
  }
  
  const { title, content, category } = req.body;
  const postIndex = posts.findIndex(p => p._id === req.params.id);
  
  if (postIndex === -1) {
    return res.status(404).json({ message: 'Post not found' });
  }
  
  const updatedFields = {
    ...(title && { title }),
    ...(content && { content }),
    ...(category && { category }),
    updatedAt: new Date().toISOString()
  };
  
  Object.assign(posts[postIndex], updatedFields);
  
  // Save data after editing post
  saveData();
  
  res.json(posts[postIndex]);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
}); 