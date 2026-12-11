interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  title: string;
  submitText?: string;
  buttonBgClassName?: string;
  children: React.ReactNode;
}

export function Form({
  title,
  submitText = "Ingresar",
  children,
  className = "",
  ...props
}: FormProps) {
  return (
    <form
      className={`bg-card bg-gradient-to-t from-white to-[#f4f7fb] flex flex-col gap-4 p-9 rounded-[40px] border-4 border-white shadow-[0px_30px_30px_-20px_rgba(74,45,35,0.2)] max-w-sm w-full ${className}`}
      {...props}
    >
      <h2 className="text-primary text-3xl font-semibold text-center mb-2">
        {title}
      </h2>

      {children}
    </form>
  );
}

export function FormInput({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`bg-white px-4 py-2.5 rounded-2xl text-text shadow-[0px_10px_10px_-5px_rgba(74,45,35,0.2)] border border-transparent focus:border-[#12b1d1] focus:outline-none w-full ${className}`}
      {...props}
    />
  );
}

export function FormSelect({
  className = "",
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`bg-white px-4 py-2.5 rounded-2xl text-text shadow-[0px_10px_10px_-5px_rgba(74,45,35,0.2)] border border-transparent focus:border-[#12b1d1] focus:outline-none w-full ${className}`}
      {...props}
    />
  );
}
