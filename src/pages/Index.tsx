import { useEffect, useState } from "react";
import { BlogCard } from "@/components/blog/BlogCard";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api, Post } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";

export default function Index() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const fetchedPosts = await api.getPosts();
        setPosts(fetchedPosts);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to fetch posts. Please try again later.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [toast]);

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
        <div className="relative z-10 container mx-auto px-4 text-center">
          <div className="inline-block mb-6 px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full">
            <span className="text-white/90 text-sm font-medium">
              ✨ Start your writing journey today
            </span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-bold text-white mb-6 tracking-tight font-suisse">
            Share Your Story <br/>
            <span className="bg-gradient-to-r from-yellow-200 to-yellow-400 text-transparent bg-clip-text">
              With the World
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto mb-12 font-suisse font-light">
            Discover stories, thinking, and expertise from writers on any topic. 
            Join our community of writers and readers.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4 items-center">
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
          </div>
          
          <div className="mt-16 text-white/80">
            <p className="text-sm font-medium mb-3">Trusted by writers worldwide</p>
            <div className="flex justify-center items-center gap-8">
              <span className="text-2xl font-bold">{posts.length}+</span>
              <span className="text-2xl font-bold">50K+</span>
              <span className="text-2xl font-bold">100+</span>
            </div>
            <div className="flex justify-center items-center gap-8 text-sm">
              <span>Active Posts</span>
              <span>Writers</span>
              <span>Categories</span>
            </div>
          </div>
        </div>
      </div>

      {/* Blog Posts Grid */}
      <div className="container mx-auto px-4 py-16">
        {loading ? (
          <div className="text-center text-lg">Loading posts...</div>
        ) : posts.length === 0 ? (
          <div className="text-center text-lg">
            No posts yet. Be the first to write one!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <BlogCard
                key={post._id}
                post={{
                  id: post._id,
                  title: post.title,
                  content: post.content,
                  excerpt: post.content.substring(0, 150) + "...",
                  author: {
                    id: "1",
                    name: post.author,
                    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${post.author}`,
                    bio: "",
                    social: {}
                  },
                  categories: [],
                  tags: [],
                  createdAt: post.createdAt,
                  updatedAt: post.updatedAt,
                  readingTime: Math.ceil(post.content.split(" ").length / 200),
                  likes: 0,
                  comments: [],
                  status: "published" as const
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
