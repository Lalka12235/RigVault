type AppHeaderProps = {
  currentPage: string
}

function AppHeader({ currentPage }: AppHeaderProps) {
  return (
    <header className="topbar">
      <span className="muted">RigVault / {currentPage}</span>
      <span className="avatar" aria-label="Профиль пользователя">U</span>
    </header>
  )
}

export default AppHeader
