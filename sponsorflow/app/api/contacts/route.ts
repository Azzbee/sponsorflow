import { NextRequest, NextResponse } from 'next/server'
import { contactsService } from '@/lib/services/contacts'
import { getCurrentUser, getCurrentOrganization } from '@/lib/auth/utils'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const organization = await getCurrentOrganization()
    if (!organization) {
      return NextResponse.json({ error: 'No organization found' }, { status: 404 })
    }

    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')
    const contactId = searchParams.get('id')
    const companyId = searchParams.get('company_id')

    if (contactId) {
      const contact = await contactsService.getById(contactId)
      return NextResponse.json(contact)
    }

    if (companyId) {
      const contacts = await contactsService.getByCompany(companyId)
      return NextResponse.json(contacts)
    }

    if (query) {
      const contacts = await contactsService.search(organization.id, query)
      return NextResponse.json(contacts)
    }

    const contacts = await contactsService.getAll(organization.id)
    return NextResponse.json(contacts)
  } catch (error) {
    console.error('Error fetching contacts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch contacts' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const organization = await getCurrentOrganization()
    if (!organization) {
      return NextResponse.json({ error: 'No organization found' }, { status: 404 })
    }

    const body = await request.json()

    // Handle bulk create
    if (Array.isArray(body)) {
      const contacts = await contactsService.bulkCreate(
        body.map(contact => ({
          ...contact,
          organization_id: organization.id,
        }))
      )
      return NextResponse.json(contacts, { status: 201 })
    }

    // Single create
    const contact = await contactsService.create({
      ...body,
      organization_id: organization.id,
    })

    return NextResponse.json(contact, { status: 201 })
  } catch (error) {
    console.error('Error creating contact:', error)
    return NextResponse.json(
      { error: 'Failed to create contact' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const contactId = searchParams.get('id')

    if (!contactId) {
      return NextResponse.json({ error: 'Contact ID required' }, { status: 400 })
    }

    const body = await request.json()
    const contact = await contactsService.update(contactId, body)

    return NextResponse.json(contact)
  } catch (error) {
    console.error('Error updating contact:', error)
    return NextResponse.json(
      { error: 'Failed to update contact' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const contactId = searchParams.get('id')

    if (!contactId) {
      return NextResponse.json({ error: 'Contact ID required' }, { status: 400 })
    }

    await contactsService.delete(contactId)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting contact:', error)
    return NextResponse.json(
      { error: 'Failed to delete contact' },
      { status: 500 }
    )
  }
}