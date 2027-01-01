import LazyFallback from '@/components/common/LazyFallback';
import { useLazyModule } from '@/hooks/useLazyModule';

const loadViewer = () => import('./TextViewerCore');

interface TextViewerProps {
  contents: string;
}

// 마크다운 본문 보기. 보기 코드는 이 부품이 처음 그려질 때 내려받는다
const TextViewer = ({ contents }: TextViewerProps) => {
  const { loaded, failed } = useLazyModule(loadViewer);

  if (!loaded) return <LazyFallback label="본문을" failed={failed} />;

  const ViewerCore = loaded.default;
  return <ViewerCore contents={contents} />;
};

export default TextViewer;
