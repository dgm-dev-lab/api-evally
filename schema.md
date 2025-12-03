-------------------------------------------------------------------------------
-- 1. CONFIGURAÇÕES INICIAIS E EXTENSÕES
-------------------------------------------------------------------------------
-- Gera UUIDs randômicos (v4)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
-- Permite busca textual rápida (fuzzy search) para nomes e telefones
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-------------------------------------------------------------------------------
-- 2. TIPOS PERSONALIZADOS (ENUMS)
-------------------------------------------------------------------------------
CREATE TYPE appointment_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled', 'no_show');
CREATE TYPE transaction_type AS ENUM ('income', 'expense');
CREATE TYPE campaign_status AS ENUM ('draft', 'scheduled', 'active', 'completed', 'paused');

-------------------------------------------------------------------------------
-- 3. TABELAS PRINCIPAIS (CORE)
-------------------------------------------------------------------------------

-- Empresas (Tenants)
CREATE TABLE businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE, -- URL pública (ex: evally.app/barbearia-top)
    phone VARCHAR(20),
    settings JSONB DEFAULT '{}'::jsonb, -- Cores, Logo, Configs
    is_whatsapp_connected BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Usuários (Acesso ao Painel)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR NOT NULL,
    role VARCHAR(50) DEFAULT 'owner', -- owner, admin, employee
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clientes (CRM)
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    birthday DATE,
    notes TEXT,
    last_visit TIMESTAMPTZ, -- Cache da última visita
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-------------------------------------------------------------------------------
-- 4. SISTEMA DE TAGS (RELACIONAL)
-------------------------------------------------------------------------------

-- Definição das Etiquetas
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    color VARCHAR(7) DEFAULT '#6B7280', -- Hex code para UI
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Evita etiquetas duplicadas na mesma empresa
    UNIQUE(business_id, name)
);

-- Vínculo Cliente <-> Etiqueta
CREATE TABLE client_tags (
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    
    PRIMARY KEY (client_id, tag_id)
);

-------------------------------------------------------------------------------
-- 5. OPERAÇÃO (SERVIÇOS, AGENDA, FINANCEIRO)
-------------------------------------------------------------------------------

-- Catálogo de Serviços
CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    duration_minutes INTEGER NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Agenda (Appointments)
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT, -- Não apagar cliente com histórico
    service_id UUID NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    status appointment_status DEFAULT 'pending',
    price_charged DECIMAL(10, 2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transações Financeiras
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
    type transaction_type NOT NULL, -- income / expense
    amount DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100),
    date DATE NOT NULL,
    payment_method VARCHAR(50), -- Pix, Cartão, Dinheiro
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-------------------------------------------------------------------------------
-- 6. MARKETING (CAMPANHAS)
-------------------------------------------------------------------------------

-- Cabeçalho da Campanha
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL, -- general, promotion, birthday
    status campaign_status DEFAULT 'draft',
    message_template TEXT NOT NULL,
    target_filters JSONB DEFAULT '{}'::jsonb, -- Filtros usados (ex: tags IDs)
    scheduled_at TIMESTAMPTZ,
    stats JSONB DEFAULT '{}'::jsonb, -- Cache: sent, failed, read
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Logs de Envio (Quem recebeu o quê)
CREATE TABLE campaign_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'queued', -- sent, delivered, failed
    sent_at TIMESTAMPTZ,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-------------------------------------------------------------------------------
-- 7. ÍNDICES DE PERFORMANCE (TUNING)
-------------------------------------------------------------------------------

-- CRM: Busca rápida (ex: autocomplete no agendamento)
CREATE INDEX idx_clients_search_name ON clients USING gin (name gin_trgm_ops);
CREATE INDEX idx_clients_search_phone ON clients USING gin (phone gin_trgm_ops);

-- TAGS: Filtrar clientes por tag
CREATE INDEX idx_client_tags_tag ON client_tags(tag_id);
CREATE INDEX idx_client_tags_client ON client_tags(client_id);

-- AGENDA: Renderização do calendário
CREATE INDEX idx_appointments_range ON appointments (business_id, start_time);
CREATE INDEX idx_appointments_client ON appointments (client_id);

-- FINANCEIRO: Dashboards
CREATE INDEX idx_transactions_date ON transactions (business_id, date);

-- LOGS: Histórico
CREATE INDEX idx_campaign_logs_campaign ON campaign_logs (campaign_id);

-- 1. Adicionar a coluna deleted_at nas tabelas solicitadas
ALTER TABLE businesses ADD COLUMN deleted_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN deleted_at TIMESTAMPTZ;
ALTER TABLE campaigns ADD COLUMN deleted_at TIMESTAMPTZ;
ALTER TABLE tags ADD COLUMN deleted_at TIMESTAMPTZ;
ALTER TABLE services ADD COLUMN deleted_at TIMESTAMPTZ;

-- 2. Corrigir Unicidade na tabela USERS (Email)
-- Remove a restrição antiga que bloqueia emails repetidos mesmo se deletados
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_email_key;
-- Cria nova regra: Email único apenas para usuários ATIVOS
CREATE UNIQUE INDEX idx_users_email_active ON users (email) WHERE deleted_at IS NULL;

-- 3. Corrigir Unicidade na tabela BUSINESSES (Slug)
ALTER TABLE businesses DROP CONSTRAINT IF EXISTS businesses_slug_key;
CREATE UNIQUE INDEX idx_businesses_slug_active ON businesses (slug) WHERE deleted_at IS NULL;

-- 4. Corrigir Unicidade na tabela TAGS (Nome + Business)
ALTER TABLE tags DROP CONSTRAINT IF EXISTS tags_business_id_name_key;
CREATE UNIQUE INDEX idx_tags_name_active ON tags (business_id, name) WHERE deleted_at IS NULL;

-- 5. Otimização (Opcional mas Recomendado)
-- Como todas as suas queries agora terão "WHERE deleted_at IS NULL", 
-- índices parciais ajudam muito na performance:

CREATE INDEX idx_services_active ON services (business_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_campaigns_active ON campaigns (business_id) WHERE deleted_at IS NULL;