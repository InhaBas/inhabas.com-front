import { notify } from '@/lib/notify';

// 주소의 파일을 원래 이름으로 내려받는다. 다른 도메인의 파일은 링크의 download 속성이 듣지 않아 직접 받는다
export const downloadFile = async (url: string, name: string) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    const objectUrl = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = name;
    link.click();
    // 바로 지우면 내려받기가 시작되지 않는 브라우저가 있다
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  } catch (error) {
    console.error(error);
    notify.error('파일을 내려받지 못했어요', { description: '잠시 뒤에 다시 시도해 주세요.' });
  }
};
