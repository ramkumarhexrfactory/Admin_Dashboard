import { Schema, model, Document } from 'mongoose';

interface BaseResource extends Document {
  name: string;
  description: string;
  logoKey?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IApplication extends BaseResource {
  status: string;
  frontendUrl?: string;
  backendUrl?: string;
  socketUrl?: string;
  databaseUrl?: string;
}

export interface IDevOpsTool extends BaseResource {
  toolUrl: string;
}

export interface IExternalSite extends BaseResource {
  siteUrl: string;
}

const options = { timestamps: true };

const applicationSchema = new Schema<IApplication>({
  name: { type: String, required: true },
  description: String,
  status: String,
  frontendUrl: String,
  backendUrl: String,
  socketUrl: String,
  databaseUrl: String,
  logoKey: String
}, options);

const devOpsToolSchema = new Schema<IDevOpsTool>({
  name: { type: String, required: true },
  description: String,
  toolUrl: String,
  logoKey: String
}, options);

const externalSiteSchema = new Schema<IExternalSite>({
  name: { type: String, required: true },
  description: String,
  siteUrl: String,
  logoKey: String
}, options);

export const Application = model<IApplication>('Application', applicationSchema);
export const DevOpsTool = model<IDevOpsTool>('DevOpsTool', devOpsToolSchema);
export const ExternalSite = model<IExternalSite>('ExternalSite', externalSiteSchema);
