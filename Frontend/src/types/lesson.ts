export type ContentBlockType =
  | 'heading'
  | 'subheading'
  | 'paragraph'
  | 'code'
  | 'output'
  | 'image'
  | 'table'
  | 'note'
  | 'practice';

export interface BaseBlock {
  id: string;
  type: ContentBlockType;
}

export interface HeadingBlock extends BaseBlock {
  type: 'heading';
  level: 1 | 2 | 3;
  text: string;
}

export interface SubheadingBlock extends BaseBlock {
  type: 'subheading';
  level?: 2 | 3;
  text: string;
}

export interface ParagraphBlock extends BaseBlock {
  type: 'paragraph';
  text: string;
}

export interface CodeBlock extends BaseBlock {
  type: 'code';
  language: string;
  title?: string;
  code: string;
  expected_output?: string;
}

export interface OutputBlock extends BaseBlock {
  type: 'output';
  title?: string;
  output: string;
}

export interface ImageBlock extends BaseBlock {
  type: 'image';
  url: string;
  alt?: string;
  caption?: string;
}

export interface TableBlock extends BaseBlock {
  type: 'table';
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface NoteBlock extends BaseBlock {
  type: 'note';
  variant: 'info' | 'tip' | 'warning' | 'note';
  title?: string;
  text: string;
}

export interface PracticeBlock extends BaseBlock {
  type: 'practice';
  title: string;
  prompt: string;
  starter_code?: string;
  solution_code?: string;
  hint?: string;
  explanation?: string;
}

export type ContentBlock =
  | HeadingBlock
  | SubheadingBlock
  | ParagraphBlock
  | CodeBlock
  | OutputBlock
  | ImageBlock
  | TableBlock
  | NoteBlock
  | PracticeBlock;

export interface TopicLessonNavRef {
  id: number | string;
  name: string;
  order_number?: number;
  order_display?: string;
}

export interface TopicLesson {
  id: number | string;
  topic_id: number | string;
  module_id?: number | string;
  module_number?: number;
  module_name?: string;
  order_number?: number;
  order_display?: string;
  course_id?: number | string;
  course_title?: string;
  name: string;
  lesson_title: string;
  content_status: 'skeleton' | 'draft' | 'published';
  content_blocks: ContentBlock[];
  notes_text?: string;
  pdf_url?: string;
  prev_topic?: TopicLessonNavRef | null;
  next_topic?: TopicLessonNavRef | null;
}

export const generateBlockId = (type: ContentBlockType): string => {
  return `blk_${type}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
};

export const createDefaultBlock = (type: ContentBlockType): ContentBlock => {
  const id = generateBlockId(type);
  switch (type) {
    case 'heading':
      return { id, type: 'heading', level: 1, text: 'New Lesson Section Heading' };
    case 'subheading':
      return { id, type: 'subheading', level: 2, text: 'Subheading & Concept Overview' };
    case 'paragraph':
      return { id, type: 'paragraph', text: 'Enter detailed explanation, concept definitions, and core principles here.' };
    case 'code':
      return {
        id,
        type: 'code',
        language: 'python',
        title: 'Python Example',
        code: '# Write runnable Python code here\nname = "Python Learner"\nprint(f"Hello, {name}!")',
        expected_output: 'Hello, Python Learner!',
      };
    case 'output':
      return { id, type: 'output', title: 'Expected Terminal Output', output: 'Output displayed here...' };
    case 'image':
      return {
        id,
        type: 'image',
        url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
        alt: 'Python Architecture Diagram',
        caption: 'Figure: Architecture & Execution Flow',
      };
    case 'table':
      return {
        id,
        type: 'table',
        title: 'Concept & Syntax Reference Table',
        headers: ['Concept', 'Syntax / Keyword', 'Description'],
        rows: [
          ['Variables', 'x = 10', 'Stores integer data in memory'],
          ['Print Function', 'print("Hi")', 'Displays standard console output'],
          ['Type Casting', 'int("25")', 'Converts string literal to integer'],
        ],
      };
    case 'note':
      return {
        id,
        type: 'note',
        variant: 'info',
        title: 'Important Note',
        text: 'Pay close attention to indentation: Python requires consistent 4 spaces per block level.',
      };
    case 'practice':
      return {
        id,
        type: 'practice',
        title: 'Practice Exercise: Apply What You Learned',
        prompt: 'Write a Python program that creates a variable called `status` with value "Success" and prints it.',
        starter_code: '# Write your code here\nstatus = "Success"\n',
        solution_code: 'status = "Success"\nprint(f"Result: {status}")',
        hint: 'Use print(f"Result: {status}") to output the value.',
        explanation: 'Variables hold values that can be referenced and printed at any point in your script.',
      };
  }
};
