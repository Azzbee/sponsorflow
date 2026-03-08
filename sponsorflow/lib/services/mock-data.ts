// Mock data service for development/demo purposes
import { Deal, DealStage } from '@/types'

export function generateMockDeals(): Deal[] {
  const stages: DealStage[] = ['lead', 'contacted', 'negotiation', 'proposal', 'closed_won', 'closed_lost']
  const companies = [
    'TechCorp', 'Global Media', 'Sports Unlimited', 'Fashion Forward',
    'Gaming Studios', 'Health Plus', 'Finance Pro', 'Travel World'
  ]

  const deals: Deal[] = []

  companies.forEach((company, index) => {
    const stage = stages[index % stages.length]
    deals.push({
      id: `deal-${index + 1}`,
      title: `${company} Sponsorship Deal`,
      company_name: company,
      company_id: `company-${index + 1}`,
      amount: Math.floor(Math.random() * 100000) + 10000,
      stage,
      probability: stage === 'closed_won' ? 100 : stage === 'closed_lost' ? 0 : Math.floor(Math.random() * 80) + 20,
      contact_name: `John Doe ${index + 1}`,
      contact_email: `contact${index + 1}@${company.toLowerCase().replace(' ', '')}.com`,
      expected_close_date: new Date(Date.now() + Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
      notes: `Important sponsorship opportunity with ${company}`,
      assignee_id: 'user-1',
      assignee_name: 'Sales Team',
      stage_changed_at: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString()
    })
  })

  return deals
}

export function generateMockStats() {
  return {
    totalCompanies: 45,
    totalContacts: 120,
    activeCompanies: 32,
    industries: [
      { name: 'Technology', count: 15 },
      { name: 'Media', count: 10 },
      { name: 'Sports', count: 8 },
      { name: 'Finance', count: 7 },
      { name: 'Healthcare', count: 5 }
    ],
    top: [
      {
        id: 'company-1',
        name: 'TechCorp',
        total_value: 500000,
        deal_count: 5,
        status: 'active'
      },
      {
        id: 'company-2',
        name: 'Global Media',
        total_value: 350000,
        deal_count: 3,
        status: 'active'
      },
      {
        id: 'company-3',
        name: 'Sports Unlimited',
        total_value: 250000,
        deal_count: 2,
        status: 'lead'
      }
    ]
  }
}

export function generateMockDealStats() {
  const deals = generateMockDeals()
  const wonDeals = deals.filter(d => d.stage === 'closed_won')
  const lostDeals = deals.filter(d => d.stage === 'closed_lost')
  const totalValue = deals.reduce((sum, d) => sum + (d.amount || 0), 0)

  return {
    total: deals.length,
    totalValue,
    wonDeals: wonDeals.length,
    lostDeals: lostDeals.length,
    conversionRate: wonDeals.length > 0 ? Math.round((wonDeals.length / (wonDeals.length + lostDeals.length)) * 100) : 0,
    avgDealSize: Math.round(totalValue / deals.length)
  }
}

export function generateMockTimeline(months: number) {
  const timeline = []
  const currentDate = new Date()

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(currentDate)
    date.setMonth(date.getMonth() - i)
    const monthName = date.toLocaleString('default', { month: 'short' })

    timeline.push({
      month: monthName,
      total_value: Math.floor(Math.random() * 200000) + 50000,
      deal_count: Math.floor(Math.random() * 10) + 1
    })
  }

  return timeline
}

export function generateMockRecentContacts() {
  return [
    {
      id: 'contact-1',
      name: 'Sarah Johnson',
      company: 'TechCorp',
      last_contact_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      user_name: 'Sales Team'
    },
    {
      id: 'contact-2',
      name: 'Mike Chen',
      company: 'Global Media',
      last_contact_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
      user_name: 'Marketing Team'
    },
    {
      id: 'contact-3',
      name: 'Emily Davis',
      company: 'Sports Unlimited',
      last_contact_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      user_name: 'Sales Team'
    }
  ]
}