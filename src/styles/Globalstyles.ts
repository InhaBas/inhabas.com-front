import { createGlobalStyle } from 'styled-components';

// Tailwind 유틸리티보다 약하도록 base 레이어에 둔다. 레이어 밖에 있으면 font-*, box-content 유틸리티를 항상 이긴다
const GlobalStyle = createGlobalStyle`
  @layer base {
    * {
      font-family: 'Nanum Gothic', sans-serif;
      box-sizing: border-box;
    }

    body {
      background-color: #FFF;
      margin: 0px;
      max-width: 100%;
    }
  }
`;

export default GlobalStyle;
