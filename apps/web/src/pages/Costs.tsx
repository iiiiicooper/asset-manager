import { useEffect, useState } from 'react'
import { useSupabase } from '../providers/SupabaseProvider'
import { DollarSign, TrendingUp } from 'lucide-react'
import { format } from 'date-fns'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import type { Database } from '../lib/supabase'

type Cost = Database['public']['Tables']['costs']['Row']

export default function Costs() {
  const { supabase } = useSupabase()
  const [costs, setCosts] = useState<Cost[]>([])
  const [monthlyData, setMonthlyData] = useState<{ month: string; amount: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCosts()
  }, [])

  async function loadCosts() {
    try {
      const { data, error } = await supabase
        .from('costs')
        .select('*')
        .order('paid_date', { ascending: false })

      if (error) throw error
      setCosts(data || [])

      // Aggregate by month
      const monthly = (data || []).reduce((acc, cost) => {
        const month = format(new Date(cost.paid_date), 'yyyy-MM')
        acc[month] = (acc[month] || 0) + cost.amount
        return acc
      }, {} as Record<string, number>)

      const chartData = Object.entries(monthly)
        .map(([month, amount]) => ({ month, amount }))
        .sort((a, b) => a.month.localeCompare(b.month))
        .slice(-6) // Last 6 months

      setMonthlyData(chartData)
    } catch (error) {
      console.error('Failed to load costs:', error)
    } finally {
      setLoading(false)
    }
  }

  const totalCost = costs.reduce((sum, cost) => sum + cost.amount, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">成本统计</h1>
          <p className="text-muted-foreground">追踪所有支出和成本</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">总支出</p>
          <p className="text-2xl font-bold text-primary">${totalCost.toFixed(2)}</p>
        </div>
      </div>

      {/* Chart */}
      {!loading && monthlyData.length > 0 && (
        <div className="p-4 bg-card rounded-xl border shadow-sm">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            月度支出趋势
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip
                  formatter={(value: number) => [`$${value.toFixed(2)}`, '支出']}
                />
                <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Cost List */}
      <div className="p-4 bg-card rounded-xl border shadow-sm">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <DollarSign className="w-5 h-5" />
          支出记录
        </h2>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
          </div>
        ) : costs.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">暂无支出记录</p>
        ) : (
          <div className="space-y-2">
            {costs.map((cost) => (
              <div
                key={cost.id}
                className="flex items-center justify-between p-3 bg-background rounded-lg"
              >
                <div>
                  <p className="font-medium">{cost.cost_type || '未分类'}</p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(cost.paid_date), 'yyyy-MM-dd')}
                  </p>
                </div>
                <span className="font-semibold text-red-500">
                  -${cost.amount.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
