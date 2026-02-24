import { useState, useMemo } from 'react';
import { matchSorter } from 'match-sorter';
import {
  Button,
  Input,
  Spinner,
  OGDialog,
  OGDialogContent,
  OGDialogHeader,
  OGDialogTitle,
} from '@librechat/client';
import type { MinimalConversation } from 'librechat-data-provider';
import { useConversationsInfiniteQuery } from '~/data-provider';
import { useLocalize } from '~/hooks';

export default function AssignConversationDialog({
  open,
  onOpenChange,
  projectId,
  onAssign,
  isAssigning,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  onAssign: (conversationId: string) => void;
  isAssigning: boolean;
}) {
  const localize = useLocalize();
  const [search, setSearch] = useState('');

  const { data, isLoading } = useConversationsInfiniteQuery(
    { sortBy: 'updatedAt', sortDirection: 'desc' },
    { enabled: open },
  );

  const conversations = useMemo(() => {
    const all = data?.pages.flatMap((page) => page.conversations) ?? [];
    const unassigned = all.filter((c: MinimalConversation) => c.title && c.title !== 'New Chat');
    if (!search) {
      return unassigned;
    }
    return matchSorter(unassigned, search, { keys: ['title'] });
  }, [data, search]);

  return (
    <OGDialog open={open} onOpenChange={onOpenChange}>
      <OGDialogContent className="w-11/12 max-w-md">
        <OGDialogHeader>
          <OGDialogTitle>{localize('com_ui_assign_conversation')}</OGDialogTitle>
        </OGDialogHeader>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={localize('com_ui_search')}
          className="mb-2"
        />
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Spinner className="h-6 w-6" />
          </div>
        ) : conversations.length === 0 ? (
          <p className="py-8 text-center text-sm text-text-secondary">
            {localize('com_ui_nothing_found')}
          </p>
        ) : (
          <div className="max-h-64 overflow-y-auto">
            {conversations.map((convo: MinimalConversation) => (
              <button
                key={convo.conversationId}
                className="flex w-full items-center justify-between rounded px-3 py-2 text-left text-sm hover:bg-surface-hover"
                onClick={() => convo.conversationId && onAssign(convo.conversationId)}
                disabled={isAssigning}
              >
                <span className="truncate">{convo.title}</span>
              </button>
            ))}
          </div>
        )}
        <div className="mt-2 flex justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {localize('com_ui_cancel')}
          </Button>
        </div>
      </OGDialogContent>
    </OGDialog>
  );
}
