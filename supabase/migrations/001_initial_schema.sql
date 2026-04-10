-- Asset Manager Database Schema
-- Supabase PostgreSQL Migration

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- CATEGORIES (资产分类)
-- ============================================
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(50) NOT NULL,
    icon VARCHAR(50),
    color VARCHAR(7),
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- LOCATIONS (存放位置)
-- ============================================
CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(100) NOT NULL,
    address TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ASSETS (资产主表)
-- ============================================
CREATE TYPE asset_status AS ENUM ('active', 'inactive', 'maintenance', 'sold', 'lost');
CREATE TYPE asset_type AS ENUM ('hardware', 'cloud_service', 'saas_subscription', 'sim_card', 'other');

CREATE TABLE assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    
    -- 基本信息
    name VARCHAR(200) NOT NULL,
    description TEXT,
    type asset_type NOT NULL,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    
    -- 状态追踪
    status asset_status DEFAULT 'active',
    location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
    
    -- 购买信息
    purchase_date DATE,
    purchase_price DECIMAL(12, 2),
    currency VARCHAR(3) DEFAULT 'USD',
    vendor VARCHAR(200),
    warranty_end_date DATE,
    
    -- 规格信息 (JSONB 灵活存储)
    specs JSONB DEFAULT '{}',
    
    -- 订阅相关
    is_subscription BOOLEAN DEFAULT FALSE,
    billing_cycle VARCHAR(20), -- monthly, yearly, etc.
    next_billing_date DATE,
    subscription_url TEXT,
    
    -- 账号信息 (加密存储建议)
    account_email VARCHAR(255),
    account_username VARCHAR(100),
    
    -- 元数据
    tags TEXT[],
    images TEXT[],
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- ============================================
-- COSTS (成本记录)
-- ============================================
CREATE TABLE costs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    asset_id UUID REFERENCES assets(id) ON DELETE CASCADE,
    
    amount DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    cost_type VARCHAR(50), -- purchase, subscription, maintenance, etc.
    paid_date DATE NOT NULL,
    notes TEXT,
    receipt_url TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- REMINDERS (提醒事项)
-- ============================================
CREATE TABLE reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    asset_id UUID REFERENCES assets(id) ON DELETE CASCADE,
    
    title VARCHAR(200) NOT NULL,
    description TEXT,
    reminder_date DATE NOT NULL,
    reminder_type VARCHAR(50), -- subscription_renewal, warranty_end, maintenance, etc.
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ATTACHMENTS (附件/凭证)
-- ============================================
CREATE TABLE attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    asset_id UUID REFERENCES assets(id) ON DELETE CASCADE,
    
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(50),
    file_size INTEGER,
    storage_path TEXT, -- Supabase Storage path
    public_url TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX idx_assets_user_id ON assets(user_id);
CREATE INDEX idx_assets_type ON assets(type);
CREATE INDEX idx_assets_status ON assets(status);
CREATE INDEX idx_assets_category_id ON assets(category_id);
CREATE INDEX idx_costs_asset_id ON costs(asset_id);
CREATE INDEX idx_reminders_user_id ON reminders(user_id);
CREATE INDEX idx_reminders_date ON reminders(reminder_date);
CREATE INDEX idx_attachments_asset_id ON attachments(asset_id);

-- ============================================
-- VIEWS (常用视图)
-- ============================================
-- 即将到期的订阅
CREATE VIEW upcoming_subscriptions AS
SELECT 
    a.id,
    a.name,
    a.next_billing_date,
    a.billing_cycle,
    a.purchase_price as monthly_cost,
    a.account_email
FROM assets a
WHERE a.is_subscription = TRUE 
  AND a.status = 'active'
  AND a.next_billing_date >= CURRENT_DATE
ORDER BY a.next_billing_date ASC;

-- 每月成本统计
CREATE VIEW monthly_cost_summary AS
SELECT 
    DATE_TRUNC('month', paid_date) as month,
    SUM(amount) as total_cost,
    COUNT(*) as transaction_count
FROM costs
GROUP BY DATE_TRUNC('month', paid_date)
ORDER BY month DESC;

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE costs ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;

-- 策略：用户只能访问自己的数据
CREATE POLICY user_own_categories ON categories
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY user_own_locations ON locations
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY user_own_assets ON assets
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY user_own_costs ON costs
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY user_own_reminders ON reminders
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY user_own_attachments ON attachments
    FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- TRIGGERS (自动更新时间)
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_categories_updated_at
    BEFORE UPDATE ON categories
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_locations_updated_at
    BEFORE UPDATE ON locations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assets_updated_at
    BEFORE UPDATE ON assets
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reminders_updated_at
    BEFORE UPDATE ON reminders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- DEFAULT CATEGORIES (初始分类数据)
-- ============================================
-- 注意：实际数据需要用户创建时插入，这里只是示例
-- 可以使用 Supabase Seeds 功能添加默认数据
