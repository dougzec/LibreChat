import { useState, useMemo, useCallback } from 'react';
import { Plus } from 'lucide-react';
import { Button, Spinner, FilterInput } from '@librechat/client';
import { matchSorter } from 'match-sorter';
import type { SharedProject } from 'librechat-data-provider';
import { useListProjectsQuery } from '~/data-provider';
import { useLocalize, useAuthContext } from '~/hooks';
import CreateProjectDialog from './CreateProjectDialog';
import ProjectConversations from './ProjectConversations';
import ProjectCard from './ProjectCard';

export default function ProjectsPanel() {
  const localize = useLocalize();
  const { user } = useAuthContext();
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<SharedProject | null>(null);

  const { data, isLoading } = useListProjectsQuery();

  const projects = useMemo(() => {
    const all = data?.pages.flatMap((page) => page.projects) ?? [];
    if (!search) {
      return all;
    }
    return matchSorter(all, search, { keys: ['name', 'description'] });
  }, [data, search]);

  const handleBack = useCallback(() => {
    setSelectedProject(null);
  }, []);

  if (selectedProject) {
    return (
      <ProjectConversations
        project={selectedProject}
        onBack={handleBack}
        canEdit={selectedProject.owner === user?.id}
      />
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-border-medium p-3">
        <FilterInput
          placeholder={localize('com_ui_search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCreateOpen(true)}
          aria-label={localize('com_ui_new_project')}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-1 items-center justify-center">
          <Spinner className="h-6 w-6" />
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center text-sm text-text-secondary">
          <p>{localize('com_ui_no_projects')}</p>
          <Button variant="outline" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="mr-1 h-3.5 w-3.5" />
            {localize('com_ui_new_project')}
          </Button>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {projects.map((project: SharedProject) => (
            <ProjectCard
              key={project._id}
              project={project}
              isOwner={project.owner === user?.id}
              onSelect={() => setSelectedProject(project)}
            />
          ))}
        </div>
      )}

      <CreateProjectDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
