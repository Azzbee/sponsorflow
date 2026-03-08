import { createClient } from '@/lib/supabase/client'
import { Database } from '@/types/database'
import { DealStage } from '@/types'

type DealRow = Database['public']['Tables']['deals']['Row']
type DealInsert = Database['public']['Tables']['deals']['Insert']
type DealUpdate = Database['public']['Tables']['deals']['Update']

export class DealsService {
  private supabase = createClient()

  async getAll(organizationId: string) {
    const { data, error } = await this.supabase
      .from('deals')
      .select(`
        *,
        company:companies(id, name, domain),
        contact:contacts(id, first_name, last_name, email),
        activities:activities(count)
      `)
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }

  async getByPipeline(organizationId: string) {
    const { data, error } = await this.supabase
      .from('deals')
      .select(`
        *,
        company:companies(id, name, domain, logo_url),
        contact:contacts(id, first_name, last_name, email, title)
      `)
      .eq('organization_id', organizationId)
      .order('stage_order', { ascending: true })
      .order('updated_at', { ascending: false })

    if (error) throw error

    // Group by stage for pipeline view
    const pipeline: Record<DealStage, typeof data> = {
      'lead': [],
      'contacted': [],
      'negotiation': [],
      'proposal': [],
      'closed_won': [],
      'closed_lost': [],
    }

    data?.forEach(deal => {
      if (deal.stage && pipeline[deal.stage as DealStage]) {
        pipeline[deal.stage as DealStage].push(deal)
      }
    })

    return pipeline
  }

  async getById(id: string) {
    const { data, error } = await this.supabase
      .from('deals')
      .select(`
        *,
        company:companies(*),
        contact:contacts(*),
        activities:activities(*),
        reminders:reminders(*)
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  }

  async create(deal: Omit<DealInsert, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await this.supabase
      .from('deals')
      .insert({
        ...deal,
        stage_order: this.getStageOrder(deal.stage as DealStage),
      })
      .select(`
        *,
        company:companies(id, name, domain),
        contact:contacts(id, first_name, last_name, email)
      `)
      .single()

    if (error) throw error

    // Log activity
    await this.logActivity({
      deal_id: data.id,
      company_id: deal.company_id,
      organization_id: deal.organization_id,
      user_id: deal.user_id || '',
      type: 'deal_created',
      subject: `Deal created: ${deal.title}`,
      description: `New deal created with ${deal.stage} stage and $${deal.amount} value`,
    })

    return data
  }

  async update(id: string, updates: DealUpdate) {
    // Get current deal for comparison
    const { data: currentDeal } = await this.supabase
      .from('deals')
      .select('stage, amount')
      .eq('id', id)
      .single()

    // Update stage_order if stage is being updated
    if (updates.stage) {
      updates.stage_order = this.getStageOrder(updates.stage as DealStage)
    }

    const { data, error } = await this.supabase
      .from('deals')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        company:companies(id, name, domain),
        contact:contacts(id, first_name, last_name, email)
      `)
      .single()

    if (error) throw error

    // Log stage change activity
    if (currentDeal && updates.stage && currentDeal.stage !== updates.stage) {
      await this.logActivity({
        deal_id: id,
        company_id: data.company_id,
        organization_id: data.organization_id,
        user_id: data.user_id || '',
        type: 'deal_stage_changed',
        subject: `Deal stage changed: ${currentDeal.stage} → ${updates.stage}`,
        metadata: { from_stage: currentDeal.stage, to_stage: updates.stage },
      })
    }

    return data
  }

  async moveToStage(dealId: string, newStage: DealStage) {
    return this.update(dealId, {
      stage: newStage,
      stage_changed_at: new Date().toISOString()
    })
  }

  async delete(id: string) {
    const { error } = await this.supabase
      .from('deals')
      .delete()
      .eq('id', id)

    if (error) throw error
  }

  async search(organizationId: string, query: string) {
    const { data, error } = await this.supabase
      .from('deals')
      .select(`
        *,
        company:companies(id, name, domain),
        contact:contacts(id, first_name, last_name, email)
      `)
      .eq('organization_id', organizationId)
      .or(`title.ilike.%${query}%,description.ilike.%${query}%`)
      .limit(20)

    if (error) throw error
    return data
  }

  async getStats(organizationId: string, period?: { start: Date; end: Date }) {
    let query = this.supabase
      .from('deals')
      .select('*')
      .eq('organization_id', organizationId)

    if (period) {
      query = query
        .gte('created_at', period.start.toISOString())
        .lte('created_at', period.end.toISOString())
    }

    const { data: deals, error } = await query

    if (error) throw error

    const stats = {
      total: deals?.length || 0,
      totalValue: deals?.reduce((sum, deal) => sum + (deal.amount || 0), 0) || 0,
      avgDealSize: 0,
      byStage: {
        lead: deals?.filter(d => d.stage === 'lead').length || 0,
        contacted: deals?.filter(d => d.stage === 'contacted').length || 0,
        negotiation: deals?.filter(d => d.stage === 'negotiation').length || 0,
        proposal: deals?.filter(d => d.stage === 'proposal').length || 0,
        closed_won: deals?.filter(d => d.stage === 'closed_won').length || 0,
        closed_lost: deals?.filter(d => d.stage === 'closed_lost').length || 0,
      },
      wonDeals: deals?.filter(d => d.stage === 'closed_won').length || 0,
      wonValue: deals?.filter(d => d.stage === 'closed_won').reduce((sum, d) => sum + (d.amount || 0), 0) || 0,
      lostDeals: deals?.filter(d => d.stage === 'closed_lost').length || 0,
      lostValue: deals?.filter(d => d.stage === 'closed_lost').reduce((sum, d) => sum + (d.amount || 0), 0) || 0,
      conversionRate: 0,
      avgClosingDays: 0,
    }

    // Calculate averages
    if (stats.total > 0) {
      stats.avgDealSize = Math.round(stats.totalValue / stats.total)
    }

    const closedDeals = stats.wonDeals + stats.lostDeals
    if (closedDeals > 0) {
      stats.conversionRate = Math.round((stats.wonDeals / closedDeals) * 100)
    }

    // Calculate average closing time
    const wonDeals = deals?.filter(d => d.stage === 'closed_won' && d.stage_changed_at)
    if (wonDeals && wonDeals.length > 0) {
      const totalDays = wonDeals.reduce((sum, deal) => {
        const created = new Date(deal.created_at)
        const closed = new Date(deal.stage_changed_at!)
        const days = Math.round((closed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))
        return sum + days
      }, 0)
      stats.avgClosingDays = Math.round(totalDays / wonDeals.length)
    }

    return stats
  }

  async getDealVelocity(organizationId: string) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

    const { data: recentDeals, error } = await this.supabase
      .from('deals')
      .select('created_at, stage, stage_changed_at')
      .eq('organization_id', organizationId)
      .gte('created_at', thirtyDaysAgo.toISOString())

    if (error) throw error

    const velocity = {
      newDealsPerWeek: 0,
      avgTimeInStage: {} as Record<string, number>,
      stageConversion: {} as Record<string, number>,
    }

    // Calculate new deals per week
    if (recentDeals && recentDeals.length > 0) {
      velocity.newDealsPerWeek = Math.round((recentDeals.length / 30) * 7)
    }

    return velocity
  }

  async bulkUpdateStage(dealIds: string[], newStage: DealStage, userId: string) {
    const results = await Promise.all(
      dealIds.map(id => this.moveToStage(id, newStage))
    )
    return results
  }

  private getStageOrder(stage: DealStage): number {
    const stageOrders: Record<DealStage, number> = {
      'lead': 1,
      'contacted': 2,
      'negotiation': 3,
      'proposal': 4,
      'closed_won': 5,
      'closed_lost': 6,
    }
    return stageOrders[stage] || 999
  }

  private async logActivity(activity: {
    deal_id?: string
    company_id: string | null
    contact_id?: string | null
    organization_id: string
    user_id: string
    type: string
    subject: string
    description?: string
    metadata?: any
  }) {
    try {
      await this.supabase
        .from('activities')
        .insert({
          ...activity,
          occurred_at: new Date().toISOString(),
        })
    } catch (error) {
      console.error('Failed to log activity:', error)
    }
  }

  async addReminder(dealId: string, reminder: {
    title: string
    description?: string
    due_date: string
    user_id: string
    organization_id: string
  }) {
    const { data, error } = await this.supabase
      .from('reminders')
      .insert({
        ...reminder,
        deal_id: dealId,
        status: 'pending',
      })
      .select()
      .single()

    if (error) throw error
    return data
  }

  async getUpcomingDeals(organizationId: string, days = 7) {
    const futureDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000)

    const { data, error } = await this.supabase
      .from('deals')
      .select(`
        *,
        company:companies(id, name, domain),
        contact:contacts(id, first_name, last_name, email),
        reminders:reminders(*)
      `)
      .eq('organization_id', organizationId)
      .in('stage', ['negotiation', 'proposal'])
      .or(`expected_close_date.lte.${futureDate.toISOString()},reminders.due_date.lte.${futureDate.toISOString()}`)

    if (error) throw error
    return data
  }

  async getWonDealsTimeline(organizationId: string, months = 12) {
    const startDate = new Date()
    startDate.setMonth(startDate.getMonth() - months)

    const { data, error } = await this.supabase
      .from('deals')
      .select('stage_changed_at, amount')
      .eq('organization_id', organizationId)
      .eq('stage', 'closed_won')
      .gte('stage_changed_at', startDate.toISOString())
      .order('stage_changed_at', { ascending: true })

    if (error) throw error

    // Group by month
    const timeline: Record<string, { count: number; value: number }> = {}

    data?.forEach(deal => {
      if (deal.stage_changed_at) {
        const date = new Date(deal.stage_changed_at)
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

        if (!timeline[key]) {
          timeline[key] = { count: 0, value: 0 }
        }

        timeline[key].count++
        timeline[key].value += deal.amount || 0
      }
    })

    return timeline
  }
}

export const dealsService = new DealsService()