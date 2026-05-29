import mongoose from 'mongoose';

const outputChunkSchema = new mongoose.Schema(
  {
    stream: {
      type: String,
      enum: ['stdout', 'stderr', 'system'],
      required: true
    },
    data: {
      type: String,
      required: true
    },
    at: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const executionSchema = new mongoose.Schema(
  {
    language: {
      type: String,
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ['queued', 'running', 'completed', 'failed', 'timeout', 'killed'],
      default: 'queued',
      index: true
    },
    exitCode: Number,
    runtimeMs: Number,
    codeSizeBytes: Number,
    outputPreview: {
      type: String,
      default: ''
    },
    chunks: {
      type: [outputChunkSchema],
      default: []
    },
    error: String,
    startedAt: Date,
    finishedAt: Date
  },
  { timestamps: true }
);

export const Execution = mongoose.model('Execution', executionSchema);
