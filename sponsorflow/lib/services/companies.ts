import { createClient } from '@/lib/supabase/client'
import { Company, Contact } from '@/types'
import { Database } from '@/types/database'

type CompanyRow = Database['public']['Tables']['companies']['Row']
type CompanyInsert = Database['public']['Tables']['companies']['Insert']
type CompanyUpdate = Database['public']['Tables']['companies']['Update']

export class CompaniesService {
  private supabase = createClient()

  async getAll(organizationId: string) {
    const { data, error } = await this.supabase
      .from('companies')
      .select(`
        *,
        contacts:contacts(count),
        deals:deals(count)
      `)
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }

  async getById(id: string) {
    const { data, error } = await this.supabase
      .from('companies')
      .select(`
        *,
        contacts:contacts(*),
        deals:deals(*)
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  }

  async create(company: Omit<CompanyInsert, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await this.supabase
      .from('companies')
      .insert(company)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async update(id: string, updates: CompanyUpdate) {
    const { data, error } = await this.supabase
      .from('companies')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async delete(id: string) {
    const { error } = await this.supabase
      .from('companies')
      .delete()
      .eq('id', id)

    if (error) throw error
  }

  async search(organizationId: string, query: string) {
    const { data, error } = await this.supabase
      .from('companies')
      .select('*')
      .eq('organization_id', organizationId)
      .or(`name.ilike.%${query}%,domain.ilike.%${query}%,industry.ilike.%${query}%`)
      .limit(10)

    if (error) throw error
    return data
  }

  async getStats(organizationId: string) {
    const { data: companies, error: companiesError } = await this.supabase
      .from('companies')
      .select('id, size')
      .eq('organization_id', organizationId)

    if (companiesError) throw companiesError

    const { data: deals, error: dealsError } = await this.supabase
      .from('deals')
      .select('id, status, amount')
      .eq('organization_id', organizationId)

    if (dealsError) throw dealsError

    const stats = {
      totalCompanies: companies?.length || 0,
      bySize: {
        startup: companies?.filter(c => c.size === 'startup').length || 0,
        small: companies?.filter(c => c.size === 'small').length || 0,
        medium: companies?.filter(c => c.size === 'medium').length || 0,
        large: companies?.filter(c => c.size === 'large').length || 0,
        enterprise: companies?.filter(c => c.size === 'enterprise').length || 0,
      },
      totalDeals: deals?.length || 0,
      totalValue: deals?.reduce((sum, deal) => sum + (deal.amount || 0), 0) || 0,
    }

    return stats
  }

  async addContact(companyId: string, contact: Omit<Contact, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await this.supabase
      .from('contacts')
      .insert({
        ...contact,
        company_id: companyId,
      })
      .select()
      .single()

    if (error) throw error
    return data
  }

  async removeContact(companyId: string, contactId: string) {
    const { error } = await this.supabase
      .from('contacts')
      .delete()
      .eq('id', contactId)
      .eq('company_id', companyId)

    if (error) throw error
  }

  async getActivities(companyId: string, limit = 10) {
    const { data, error } = await this.supabase
      .from('activities')
      .select('*')
      .eq('company_id', companyId)
      .order('occurred_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return data
  }

  async logActivity(activity: {
    company_id: string
    contact_id?: string
    deal_id?: string
    type: string
    subject: string
    description?: string
    metadata?: any
    organization_id: string
    user_id: string
  }) {
    const { data, error } = await this.supabase
      .from('activities')
      .insert({
        ...activity,
        occurred_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw error
    return data
  }

  async importFromCSV(organizationId: string, csvData: any[]) {
    const companies = csvData.map(row => ({
      organization_id: organizationId,
      name: row.name || row.company_name || 'Unnamed Company',
      domain: row.domain || row.website || null,
      industry: row.industry || null,
      size: row.size || 'small',
      description: row.description || null,
      founded: row.founded || null,
      employees_count: row.employees_count || null,
      annual_revenue: row.annual_revenue || null,
      linkedin_url: row.linkedin_url || row.linkedin || null,
      twitter_handle: row.twitter_handle || row.twitter || null,
      address: row.address || null,
      city: row.city || null,
      state: row.state || null,
      country: row.country || null,
      postal_code: row.postal_code || row.zip || null,
      metadata: row.metadata || {},
    }))

    const { data, error } = await this.supabase
      .from('companies')
      .insert(companies)
      .select()

    if (error) throw error
    return data
  }
}

export const companiesService = new CompaniesService()