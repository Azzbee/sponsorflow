# Pipeline Quick Start Guide

Get the SponsorFlow Kanban board running in 3 simple steps.

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

## Installation

### 1. Install Dependencies

Already installed! The project includes:
- @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities
- React 18, Next.js 14
- TypeScript, Tailwind CSS
- lucide-react for icons

### 2. Start Development Server

```bash
npm run dev
```

Server starts at: http://localhost:3000

### 3. Navigate to Pipeline

Open your browser to:
```
http://localhost:3000/pipeline
```

## What You'll See

A Kanban board with 7 columns:
- Identified
- Contacted
- Meeting
- Negotiation
- Committed
- Paid
- Lost

Pre-populated with 10 sample deals across all stages.

## Try It Out

### Drag & Drop
1. Click and hold on any deal card
2. Drag to a different column
3. Release to drop
4. See the column stats update automatically

### Search
1. Type in the search box
2. Results filter in real-time
3. Search by company or contact name

### Filter by Assignee
1. Click the assignee dropdown
2. Select "Sarah Johnson" or "Mike Williams"
3. See only their deals

### Quick Actions
1. Hover over a deal card
2. Click the edit or delete icons
3. Confirm deletion when prompted

## Sample Data

The board includes realistic sample deals:
- TechCorp Solutions - $150,000
- GlobalBank Inc - $250,000
- Innovation Labs - $75,000
- RetailPro - $180,000
- StartupHub - $50,000
- MediaStream - $200,000
- OldTech LLC - $100,000
- HealthTech Pro - $300,000
- EduLearn - $120,000
- FinanceNow - $175,000

## Understanding the Cards

Each deal card shows:
- **Company Name** (bold, top)
- **Contact Person** (with user icon)
- **Amount** (large, formatted as currency)
- **Probability** (color-coded: green=high, yellow=medium, red=low)
- **Days in Stage** (bottom right)
- **Assignee Badge** (at bottom, when assigned)

## Column Statistics

Each column header displays:
- **Count**: Number of deals
- **Total**: Sum of all amounts
- **Weighted**: Probability-adjusted value

Example: A $100,000 deal at 50% probability = $50,000 weighted

## Performance Tips

The board is optimized for:
- Up to 200 deals
- Real-time search and filtering
- Smooth drag operations
- Minimal re-renders

For larger datasets, consider:
- Pagination
- Virtual scrolling
- Server-side filtering

## Keyboard Shortcuts

Via @dnd-kit keyboard support:
- **Tab**: Navigate between deals
- **Space/Enter**: Activate drag
- **Arrow Keys**: Move during drag
- **Escape**: Cancel drag

## Customization

### Add Your Own Deals

Edit `/lib/sample-data.ts` or connect to your API:

```typescript
const myDeals: Deal[] = [
  {
    id: '1',
    companyName: 'My Company',
    amountAsked: 100000,
    contactPerson: 'John Doe',
    stage: 'identified',
    probability: 30,
    assignee: 'Your Name',
    createdAt: new Date(),
    updatedAt: new Date(),
    stageEnteredAt: new Date(),
  }
];
```

### Change Colors

Edit `PIPELINE_STAGES` in `/components/pipeline/board.tsx`:

```typescript
{ 
  id: 'identified', 
  title: 'Identified', 
  color: 'bg-purple-400',  // Change this!
  deals: [] 
}
```

### Connect to API

Update handlers in `/app/(dashboard)/pipeline/page.tsx`:

```typescript
const handleDealMoved = async (dealId, fromStage, toStage) => {
  await fetch(`/api/deals/${dealId}`, {
    method: 'PUT',
    body: JSON.stringify({ stage: toStage }),
  });
};
```

## Troubleshooting

### Blank Screen
- Check console for errors
- Verify dependencies installed: `npm install`
- Ensure running on port 3000

### Drag Not Working
- Check browser console
- Try hard refresh (Cmd/Ctrl + Shift + R)
- Verify @dnd-kit packages installed

### Performance Issues
- Reduce number of deals
- Check for console warnings
- Disable browser extensions

## Next Steps

1. **Connect to Backend**: Replace sample data with API calls
2. **Add Authentication**: Restrict access to authorized users
3. **Create Deal Form**: Build modal for adding/editing deals
4. **Add Analytics**: Track conversion rates and deal velocity
5. **Email Integration**: Send updates when deals move stages

## Files to Explore

Key files to understand the implementation:

```
/components/pipeline/
├── board.tsx        - Main board logic
├── column.tsx       - Column component
└── deal-card.tsx    - Card component

/types/pipeline.ts   - TypeScript types
/lib/sample-data.ts  - Sample deals
/app/(dashboard)/pipeline/page.tsx - Main page
```

## Resources

- [Pipeline README](./PIPELINE_README.md) - Comprehensive documentation
- [Implementation Summary](./IMPLEMENTATION_SUMMARY.md) - Technical details
- [@dnd-kit Documentation](https://docs.dndkit.com/)
- [Next.js Documentation](https://nextjs.org/docs)

## Support

Questions? Check:
1. This quick start guide
2. PIPELINE_README.md for details
3. Component source code comments
4. Console for error messages

Happy deal tracking!
