export default function PersianLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="fa-shell" lang="fa" dir="rtl">
      {children}
    </div>
  );
}
