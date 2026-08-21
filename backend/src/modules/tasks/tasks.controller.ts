import { Request, Response } from "express";

import { asyncHandler } from "../../middlewares/asyncHandler.js";

import {
  createTaskSchema,
  listTasksQuerySchema,
  updateTaskSchema,
} from "./tasks.validation.js";
import * as tasksService from "./tasks.service.js";

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const data = createTaskSchema.parse(req.body);
  const task = await tasksService.createTask(data, {
    id: req.user!.id,
    role: req.user!.role,
  });
  return res.status(201).json({ success: true, data: { task } });
});

export const listTasks = asyncHandler(async (req: Request, res: Response) => {
  const query = listTasksQuerySchema.parse(req.query);
  const tasks = await tasksService.listTasks(query, {
    id: req.user!.id,
    role: req.user!.role,
  });
  return res.status(200).json({ success: true, data: { tasks } });
});

export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const data = updateTaskSchema.parse(req.body);
  const task = await tasksService.updateTask(req.params.id as string, data, {
    id: req.user!.id,
    role: req.user!.role,
  });
  return res.status(200).json({ success: true, data: { task } });
});

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  const result = await tasksService.deleteTask(req.params.id as string, {
    id: req.user!.id,
    role: req.user!.role,
  });
  return res.status(200).json(result);
});
