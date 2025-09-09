// backend/controllers/resourceController.ts
import { Request, Response } from 'express';
import { Application, DevOpsTool, ExternalSite } from '../models/Resource';

/**
 * Create Resource (Admin only)
 */
export const createResource = async (req: Request, res: Response) => {
  const { type } = req.params;
  const data = req.body;
  const logoKey = req.file?.filename;

  try {
    let result;

    switch (type) {
      case 'application':
        result = await Application.create({ ...data, logoKey });
        break;
      case 'tool':
        result = await DevOpsTool.create({ ...data, logoKey });
        break;
      case 'external':
        result = await ExternalSite.create({ ...data, logoKey });
        break;
      default:
        return res.status(400).json({ message: 'Invalid resource type' });
    }

    res.status(201).json(result);
  } catch (err) {
    console.error('❌ Error creating resource:', err);
    res.status(500).json({ message: 'Server error creating resource' });
  }
};

/**
 * Delete Resource (Admin only)
 */
export const deleteResource = async (req: Request, res: Response) => {
  const { type, id } = req.params;

  try {
    let result;
    switch (type) {
      case 'application':
        result = await Application.findByIdAndDelete(id);
        break;
      case 'tool':
        result = await DevOpsTool.findByIdAndDelete(id);
        break;
      case 'external':
        result = await ExternalSite.findByIdAndDelete(id);
        break;
      default:
        return res.status(400).json({ message: 'Invalid resource type' });
    }

    if (!result) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    console.error('❌ Error deleting resource:', err);
    res.status(500).json({ message: 'Server error deleting resource' });
  }
};

/**
 * Get All Resources (Visible to all authenticated users)
 */
export const getAllResources = async (req: Request, res: Response) => {
  const { type } = req.params;

  try {
    let result;
    switch (type) {
      case 'application':
        result = await Application.find();
        break;
      case 'tool':
        result = await DevOpsTool.find();
        break;
      case 'external':
        result = await ExternalSite.find();
        break;
      default:
        return res.status(400).json({ message: 'Invalid resource type' });
    }

    res.json(result);
  } catch (err) {
    console.error('❌ Error fetching resources:', err);
    res.status(500).json({ message: 'Server error fetching resources' });
  }
};
