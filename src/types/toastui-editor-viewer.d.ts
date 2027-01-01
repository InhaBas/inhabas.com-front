// 패키지에 선언이 있지만 exports에 연결되어 있지 않아 타입스크립트가 찾지 못한다
declare module '@toast-ui/editor/dist/toastui-editor-viewer' {
  import { Viewer } from '@toast-ui/editor';

  export default Viewer;
}
