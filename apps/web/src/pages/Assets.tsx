import { useEffect, useState } from 'react'
import { useSupabase } from '../providers/SupabaseProvider'
import { Plus, Search, MoreVertical, Edit, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import type { Database } from '../lib/supabase'

type Asset = Database['public']['Tables']['assets']['Row']

const statusColors: Record<string, string> = {
  active: 'bg-green-500/10 text-green-500',
  inactive: 'bg-gray-500/10 text-gray-500',
  maintenance: 'bg-orange-500/10 text-orange-500',
  sold: 'bg-blue-500/10 text-blue-500',
  lost: 'bg-red-500/10 text-red-500',
}

const typeLabels: Record<string, string> = {
  hardware: '硬件',
  cloud_service: '云服务',
  saas_subscription: 'SaaS 订阅',
  sim_card: '电话卡',
  other: '其他',
}

export default function Assets() {
  const { supabase } = useSupabase()
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<string>('all')

  useEffect(() => {
    loadAssets()
  }, [])

  async function loadAssets() {
    try {
      const { data, error } = await supabase
        .from('assets')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false })

      if (error) throw error
      setAssets(data || [])
    } catch (error) {
      console.error('Failed to load assets:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredAssets = assets.filter((asset) => {
    const matchesSearch = asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = filterType === 'all' || asset.type === filterType
    return matchesSearch && matchesType
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">资产列表</h1>
          <p className="text-muted-foreground">管理你的所有资产</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
          <Plus className="w-5 h-5" />
          <span>添加资产</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索资产..."
            className="w-full pl-10 pr-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2 bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="all">全部类型</option>
          <option value="hardware">硬件</option>
          <option value="cloud_service">云服务</option>
          <option value="saas_subscription">SaaS 订阅</option>
          <option value="sim_card">电话卡</option>
          <option value="other">其他</option>
        </select>
      </div>

      {/* Assets Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">暂无资产</p>
          <p className="text-sm text-muted-foreground mt-1">
            点击上方按钮添加第一个资产
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="p-4 bg-card rounded-xl border shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold">{asset.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {typeLabels[asset.type]}
                  </p>
                </div>
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    statusColors[asset.status]
                  }`}
                >
                  {asset.status}
                </span>
              </div>

              {asset.description && (
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                  {asset.description}
                </p>
              )}

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {asset.purchase_price
                    ? `$${asset.purchase_price}`
                    : '无价格信息'}
                </span>
                <button className="p-1 hover:bg-muted rounded transition-colors">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
