import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser, getCurrentOrganization } from '@/lib/auth/utils'
import { generateMockDeals } from '@/lib/services/mock-data'
import { Deal, DealStage } from '@/types'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    const searchParams = request.nextUrl.searchParams
    const view = searchParams.get('view')
    const dealId = searchParams.get('id')

    // For now, return mock data
    // This will be replaced with actual database queries once the schema is fixed
    const deals = generateMockDeals()

    if (dealId) {
      const deal = deals.find(d => d.id === dealId)
      if (deal) {
        return NextResponse.json(deal)
      }
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 })
    }

    if (view === 'pipeline') {
      // Group deals by stage
      const pipeline: Record<string, Deal[]> = {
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

      return NextResponse.json(pipeline)
    }

    return NextResponse.json(deals)
  } catch (error) {
    console.error('Error fetching deals:', error)
    // Return mock data on error
    const deals = generateMockDeals()
    return NextResponse.json(deals)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    const body = await request.json()

    // Create mock deal
    const newDeal: Deal = {
      id: `deal-${Date.now()}`,
      title: body.title || 'New Deal',
      company_name: body.company_name || '',
      company_id: body.company_id,
      amount: body.amount || 0,
      stage: body.stage || 'lead',
      probability: body.probability || 30,
      contact_name: body.contact_name,
      contact_email: body.contact_email,
      expected_close_date: body.expected_close_date,
      notes: body.notes,
      assignee_id: user?.id || 'user-1',
      assignee_name: body.assignee_name || 'Sales Team',
      stage_changed_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    return NextResponse.json(newDeal, { status: 201 })
  } catch (error) {
    console.error('Error creating deal:', error)
    return NextResponse.json(
      { error: 'Failed to create deal' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const dealId = searchParams.get('id')
    const action = searchParams.get('action')
    const body = await request.json()

    if (!dealId) {
      return NextResponse.json({ error: 'Deal ID required' }, { status: 400 })
    }

    if (action === 'move-stage') {
      // Mock moving deal to new stage
      const updatedDeal = {
        id: dealId,
        stage: body.stage,
        stage_changed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      return NextResponse.json(updatedDeal)
    }

    // Mock updating deal
    const updatedDeal = {
      id: dealId,
      ...body,
      updated_at: new Date().toISOString()
    }

    return NextResponse.json(updatedDeal)
  } catch (error) {
    console.error('Error updating deal:', error)
    return NextResponse.json(
      { error: 'Failed to update deal' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const dealId = searchParams.get('id')

    if (!dealId) {
      return NextResponse.json({ error: 'Deal ID required' }, { status: 400 })
    }

    // Mock delete - just return success
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting deal:', error)
    return NextResponse.json(
      { error: 'Failed to delete deal' },
      { status: 500 }
    )
  }
}