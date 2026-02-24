import { Types } from 'mongoose';
import { ResourceType, AccessRoleIds, PrincipalType, PermissionBits } from 'librechat-data-provider';
import { logger } from '@librechat/data-schemas';
import type { IMongoProject } from '@librechat/data-schemas';
import { AccessControlService } from '~/acl/accessControlService';

export class SharedProjectService {
  private _aclService: AccessControlService;
  private _mongoose: typeof import('mongoose');

  constructor(mongoose: typeof import('mongoose')) {
    this._mongoose = mongoose;
    this._aclService = new AccessControlService(mongoose);
  }

  private get ProjectModel() {
    return this._mongoose.model<IMongoProject>('Project');
  }

  private get ConversationModel() {
    return this._mongoose.model('Conversation');
  }

  async createProject(params: {
    name: string;
    owner: string;
    description?: string;
    integration_id?: string;
  }): Promise<IMongoProject> {
    const { name, owner, description, integration_id } = params;

    const project = await this.ProjectModel.create({
      name,
      owner,
      description: description ?? '',
      integration_id,
    });

    await this._aclService.grantPermission({
      principalType: PrincipalType.USER,
      principalId: new Types.ObjectId(owner),
      resourceType: ResourceType.PROJECT,
      resourceId: project._id as Types.ObjectId,
      accessRoleId: AccessRoleIds.PROJECT_OWNER,
      grantedBy: new Types.ObjectId(owner),
    });

    return project.toObject();
  }

  async listProjects(params: {
    userId: string;
    cursor?: string;
    limit?: number;
    sortBy?: string;
    sortDirection?: 'asc' | 'desc';
  }): Promise<{ projects: IMongoProject[]; nextCursor: string | null }> {
    const { userId, cursor, limit = 25, sortBy = 'updatedAt', sortDirection = 'desc' } = params;

    const accessibleIds = await this._aclService.findAccessibleResources({
      userId: new Types.ObjectId(userId),
      resourceType: ResourceType.PROJECT,
      requiredPermissions: PermissionBits.VIEW,
    });

    if (accessibleIds.length === 0) {
      return { projects: [], nextCursor: null };
    }

    const query: Record<string, unknown> = {
      _id: { $in: accessibleIds },
    };

    if (cursor) {
      const sortOp = sortDirection === 'desc' ? '$lt' : '$gt';
      query[sortBy] = { [sortOp]: new Date(cursor) };
    }

    const sortOrder = sortDirection === 'desc' ? -1 : 1;
    const projects = await this.ProjectModel.find(query)
      .sort({ [sortBy]: sortOrder })
      .limit(limit + 1)
      .lean();

    let nextCursor: string | null = null;
    if (projects.length > limit) {
      const lastProject = projects.pop();
      if (lastProject) {
        const cursorField =
          sortBy === 'updatedAt'
            ? lastProject.updatedAt
            : sortBy === 'createdAt'
              ? lastProject.createdAt
              : lastProject.name;
        if (cursorField instanceof Date) {
          nextCursor = cursorField.toISOString();
        } else if (cursorField != null) {
          nextCursor = String(cursorField);
        }
      }
    }

    return { projects, nextCursor };
  }

  async getProject(projectId: string): Promise<IMongoProject | null> {
    return this.ProjectModel.findById(projectId).lean();
  }

  async updateProject(
    projectId: string,
    updates: { name?: string; description?: string; integration_id?: string },
  ): Promise<IMongoProject | null> {
    return this.ProjectModel.findByIdAndUpdate(projectId, { $set: updates }, { new: true }).lean();
  }

  async deleteProject(projectId: string): Promise<void> {
    const objectId = new Types.ObjectId(projectId);

    await this._aclService.removeAllPermissions({
      resourceType: ResourceType.PROJECT,
      resourceId: objectId,
    });

    await this.ConversationModel.updateMany(
      { projectId },
      { $unset: { projectId: '' } },
    );

    await this.ProjectModel.findByIdAndDelete(projectId);
    logger.info(`[SharedProjectService] Deleted project ${projectId}`);
  }

  async assignConversation(params: {
    projectId: string;
    conversationId: string;
    userId: string;
  }): Promise<void> {
    const { projectId, conversationId, userId } = params;

    const conversation = await this.ConversationModel.findOne({
      conversationId,
      user: userId,
    }).lean();

    if (!conversation) {
      throw new Error('Conversation not found or not owned by user');
    }

    await this.ConversationModel.updateOne(
      { conversationId },
      { $set: { projectId } },
    );
  }

  async unassignConversation(projectId: string, conversationId: string): Promise<void> {
    await this.ConversationModel.updateOne(
      { conversationId, projectId },
      { $unset: { projectId: '' } },
    );
  }

  async listProjectConversations(params: {
    projectId: string;
    cursor?: string;
    limit?: number;
    sortBy?: string;
    sortDirection?: 'asc' | 'desc';
  }): Promise<{
    conversations: Record<string, unknown>[];
    nextCursor: string | null;
  }> {
    const { projectId, cursor, limit = 25, sortBy = 'updatedAt', sortDirection = 'desc' } = params;

    const query: Record<string, unknown> = { projectId };

    if (cursor) {
      const sortOp = sortDirection === 'desc' ? '$lt' : '$gt';
      query[sortBy] = { [sortOp]: new Date(cursor) };
    }

    const sortOrder = sortDirection === 'desc' ? -1 : 1;
    const conversations = await this.ConversationModel.find(query)
      .select('conversationId title endpoint user createdAt updatedAt')
      .sort({ [sortBy]: sortOrder })
      .limit(limit + 1)
      .lean();

    let nextCursor: string | null = null;
    if (conversations.length > limit) {
      const last = conversations.pop();
      const cursorValue = last?.[sortBy];
      if (cursorValue instanceof Date) {
        nextCursor = cursorValue.toISOString();
      } else if (cursorValue != null) {
        nextCursor = String(cursorValue);
      }
    }

    return { conversations, nextCursor };
  }
}
