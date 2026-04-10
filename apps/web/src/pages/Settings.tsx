import { useState } from 'react'
import { useSupabase } from '../providers/SupabaseProvider'
import { useTheme } from '../providers/ThemeProvider'
import { Moon, Sun, Monitor, Trash2, Download, Bell } from 'lucide-react'

export default function Settings() {
  const { session, signOut } = useSupabase()
  const { theme, setTheme } = useTheme()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const themeOptions = [
    { value: 'light', label: '浅色', icon: Sun },
    { value: 'dark', label: '深色', icon: Moon },
    { value: 'system', label: '系统', icon: Monitor },
  ] as const

  async function handleExportData() {
    setLoading(true)
    setMessage(null)
    // TODO: Implement data export
    setTimeout(() => {
      setMessage('导出功能开发中...')
      setLoading(false)
    }, 1000)
  }

  async function handleDeleteAccount() {
    if (!confirm('确定要删除账号吗？此操作不可恢复。')) return
    setLoading(true)
    // TODO: Implement account deletion
    setTimeout(() => {
      setMessage('删除功能开发中...')
      setLoading(false)
    }, 1000)
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">设置</h1>
        <p className="text-muted-foreground">管理你的账号和偏好设置</p>
      </div>

      {/* Account Info */}
      <div className="p-4 bg-card rounded-xl border shadow-sm">
        <h2 className="text-lg font-semibold mb-4">账号信息</h2>
        <div className="space-y-2">
          <div>
            <label className="text-sm text-muted-foreground">邮箱</label>
            <p className="font-medium">{session?.user?.email}</p>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">用户 ID</label>
            <p className="font-mono text-sm">{session?.user?.id}</p>
          </div>
        </div>
      </div>

      {/* Theme Settings */}
      <div className="p-4 bg-card rounded-xl border shadow-sm">
        <h2 className="text-lg font-semibold mb-4">外观设置</h2>
        <div className="grid grid-cols-3 gap-2">
          {themeOptions.map((option) => {
            const Icon = option.icon
            const isActive = theme === option.value
            return (
              <button
                key={option.value}
                onClick={() => setTheme(option.value)}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border transition-colors ${
                  isActive
                    ? 'border-primary bg-primary/10'
                    : 'hover:bg-muted'
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-sm">{option.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Notifications */}
      <div className="p-4 bg-card rounded-xl border shadow-sm">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5" />
          通知设置
        </h2>
        <p className="text-muted-foreground text-sm">
          订阅到期提醒功能开发中...
        </p>
      </div>

      {/* Data Management */}
      <div className="p-4 bg-card rounded-xl border shadow-sm">
        <h2 className="text-lg font-semibold mb-4">数据管理</h2>
        <div className="space-y-2">
          <button
            onClick={handleExportData}
            disabled={loading}
            className="flex items-center gap-2 w-full p-3 text-left hover:bg-muted rounded-lg transition-colors disabled:opacity-50"
          >
            <Download className="w-5 h-5" />
            <span>导出数据</span>
          </button>
          <button
            onClick={handleDeleteAccount}
            disabled={loading}
            className="flex items-center gap-2 w-full p-3 text-left hover:bg-destructive/10 text-destructive rounded-lg transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-5 h-5" />
            <span>删除账号</span>
          </button>
        </div>
      </div>

      {/* Sign Out */}
      <button
        onClick={() => signOut()}
        className="w-full p-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
      >
        退出登录
      </button>

      {message && (
        <div className="p-3 bg-muted rounded-lg text-center text-sm">
          {message}
        </div>
      )}
    </div>
  )
}
