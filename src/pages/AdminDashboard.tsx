import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Loader2 } from 'lucide-react';

interface User {
  _id: string;
  username: string;
  email: string;
  role: string;
  profilePicture?: string;
  createdAt: string;
}

interface Post {
  _id: string;
  title: string;
  category: string;
  author: {
    _id: string;
    username: string;
  };
  createdAt: string;
  updatedAt: string;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const API_URL = `${API_BASE_URL}/api`;

const AdminDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [activeTab, setActiveTab] = useState('users');

  // Fetch all users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get(`${API_URL}/users`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });
        setUsers(response.data);
        setLoadingUsers(false);
      } catch (error) {
        console.error('Error fetching users:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to load users. Please try again.',
        });
        setLoadingUsers(false);
      }
    };

    if (activeTab === 'users') {
      fetchUsers();
    }
  }, [user, toast, activeTab]);

  // Fetch all posts
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await axios.get(`${API_URL}/posts`, {
          headers: { 
            Authorization: `Bearer ${user?.token}`,
            'x-admin-request': 'true'
          }
        });
        
        // Handle different response formats
        if (Array.isArray(response.data)) {
          setPosts(response.data);
        } else if (response.data && response.data.posts && Array.isArray(response.data.posts)) {
          // If the API returns a paginated response with a posts array
          setPosts(response.data.posts);
        } else {
          // If we get an unexpected response format, set an empty array
          console.error('Unexpected posts response format:', response.data);
          setPosts([]);
        }
        
        setLoadingPosts(false);
      } catch (error) {
        console.error('Error fetching posts:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to load posts. Please try again.',
        });
        setLoadingPosts(false);
        // Set empty array on error
        setPosts([]);
      }
    };

    if (activeTab === 'posts') {
      fetchPosts();
    }
  }, [toast, activeTab, user?.token]);

  // Delete a user
  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await axios.delete(`${API_URL}/users/${userId}`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });
        
        setUsers(users.filter(u => u._id !== userId));
        toast({
          title: 'Success',
          description: 'User deleted successfully',
        });
      } catch (error) {
        console.error('Error deleting user:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to delete user',
        });
      }
    }
  };

  // Promote user to admin
  const handlePromoteUser = async (userId: string) => {
    try {
      await axios.put(`${API_URL}/users/${userId}/make-admin`, {}, {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      
      setUsers(users.map(u => 
        u._id === userId ? { ...u, role: 'admin' } : u
      ));
      
      toast({
        title: 'Success',
        description: 'User promoted to admin successfully',
      });
    } catch (error) {
      console.error('Error promoting user:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to promote user',
      });
    }
  };

  // Delete a post
  const handleDeletePost = async (postId: string) => {
    if (window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      try {
        await axios.delete(`${API_URL}/posts/${postId}`, {
          headers: { Authorization: `Bearer ${user?.token}` }
        });
        
        setPosts(posts.filter(p => p._id !== postId));
        toast({
          title: 'Success',
          description: 'Post deleted successfully',
        });
      } catch (error) {
        console.error('Error deleting post:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to delete post',
        });
      }
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="container py-8">
      <Card>
        <CardHeader>
          <CardTitle>Admin Dashboard</CardTitle>
          <CardDescription>Manage users and posts on your blog</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="users" onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="posts">Posts</TabsTrigger>
            </TabsList>
            
            <TabsContent value="users">
              <h2 className="text-xl font-bold mb-4">User Management</h2>
              {loadingUsers ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map(user => (
                        <TableRow key={user._id}>
                          <TableCell className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={user.profilePicture} />
                              <AvatarFallback>{user.username[0].toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <span>{user.username}</span>
                          </TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <Badge variant={user.role === 'admin' ? 'default' : 'outline'}>
                              {user.role}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(user.createdAt)}</TableCell>
                          <TableCell className="space-x-2">
                            {user.role !== 'admin' && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handlePromoteUser(user._id)}
                              >
                                Promote to Admin
                              </Button>
                            )}
                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={() => handleDeleteUser(user._id)}
                            >
                              Delete
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="posts">
              <h2 className="text-xl font-bold mb-4">Post Management</h2>
              {loadingPosts ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Author</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Updated</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {posts.map(post => (
                        <TableRow key={post._id}>
                          <TableCell>{post.title}</TableCell>
                          <TableCell>{post.author.username}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{post.category || 'Uncategorized'}</Badge>
                          </TableCell>
                          <TableCell>{formatDate(post.createdAt)}</TableCell>
                          <TableCell>{formatDate(post.updatedAt)}</TableCell>
                          <TableCell>
                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={() => handleDeletePost(post._id)}
                            >
                              Delete
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard; 