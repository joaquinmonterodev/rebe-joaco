interface RadialButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  bgClassName?: string;
}

export function RadialButton({
  children = "Button",
  type = "button",
  bgClassName = "bg-[radial-gradient(100%_100%_at_100%_0%,#89E5FF_0%,#5468FF_100%)]",
  className = "",
  ...props
}: RadialButtonProps) {
  return (
    <button
      type={type}
      className={`inline-block text-[18px] outline-none border-0 cursor-pointer select-none will-change-[box-shadow,transform] ${bgClassName} px-[2em] rounded-[0.3em] text-white h-[2.6em] transition-[box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0px_0.01em_0.01em_rgba(74,45,35,0.4),0px_0.3em_0.7em_-0.01em_rgba(74,45,35,0.3),inset_0px_-0.01em_0px_rgba(104,61,48,0.5)] hover:shadow-[0px_0.1em_0.2em_rgba(74,45,35,0.4),0px_0.4em_0.7em_-0.1em_rgba(74,45,35,0.3),inset_0px_-0.1em_0px_#683D30] hover:-translate-y-[0.1em] active:duration-75 active:shadow-[0px_0px_0px_transparent,0px_0px_0px_transparent,inset_0px_0.1em_0.6em_#683D30] active:translate-y-[0.05em] ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}