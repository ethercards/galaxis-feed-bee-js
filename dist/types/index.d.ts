import { UploadResult } from "@ethersphere/bee-js";
import BeePlus from "./bee-plus";
import { CreatePostageBatchResponse, ManifestReference } from "./types";
import type { FeedReferenceResult } from '@ethersphere/bee-js/dist/types/modules/feed';
export { UploadResult } from '@ethersphere/bee-js';
export { BeePlus };
/**
 * Buys a postage batch with the specified amount and depth.
 *
 * @param amount - The amount of BZZ tokens to be used for the postage batch.
 * @param depth - The depth of the postage batch.
 * @returns A promise that resolves to a CreatePostageBatchResponse object containing details of the created postage batch.
 */
export declare function buy(amount: string, depth: string): Promise<CreatePostageBatchResponse>;
/**
 * Feeds a file to a feed with the specified topic.
 *
 * @param file - The path to the file to be fed.
 * @param topic - The topic of the feed.
 * @returns A promise that resolves to the reference of the feed.
 */
export declare function feed(file: string, topic: string): Promise<string>;
/**
 * Feeds an file to a feed with the specified topic, using the specified headers.
 *
 * @param file - The path to the file to be fed.
 * @param topic - The topic of the feed.
 * @returns A promise that resolves to the reference of the feed.
 */
export declare function feedFile(file: string, topic: string, headers: Record<string, string>): Promise<string>;
/**
 * Reads a feed with the specified topic.
 *
 * @param rawTopic - The topic of the feed.
 * @returns A promise that resolves to a FeedReferenceResult object containing details of the feed.
 */
export declare function readFeed(rawTopic: string): Promise<FeedReferenceResult>;
/**
 * Gets the manifest reference of a feed with the specified topic.
 * Creates a feed manifest that allows the feed to be resolved through /bzz endpoint.
 *
 * @param rawTopic - The topic of the feed.
 * @returns A promise that resolves to a ManifestReference object containing the feed manifest reference.
 */
export declare function getManifestReference(rawTopic: string): Promise<ManifestReference>;
/**
 * Uploads a file to the Bee network.
 *
 * @param file - The path to the file to be uploaded.
 * @returns A promise that resolves to an UploadResult object containing the reference of the uploaded file.
 */
export declare function uploadFile(file: string): Promise<UploadResult>;
/**
 * Uploads a single file to the Bee network.
 *
 * @param file - The file to be uploaded
 * @returns A promise that resolves to an UploadResult object containing the reference of the uploaded file.
 */
export declare function uploadSingleFile(file: File): Promise<UploadResult>;
/**
 * Upload collection of files to a Bee node
 *
 * @param files - list of files to be uploaded
 * @returns A promise that resolves to an UploadResult object containing the reference of the uploaded files.
 */
export declare function uploadFiles(files: File[] | FileList): Promise<UploadResult>;
/**
 * Uploads files from a directory to the Bee network.
 *
 * @param path - The path to the directory containing the files to be uploaded.
 * @returns A promise that resolves to an UploadResult object containing the reference of the uploaded files.
 */
export declare function uploadFilesFromDirectory(path: string): Promise<UploadResult>;
/**
 * Reads a JSON feed with the specified topic.
 * Note: bee-js v10 removed getJsonFeed, so we download the reference and fetch the JSON manually.
 *
 * @param rawTopic - The topic of the feed.
 * @returns A promise that resolves to the JSON data from the feed.
 */
export declare function readJsonFeed(rawTopic: string): Promise<any>;
/**
 * Sets a JSON feed with the specified topic and data.
 * Note: bee-js v10 removed setJsonFeed, so we upload JSON and write to feed manually.
 *
 * @param rawTopic - The topic of the feed.
 * @param data - The JSON data to set.
 * @returns A promise that resolves to an object containing the result and URL.
 */
export declare function setJsonFeed(rawTopic: string, data: any): Promise<any>;
