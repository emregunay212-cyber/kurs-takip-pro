interface HeaderProps {
  title: string
  subtitle?: string
  children?: React.ReactNode
}

export default function Header({ title, subtitle, children }: HeaderProps) {
  return (
    <div className="border-b bg-background">
      <div className="flex items-center justify-between h-14 px-6">
        <div className="min-w-0">
          <h1 className="text-base font-semibold text-foreground truncate">{title}</h1>
          {subtitle && <p className="text-xs text-muted-foreground truncate">{subtitle}</p>}
        </div>
        {children && (
          <div className="flex items-center gap-2 shrink-0 ml-4">{children}</div>
        )}
      </div>
    </div>
  )
}
