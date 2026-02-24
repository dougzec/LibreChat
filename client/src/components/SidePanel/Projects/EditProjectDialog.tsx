import { useState, useEffect } from 'react';
import {
  Button,
  Label,
  Input,
  OGDialog,
  OGDialogContent,
  OGDialogHeader,
  OGDialogTitle,
  useToastContext,
} from '@librechat/client';
import type { SharedProject } from 'librechat-data-provider';
import { useUpdateProjectMutation } from '~/data-provider';
import { useLocalize } from '~/hooks';

export default function EditProjectDialog({
  open,
  onOpenChange,
  project,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: SharedProject;
}) {
  const localize = useLocalize();
  const { showToast } = useToastContext();
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? '');
  const [integrationId, setIntegrationId] = useState(project.integration_id ?? '');

  useEffect(() => {
    setName(project.name);
    setDescription(project.description ?? '');
    setIntegrationId(project.integration_id ?? '');
  }, [project]);

  const updateMutation = useUpdateProjectMutation({
    onSuccess: () => {
      showToast({ message: localize('com_ui_saved'), status: 'success' });
      onOpenChange(false);
    },
    onError: () => {
      showToast({ message: localize('com_ui_error_save_project'), status: 'error' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      return;
    }
    updateMutation.mutate({
      projectId: project._id,
      data: {
        name: name.trim(),
        description: description.trim() || undefined,
        integration_id: integrationId.trim() || undefined,
      },
    });
  };

  return (
    <OGDialog open={open} onOpenChange={onOpenChange}>
      <OGDialogContent className="w-11/12 max-w-md">
        <OGDialogHeader>
          <OGDialogTitle>{localize('com_ui_edit')}</OGDialogTitle>
        </OGDialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="edit-project-name">{localize('com_ui_project_name')}</Label>
            <Input
              id="edit-project-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="edit-project-desc">{localize('com_ui_project_description')}</Label>
            <Input
              id="edit-project-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="edit-project-integration">{localize('com_ui_integration_id')}</Label>
            <Input
              id="edit-project-integration"
              value={integrationId}
              onChange={(e) => setIntegrationId(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {localize('com_ui_cancel')}
            </Button>
            <Button type="submit" disabled={!name.trim() || updateMutation.isLoading}>
              {localize('com_ui_save')}
            </Button>
          </div>
        </form>
      </OGDialogContent>
    </OGDialog>
  );
}
