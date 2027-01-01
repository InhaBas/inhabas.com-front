interface CheckboxProps {
  checked: boolean;
  onChange: () => void;
  // 글이 옆에 보이지 않으면 적는다
  'aria-label'?: string;
  disabled?: boolean;
}

// 체크 상자. 누르는 자리는 감싸는 label이 44px 이상으로 잡는다
const Checkbox = ({ onChange, ...props }: CheckboxProps) => (
  <input
    type="checkbox"
    onChange={onChange}
    className="size-6 shrink-0 cursor-pointer accent-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default"
    {...props}
  />
);

export { Checkbox };
