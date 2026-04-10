import { useEffect, useState } from 'react'
import { useSupabase } from '../providers/SupabaseProvider'
import { CreditCard, Calendar, DollarSign, ExternalLink } from 'lucide-react'
import { format, isWithinInterval, addDays } from 'date-fns'
import type { Database } from '../lib/supabase'

type Asset = Database['public']['Tables']['assets']['Row']

export default function Subscriptions() {
  const { supabase } = useSupabase()
  const [subscriptions, setSubscriptions] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSubscriptions()
  }, [])

  async function loadSubscriptions() {
    try {
      const { data, error } = await supabase
        .from('assets')
        .select('*')
        .eq('is_subscription', true)
        .eq('status', 'active')
        .is('deleted_at', null)
        .order('next_billing_date', { ascending: true })

      if (error) throw error
      setSubscriptions(data || [])
    } catch (error) {
      console.error('Failed to load subscriptions:', error)
    } finally {
      setLoading(false)
    }
  }

  function getRenewalStatus(nextBillingDate: string | null) {
    if (!nextBillingDate) return { label: '未知', color: 'text-gray-500' }
    
    const today = new Date()
    const billingDate = new Date(nextBillingDate)
    
    if (isWithinInterval(billingDate, { start: today, end: addDays(today, 7) })) {
      return { label: '即将到期', color: 'text-red-500' }
    }
    if (isWithinInterval(billingDate, { start: today, end: addDays(today, 30) })) {
      return { label: '本月到期', color: 'text-orange-500' }
    }
    return { label: '正常', color: 'text-green-500' }
  }

  const totalMonthly = subscriptions.reduce((sum, sub) => {
    const price = sub.purchase_price || 0
    if (sub.billing_cycle === 'yearly') {
      return sum + price / 12
    }
    return sum + price
  }, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">订阅管理</h1>
          <p className="text-muted-foreground">追踪所有定期付费的订阅</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">每月总支出</p>
          <p className="text-2xl font-bold text-primary">${totalMonthly.toFixed(2)}</p>
        </div>
      </div>

      {/* Subscriptions List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : subscriptions.length === 0 ? (
        <div className="text-center py-12">
          <CreditCard className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">暂无订阅</p>
          <p className="text-sm text-muted-foreground mt-1">
            添加资产时勾选"是订阅"来追踪
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {subscriptions.map((sub) => {
            const status = getRenewalStatus(sub.next_billing_date)
            return (
              <div
                key={sub.id}
                className="p-4 bg-card rounded-xl border shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">{sub.name}</h3>
                      {sub.subscription_url && (
                        <a
                          href={sub.subscription_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        ${sub.purchase_price} / {sub.billing_cycle || '未知'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        下次续费：{sub.next_billing_date ? format(new Date(sub.next_billing_date), 'yyyy-MM-dd') : '未知'}
                      </span>
                      <span className={status.color}>{status.label}</span>
                    </div>
                  </div>
                  {sub.account_email && (
                    <div className="text-sm text-muted-foreground">
                      {sub.account_email}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
