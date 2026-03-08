'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useDebounce } from '@/hooks/use-debounce';
import { useLocalStorage } from '@/hooks/use-local-storage';
import {
  Search,
  Building2,
  DollarSign,
  User,
  Mail,
  Clock,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchResult {
  id: string;
  type: 'deal' | 'company' | 'contact' | 'template';
  title: string;
  subtitle?: string;
  url: string;
  metadata?: string;
}

interface GlobalSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GlobalSearch({ open, onOpenChange }: GlobalSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [recentSearches, setRecentSearches] = useLocalStorage<string[]>('recent-searches', []);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const debouncedQuery = useDebounce(query, 300);

  // Perform search
  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);

    // Simulate search - replace with actual API call
    const mockResults: SearchResult[] = [
      {
        id: '1',
        type: 'deal' as const,
        title: 'TechCorp Sponsorship Deal',
        subtitle: 'TechCorp Inc.',
        url: '/deals/1',
        metadata: '$15,000 • High Priority',
      },
      {
        id: '2',
        type: 'company' as const,
        title: 'TechCorp Inc.',
        subtitle: 'TechCorp',
        url: '/companies/1',
        metadata: '5 deals • $75,000 total',
      },
      {
        id: '3',
        type: 'contact' as const,
        title: 'John Smith',
        subtitle: 'CEO at TechCorp',
        url: '/companies/1',
        metadata: 'john.smith@techcorp.com',
      },
      {
        id: '4',
        type: 'template' as const,
        title: 'Initial Outreach Email',
        subtitle: 'Email Template',
        url: '/templates/1',
        metadata: 'Used 45 times',
      },
    ].filter(
      item =>
        item.title.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
        item.subtitle?.toLowerCase().includes(debouncedQuery.toLowerCase())
    );

    setTimeout(() => {
      setResults(mockResults);
      setIsSearching(false);
    }, 300);
  }, [debouncedQuery]);

  // Reset on close
  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [open]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : 0));
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        handleSelect(results[selectedIndex]);
      }
    },
    [results, selectedIndex]
  );

  // Handle selection
  const handleSelect = (result: SearchResult) => {
    // Add to recent searches
    const newRecent = [result.title, ...recentSearches.filter(s => s !== result.title)].slice(0, 5);
    setRecentSearches(newRecent);

    // Navigate
    router.push(result.url);
    onOpenChange(false);
  };

  // Clear recent searches
  const clearRecent = () => {
    setRecentSearches([]);
  };

  // Get icon for result type
  const getIcon = (type: SearchResult['type']) => {
    switch (type) {
      case 'deal':
        return <DollarSign className="h-4 w-4" />;
      case 'company':
        return <Building2 className="h-4 w-4" />;
      case 'contact':
        return <User className="h-4 w-4" />;
      case 'template':
        return <Mail className="h-4 w-4" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 gap-0">
        <DialogHeader className="px-4 pt-4 pb-2 sr-only">
          <DialogTitle>Search</DialogTitle>
          <DialogDescription>
            Search across deals, companies, contacts, and templates
          </DialogDescription>
        </DialogHeader>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-4 top-3.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search deals, companies, contacts..."
            className="border-0 border-b rounded-none pl-10 focus-visible:ring-0 text-base"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
          />
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {/* Recent Searches */}
          {!query && recentSearches.length > 0 && (
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  Recent Searches
                </p>
                <button
                  onClick={clearRecent}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Clear
                </button>
              </div>
              <div className="space-y-1">
                {recentSearches.map((search, index) => (
                  <button
                    key={index}
                    className="w-full text-left px-3 py-2 rounded-md hover:bg-accent text-sm"
                    onClick={() => setQuery(search)}
                  >
                    {search}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search Results */}
          {query && (
            <div className="p-2">
              {isSearching ? (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  Searching...
                </div>
              ) : results.length > 0 ? (
                <div className="space-y-1">
                  {results.map((result, index) => (
                    <button
                      key={result.id}
                      className={cn(
                        'w-full text-left px-3 py-3 rounded-md hover:bg-accent transition-colors group',
                        selectedIndex === index && 'bg-accent'
                      )}
                      onClick={() => handleSelect(result)}
                      onMouseEnter={() => setSelectedIndex(index)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 text-muted-foreground">
                          {getIcon(result.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium text-sm truncate">
                              {result.title}
                            </p>
                            <Badge variant="secondary" className="text-xs">
                              {result.type}
                            </Badge>
                          </div>
                          {result.subtitle && (
                            <p className="text-xs text-muted-foreground truncate">
                              {result.subtitle}
                            </p>
                          )}
                          {result.metadata && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {result.metadata}
                            </p>
                          )}
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Search className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                  <p className="text-sm text-muted-foreground">
                    No results found for "{query}"
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Shortcuts Help */}
          {!query && recentSearches.length === 0 && (
            <div className="p-8 text-center">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-sm text-muted-foreground mb-4">
                Search across all your data
              </p>
              <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <kbd className="px-2 py-1 bg-muted rounded text-xs">↑</kbd>
                  <kbd className="px-2 py-1 bg-muted rounded text-xs">↓</kbd>
                  <span>Navigate</span>
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="px-2 py-1 bg-muted rounded text-xs">Enter</kbd>
                  <span>Select</span>
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="px-2 py-1 bg-muted rounded text-xs">Esc</kbd>
                  <span>Close</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
