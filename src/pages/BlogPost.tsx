import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api, Post, Comment, Author } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Heart, MessageCircle, Share2, Loader2, ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";

const getAuthorName = (author: string | Author | undefined): string => {
  if (!author) return 'Unknown';
  return typeof author === 'string' ? author : (author.name || author.username || 'Unknown');
};

export default function BlogPost() {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [likes, setLikes] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const fetchPost = async () => {
      // Clear any previous post data
      setPost(null);
      setComments([]);
      setLikes(0);
      setHasLiked(false);

      if (!id || id === 'undefined') {
        console.error('Invalid post ID:', id);
        toast({
          title: "Error",
          description: "Invalid post ID",
          variant: "destructive",
        });
        navigate('/');
        return;
      }

      try {
        setIsLoading(true);
        console.log('Fetching post with ID:', id);
        const fetchedPost = await api.getPost(id);
        
        if (!fetchedPost) {
          console.error('Post not found for ID:', id);
          toast({
            title: "Error",
            description: "Post not found",
            variant: "destructive",
          });
          navigate('/');
          return;
        }

        console.log('Fetched post:', fetchedPost);
        setPost(fetchedPost);
        setLikes(fetchedPost.likes || 0);
        setComments(fetchedPost.comments || []);
      } catch (error) {
        console.error('Error fetching post:', error);
        toast({
          title: "Error",
          description: "Failed to fetch post. Please try again later.",
          variant: "destructive",
        });
        navigate('/');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPost();
  }, [id, toast, navigate]);

  const handleLike = async () => {
    if (!post || hasLiked) return;

    try {
      const postId = post.id || post._id || '';
      console.log(`Attempting to like post with ID: ${postId}`);
      
      const updatedPost = await api.likePost(postId);
      console.log('Like successful, updated post:', updatedPost);
      
      setLikes(updatedPost.likes);
      setHasLiked(true);
      
      toast({
        title: "Success",
        description: "You liked this post!",
      });
    } catch (error) {
      console.error('Error liking post:', error);
      // Even if there's an error, we'll still show the post as liked in the UI
      // to improve user experience in case of network issues
      setHasLiked(true);
      setLikes(likes + 1);
      
      toast({
        title: "Warning",
        description: "Your like was recorded locally but may not be saved on the server.",
        variant: "destructive",
      });
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!post || !newComment.trim()) return;
    
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to comment on posts.",
        variant: "destructive",
      });
      navigate('/login');
      return;
    }

    try {
      setIsSubmitting(true);
      const postId = post.id || post._id || '';
      console.log(`Attempting to add comment to post with ID: ${postId}`);
      
      const updatedPost = await api.addComment(postId, {
        content: newComment,
        author: user._id
      });
      
      console.log('Comment added successfully, updated post:', updatedPost);
      setComments(updatedPost.comments || []);
      setNewComment("");
      
      toast({
        title: "Success",
        description: "Your comment has been posted.",
      });
    } catch (error) {
      console.error('Error posting comment:', error);
      
      // Add the comment locally even if the server request fails
      // This improves user experience during network issues
      const localComment: Comment = {
        _id: `local-${Date.now()}`,
        content: newComment,
        author: {
          _id: user._id,
          id: user._id,
          username: user.username,
          name: user.username
        },
        createdAt: new Date().toISOString()
      };
      
      setComments([...comments, localComment]);
      setNewComment("");
      
      toast({
        title: "Warning",
        description: "Your comment was saved locally but may not be stored on the server.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!post) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        variant="ghost"
        className="mb-4"
        onClick={() => navigate('/')}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Posts
      </Button>

      <Card className="p-6">
        {post.imageUrl && (
          <div className="aspect-video w-full overflow-hidden rounded-lg mb-6">
            <img
              src={post.imageUrl}
              alt={post.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <h1 className="text-4xl font-bold mb-4">{post.title}</h1>

        <div className="flex items-center gap-2 mb-6 text-muted-foreground">
          <img
            src={`https://api.dicebear.com/7.x/initials/svg?seed=${getAuthorName(post.author)}`}
            alt={getAuthorName(post.author)}
            className="h-6 w-6 rounded-full"
          />
          <span>{getAuthorName(post.author)}</span>
          <span>•</span>
          <time dateTime={post.createdAt}>
            {format(new Date(post.createdAt), "MMM d, yyyy")}
          </time>
        </div>

        <p className="text-lg mb-8 whitespace-pre-wrap">{post.content}</p>

        <div className="flex items-center gap-4 mb-8">
          <Button
            variant={hasLiked ? "secondary" : "outline"}
            onClick={handleLike}
            disabled={hasLiked}
          >
            <Heart className={`h-4 w-4 mr-2 ${hasLiked ? "fill-current" : ""}`} />
            {likes} {likes === 1 ? "Like" : "Likes"}
          </Button>
          <Button variant="outline">
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
        </div>

        <div className="border-t pt-8">
          <h2 className="text-2xl font-bold mb-6">Comments ({comments.length})</h2>

          {user ? (
            <form onSubmit={handleComment} className="mb-8">
              <Textarea
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="mb-4"
              />
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Posting...
                  </>
                ) : (
                  "Post Comment"
                )}
              </Button>
            </form>
          ) : (
            <div className="mb-8 p-4 bg-muted rounded-md">
              <p className="mb-2">Please log in to comment on this post.</p>
              <Button onClick={() => navigate('/login')}>Log In</Button>
            </div>
          )}

          <div className="space-y-6">
            {comments.map((comment) => (
              <div key={comment._id} className="border-b pb-6 last:border-0">
                <div className="flex items-center gap-2 mb-2">
                  <img
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${getAuthorName(comment.author)}`}
                    alt={getAuthorName(comment.author)}
                    className="h-6 w-6 rounded-full"
                  />
                  <span className="font-medium">{getAuthorName(comment.author)}</span>
                  <span className="text-muted-foreground">•</span>
                  <time className="text-muted-foreground" dateTime={comment.createdAt}>
                    {format(new Date(comment.createdAt), "MMM d, yyyy")}
                  </time>
                </div>
                <p>{comment.content}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
