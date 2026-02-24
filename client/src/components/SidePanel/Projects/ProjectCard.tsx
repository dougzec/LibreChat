import { useState } from 'react';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { ResourceType } from 'librechat-data-provider';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  useToastContext,
} from '@librechat/client';
import type { SharedProject } from 'librechat-data-provider';
import { GenericGrantAccessDialog } from '~/components/Sharing';
import { useDeleteProjectMutation } from '~/data-provider';
import EditProjectDialog from './EditProjectDialog';
import { useLocalize } from '~/hooks';

export default function ProjectCard({
  project,
  isOwner,
  onSelect,
}: {
  project: SharedProject;
  isOwner: boolean;
  onSelect: () => void;
}) {
  const localize = useLocalize();
  const { showToast } = useToastContext();
  const [editOpen, setEditOpen] = useState(false);

  const deleteMutation = useDeleteProjectMutation({
    onSuccess: () => {
      showToast({ message: localize('com_ui_project_deleted'), status: 'success' });
    },
  });

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteMutation.mutate(project._id);
  };

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        className="group flex cursor-pointer items-center justify-between border-b border-border-light px-3 py-2.5 hover:bg-surface-hover"
        onClick={onSelect}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            onSelect();
          }
        }}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{project.name}</p>
          {project.description && (
            <p className="truncate text-xs text-text-secondary">{project.description}</p>
          )}
        </div>
        {isOwner && (
          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <GenericGrantAccessDialog
              resourceDbId={project._id}
              resourceId={project._id}
              resourceName={project.name}
              resourceType={ResourceType.PROJECT}
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="invisible h-7 w-7 p-0 group-hover:visible"
                  aria-label="Actions"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setEditOpen(true)}>
                  <Pencil className="mr-2 h-3.5 w-3.5" />
                  {localize('com_ui_edit')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDelete} className="text-red-500">
                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                  {localize('com_ui_delete')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      <EditProjectDialog open={editOpen} onOpenChange={setEditOpen} project={project} />
    </>
  );
}
