import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { QueryKeys, dataService } from 'librechat-data-provider';
import type { UseQueryOptions, UseInfiniteQueryOptions } from '@tanstack/react-query';
import type {
  SharedProject,
  SharedProjectListParams,
  SharedProjectListResponse,
  ConversationListResponse,
  ProjectConversationListParams,
} from 'librechat-data-provider';

export const useListProjectsQuery = (
  params?: SharedProjectListParams,
  config?: UseInfiniteQueryOptions<SharedProjectListResponse>,
) => {
  return useInfiniteQuery<SharedProjectListResponse>(
    [QueryKeys.projects, params],
    ({ pageParam }) =>
      dataService.listProjects({ ...params, cursor: pageParam as string | undefined }),
    {
      getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      ...config,
    },
  );
};

export const useGetProjectQuery = (
  projectId: string,
  config?: UseQueryOptions<SharedProject>,
) => {
  return useQuery<SharedProject>(
    [QueryKeys.project, projectId],
    () => dataService.getProject(projectId),
    {
      enabled: !!projectId,
      refetchOnWindowFocus: false,
      ...config,
    },
  );
};

export const useListProjectConversationsQuery = (
  projectId: string,
  params?: ProjectConversationListParams,
  config?: UseInfiniteQueryOptions<ConversationListResponse>,
) => {
  return useInfiniteQuery<ConversationListResponse>(
    [QueryKeys.projectConversations, projectId, params],
    ({ pageParam }) =>
      dataService.listProjectConversations(projectId, {
        ...params,
        cursor: pageParam as string | undefined,
      }),
    {
      getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
      enabled: !!projectId,
      refetchOnWindowFocus: false,
      ...config,
    },
  );
};
