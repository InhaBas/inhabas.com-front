import Viewer from '@toast-ui/editor/dist/toastui-editor-viewer';
import { useEffect, useRef } from 'react';
import '@toast-ui/editor/dist/toastui-editor-viewer.css';

import '@/styles/text-viewer.css';

/*
  Toast UI 보기 전용 본체. TextViewer가 동적으로만 불러온다.
  @toast-ui/react-editor의 Viewer를 쓰면 편집기까지 함께 내려받으므로 보기 전용 묶음을 직접 쓴다
*/
const TextViewerCore = ({ contents }: { contents: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const viewer = new Viewer({ el: containerRef.current, initialValue: contents });
    return () => viewer.destroy();
  }, [contents]);

  return (
    <div className="text-viewer">
      <div ref={containerRef} />
    </div>
  );
};

export default TextViewerCore;
