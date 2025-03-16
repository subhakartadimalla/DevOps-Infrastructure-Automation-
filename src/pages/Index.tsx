import { useEffect, useState } from "react";
import { BlogCard } from "@/components/blog/BlogCard";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, Search, TrendingUp, BookOpen, Users } from "lucide-react";
import { api, Post, PaginatedResponse } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";
import CategoryFilter from "@/components/ui/CategoryFilter";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

export default function Index() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Function to fetch posts
  const fetchPosts = async () => {
    setLoading(true);
    try {
      console.log('Fetching posts...');
      const response = await api.getPosts();
      // Handle both array response and paginated response
      const fetchedPosts = Array.isArray(response) ? response : response.posts;
      console.log('Fetched posts:', fetchedPosts);
      setPosts(fetchedPosts);
      setFilteredPosts(fetchedPosts);
    } catch (error) {
      console.error('Error fetching posts:', error);
      toast({
        title: "Connection Error",
        description: "Could not connect to the server. Please make sure the backend is running.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch posts on component mount
  useEffect(() => {
    fetchPosts();
    
    // Add event listener for focus to refresh posts when user returns to the page
    const handleFocus = () => {
      console.log('Window focused, refreshing posts');
      fetchPosts();
    };
    
    window.addEventListener('focus', handleFocus);
    
    // Clean up event listener
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  useEffect(() => {
    let result = posts;
    
    // Apply category filter
    if (selectedCategory) {
      result = result.filter(post => post.category === selectedCategory);
    }
    
    // Apply search filter
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        post => 
          post.title.toLowerCase().includes(query) || 
          post.content.toLowerCase().includes(query)
      );
    }
    
    setFilteredPosts(result);
  }, [selectedCategory, searchQuery, posts]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <div className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-pink-500 to-green-500 opacity-90 gradient-animate" />
        
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10" 
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        
        {/* Content */}
        <motion.div 
          className="relative z-10 container mx-auto px-4 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div 
            className="inline-block mb-6 px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <span className="text-white/90 text-sm font-medium">
              ✨ Start your writing journey today
            </span>
          </motion.div>
          
          <motion.h1 
            className="text-6xl md:text-8xl font-bold text-white mb-6 tracking-tight font-suisse"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
          >
            Share Your Story <br/>
            <span className="bg-gradient-to-r from-yellow-200 to-yellow-400 text-transparent bg-clip-text">
              With the World
            </span>
          </motion.h1>
          
          <motion.p 
            className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto mb-12 font-suisse font-light"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            Discover stories, thinking, and expertise from writers on any topic. 
            Join our community of writers and readers.
          </motion.p>
          
          <motion.div 
            className="flex flex-col sm:flex-row justify-center gap-4 items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Button 
              size="lg" 
              className="bg-white text-black hover:bg-white/90 px-8 py-6 text-lg rounded-full font-suisse group"
              asChild
            >
              <Link to="/write">
                Start Writing
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            
            <Button 
              size="lg" 
              variant="outline"
              className="border-white text-white hover:bg-white/10 px-8 py-6 text-lg rounded-full font-suisse"
              asChild
            >
              <Link to="/categories">Explore Categories</Link>
            </Button>
          </motion.div>
          
          <motion.div 
            className="mt-16 text-white/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <p className="text-sm font-medium mb-3">Trusted by writers worldwide</p>
            <div className="flex justify-center items-center gap-8">
              <div className="flex flex-col items-center">
                <BookOpen className="h-6 w-6 mb-2" />
                <span className="text-2xl font-bold">{posts.length}+</span>
                <span className="text-sm">Active Posts</span>
              </div>
              <div className="flex flex-col items-center">
                <Users className="h-6 w-6 mb-2" />
                <span className="text-2xl font-bold">1K+</span>
                <span className="text-sm">Writers</span>
              </div>
              <div className="flex flex-col items-center">
                <TrendingUp className="h-6 w-6 mb-2" />
                <span className="text-2xl font-bold">100+</span>
                <span className="text-sm">Categories</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Blog Posts Grid */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold mb-8">Latest Articles</h2>
        
        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-8">
          <div className="w-full md:w-auto">
            <CategoryFilter 
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>
          
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search posts..."
              value={searchQuery}
              onChange={handleSearch}
              className="pl-10"
            />
          </div>
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold mb-2">No posts found</h3>
            <p className="text-muted-foreground mb-6">
              {selectedCategory 
                ? `No posts found in the ${selectedCategory} category.` 
                : searchQuery 
                  ? "No posts match your search criteria."
                  : "No posts yet. Be the first to write one!"}
            </p>
            <Button asChild>
              <Link to="/write">Create a Post</Link>
            </Button>
          </div>
        ) : (
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {filteredPosts.map((post) => (
              <motion.div key={post._id} variants={itemVariants}>
                <BlogCard
                  post={{
                    id: post._id || post.id,
                    title: post.title,
                    content: post.content.substring(0, 150) + "...",
                    author: post.author,
                    category: post.category,
                    imageUrl: post.imageUrl,
                    likes: post.likes || 0,
                    comments: post.comments || [],
                    createdAt: post.createdAt,
                    updatedAt: post.updatedAt
                  }}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
