import { useState } from 'react';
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
import { useCreateProjectMutation } from '~/data-provider';
import { useLocalize } from '~/hooks';

export default function CreateProjectDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const localize = useLocalize();
  const { showToast } = useToastContext();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [integrationId, setIntegrationId] = useState('');

  const createMutation = useCreateProjectMutation({
    onSuccess: () => {
      showToast({ message: localize('com_ui_project_created'), status: 'success' });
      setName('');
      setDescription('');
      setIntegrationId('');
      onOpenChange(false);
    },
    onError: () => {
      showToast({ message: localize('com_ui_error_create_project'), status: 'error' });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      return;
    }
    createMutation.mutate({
      name: name.trim(),
      description: description.trim() || undefined,
      integration_id: integrationId.trim() || undefined,
    });
  };

  return (
    <OGDialog open={open} onOpenChange={onOpenChange}>
      <OGDialogContent className="w-11/12 max-w-md">
        <OGDialogHeader>
          <OGDialogTitle>{localize('com_ui_new_project')}</OGDialogTitle>
        </OGDialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Label htmlFor="project-name">{localize('com_ui_project_name')}</Label>
            <Input
              id="project-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={localize('com_ui_project_name')}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="project-desc">{localize('com_ui_project_description')}</Label>
            <Input
              id="project-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={localize('com_ui_project_description')}
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="project-integration">{localize('com_ui_integration_id')}</Label>
            <Input
              id="project-integration"
              value={integrationId}
              onChange={(e) => setIntegrationId(e.target.value)}
              placeholder={localize('com_ui_integration_id')}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {localize('com_ui_cancel')}
            </Button>
            <Button type="submit" disabled={!name.trim() || createMutation.isLoading}>
              {localize('com_ui_create')}
            </Button>
          </div>
        </form>
      </OGDialogContent>
    </OGDialog>
  );
}
