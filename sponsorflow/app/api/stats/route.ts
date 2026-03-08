import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser, getCurrentOrganization } from '@/lib/auth/utils'
import {
  generateMockStats,
  generateMockDealStats,
  generateMockTimeline,
  generateMockRecentContacts,
  generateMockDeals
} from '@/lib/services/mock-data'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      // Return mock data for demo purposes
      const searchParams = request.nextUrl.searchParams
      const type = searchParams.get('type') || 'overview'

      return handleMockData(type, searchParams)
    }

    const organization = await getCurrentOrganization()
    if (!organization) {
      // Return mock data if no organization
      const searchParams = request.nextUrl.searchParams
      const type = searchParams.get('type') || 'overview'
      return handleMockData(type, searchParams)
    }

    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get('type') || 'overview'

    // For now, always return mock data
    // This will be replaced with actual database queries once the schema is fixed
    return handleMockData(type, searchParams)

  } catch (error) {
    console.error('Error fetching stats:', error)
    // Return mock data on error
    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get('type') || 'overview'
    return handleMockData(type, searchParams)
  }
}

function handleMockData(type: string, searchParams: URLSearchParams) {
  switch (type) {
    case 'overview': {
      const companyStats = generateMockStats()
      const dealStats = generateMockDealStats()
      const recentContacts = generateMockRecentContacts()

      const stats = {
        companies: companyStats,
        deals: dealStats,
        recentContacts,
        summary: {
          totalCompanies: companyStats.totalCompanies,
          totalDeals: dealStats.total,
          totalValue: dealStats.totalValue,
          conversionRate: dealStats.conversionRate,
          avgDealSize: dealStats.avgDealSize,
          wonDeals: dealStats.wonDeals,
          lostDeals: dealStats.lostDeals,
          activeDeals: dealStats.total - dealStats.wonDeals - dealStats.lostDeals,
        },
      }

      return NextResponse.json(stats)
    }

    case 'pipeline': {
      const deals = generateMockDeals()
      const pipeline: Record<string, any[]> = {
        lead: [],
        contacted: [],
        negotiation: [],
        proposal: [],
        closed_won: [],
        closed_lost: []
      }

      deals.forEach(deal => {
        if (pipeline[deal.stage]) {
          pipeline[deal.stage].push(deal)
        }
      })

      const velocity = {
        lead_to_contacted: 3,
        contacted_to_negotiation: 5,
        negotiation_to_proposal: 7,
        proposal_to_closed: 10
      }

      return NextResponse.json({ pipeline, velocity })
    }

    case 'timeline': {
      const months = parseInt(searchParams.get('months') || '12')
      const timeline = generateMockTimeline(months)
      return NextResponse.json(timeline)
    }

    case 'companies': {
      const stats = generateMockStats()
      return NextResponse.json(stats)
    }

    case 'deals': {
      const stats = generateMockDealStats()
      return NextResponse.json(stats)
    }

    default:
      return NextResponse.json(
        { error: 'Invalid stats type' },
        { status: 400 }
      )
  }
}