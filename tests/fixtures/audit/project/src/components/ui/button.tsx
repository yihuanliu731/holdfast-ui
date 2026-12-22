export function Button({
  className,
  ...props
}) {
  return (
    <button
      className={cn('rounded-lg p-2.5 text-[0.8rem] transition-all bg-blue-600 gap-9', className)}
      {...props}
    />
  );
}
