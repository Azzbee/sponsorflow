import { createClient } from '@/lib/supabase/client'
import { Database } from '@/types/database'

type ContactRow = Database['public']['Tables']['contacts']['Row']
type ContactInsert = Database['public']['Tables']['contacts']['Insert']
type ContactUpdate = Database['public']['Tables']['contacts']['Update']

export class ContactsService {
  private supabase = createClient()

  async getAll(organizationId: string) {
    const { data, error } = await this.supabase
      .from('contacts')
      .select(`
        *,
        company:companies(id, name, domain),
        activities:activities(count)
      `)
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }

  async getById(id: string) {
    const { data, error } = await this.supabase
      .from('contacts')
      .select(`
        *,
        company:companies(*),
        activities:activities(*),
        deals:deals(*)
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  }

  async getByCompany(companyId: string) {
    const { data, error } = await this.supabase
      .from('contacts')
      .select('*')
      .eq('company_id', companyId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }

  async create(contact: Omit<ContactInsert, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await this.supabase
      .from('contacts')
      .insert(contact)
      .select(`
        *,
        company:companies(id, name, domain)
      `)
      .single()

    if (error) throw error
    return data
  }

  async update(id: string, updates: ContactUpdate) {
    const { data, error } = await this.supabase
      .from('contacts')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        company:companies(id, name, domain)
      `)
      .single()

    if (error) throw error
    return data
  }

  async delete(id: string) {
    const { error } = await this.supabase
      .from('contacts')
      .delete()
      .eq('id', id)

    if (error) throw error
  }

  async search(organizationId: string, query: string) {
    const { data, error } = await this.supabase
      .from('contacts')
      .select(`
        *,
        company:companies(id, name, domain)
      `)
      .eq('organization_id', organizationId)
      .or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%,email.ilike.%${query}%,title.ilike.%${query}%`)
      .limit(20)

    if (error) throw error
    return data
  }

  async getRecentlyContacted(organizationId: string, limit = 5) {
    const { data, error } = await this.supabase
      .from('activities')
      .select(`
        contact:contacts(
          *,
          company:companies(id, name, domain)
        )
      `)
      .eq('organization_id', organizationId)
      .not('contact_id', 'is', null)
      .order('occurred_at', { ascending: false })
      .limit(limit)

    if (error) throw error

    // Extract unique contacts
    const uniqueContacts = new Map()
    data?.forEach(item => {
      if (item.contact && !uniqueContacts.has(item.contact.id)) {
        uniqueContacts.set(item.contact.id, item.contact)
      }
    })

    return Array.from(uniqueContacts.values()).slice(0, limit)
  }

  async getEngagementScore(contactId: string) {
    const { data: activities, error } = await this.supabase
      .from('activities')
      .select('type, occurred_at')
      .eq('contact_id', contactId)
      .gte('occurred_at', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString())

    if (error) throw error

    // Calculate engagement score based on activity
    let score = 0
    const now = Date.now()

    activities?.forEach(activity => {
      const daysAgo = (now - new Date(activity.occurred_at).getTime()) / (24 * 60 * 60 * 1000)
      const recencyMultiplier = Math.max(0, 1 - (daysAgo / 90))

      // Different activity types have different weights
      const weights: Record<string, number> = {
        email_sent: 5,
        email_opened: 3,
        email_replied: 10,
        meeting_scheduled: 15,
        meeting_completed: 20,
        call_completed: 12,
        document_shared: 8,
        proposal_sent: 10,
      }

      const weight = weights[activity.type] || 1
      score += weight * recencyMultiplier
    })

    return Math.min(100, Math.round(score))
  }

  async bulkCreate(contacts: Omit<ContactInsert, 'id' | 'created_at' | 'updated_at'>[]) {
    const { data, error } = await this.supabase
      .from('contacts')
      .insert(contacts)
      .select()

    if (error) throw error
    return data
  }

  async importFromCSV(organizationId: string, csvData: any[]) {
    const contacts = csvData.map(row => ({
      organization_id: organizationId,
      company_id: row.company_id || null,
      first_name: row.first_name || row.firstName || '',
      last_name: row.last_name || row.lastName || '',
      email: row.email || '',
      phone: row.phone || row.phone_number || null,
      title: row.title || row.job_title || null,
      department: row.department || null,
      linkedin_url: row.linkedin_url || row.linkedin || null,
      twitter_handle: row.twitter_handle || row.twitter || null,
      preferred_contact_method: row.preferred_contact_method || 'email',
      timezone: row.timezone || null,
      notes: row.notes || null,
      tags: row.tags ? (Array.isArray(row.tags) ? row.tags : row.tags.split(',').map((t: string) => t.trim())) : [],
      metadata: row.metadata || {},
    }))

    const { data, error } = await this.supabase
      .from('contacts')
      .insert(contacts)
      .select()

    if (error) throw error
    return data
  }

  async addTag(contactId: string, tag: string) {
    const { data: contact, error: fetchError } = await this.supabase
      .from('contacts')
      .select('tags')
      .eq('id', contactId)
      .single()

    if (fetchError) throw fetchError

    const tags = contact.tags || []
    if (!tags.includes(tag)) {
      tags.push(tag)

      const { data, error } = await this.supabase
        .from('contacts')
        .update({ tags })
        .eq('id', contactId)
        .select()
        .single()

      if (error) throw error
      return data
    }

    return contact
  }

  async removeTag(contactId: string, tag: string) {
    const { data: contact, error: fetchError } = await this.supabase
      .from('contacts')
      .select('tags')
      .eq('id', contactId)
      .single()

    if (fetchError) throw fetchError

    const tags = (contact.tags || []).filter((t: string) => t !== tag)

    const { data, error } = await this.supabase
      .from('contacts')
      .update({ tags })
      .eq('id', contactId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  async getByTags(organizationId: string, tags: string[]) {
    const { data, error } = await this.supabase
      .from('contacts')
      .select(`
        *,
        company:companies(id, name, domain)
      `)
      .eq('organization_id', organizationId)
      .contains('tags', tags)

    if (error) throw error
    return data
  }
}

export const contactsService = new ContactsService()