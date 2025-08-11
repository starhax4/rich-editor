import React, { forwardRef, memo } from "react";

interface ButtonProps {
  onClick?: (event?: React.MouseEvent<HTMLButtonElement>) => void;
  children: React.ReactNode;
  title?: string;
  className?: string;
}

const Button = memo(
  forwardRef<HTMLButtonElement, ButtonProps>(
    ({ onClick, children, title, className = "tool-btn" }, ref) => {
      const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        onClick?.(e);
      };

      return (
        <button
          ref={ref}
          className={className}
          onClick={handleClick}
          onMouseDown={(e) => e.preventDefault()} // Prevent focus stealing
          title={title}
          type="button"
        >
          {children}
        </button>
      );
    }
  )
);

Button.displayName = "Button";

export default Button;
