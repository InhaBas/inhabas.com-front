import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import { forwardRef } from 'react';

import { cn } from '@/lib/utils';

/*
  shadcn(base-nova)의 button을 디자인 시스템 크기와 색에 맞게 고쳤다.
  - primary(남색)는 한 화면에 하나만 쓴다
  - 쓸 수 없는 이유는 버튼 위에 글로 적는다
  - 아이콘만 있는 버튼(size="icon")에는 aria-label을 붙인다
*/
const buttonVariants = cva(
  [
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border-0 font-sans font-semibold whitespace-nowrap select-none',
    'hover:bg-linear-to-b hover:from-black/8 hover:to-black/8',
    'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring',
    'disabled:cursor-default disabled:bg-muted disabled:bg-none disabled:text-muted-foreground',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground',
        secondary: 'bg-secondary text-secondary-foreground',
        muted: 'bg-muted text-foreground-sub',
        destructive: 'bg-destructive-weak text-destructive',
        ghost:
          'bg-transparent text-foreground-sub hover:bg-accent hover:bg-none disabled:bg-transparent',
      },
      size: {
        lg: 'min-h-14 rounded-lg px-6 text-body [&_svg]:size-5',
        md: 'min-h-11 rounded-md px-4 text-caption [&_svg]:size-4.5',
        icon: 'size-11 rounded-md p-0 [&_svg]:size-5.5',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

interface ButtonProps
  extends Omit<ButtonPrimitive.Props, 'className'>, VariantProps<typeof buttonVariants> {
  className?: string;
  // 요청을 보내는 동안 true. 다시 눌리지 않게 막고 도는 아이콘을 앞에 붙인다
  loading?: boolean;
}

// React 18에서는 forwardRef가 있어야 ref가 전달된다. 없으면 이 버튼으로 연 메뉴가 버튼 옆에 놓이지 못한다
const Button = forwardRef<HTMLElement, ButtonProps>(
  ({ className, variant, size, loading = false, onClick, children, ...props }, ref) => (
    <ButtonPrimitive
      ref={ref}
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      aria-busy={loading || undefined}
      onClick={loading ? (event) => event.preventDefault() : onClick}
      {...props}
    >
      {loading && (
        <LoaderCircle
          aria-hidden
          strokeWidth={3}
          className="animate-spin motion-reduce:animate-none"
        />
      )}
      {children}
    </ButtonPrimitive>
  ),
);
Button.displayName = 'Button';

export { Button, buttonVariants };
