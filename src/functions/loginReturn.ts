/*
  로그인을 마친 뒤 돌아갈 주소. 소셜 로그인은 다른 사이트를 거쳐 오므로 sessionStorage에 적어 둔다.
  보던 화면 → 로그인 화면은 navigate의 state로 넘기고, 로그인 버튼을 누를 때마다 새로 적어 옛 주소가 남지 않는다
*/
const STORAGE_KEY = 'login-return-path';

export interface LoginState {
  returnTo?: string;
}

// 로그인하거나 가입하는 화면으로는 돌려보내지 않는다
const isReturnable = (path: string) => !/^\/(login|signup)(\/|\?|$)/i.test(path);

export const saveReturnPath = (path: string | undefined) => {
  if (path && isReturnable(path)) sessionStorage.setItem(STORAGE_KEY, path);
  else sessionStorage.removeItem(STORAGE_KEY);
};

export const getReturnPath = () => sessionStorage.getItem(STORAGE_KEY) ?? undefined;
