import { useCallback, useState } from 'react';
import { ArrowLeft, Plus, X } from 'lucide-react';
import { Button, Spinner, useToastContext } from '@librechat/client';
import type { SharedProject, MinimalConversation } from 'librechat-data-provider';
import {
  useListProjectConversationsQuery,
  useAssignConversationMutation,
  useUnassignConversationMutation,
} from '~/data-provider';
import { useLocalize } from '~/hooks';
import AssignConversationDialog from './AssignConversationDialog';

export default function ProjectConversations({
  project,
  onBack,
  canEdit,
}: {
  project: SharedProject;
  onBack: () => void;
  canEdit: boolean;
}) {
  const localize = useLocalize();
  const { showToast } = useToastContext();
  const [assignOpen, setAssignOpen] = useState(false);

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useListProjectConversationsQuery(project._id);

  const unassignMutation = useUnassignConversationMutation({
    onSuccess: () => {
      showToast({ message: localize('com_ui_removed'), status: 'success' });
    },
  });

  const assignMutation = useAssignConversationMutation({
    onSuccess: () => {
      showToast({ message: localize('com_ui_assign_conversation'), status: 'success' });
      setAssignOpen(false);
    },
  });

  const conversations = data?.pages.flatMap((page) => page.conversations) ?? [];

  const handleRemove = useCallback(
    (conversationId: string) => {
      unassignMutation.mutate({ projectId: project._id, conversationId });
    },
    [project._id, unassignMutation],
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-border-medium p-3">
        <Button variant="ghost" size="sm" onClick={onBack} aria-label="Back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h3 className="truncate text-sm font-medium">{project.name}</h3>
        {canEdit && (
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto"
            onClick={() => setAssignOpen(true)}
            aria-label={localize('com_ui_assign_conversation')}
          >
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex flex-1 items-center justify-center">
          <Spinner className="h-6 w-6" />
        </div>
      ) : conversations.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-4 text-sm text-text-secondary">
          {localize('com_ui_no_project_conversations')}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {conversations.map((convo: MinimalConversation) => (
            <div
              key={convo.conversationId}
              className="group flex items-center justify-between border-b border-border-light px-3 py-2 hover:bg-surface-hover"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{convo.title ?? 'New Chat'}</p>
                <p className="text-xs text-text-secondary">
                  {new Date(convo.updatedAt).toLocaleDateString()}
                </p>
              </div>
              {canEdit && (
                <button
                  className="invisible ml-2 rounded p-1 text-text-secondary hover:text-text-primary group-hover:visible"
                  onClick={() => handleRemove(convo.conversationId!)}
                  aria-label={localize('com_ui_remove_from_project')}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
          {hasNextPage && (
            <div className="flex justify-center p-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? <Spinner className="h-4 w-4" /> : localize('com_ui_load_more')}
              </Button>
            </div>
          )}
        </div>
      )}

      <AssignConversationDialog
        open={assignOpen}
        onOpenChange={setAssignOpen}
        projectId={project._id}
        onAssign={(conversationId) => {
          assignMutation.mutate({ projectId: project._id, conversationId });
        }}
        isAssigning={assignMutation.isLoading}
      />
    </div>
  );
}
