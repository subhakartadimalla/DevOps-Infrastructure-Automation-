import { Link } from "react-router-dom";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Heart, MessageCircle, Clock } from "lucide-react";
import { format } from "date-fns";
import { Post, Author } from "@/lib/api";
import { Badge } from "@/components/ui/badge";

interface BlogCardProps {
  post: Post;
}

const getAuthorName = (author: string | Author | undefined): string => {
  if (!author) return 'Anonymous';
  if (typeof author === 'string') return author;
  
  // Check for backend properties first, then fallback to frontend properties
  return author.username || author.name || (author._id?.toString()) || author.id || 'Anonymous';
};

export function BlogCard({ post }: BlogCardProps) {
  const authorName = getAuthorName(post.author);
  const postId = post.id || post._id;
  
  return (
    <Link to={`/post/${postId}`}>
      <Card className="h-full hover:shadow-lg transition-shadow">
        {post.imageUrl && (
          <div className="aspect-video w-full overflow-hidden rounded-t-lg">
            <img
              src={post.imageUrl}
              alt={post.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <CardHeader>
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-2xl font-bold tracking-tight">{post.title}</h3>
            {post.category && (
              <Badge variant="secondary" className="ml-2">
                {post.category}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <img
              src={`https://api.dicebear.com/7.x/initials/svg?seed=${authorName}`}
              alt={authorName}
              className="h-6 w-6 rounded-full"
            />
            <span className="text-sm text-muted-foreground">{authorName}</span>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground line-clamp-3">
            {post.content}
          </p>
        </CardContent>
        <CardFooter className="flex justify-between text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Heart className="h-4 w-4" />
              {post.likes || 0}
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle className="h-4 w-4" />
              {post.comments?.length || 0}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <time dateTime={post.createdAt}>
              {post.createdAt ? format(new Date(post.createdAt), "MMM d, yyyy") : "Unknown date"}
            </time>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
