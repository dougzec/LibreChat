const express = require('express');
const mongoose = require('mongoose');
const { ResourceType, PermissionBits } = require('librechat-data-provider');
const { SharedProjectService } = require('@librechat/api');
const { requireJwtAuth, checkBan, uaParser, canAccessResource } = require('~/server/middleware');

const router = express.Router();
const projectService = new SharedProjectService(mongoose);

router.use(requireJwtAuth);
router.use(checkBan);
router.use(uaParser);

const viewProject = canAccessResource({
  resourceType: ResourceType.PROJECT,
  requiredPermission: PermissionBits.VIEW,
  resourceIdParam: 'projectId',
});

const editProject = canAccessResource({
  resourceType: ResourceType.PROJECT,
  requiredPermission: PermissionBits.EDIT,
  resourceIdParam: 'projectId',
});

const deleteProject = canAccessResource({
  resourceType: ResourceType.PROJECT,
  requiredPermission: PermissionBits.DELETE,
  resourceIdParam: 'projectId',
});

router.post('/', async (req, res) => {
  try {
    const { name, description, integration_id } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }
    const project = await projectService.createProject({
      name,
      owner: req.user.id,
      description,
      integration_id,
    });
    return res.status(201).json(project);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'integration_id already exists' });
    }
    return res.status(500).json({ error: 'Failed to create project' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { cursor, limit, sortBy, sortDirection } = req.query;
    const result = await projectService.listProjects({
      userId: req.user.id,
      cursor,
      limit: limit ? parseInt(limit, 10) : undefined,
      sortBy,
      sortDirection,
    });
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to list projects' });
  }
});

router.get('/:projectId', viewProject, async (req, res) => {
  try {
    const project = await projectService.getProject(req.params.projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    return res.json(project);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to get project' });
  }
});

router.put('/:projectId', editProject, async (req, res) => {
  try {
    const { name, description, integration_id } = req.body;
    const project = await projectService.updateProject(req.params.projectId, {
      name,
      description,
      integration_id,
    });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    return res.json(project);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'integration_id already exists' });
    }
    return res.status(500).json({ error: 'Failed to update project' });
  }
});

router.delete('/:projectId', deleteProject, async (req, res) => {
  try {
    await projectService.deleteProject(req.params.projectId);
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete project' });
  }
});

router.get('/:projectId/conversations', viewProject, async (req, res) => {
  try {
    const { cursor, limit, sortBy, sortDirection } = req.query;
    const result = await projectService.listProjectConversations({
      projectId: req.params.projectId,
      cursor,
      limit: limit ? parseInt(limit, 10) : undefined,
      sortBy,
      sortDirection,
    });
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to list project conversations' });
  }
});

router.post('/:projectId/conversations', editProject, async (req, res) => {
  try {
    const { conversationId } = req.body;
    if (!conversationId) {
      return res.status(400).json({ error: 'conversationId is required' });
    }
    await projectService.assignConversation({
      projectId: req.params.projectId,
      conversationId,
      userId: req.user.id,
    });
    return res.json({ success: true });
  } catch (error) {
    if (error.message === 'Conversation not found or not owned by user') {
      return res.status(404).json({ error: error.message });
    }
    return res.status(500).json({ error: 'Failed to assign conversation' });
  }
});

router.delete('/:projectId/conversations/:conversationId', editProject, async (req, res) => {
  try {
    await projectService.unassignConversation(req.params.projectId, req.params.conversationId);
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to remove conversation from project' });
  }
});

module.exports = router;
