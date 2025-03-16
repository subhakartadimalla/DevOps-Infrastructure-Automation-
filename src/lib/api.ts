import axios from 'axios';

// Make sure this points to the correct backend URL
// Use the correct port for the backend (5000, not 3000)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create an axios instance with default config
const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 15000, // Increase timeout to 15 seconds
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  config => {
    // Try to get the token from localStorage
    try {
      const userData = localStorage.getItem('blogitUser');
      if (userData) {
        const user = JSON.parse(userData);
        if (user && user.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      }
    } catch (error) {
      console.error('Error accessing localStorage:', error);
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  response => response,
  error => {
    // Log the error for debugging
    console.error('API Error:', error);
    
    // Create a more user-friendly error message
    let errorMessage = 'An unknown error occurred';
    
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
    } else if (error.request) {
      // The request was made but no response was received
      errorMessage = 'No response from server. Please check your connection.';
    } else {
      // Something happened in setting up the request that triggered an Error
      errorMessage = error.message || 'Error setting up request';
    }
    
    // Return a rejected promise with the error message
    return Promise.reject(new Error(errorMessage));
  }
);

export interface Author {
  id?: string;
  _id?: string;
  name?: string;
  username?: string;
  avatar?: string;
  profilePicture?: string;
  bio?: string;
  social?: {
    twitter?: string;
    github?: string;
    website?: string;
  };
}

export interface Comment {
  _id: string;
  content: string;
  author: string | Author;
  createdAt: string;
}

export interface Post {
  id?: string;
  _id?: string;  // Keep for backward compatibility
  title: string;
  content: string;
  author: string | Author;
  category?: string;
  imageUrl?: string;
  likes: number;
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  posts: T[];
  pagination: {
    total: number;
    pages: number;
    current?: number;
    limit?: number;
  };
}

export const api = {
  // Get all posts
  getPosts: async (): Promise<Post[] | PaginatedResponse<Post>> => {
    try {
      const response = await apiClient.get('/posts');
      return response.data;
    } catch (error) {
      console.error('Error fetching posts, using mock data:', error);
      // Return mock data if the API call fails
      return {
        posts: mockPosts,
        pagination: {
          total: mockPosts.length,
          pages: 1,
          current: 1,
          limit: 10
        }
      };
    }
  },

  // Get a single post by ID
  getPost: async (id: string): Promise<Post> => {
    try {
      const response = await apiClient.get(`/posts/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching post ${id}, using mock data:`, error);
      // Return mock post if the API call fails
      const mockPost = mockPosts.find(p => p.id === id || p._id === id);
      if (!mockPost) {
        throw new Error('Post not found');
      }
      return mockPost;
    }
  },

  // Create a new post
  createPost: async (post: Omit<Post, 'id' | '_id' | 'createdAt' | 'updatedAt' | 'likes' | 'comments'>): Promise<Post> => {
    try {
      // Ensure author is an ObjectId string, not an object
      const postData = { ...post };
      if (typeof postData.author !== 'string' && postData.author) {
        // If author is an object, use its _id or id
        postData.author = (postData.author._id || postData.author.id) as string;
      }
      
      const response = await apiClient.post('/posts', postData);
      return response.data;
    } catch (error) {
      console.error('Error creating post, using mock implementation:', error);
      // Create a mock post
      const newPost: Post = {
        id: String(mockPosts.length + 1),
        _id: String(mockPosts.length + 1),
        title: post.title,
        content: post.content,
        author: post.author,
        category: post.category,
        imageUrl: post.imageUrl,
        likes: 0,
        comments: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      mockPosts.push(newPost);
      return newPost;
    }
  },

  // Update a post
  updatePost: async (id: string, post: Partial<Post>): Promise<Post> => {
    try {
      const response = await apiClient.put(`/posts/${id}`, post);
      return response.data;
    } catch (error) {
      console.error(`Error updating post ${id}, using mock implementation:`, error);
      // Update mock post
      const index = mockPosts.findIndex(p => p.id === id || p._id === id);
      if (index === -1) {
        throw new Error('Post not found');
      }
      mockPosts[index] = { ...mockPosts[index], ...post, updatedAt: new Date().toISOString() };
      return mockPosts[index];
    }
  },

  // Delete a post
  deletePost: async (id: string): Promise<void> => {
    try {
      await apiClient.delete(`/posts/${id}`);
    } catch (error) {
      console.error(`Error deleting post ${id}, using mock implementation:`, error);
      // Delete mock post
      const index = mockPosts.findIndex(p => p.id === id || p._id === id);
      if (index !== -1) {
        mockPosts.splice(index, 1);
      }
    }
  },

  // Like a post
  likePost: async (id: string): Promise<Post> => {
    try {
      const response = await apiClient.put(`/posts/${id}/like`);
      return response.data;
    } catch (error) {
      console.error(`Error liking post ${id}, using mock implementation:`, error);
      // Like mock post
      const index = mockPosts.findIndex(p => p.id === id || p._id === id);
      if (index === -1) {
        // If post not found in mock data, create a new mock post
        console.log(`Post ${id} not found in mock data, creating a placeholder`);
        const mockPost: Post = {
          id: id,
          _id: id,
          title: "Mock Post",
          content: "This is a placeholder for a post that doesn't exist in mock data",
          author: {
            id: '1',
            _id: '1',
            username: 'system',
            name: 'System'
          },
          category: 'Other',
          likes: 1, // Start with one like since we're liking it
          comments: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        mockPosts.push(mockPost);
        return mockPost;
      }
      mockPosts[index].likes += 1;
      return mockPosts[index];
    }
  },

  // Add a comment to a post
  addComment: async (id: string, comment: { content: string; author: string }): Promise<Post> => {
    try {
      // Ensure we're sending a valid ObjectId for the author
      const commentData = { ...comment };
      
      // If author is not a valid ObjectId string (e.g., it's "Anonymous"), 
      // try to get the current user's ID from localStorage
      if (commentData.author === 'Anonymous' || !commentData.author) {
        try {
          const userData = localStorage.getItem('blogitUser');
          if (userData) {
            const user = JSON.parse(userData);
            if (user && user._id) {
              commentData.author = user._id;
            }
          }
        } catch (e) {
          console.error('Error getting user data for comment:', e);
        }
      }
      
      const response = await apiClient.post(`/posts/${id}/comments`, commentData);
      return response.data;
    } catch (error) {
      console.error(`Error adding comment to post ${id}, using mock implementation:`, error);
      // Add comment to mock post
      const index = mockPosts.findIndex(p => p.id === id || p._id === id);
      if (index === -1) {
        // If post not found, create a placeholder
        console.log(`Post ${id} not found in mock data, creating a placeholder for comment`);
        const mockPost: Post = {
          id: id,
          _id: id,
          title: "Mock Post",
          content: "This is a placeholder for a post that doesn't exist in mock data",
          author: {
            id: '1',
            _id: '1',
            username: 'system',
            name: 'System'
          },
          category: 'Other',
          likes: 0,
          comments: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        mockPosts.push(mockPost);
        
        // Add the comment to this new post
        let authorData: Author | string = comment.author;
        try {
          const userData = localStorage.getItem('blogitUser');
          if (userData) {
            const user = JSON.parse(userData);
            if (user) {
              authorData = {
                id: user._id,
                _id: user._id,
                username: user.username,
                name: user.username
              };
            }
          }
        } catch (e) {
          console.error('Error getting user data for comment:', e);
        }
        
        const newComment: Comment = {
          _id: `comment-${Date.now()}`,
          content: comment.content,
          author: authorData,
          createdAt: new Date().toISOString()
        };
        
        mockPost.comments.push(newComment);
        return mockPost;
      }
      
      // Try to get user data for the author
      let authorData: Author | string = comment.author;
      try {
        const userData = localStorage.getItem('blogitUser');
        if (userData) {
          const user = JSON.parse(userData);
          if (user) {
            authorData = {
              id: user._id,
              _id: user._id,
              username: user.username,
              name: user.username
            };
          }
        }
      } catch (e) {
        console.error('Error getting user data for comment:', e);
      }
      
      const newComment: Comment = {
        _id: `comment-${Date.now()}`,
        content: comment.content,
        author: authorData,
        createdAt: new Date().toISOString()
      };
      
      mockPosts[index].comments.push(newComment);
      return mockPosts[index];
    }
  },
};

// Mock data for offline development
const mockPosts: Post[] = [
  {
    id: '1',
    _id: '1',
    title: 'Getting Started with React',
    content: 'React is a JavaScript library for building user interfaces...',
    author: {
      id: '1',
      _id: '1',
      username: 'johndoe',
      name: 'John Doe'
    },
    category: 'Tech',
    imageUrl: 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2',
    likes: 15,
    comments: [
      {
        _id: '1',
        content: 'Great article!',
        author: {
          id: '2',
          _id: '2',
          username: 'janedoe',
          name: 'Jane Doe'
        },
        createdAt: new Date().toISOString()
      }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '2',
    _id: '2',
    title: 'Introduction to TypeScript',
    content: 'TypeScript is a strongly typed programming language...',
    author: {
      id: '1',
      _id: '1',
      username: 'johndoe',
      name: 'John Doe'
    },
    category: 'Tech',
    imageUrl: 'https://images.unsplash.com/photo-1599507593499-a3f7d7d97667',
    likes: 10,
    comments: [],
    createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  }
]; 