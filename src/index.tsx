import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { RecoilRoot } from 'recoil';

import App from './App';
import NavigationBridge from './components/common/NavigationBridge';
import { queryClient } from './queries/queryClient';
import './styles/tailwind.css';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  // <React.StrictMode>
  <RecoilRoot>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <NavigationBridge />
        <App />
      </BrowserRouter>
      {/* 빌드 시점 치환으로 프로덕션 번들에서 빠진다 */}
      {/* 휴대폰 폭에서는 버튼이 하단 탭의 '전체'를 덮어 누를 수 없으므로 숨긴다 */}
      {import.meta.env.DEV && (
        <div className="hidden md:block">
          <ReactQueryDevtools initialIsOpen={false} />
        </div>
      )}
    </QueryClientProvider>
  </RecoilRoot>,
  // </React.StrictMode>
);
