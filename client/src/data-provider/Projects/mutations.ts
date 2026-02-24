import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QueryKeys, MutationKeys, dataService } from 'librechat-data-provider';
import type { UseMutationOptions } from '@tanstack/react-query';
import type {
  SharedProject,
  CreateSharedProjectRequest,
  UpdateSharedProjectRequest,
  AssignConversationToProjectRequest,
} from 'librechat-data-provider';

export const useCreateProjectMutation = (
  options?: UseMutationOptions<SharedProject, Error, CreateSharedProjectRequest>,
) => {
  const queryClient = useQueryClient();
  return useMutation<SharedProject, Error, CreateSharedProjectRequest>(
    [MutationKeys.createProject],
    (data: CreateSharedProjectRequest) => dataService.createProject(data),
    {
      ...options,
      onSuccess: (...params) => {
        queryClient.invalidateQueries([QueryKeys.projects]);
        options?.onSuccess?.(...params);
      },
    },
  );
};

export const useUpdateProjectMutation = (
  options?: UseMutationOptions<
    SharedProject,
    Error,
    { projectId: string; data: UpdateSharedProjectRequest }
  >,
) => {
  const queryClient = useQueryClient();
  return useMutation<
    SharedProject,
    Error,
    { projectId: string; data: UpdateSharedProjectRequest }
  >(
    [MutationKeys.updateProject],
    ({ projectId, data }) => dataService.updateProject(projectId, data),
    {
      ...options,
      onSuccess: (updatedProject, variables, context) => {
        queryClient.invalidateQueries([QueryKeys.projects]);
        queryClient.invalidateQueries([QueryKeys.project, variables.projectId]);
        options?.onSuccess?.(updatedProject, variables, context);
      },
    },
  );
};

export const useDeleteProjectMutation = (
  options?: UseMutationOptions<{ success: boolean }, Error, string>,
) => {
  const queryClient = useQueryClient();
  return useMutation<{ success: boolean }, Error, string>(
    [MutationKeys.deleteProject],
    (projectId: string) => dataService.deleteProject(projectId),
    {
      ...options,
      onSuccess: (...params) => {
        queryClient.invalidateQueries([QueryKeys.projects]);
        options?.onSuccess?.(...params);
      },
    },
  );
};

export const useAssignConversationMutation = (
  options?: UseMutationOptions<
    { success: boolean },
    Error,
    { projectId: string } & AssignConversationToProjectRequest
  >,
) => {
  const queryClient = useQueryClient();
  return useMutation<
    { success: boolean },
    Error,
    { projectId: string } & AssignConversationToProjectRequest
  >(
    [MutationKeys.assignConversation],
    ({ projectId, conversationId }) =>
      dataService.assignConversationToProject(projectId, { conversationId }),
    {
      ...options,
      onSuccess: (result, variables, context) => {
        queryClient.invalidateQueries([QueryKeys.projectConversations, variables.projectId]);
        queryClient.invalidateQueries([QueryKeys.allConversations]);
        options?.onSuccess?.(result, variables, context);
      },
    },
  );
};

export const useUnassignConversationMutation = (
  options?: UseMutationOptions<
    { success: boolean },
    Error,
    { projectId: string; conversationId: string }
  >,
) => {
  const queryClient = useQueryClient();
  return useMutation<
    { success: boolean },
    Error,
    { projectId: string; conversationId: string }
  >(
    [MutationKeys.unassignConversation],
    ({ projectId, conversationId }) =>
      dataService.unassignConversationFromProject(projectId, conversationId),
    {
      ...options,
      onSuccess: (result, variables, context) => {
        queryClient.invalidateQueries([QueryKeys.projectConversations, variables.projectId]);
        queryClient.invalidateQueries([QueryKeys.allConversations]);
        options?.onSuccess?.(result, variables, context);
      },
    },
  );
};
