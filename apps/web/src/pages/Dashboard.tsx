import { useEffect, useState } from 'react'
import { useSupabase } from '../providers/SupabaseProvider'
import { Package, CreditCard, DollarSign, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'

interface DashboardStats {
  totalAssets: number
  activeSubscriptions: number
  monthlyCost: number
  upcomingRenewals: number
}

export default function Dashboard() {
  const { supabase } = useSupabase()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    try {
      // Get total assets
      const { count: totalAssets } = await supabase
        .from('assets')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active')

      // Get active subscriptions
      const { count: activeSubscriptions } = await supabase
        .from('assets')
        .select('*', { count: 'exact', head: true })
        .eq('is_subscription', true)
        .eq('status', 'active')

      // Get monthly cost
      const { data: costs } = await supabase
        .from('costs')
        .select('amount')
        .gte('paid_date', format(new Date(), 'yyyy-MM-01'))

      const monthlyCost = costs?.reduce((sum, c) => sum + c.amount, 0) || 0

      // Get upcoming renewals (next 30 days)
      const { count: upcomingRenewals } = await supabase
        .from('assets')
        .select('*', { count: 'exact', head: true })
        .eq('is_subscription', true)
        .eq('status', 'active')
        .gte('next_billing_date', format(new Date(), 'yyyy-MM-dd'))
        .lte('next_billing_date', format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'))

      setStats({
        totalAssets: totalAssets || 0,
        activeSubscriptions: activeSubscriptions || 0,
        monthlyCost,
        upcomingRenewals: upcomingRenewals || 0,
      })
    } catch (error) {
      console.error('Failed to load dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const statCards = [
    {
      name: '总资产',
      value: stats?.totalAssets || 0,
      icon: Package,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      name: '活跃订阅',
      value: stats?.activeSubscriptions || 0,
      icon: CreditCard,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      name: '本月支出',
      value: `$${stats?.monthlyCost.toFixed(2) || '0.00'}`,
      icon: DollarSign,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      name: '即将续费',
      value: stats?.upcomingRenewals || 0,
      icon: AlertCircle,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">仪表板</h1>
        <p className="text-muted-foreground">欢迎回来，这是你的资产概览</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div
            key={stat.name}
            className="p-6 bg-card rounded-xl border shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.name}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="p-6 bg-card rounded-xl border shadow-sm">
          <h2 className="text-lg font-semibold mb-4">快速操作</h2>
          <div className="space-y-2">
            <button className="w-full p-3 text-left hover:bg-muted rounded-lg transition-colors">
              + 添加新资产
            </button>
            <button className="w-full p-3 text-left hover:bg-muted rounded-lg transition-colors">
              + 记录支出
            </button>
            <button className="w-full p-3 text-left hover:bg-muted rounded-lg transition-colors">
              + 创建提醒
            </button>
          </div>
        </div>

        <div className="p-6 bg-card rounded-xl border shadow-sm">
          <h2 className="text-lg font-semibold mb-4">最近活动</h2>
          <p className="text-muted-foreground text-sm">
            暂无活动记录
          </p>
        </div>
      </div>
    </div>
  )
}
