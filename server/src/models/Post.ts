import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICommentInput {
  content: string;
  author: string;
}

export interface IComment extends Document {
  _id: Types.ObjectId;
  content: string;
  author: string;
  createdAt: Date;
}

export interface IPost extends Document {
  title: string;
  content: string;
  author: mongoose.Types.ObjectId;
  category: string;
  imageUrl?: string;
  likes: number;
  comments: Types.DocumentArray<IComment>;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema({
  content: { type: String, required: true },
  author: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const PostSchema: Schema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  content: {
    type: String,
    required: true,
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  category: {
    type: String,
    required: true,
    default: 'Tech',
    enum: ['Tech', 'Lifestyle', 'Business', 'Health', 'Travel', 'Other'], // Expanded categories
  },
  imageUrl: { type: String, default: '' },
  likes: { type: Number, default: 0 },
  comments: { type: [CommentSchema], default: [] }
}, { 
  timestamps: true,
  toJSON: { 
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

export default mongoose.model<IPost>('Post', PostSchema); 