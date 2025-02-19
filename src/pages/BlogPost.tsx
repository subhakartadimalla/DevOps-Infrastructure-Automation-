
import { useParams } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2, Clock } from "lucide-react";
import { MOCK_POSTS } from "@/data/posts";
import NotFound from "./NotFound";

export default function BlogPost() {
  const { id } = useParams();
  const post = MOCK_POSTS.find((p) => p.id === id);

  if (!post) {
    return <NotFound />;
  }

  return (
    <article className="container mx-auto px-4 py-8 max-w-4xl">
      <header className="space-y-8 mb-12">
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            {post.categories.map((category) => (
              <Badge key={category.id} variant="secondary">
                {category.name}
              </Badge>
            ))}
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            {post.title}
          </h1>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Avatar className="h-12 w-12">
              <AvatarImage src={post.author.avatar} alt={post.author.name} />
              <AvatarFallback>{post.author.name[0]}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{post.author.name}</p>
              <p className="text-sm text-muted-foreground">
                {new Date(post.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4 text-muted-foreground">
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{post.readingTime} min read</span>
            </div>
          </div>
        </div>
      </header>

      {post.image && (
        <img
          src={post.image}
          alt={post.title}
          className="w-full h-[400px] object-cover rounded-lg mb-12"
        />
      )}

      <div className="prose prose-lg dark:prose-invert max-w-none mb-12">
        <p className="text-lg text-muted-foreground leading-relaxed">
          {post.content}
        </p>
      </div>

      <div className="flex items-center justify-between py-6 border-t">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm">
            <Heart className="h-4 w-4 mr-2" />
            {post.likes} Likes
          </Button>
          <Button variant="outline" size="sm">
            <MessageCircle className="h-4 w-4 mr-2" />
            {post.comments.length} Comments
          </Button>
        </div>
        <Button variant="outline" size="sm">
          <Share2 className="h-4 w-4 mr-2" />
          Share
        </Button>
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold mb-6">Comments</h2>
        <div className="space-y-6">
          {post.comments.map((comment) => (
            <div key={comment.id} className="flex space-x-4">
              <Avatar>
                <AvatarImage src={comment.author.avatar} alt={comment.author.name} />
                <AvatarFallback>{comment.author.name[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{comment.author.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <p className="text-muted-foreground">{comment.content}</p>
                <Button variant="ghost" size="sm">
                  <Heart className="h-4 w-4 mr-2" />
                  {comment.likes} Likes
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
