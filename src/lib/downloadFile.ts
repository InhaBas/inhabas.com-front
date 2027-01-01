import { notify } from '@/lib/notify';

// 첨부 파일을 원래 이름으로 내려받는다
export const downloadFile = async (fileUrl: string, name: string) => {
  try {
    const response = await fetch(fileUrl);
    if (!response.ok) throw new Error(`${response.status} ${fileUrl}`);
    const objectUrl = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = name;
    link.click();
    // 바로 지우면 내려받기가 시작되지 않는 브라우저가 있다
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  } catch (error) {
    console.error(error);
    notify.error('파일을 내려받지 못했어요');
  }
};
