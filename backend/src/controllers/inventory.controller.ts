import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { IAuthRequest } from '../middleware/auth.middleware.js';
import { Resource } from '../models/Resource.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { getInventoryForResource } from '../services/inventory.service.js';
import { ActivityLog } from '../models/ActivityLog.model.js';

export const getAllInventory = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const resources = await Resource.find({ universityCode: req.user!.universityCode }).select('_id name category totalQuantity damagedQuantity missingQuantity maintenanceQuantity isActive');

    const inventoryList = await Promise.all(
      resources.map((r) => getInventoryForResource((r._id as mongoose.Types.ObjectId).toString()))
    );

    res.status(200).json(
      new ApiResponse(200, inventoryList.filter(Boolean), 'Inventory fetched.')
    );
  } catch (error) {
    next(error);
  }
};

export const getInventoryByResource = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const inventory = await getInventoryForResource(String(req.params.resourceId));
    if (!inventory) throw new ApiError(404, 'Resource not found.');
    res.status(200).json(new ApiResponse(200, inventory, 'Resource inventory fetched.'));
  } catch (error) {
    next(error);
  }
};

export const getInventorySummary = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const resources = await Resource.find({ universityCode: req.user!.universityCode });

    const totalResources = resources.length;
    const activeResources = resources.filter((r) => r.isActive).length;
    const totalEquipment = resources.reduce((s, r) => s + r.totalQuantity, 0);
    const damagedEquipment = resources.reduce((s, r) => s + (r.damagedQuantity || 0), 0);
    const missingEquipment = resources.reduce((s, r) => s + (r.missingQuantity || 0), 0);
    const maintenanceEquipment = resources.reduce((s, r) => s + (r.maintenanceQuantity || 0), 0);

    res.status(200).json(
      new ApiResponse(200, {
        totalResources,
        activeResources,
        inactiveResources: totalResources - activeResources,
        totalEquipment,
        damagedEquipment,
        missingEquipment,
        maintenanceEquipment,
        usableEquipment: totalEquipment - damagedEquipment - missingEquipment - maintenanceEquipment,
      }, 'Inventory summary fetched.')
    );
  } catch (error) {
    next(error);
  }
};

export const updateInventory = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const resourceId = String(req.params.resourceId);
    const { totalQuantity, damagedQuantity, missingQuantity, maintenanceQuantity } = req.body;

    const resource = await Resource.findById(resourceId);
    if (!resource) throw new ApiError(404, 'Resource not found.');
    if (resource.universityCode && resource.universityCode !== req.user!.universityCode) {
      throw new ApiError(403, 'Forbidden. You do not have access to this resource.');
    }

    const updates: any = {};
    if (totalQuantity !== undefined) updates.totalQuantity = totalQuantity;
    if (damagedQuantity !== undefined) updates.damagedQuantity = damagedQuantity;
    if (missingQuantity !== undefined) updates.missingQuantity = missingQuantity;
    if (maintenanceQuantity !== undefined) updates.maintenanceQuantity = maintenanceQuantity;

    Object.assign(resource, updates);
    await resource.save();

    await ActivityLog.create({
      actorId: req.user!.id,
      actorName: req.user!.name,
      action: 'UPDATE',
      entityType: 'RESOURCE',
      entityId: resource._id.toString(),
      description: `Updated inventory for ${resource.name}`,
    });

    const inventory = await getInventoryForResource(resourceId);
    res.status(200).json(new ApiResponse(200, inventory, 'Inventory updated.'));
  } catch (error) {
    next(error);
  }
};
