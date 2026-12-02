import mongoose, { Document as MongooseDoc, Schema } from 'mongoose';

export interface IDocumentItem extends MongooseDoc {
  userId: mongoose.Types.ObjectId;
  title: string;
  language: string;
  docType: 'Full API' | 'Docstring' | 'Explanation' | 'Architecture' | 'Refactor Guide';
  sourceCode: string;
  generatedContent: string;
  snippetPreview: string;
  tokensUsed: number;
  isSaved: boolean;
  status: 'completed' | 'generating' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

const DocumentSchema = new Schema<IDocumentItem>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    language: {
      type: String,
      required: true,
      default: 'TypeScript',
    },
    docType: {
      type: String,
      enum: ['Full API', 'Docstring', 'Explanation', 'Architecture', 'Refactor Guide'],
      default: 'Full API',
    },
    sourceCode: {
      type: String,
      required: true,
    },
    generatedContent: {
      type: String,
      required: true,
    },
    snippetPreview: {
      type: String,
      default: '',
    },
    tokensUsed: {
      type: Number,
      default: 0,
    },
    isSaved: {
      type: Boolean,
      default: false,
      index: true,
    },
    status: {
      type: String,
      enum: ['completed', 'generating', 'failed'],
      default: 'completed',
    },
  },
  {
    timestamps: true,
  }
);

export const DocItem = mongoose.model<IDocumentItem>('DocItem', DocumentSchema);

