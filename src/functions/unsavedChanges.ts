import type { TextEditorHandle } from '@/components/common/TextEditor';

// 편집기가 줄바꿈과 끝의 빈 줄을 다듬으므로 그 차이는 고친 것으로 보지 않는다
const normalize = (content: string) => content.replace(/\r\n/g, '\n').trim();

export const isEditorChanged = (editor: TextEditorHandle | null, initialContent = '') =>
  editor !== null && normalize(editor.getInstance().getMarkdown()) !== normalize(initialContent);

// files는 DragNDrop이 채우는 목록이다. 처음 넣은 파일은 같은 객체로 남아 있다
export const isFileListChanged = (files: unknown[], initialFiles: unknown[]) =>
  files.length !== initialFiles.length || files.some((file) => !initialFiles.includes(file));
